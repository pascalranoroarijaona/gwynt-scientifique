#!/usr/bin/env node
/**
 * Simulateur & Auto-Équilibreur Multi-Cœurs (1 000 000+ Matchs) — Noosphère Scientifique v2.0
 * ===========================================================================================
 * Charge directement les 732 cartes de src/data/v2CardAdapter.js et les 6 archétypes de 30 cartes.
 *
 * Commandes :
 *   Audit pur 1 000 000 matchs :
 *     node scripts/rebalance_1m.mjs --matches 1000000
 *
 *   Auto-équilibrage itératif + Certification 1 000 000 matchs + Mise à jour de l'application :
 *     node scripts/rebalance_1m.mjs --tune --matches 1000000 --apply
 */

import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const KW_INITIATIVE = 1;
const KW_URGENCE = 2;
const KW_GARDIEN = 4;
const KW_BOUCLIER = 8;
const KW_ELAN = 16;

// ============================================================================
// PARTIE WORKER : NOYAU DE SIMULATION V8 ZÉRO-ALLOCATION (~40k-70k matchs/s/cœur)
// ============================================================================

if (!isMainThread) {
  const { mode, numGames, seedBase, cards, starterDecks, engineCfg } = workerData;

  let rngState = (seedBase >>> 0) || 0x9e3779b9;
  const randInt = (max) => {
    rngState ^= rngState << 13;
    rngState ^= rngState >>> 17;
    rngState ^= rngState << 5;
    return (rngState >>> 0) % max;
  };

  // Pré-indexation par faction (0=Reg, 1=Des) et coût Mana (1..10) pour le deckbuilding stratifié
  const buckets = [
    Array.from({ length: 11 }, () => []),
    Array.from({ length: 11 }, () => [])
  ];
  for (let i = 0; i < cards.length; i += 1) {
    const c = cards[i];
    const m = Math.min(10, Math.max(1, c.cost));
    buckets[c.fac][m].push(i);
  }

  const CURVE_PROFILES = [
    [0, 6, 7, 6, 4, 3, 1, 1, 1, 0, 1], // Midrange standard
    [0, 8, 8, 6, 4, 2, 1, 1, 0, 0, 0], // Aggro / Tempo
    [0, 5, 6, 6, 4, 3, 2, 1, 1, 1, 1]  // Contrôle
  ];
  const bucketCursors = [new Int32Array(11), new Int32Array(11)];

  function buildStratifiedDeck30(fac) {
    const curve = CURVE_PROFILES[randInt(3)];
    const deck = [];
    const counts = new Uint8Array(cards.length);

    for (let cost = 1; cost <= 10; cost += 1) {
      const target = curve[cost];
      const pool = buckets[fac][cost];
      if (!pool.length) continue;
      let tries = 0;
      while (deck.length < 30 && tries < target * 4) {
        const cur = (bucketCursors[fac][cost] + randInt(3)) % pool.length;
        bucketCursors[fac][cost] = (cur + 1) % pool.length;
        const cIdx = pool[cur];
        const limit = cards[cIdx].leg ? 1 : 2;
        if (counts[cIdx] < limit) {
          counts[cIdx] += 1;
          deck.push(cIdx);
          if (deck.length >= 30) break;
          // Compte combien on en a mis sur ce palier
          let atCost = 0;
          for (let k = deck.length - 1; k >= 0; k -= 1) {
            if (Math.min(10, cards[deck[k]].cost) === cost) atCost += 1;
          }
          if (atCost >= target) break;
        }
        tries += 1;
      }
    }

    // Complément à 30 si un palier haut était peu peuplé
    let fallbackCost = 2;
    while (deck.length < 30) {
      const pool = buckets[fac][fallbackCost];
      if (pool.length) {
        const cIdx = pool[randInt(pool.length)];
        const limit = cards[cIdx].leg ? 1 : 2;
        if (counts[cIdx] < limit) {
          counts[cIdx] += 1;
          deck.push(cIdx);
        }
      }
      fallbackCost = (fallbackCost % 5) + 1;
    }
    return deck;
  }

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = randInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  }

  function createSide(fac, deckList, isSecond) {
    const deck = deckList.slice();
    shuffleInPlace(deck);
    const bonusHp = isSecond ? (engineCfg.p2BonusHp || 0) : 0;
    const side = {
      fac,
      hp: 30 + bonusHp,
      maxHp: 30 + bonusHp,
      mana: 0,
      maxMana: 0,
      tokens: isSecond ? engineCfg.p2BalanceTokens : 0,
      usedToken: false,
      fatigue: 0,
      deck,
      hand: [],
      front: [],
      commons: [],
      archives: [],
      playedLow: false,
      unitDied: false,
      manaAvail: 0,
      manaSpent: 0,
      lowPlayed: 0,
      highPlayed: 0,
      exiles: 0,
      playedSet: new Set()
    };

    const startN = isSecond ? 5 : 4;
    for (let i = 0; i < startN && side.deck.length > 0; i += 1) {
      side.hand.push(side.deck.pop());
    }
    // Mulligan automatique des cartes >= 6 Mana
    const heavy = [];
    for (let i = side.hand.length - 1; i >= 0; i -= 1) {
      if (cards[side.hand[i]].cost >= 6) {
        heavy.push(side.hand[i]);
        side.hand.splice(i, 1);
      }
    }
    if (heavy.length > 0 && side.deck.length > 0) {
      for (let i = 0; i < heavy.length; i += 1) side.deck.unshift(heavy[i]);
      shuffleInPlace(side.deck);
      for (let i = 0; i < heavy.length && side.deck.length > 0; i += 1) {
        side.hand.push(side.deck.pop());
      }
    }
    return side;
  }

  function getAuraAtk(side) {
    let s = 0;
    for (let i = 0; i < side.commons.length; i += 1) s += side.commons[i].c.auraAtk;
    return s > engineCfg.maxAuraAtkBonus ? engineCfg.maxAuraAtkBonus : s;
  }

  function getEffCost(side, c) {
    if (c.cost < 5) return c.cost;
    let disc = 0;
    for (let i = 0; i < side.commons.length; i += 1) disc += c.cost >= 5 ? side.commons[i].c.disc5 : 0;
    if (disc > engineCfg.maxDiscount5Plus) disc = engineCfg.maxDiscount5Plus;
    const res = c.cost - disc;
    return res < 1 ? 1 : res;
  }

  function drawCards(side, n) {
    for (let i = 0; i < n; i += 1) {
      if (side.deck.length === 0) {
        side.fatigue += 1;
        side.hp -= side.fatigue;
      } else {
        const cIdx = side.deck.pop();
        if (side.hand.length < 9) side.hand.push(cIdx);
        else side.archives.push(cIdx);
      }
    }
  }

  function damageEntity(ent, dmg, owner, other, isCommon) {
    if (dmg <= 0) return false;
    if (ent.shield) {
      ent.shield = false;
      return false;
    }
    ent.hp -= dmg;
    if (ent.hp <= 0) {
      const arr = isCommon ? owner.commons : owner.front;
      const idx = arr.indexOf(ent);
      if (idx !== -1) arr.splice(idx, 1);
      if (!isCommon) {
        owner.unitDied = true;
        other.unitDied = true;
      }
      if (ent.cIdx >= 0) owner.archives.push(ent.cIdx);
      return true;
    }
    return false;
  }

  function summonUnit(side, cIdx, cObj) {
    if (side.front.length >= 6) return null;
    const u = {
      cIdx,
      c: cObj,
      atk: cObj.atk,
      hp: cObj.hp,
      maxHp: cObj.hp,
      kw: cObj.kw,
      shield: (cObj.kw & KW_BOUCLIER) !== 0,
      ready: (cObj.kw & KW_URGENCE) !== 0,
      canHitHero: false,
      attacks: 1
    };
    side.front.push(u);
    return u;
  }

  function exileEnemy(actor, enemy, mode) {
    let target = null;
    let targetIsCom = false;

    if (mode === 1) {
      if (enemy.commons.length > 0) {
        targetIsCom = true;
        for (const cm of enemy.commons) {
          if (!target || cm.c.cost > target.c.cost) target = cm;
        }
      } else {
        const aura = getAuraAtk(enemy);
        for (const u of enemy.front) {
          if (u.atk + aura <= 3 && (!target || u.c.cost > target.c.cost)) target = u;
        }
      }
    } else if (mode === 2) {
      for (const u of enemy.front) {
        if ((u.kw & KW_GARDIEN) !== 0 && (!target || u.atk + u.hp > target.atk + target.hp)) target = u;
      }
      if (!target && enemy.commons.length > 0) {
        targetIsCom = true;
        for (const cm of enemy.commons) {
          if (!target || cm.c.cost > target.c.cost) target = cm;
        }
      }
    } else if (mode === 3) {
      let bestScore = -1;
      for (const u of enemy.front) {
        const sc = u.c.cost * 2 + u.atk + u.hp;
        if (sc > bestScore) { bestScore = sc; target = u; targetIsCom = false; }
      }
      for (const cm of enemy.commons) {
        const sc = cm.c.cost * 2 + cm.hp;
        if (sc > bestScore) { bestScore = sc; target = cm; targetIsCom = true; }
      }
    }

    if (target) {
      const arr = targetIsCom ? enemy.commons : enemy.front;
      const idx = arr.indexOf(target);
      if (idx !== -1) arr.splice(idx, 1);
      actor.exiles += 1;
    }
  }

  function playHandStep(actor, enemy) {
    while (actor.hand.length > 0 && actor.hp > 0 && enemy.hp > 0) {
      const canUseTok = actor.tokens > 0 && !actor.usedToken;
      const avail = actor.mana + (canUseTok ? 1 : 0);
      let hasElanInHand = false;
      for (let i = 0; i < actor.hand.length; i += 1) {
        const hc = cards[actor.hand[i]];
        if ((hc.kw & KW_ELAN) !== 0 && hc.cost >= 2) { hasElanInHand = true; break; }
      }

      let bestHandPos = -1;
      let bestScore = -3.0;

      for (let i = 0; i < actor.hand.length; i += 1) {
        const cIdx = actor.hand[i];
        const c = cards[cIdx];
        const cost = getEffCost(actor, c);
        if (cost > avail) continue;
        if (c.type === 0 && actor.front.length >= 6) continue;
        if (c.type === 1 && actor.commons.length >= 3) continue;
        if (c.selfDmg >= actor.hp) continue;

        let s = c.cost * 2.1;
        if (hasElanInHand && !actor.playedLow && c.cost <= 2 && (c.kw & KW_ELAN) === 0) s += 9.0;
        if (c.aoeEnemy || c.aoeAll) {
          s += enemy.front.length * 3.0 - (c.aoeAll ? actor.front.length * 2.2 : 0);
          if (enemy.front.length <= 1) s -= 9.0;
        }
        if (c.exileMode) {
          s += (enemy.front.length + enemy.commons.length > 0) ? 4.5 : -10.0;
        }
        if (c.singleDmg) {
          s += enemy.front.length > 0 ? 3.5 : (c.draw ? -4.0 : -14.0);
        }
        if (c.type === 0 && actor.front.length === 0) s += 4.0;
        if (c.draw && actor.hand.length + c.draw > 10) s -= 5.0;
        if (c.selfDmg) s -= c.selfDmg * (actor.hp <= 14 ? 3.0 : 0.9);
        if (actor.hp <= 14 && (c.healHero || (c.kw & KW_GARDIEN) !== 0)) s += 5.5;

        if (s > bestScore) {
          bestScore = s;
          bestHandPos = i;
        }
      }

      if (bestHandPos === -1) break;

      const cIdx = actor.hand[bestHandPos];
      const c = cards[cIdx];
      const cost = getEffCost(actor, c);
      if (cost > actor.mana) {
        actor.tokens -= 1;
        actor.usedToken = true;
        actor.mana += 1;
        actor.manaAvail += 1;
      }

      const wasElan = actor.playedLow;
      actor.hand.splice(bestHandPos, 1);
      actor.mana -= cost;
      actor.manaSpent += cost;
      actor.playedSet.add(cIdx);

      if (c.cost <= 2) actor.playedLow = true;
      if (c.cost <= 5) actor.lowPlayed += 1;
      else actor.highPlayed += 1;

      let deployed = null;
      if (c.type === 0) {
        deployed = summonUnit(actor, cIdx, c);
      } else if (c.type === 1) {
        actor.commons.push({ cIdx, c, hp: c.hp, maxHp: c.hp, shield: false });
      } else {
        actor.archives.push(cIdx);
      }

      if (c.selfDmg) actor.hp -= c.selfDmg;
      if (c.healHero) actor.hp = Math.min(actor.maxHp, actor.hp + c.healHero);
      if (c.dmgHero) enemy.hp -= c.dmgHero;
      if (c.draw) drawCards(actor, c.draw);
      if (c.exileMode) exileEnemy(actor, enemy, c.exileMode);

      if (c.singleDmg && enemy.front.length > 0) {
        const eAura = getAuraAtk(enemy);
        let tgt = null;
        for (const u of enemy.front) {
          if (u.hp <= c.singleDmg && !u.shield && (!tgt || u.atk + eAura > tgt.atk + eAura)) tgt = u;
        }
        if (!tgt) {
          for (const u of enemy.front) {
            if (!tgt || u.atk + eAura > tgt.atk + eAura) tgt = u;
          }
        }
        if (tgt) damageEntity(tgt, c.singleDmg, enemy, actor, false);
      }

      if (c.aoeEnemy) {
        for (const u of enemy.front.slice()) damageEntity(u, c.aoeEnemy, enemy, actor, false);
      }
      if (c.aoeAll) {
        for (const u of enemy.front.slice()) damageEntity(u, c.aoeAll, enemy, actor, false);
        for (const u of actor.front.slice()) damageEntity(u, c.aoeAll, actor, enemy, false);
      }
      if (c.buffAtk || c.buffHp) {
        for (const u of actor.front) {
          u.atk += c.buffAtk;
          u.hp += c.buffHp;
          u.maxHp += c.buffHp;
        }
      }
      if (c.recycleMax && actor.archives.length > 0 && actor.hand.length < 9) {
        let bestArcPos = -1;
        let bestArcCost = -1;
        for (let k = 0; k < actor.archives.length; k += 1) {
          const ac = cards[actor.archives[k]];
          if (actor.archives[k] !== cIdx && ac.cost <= c.recycleMax && ac.cost > bestArcCost) {
            bestArcCost = ac.cost;
            bestArcPos = k;
          }
        }
        if (bestArcPos !== -1) {
          const picked = actor.archives.splice(bestArcPos, 1)[0];
          actor.hand.push(picked);
        }
      }
      if (c.tok && actor.front.length < 6) {
        summonUnit(actor, -1, c.tok);
      }

      if (wasElan) {
        if ((c.elanAtk || c.elanHp) && actor.front.length > 0) {
          let ally = null;
          for (const u of actor.front) {
            if (u !== deployed && (!ally || u.atk > ally.atk)) ally = u;
          }
          if (!ally) ally = actor.front[0];
          if (ally) {
            ally.atk += c.elanAtk;
            ally.hp += c.elanHp;
            ally.maxHp += c.elanHp;
          }
        }
        if (c.elanHeal) actor.hp = Math.min(actor.maxHp, actor.hp + c.elanHeal);
        if (c.elanDraw) drawCards(actor, c.elanDraw);
        if (c.elanDmg) enemy.hp -= c.elanDmg;
      }

      if (c.special === 1 || c.special === 2) {
        const dmg = c.special === 1 ? 4 : 3;
        const sorted = enemy.front.slice().sort((a, b) => b.atk - a.atk);
        for (let k = 0; k < 2 && k < sorted.length; k += 1) {
          damageEntity(sorted[k], dmg, enemy, actor, false);
        }
      } else if (c.special === 3) {
        for (const u of enemy.front) {
          if (u.atk > 3) u.atk = 3;
        }
      }
    }
  }

  function combatStep(actor, enemy) {
    const aAura = getAuraAtk(actor);
    const eAura = getAuraAtk(enemy);
    const attackers = actor.front
      .filter((u) => u.ready && u.attacks > 0 && u.atk + aAura > 0)
      .sort((a, b) => ((b.kw & KW_INITIATIVE) - (a.kw & KW_INITIATIVE)) || (b.atk - a.atk));

    for (const att of attackers) {
      if (enemy.hp <= 0 || actor.hp <= 0) break;
      if (actor.front.indexOf(att) === -1) continue;
      const attPwr = att.atk + aAura;
      if (attPwr <= 0) continue;

      const guards = enemy.front.filter((u) => (u.kw & KW_GARDIEN) !== 0);
      if (guards.length > 0) {
        let tgt = null;
        for (const g of guards) {
          if (g.hp <= attPwr && !g.shield && (!tgt || g.atk > tgt.atk)) tgt = g;
        }
        if (!tgt) {
          for (const g of guards) {
            if (!tgt || g.hp < tgt.hp) tgt = g;
          }
        }
        if (tgt) {
          att.attacks = 0;
          att.ready = false;
          const dfdPwr = tgt.atk + eAura;
          if ((att.kw & KW_INITIATIVE) !== 0) {
            const killed = damageEntity(tgt, attPwr, enemy, actor, false);
            if (!killed && dfdPwr > 0) damageEntity(att, dfdPwr, actor, enemy, false);
          } else {
            damageEntity(tgt, attPwr, enemy, actor, false);
            if (dfdPwr > 0) damageEntity(att, dfdPwr, actor, enemy, false);
          }
        }
        continue;
      }

      // Létal sur le Héros ?
      let burst = 0;
      for (const u of actor.front) {
        if (u.ready && u.attacks > 0 && u.canHitHero) burst += u.atk + aAura;
      }
      if (att.canHitHero && burst >= enemy.hp) {
        att.attacks = 0;
        att.ready = false;
        enemy.hp -= attPwr;
        continue;
      }

      // Échange favorable
      let bestTrade = null;
      let bestTradePwr = -1;
      for (const df of enemy.front) {
        const dfPwr = df.atk + eAura;
        const kills = df.hp <= attPwr && !df.shield;
        const survives = ((att.kw & KW_INITIATIVE) !== 0 && kills) || att.shield || att.hp > dfPwr;
        if ((kills && survives) || (kills && dfPwr >= attPwr + 1) || !att.canHitHero) {
          if (dfPwr > bestTradePwr) {
            bestTradePwr = dfPwr;
            bestTrade = df;
          }
        }
      }
      if (bestTrade) {
        att.attacks = 0;
        att.ready = false;
        const dfdPwr = bestTrade.atk + eAura;
        if ((att.kw & KW_INITIATIVE) !== 0) {
          const killed = damageEntity(bestTrade, attPwr, enemy, actor, false);
          if (!killed && dfdPwr > 0) damageEntity(att, dfdPwr, actor, enemy, false);
        } else {
          damageEntity(bestTrade, attPwr, enemy, actor, false);
          if (dfdPwr > 0) damageEntity(att, dfdPwr, actor, enemy, false);
        }
        continue;
      }

      // Sabotage d'un Commun adverse
      if (enemy.commons.length > 0 && (!att.canHitHero || enemy.commons.some((cm) => cm.hp <= attPwr))) {
        let bestCom = enemy.commons[0];
        for (const cm of enemy.commons) {
          if (cm.c.cost > bestCom.c.cost) bestCom = cm;
        }
        att.attacks = 0;
        att.ready = false;
        damageEntity(bestCom, attPwr, enemy, actor, true);
        continue;
      }

      if (att.canHitHero) {
        att.attacks = 0;
        att.ready = false;
        enemy.hp -= attPwr;
      }
    }
  }

  function endTurnStep(actor, enemy) {
    for (const u of actor.front.slice()) {
      const c = u.c;
      if (c.eotHealHero) actor.hp = Math.min(actor.maxHp, actor.hp + c.eotHealHero);
      if (c.eotHealUnits) {
        for (const al of actor.front) al.hp = Math.min(al.maxHp, al.hp + c.eotHealUnits);
      }
      if (c.eotDmgHero) enemy.hp -= c.eotDmgHero;
      if (c.eotDmgBoth) { enemy.hp -= c.eotDmgBoth; actor.hp -= c.eotDmgBoth; }
      if (c.eotDmgSmall) {
        for (const eu of enemy.front.slice()) {
          if (eu.c.cost <= 2) damageEntity(eu, c.eotDmgSmall, enemy, actor, false);
        }
      }
    }

    for (const cm of actor.commons.slice()) {
      const c = cm.c;
      if (c.eotHealHero) actor.hp = Math.min(actor.maxHp, actor.hp + c.eotHealHero);
      if (c.eotHealUnits) {
        for (const al of actor.front) al.hp = Math.min(al.maxHp, al.hp + c.eotHealUnits);
      }
      if (c.eotDmgHero) enemy.hp -= c.eotDmgHero;
      if (c.eotDmgBoth) { enemy.hp -= c.eotDmgBoth; actor.hp -= c.eotDmgBoth; }
      if (c.eotDmgSmall) {
        for (const eu of enemy.front.slice()) {
          if (eu.c.cost <= 2) damageEntity(eu, c.eotDmgSmall, enemy, actor, false);
        }
      }
      if (c.eotBot && actor.front.length < 6) {
        summonUnit(actor, -1, { cost: 1, atk: 2, hp: 1, kw: 0, eotHealHero: 0, eotHealUnits: 0, eotDmgHero: 0, eotDmgBoth: 0, eotDmgSmall: 0 });
      }
      if (c.eotDrawDeath && actor.unitDied) drawCards(actor, 1);

      cm.hp -= 1;
      if (cm.hp <= 0) {
        const idx = actor.commons.indexOf(cm);
        if (idx !== -1) actor.commons.splice(idx, 1);
        if (cm.cIdx >= 0) actor.archives.push(cm.cIdx);
      }
    }
  }

  function simulateSingleMatch(regDeck, desDeck, regIsP1) {
    const p1 = regIsP1 ? createSide(0, regDeck, false) : createSide(1, desDeck, false);
    const p2 = regIsP1 ? createSide(1, desDeck, true) : createSide(0, regDeck, true);

    let round = 0;
    while (p1.hp > 0 && p2.hp > 0 && round < 22) {
      round += 1;
      for (let t = 0; t < 2; t += 1) {
        if (p1.hp <= 0 || p2.hp <= 0) break;
        const active = t === 0 ? p1 : p2;
        const passive = t === 0 ? p2 : p1;

        active.maxMana = Math.min(10, active.maxMana + 2);
        active.mana = active.maxMana;
        active.manaAvail += active.mana;
        active.usedToken = false;
        active.playedLow = false;
        active.unitDied = false;

        for (const u of active.front) {
          u.ready = true;
          u.canHitHero = true;
          u.attacks = 1;
        }

        const draws = round === 1 ? (t === 0 ? engineCfg.p1Round1Draw : engineCfg.p2Round1Draw) : 2;
        if (draws > 0) drawCards(active, draws);
        if (active.hp <= 0) break;

        playHandStep(active, passive);
        if (active.hp <= 0 || passive.hp <= 0) break;

        combatStep(active, passive);
        if (active.hp <= 0 || passive.hp <= 0) break;

        playHandStep(active, passive);
        if (active.hp <= 0 || passive.hp <= 0) break;

        endTurnStep(active, passive);
      }
    }

    let winnerSide = 0; // 1 = P1, 2 = P2, 0 = draw
    if (p2.hp <= 0 && p1.hp > 0) winnerSide = 1;
    else if (p1.hp <= 0 && p2.hp > 0) winnerSide = 2;
    else if (p1.hp > p2.hp) winnerSide = 1;
    else if (p2.hp > p1.hp) winnerSide = 2;

    return { p1, p2, winnerSide, round };
  }

  // Exécution du lot confié à ce worker
  const stats = {
    games: numGames,
    p1Wins: 0,
    p2Wins: 0,
    regWins: 0,
    desWins: 0,
    draws: 0,
    rounds: 0,
    manaAvail: 0,
    manaSpent: 0,
    lowPlayed: 0,
    highPlayed: 0,
    exiles: 0,
    matrixWins: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
    matrixGames: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
    deckCount: new Int32Array(cards.length),
    deckWins: new Int32Array(cards.length),
    playedCount: new Int32Array(cards.length),
    playedWins: new Int32Array(cards.length)
  };

  for (let g = 0; g < numGames; g += 1) {
    const regIsP1 = (g & 1) === 0;
    let regDeck;
    let desDeck;
    let rIdx = 0;
    let dIdx = 0;

    if (mode === 'starters') {
      const pair = Math.floor(g / 2) % 9;
      rIdx = Math.floor(pair / 3);
      dIdx = pair % 3;
      regDeck = starterDecks.reg[rIdx];
      desDeck = starterDecks.des[dIdx];
    } else {
      regDeck = buildStratifiedDeck30(0);
      desDeck = buildStratifiedDeck30(1);
    }

    const res = simulateSingleMatch(regDeck, desDeck, regIsP1);
    const regSide = regIsP1 ? res.p1 : res.p2;
    const desSide = regIsP1 ? res.p2 : res.p1;
    const regWon = (res.winnerSide === 1 && regIsP1) || (res.winnerSide === 2 && !regIsP1);
    const desWon = (res.winnerSide === 1 && !regIsP1) || (res.winnerSide === 2 && regIsP1);

    if (res.winnerSide === 1) stats.p1Wins += 1;
    else if (res.winnerSide === 2) stats.p2Wins += 1;
    else stats.draws += 1;

    if (regWon) stats.regWins += 1;
    else if (desWon) stats.desWins += 1;

    stats.rounds += res.round;
    stats.manaAvail += res.p1.manaAvail + res.p2.manaAvail;
    stats.manaSpent += res.p1.manaSpent + res.p2.manaSpent;
    stats.lowPlayed += res.p1.lowPlayed + res.p2.lowPlayed;
    stats.highPlayed += res.p1.highPlayed + res.p2.highPlayed;
    stats.exiles += res.p1.exiles + res.p2.exiles;

    if (mode === 'starters') {
      stats.matrixGames[rIdx][dIdx] += 1;
      if (regWon) stats.matrixWins[rIdx][dIdx] += 1;
    }

    // Télémétrie individuelle sur chacune des 732 cartes
    const seenReg = new Set(regDeck);
    for (const cIdx of seenReg) {
      stats.deckCount[cIdx] += 1;
      if (regWon) stats.deckWins[cIdx] += 1;
    }
    for (const cIdx of regSide.playedSet) {
      stats.playedCount[cIdx] += 1;
      if (regWon) stats.playedWins[cIdx] += 1;
    }

    const seenDes = new Set(desDeck);
    for (const cIdx of seenDes) {
      stats.deckCount[cIdx] += 1;
      if (desWon) stats.deckWins[cIdx] += 1;
    }
    for (const cIdx of desSide.playedSet) {
      stats.playedCount[cIdx] += 1;
      if (desWon) stats.playedWins[cIdx] += 1;
    }
  }

  parentPort.postMessage(stats);
  process.exit(0);
}

// ============================================================================
// PARTIE MAIN THREAD : CHARGEMENT DU CATALOGUE, ORCHESTRATION & AUTO-TUNING
// ============================================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    matches: 1_000_000,
    threads: Math.max(1, os.cpus().length),
    tune: false,
    epochs: 4,
    apply: false
  };
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--matches' && args[i + 1]) opts.matches = Math.max(1000, Number(args[++i]));
    else if (a === '--threads' && args[i + 1]) opts.threads = Math.max(1, Number(args[++i]));
    else if (a === '--epochs' && args[i + 1]) opts.epochs = Math.max(1, Number(args[++i]));
    else if (a === '--tune') opts.tune = true;
    else if (a === '--apply') opts.apply = true;
  }
  return opts;
}

function encodeKeywords(kws = []) {
  let mask = 0;
  if (kws.includes('initiative')) mask |= KW_INITIATIVE;
  if (kws.includes('urgence')) mask |= KW_URGENCE;
  if (kws.includes('gardien')) mask |= KW_GARDIEN;
  if (kws.includes('bouclier')) mask |= KW_BOUCLIER;
  if (kws.includes('elan')) mask |= KW_ELAN;
  return mask;
}

function serializeCatalogForWorkers(rawCards, overridesMap) {
  return rawCards.map((raw, idx) => {
    const base = raw.baseStats || {
      manaCost: raw.manaCost,
      atk: raw.atk,
      hp: raw.hp,
      v2Effect: { ...(raw.v2Effect || {}) }
    };
    const ov = overridesMap[raw.id] || {};
    const cost = typeof ov.manaCost === 'number' ? ov.manaCost : base.manaCost;
    const atk = typeof ov.atk === 'number' ? ov.atk : base.atk;
    const hp = typeof ov.hp === 'number' ? ov.hp : base.hp;
    const eff = ov.v2Effect ? { ...base.v2Effect, ...ov.v2Effect } : { ...base.v2Effect };

    const exileMode =
      eff.exileMode === 'common_or_small' ? 1
      : eff.exileMode === 'gardien_or_common' ? 2
      : eff.exileMode === 'strongest' ? 3 : 0;

    const special =
      eff.special === 'curie_double_4' ? 1
      : eff.special === 'lhuillier_double_3' ? 2
      : eff.special === 'nash_equilibrium' ? 3 : 0;

    let tok = null;
    if (Array.isArray(eff.summonToken)) {
      tok = {
        cost: 1,
        atk: eff.summonToken[1] || 1,
        hp: eff.summonToken[2] || 1,
        kw: encodeKeywords(eff.summonToken[3] || []),
        eotHealHero: 0, eotHealUnits: 0, eotDmgHero: 0, eotDmgBoth: 0, eotDmgSmall: 0
      };
    }

    return {
      idx,
      id: raw.id,
      fac: raw.faction === 'destroyers' ? 1 : 0,
      type: raw.v2Type === 'common' ? 1 : raw.v2Type === 'spell' ? 2 : 0,
      leg: raw.rarity === 'legendary' || raw.rarity === 'mythic' ? 1 : 0,
      cost: Math.max(1, Math.min(10, Number(cost) || 1)),
      atk: Math.max(0, Number(atk) || 0),
      hp: Math.max(0, Number(hp) || 0),
      kw: encodeKeywords(raw.keywords || []),
      selfDmg: eff.selfDmg || 0,
      healHero: eff.healHero || 0,
      dmgHero: eff.dmgEnemyHero || 0,
      draw: eff.draw || 0,
      exileMode,
      singleDmg: eff.singleTargetDmg || 0,
      aoeEnemy: eff.aoeEnemyUnits || 0,
      aoeAll: eff.aoeAllUnits || 0,
      buffAtk: eff.buffAlliesAtk || 0,
      buffHp: eff.buffAlliesHp || 0,
      recycleMax: eff.recycleMaxCost || 0,
      tok,
      elanAtk: eff.elanBuffAlly ? eff.elanBuffAlly[0] : 0,
      elanHp: eff.elanBuffAlly ? eff.elanBuffAlly[1] : 0,
      elanHeal: eff.elanHealHero || 0,
      elanDraw: eff.elanDraw || 0,
      elanDmg: eff.elanDmgHero || 0,
      eotHealHero: eff.eotHealHero || 0,
      eotHealUnits: eff.eotHealUnits || 0,
      eotDmgHero: eff.eotDmgEnemyHero || 0,
      eotDmgBoth: eff.eotDmgBothHeroes || 0,
      eotDmgSmall: eff.eotDmgSmallEnemies || 0,
      eotBot: Boolean(eff.eotSummonBot),
      eotDrawDeath: Boolean(eff.eotDrawIfDeath),
      auraAtk: eff.auraAllyAtk || 0,
      disc5: eff.auraDiscount5Plus || 0,
      special
    };
  });
}

function runParallelBatch({ mode, totalGames, threads, cards, starterDecks, engineCfg, seedOffset = 1 }) {
  return new Promise((resolve, reject) => {
    const perWorker = Math.floor(totalGames / threads);
    const remainder = totalGames % threads;
    const agg = {
      games: 0, p1Wins: 0, p2Wins: 0, regWins: 0, desWins: 0, draws: 0,
      rounds: 0, manaAvail: 0, manaSpent: 0, lowPlayed: 0, highPlayed: 0, exiles: 0,
      matrixWins: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
      matrixGames: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
      deckCount: new Int32Array(cards.length),
      deckWins: new Int32Array(cards.length),
      playedCount: new Int32Array(cards.length),
      playedWins: new Int32Array(cards.length)
    };

    let finished = 0;
    for (let w = 0; w < threads; w += 1) {
      const n = perWorker + (w < remainder ? 1 : 0);
      const worker = new Worker(new URL(import.meta.url), {
        workerData: {
          mode,
          numGames: n,
          seedBase: (20261213 + seedOffset * 7919 + w * 104729) >>> 0,
          cards,
          starterDecks,
          engineCfg
        }
      });

      worker.on('message', (st) => {
        agg.games += st.games;
        agg.p1Wins += st.p1Wins;
        agg.p2Wins += st.p2Wins;
        agg.regWins += st.regWins;
        agg.desWins += st.desWins;
        agg.draws += st.draws;
        agg.rounds += st.rounds;
        agg.manaAvail += st.manaAvail;
        agg.manaSpent += st.manaSpent;
        agg.lowPlayed += st.lowPlayed;
        agg.highPlayed += st.highPlayed;
        agg.exiles += st.exiles;

        for (let r = 0; r < 3; r += 1) {
          for (let d = 0; d < 3; d += 1) {
            agg.matrixWins[r][d] += st.matrixWins[r][d];
            agg.matrixGames[r][d] += st.matrixGames[r][d];
          }
        }
        for (let i = 0; i < cards.length; i += 1) {
          agg.deckCount[i] += st.deckCount[i];
          agg.deckWins[i] += st.deckWins[i];
          agg.playedCount[i] += st.playedCount[i];
          agg.playedWins[i] += st.playedWins[i];
        }

        finished += 1;
        if (finished === threads) resolve(agg);
      });

      worker.on('error', reject);
    }
  });
}

function mergeResults(a, b) {
  const n = a.deckCount.length;
  const out = {
    games: a.games + b.games,
    p1Wins: a.p1Wins + b.p1Wins,
    p2Wins: a.p2Wins + b.p2Wins,
    regWins: a.regWins + b.regWins,
    desWins: a.desWins + b.desWins,
    draws: a.draws + b.draws,
    rounds: a.rounds + b.rounds,
    manaAvail: a.manaAvail + b.manaAvail,
    manaSpent: a.manaSpent + b.manaSpent,
    lowPlayed: a.lowPlayed + b.lowPlayed,
    highPlayed: a.highPlayed + b.highPlayed,
    exiles: a.exiles + b.exiles,
    matrixWins: a.matrixWins.map((row, r) => row.map((v, d) => v + b.matrixWins[r][d])),
    matrixGames: a.matrixGames.map((row, r) => row.map((v, d) => v + b.matrixGames[r][d])),
    deckCount: new Int32Array(n),
    deckWins: new Int32Array(n),
    playedCount: new Int32Array(n),
    playedWins: new Int32Array(n)
  };
  for (let i = 0; i < n; i += 1) {
    out.deckCount[i] = a.deckCount[i] + b.deckCount[i];
    out.deckWins[i] = a.deckWins[i] + b.deckWins[i];
    out.playedCount[i] = a.playedCount[i] + b.playedCount[i];
    out.playedWins[i] = a.playedWins[i] + b.playedWins[i];
  }
  return out;
}

async function main() {
  const opts = parseArgs();
  const require = createRequire(import.meta.url);
  const jitiPkg = require('jiti');
  const createJiti = jitiPkg.createJiti || jitiPkg.default || jitiPkg;
  const jiti = createJiti(import.meta.url, { interopDefault: true });

  console.log('==================================================================================');
  console.log('  NOOSPHÈRE SCIENTIFIQUE v2.0 — MOTEUR HAUTE-PRÉCISION MULTI-CŒURS (1 000 000+)');
  console.log('==================================================================================');

  const adapterMod = jiti('../src/data/v2CardAdapter.js');
  const startersMod = jiti('../src/data/starterDecks30.js');
  const overridesMod = jiti('../src/data/balanceOverrides.js');

  const rawCatalog = adapterMod.ALL_V2_CARDS;
  const idToIndex = Object.fromEntries(rawCatalog.map((c, idx) => [c.id, idx]));

  const regStarters = startersMod.STARTER_DECKS_30.filter((d) => d.faction === 'regenerators');
  const desStarters = startersMod.STARTER_DECKS_30.filter((d) => d.faction === 'destroyers');
  const starterDecksIdx = {
    reg: regStarters.map((d) => d.cardIds.map((id) => idToIndex[id])),
    des: desStarters.map((d) => d.cardIds.map((id) => idToIndex[id]))
  };

  let engineCfg = { ...overridesMod.ENGINE_BALANCE_CONFIG };
  const overrides = JSON.parse(JSON.stringify(overridesMod.CARD_BALANCE_OVERRIDES || {}));

  console.log(`Catalogue chargé : ${rawCatalog.length} cartes uniques | Threads CPU actifs : ${opts.threads}`);

  // --------------------------------------------------------------------------
  // PHASE OPTIONNELLE D'AUTO-ÉQUILIBRAGE ITÉRATIF (--tune)
  // --------------------------------------------------------------------------
  if (opts.tune) {
    console.log(`\n[PHASE 1/2] Calibration de l'Initiative J1/J2 et Descente de Coordonnées (${opts.epochs} époques)...`);
    const cardsInit = serializeCatalogForWorkers(rawCatalog, overrides);

    // Recherche sur grille de la compensation J2 optimale (objectif : J1 = 50.0%)
    const candidates = [
      { p1Round1Draw: 0, p2Round1Draw: 1, p2BalanceTokens: 1, p2BonusHp: 2 },
      { p1Round1Draw: 0, p2Round1Draw: 1, p2BalanceTokens: 2, p2BonusHp: 0 },
      { p1Round1Draw: 0, p2Round1Draw: 1, p2BalanceTokens: 2, p2BonusHp: 1 },
      { p1Round1Draw: 0, p2Round1Draw: 1, p2BalanceTokens: 2, p2BonusHp: 2 }
    ];
    let bestInitGap = 999;
    for (let c = 0; c < candidates.length; c += 1) {
      const testCfg = { ...engineCfg, ...candidates[c] };
      const r1 = await runParallelBatch({
        mode: 'starters', totalGames: 36_000, threads: opts.threads,
        cards: cardsInit, starterDecks: starterDecksIdx, engineCfg: testCfg, seedOffset: 10 + c
      });
      const p1Rate = (100 * r1.p1Wins) / Math.max(1, r1.p1Wins + r1.p2Wins);
      const gap = Math.abs(p1Rate - 50.0);
      if (gap < bestInitGap) {
        bestInitGap = gap;
        engineCfg = testCfg;
      }
    }
    console.log(`  -> Config Initiative retenue : J1_DrawT1=${engineCfg.p1Round1Draw}, J2_Jetons=${engineCfg.p2BalanceTokens}, J2_BonusPV=+${engineCfg.p2BonusHp}`);

    // Époques d'ajustement chirurgical carte par carte
    for (let ep = 1; ep <= opts.epochs; ep += 1) {
      const cardsEp = serializeCatalogForWorkers(rawCatalog, overrides);
      const [stBatch, opBatch] = await Promise.all([
        runParallelBatch({
          mode: 'starters', totalGames: 90_000, threads: opts.threads,
          cards: cardsEp, starterDecks: starterDecksIdx, engineCfg, seedOffset: 100 + ep * 2
        }),
        runParallelBatch({
          mode: 'open_pool', totalGames: 90_000, threads: opts.threads,
          cards: cardsEp, starterDecks: starterDecksIdx, engineCfg, seedOffset: 101 + ep * 2
        })
      ]);
      const combined = mergeResults(stBatch, opBatch);
      const regWr = (100 * combined.regWins) / Math.max(1, combined.regWins + combined.desWins);
      const p1Wr = (100 * combined.p1Wins) / Math.max(1, combined.p1Wins + combined.p2Wins);

      // Classement Empirique Bayésien de chaque carte
      const outliers = [];
      for (let i = 0; i < rawCatalog.length; i += 1) {
        const raw = rawCatalog[i];
        // Sanctuarise le 10/11 et 11/10 = 21 des 2 cartes Mythiques !
        if (raw.id === 'nash-ideal-21' || raw.id === 'moloch-trap-21') continue;
        const pCnt = combined.playedCount[i];
        const dCnt = combined.deckCount[i];
        if (pCnt < 120 || dCnt < 200) continue;

        const ebPlayed = (combined.playedWins[i] + 60 * 0.5) / (pCnt + 60);
        const ebDeck = (combined.deckWins[i] + 80 * 0.5) / (dCnt + 80);
        const score = 0.55 * ebPlayed + 0.45 * ebDeck;
        if (score > 0.548 || score < 0.452) {
          outliers.push({ raw, cur: cardsEp[i], score, delta: Math.abs(score - 0.5) });
        }
      }

      outliers.sort((a, b) => b.delta - a.delta);
      let touched = 0;

      for (const item of outliers.slice(0, 24)) {
        const { raw, cur, score } = item;
        const base = raw.baseStats || { manaCost: raw.manaCost, atk: raw.atk, hp: raw.hp, v2Effect: raw.v2Effect || {} };
        const ov = overrides[raw.id] || {};

        if (score > 0.548) {
          // Nerf doux (-1 PV ou -1 ATK dans la limite de -2 par rapport à la base)
          if (raw.v2Type === 'unit') {
            if (cur.hp > 1 && cur.hp >= base.hp - 1 && cur.hp >= cur.atk) {
              ov.hp = cur.hp - 1;
              touched += 1;
            } else if (cur.atk > 1 && cur.atk >= base.atk - 1) {
              ov.atk = cur.atk - 1;
              touched += 1;
            }
          } else if (raw.v2Type === 'common' && cur.hp > 2 && cur.hp >= base.hp - 1) {
            ov.hp = cur.hp - 1;
            touched += 1;
          }
        } else if (score < 0.452) {
          // Buff doux (+1 PV ou +1 ATK dans la limite de +2 par rapport à la base)
          if (raw.v2Type === 'unit') {
            if (cur.hp <= base.hp + 1 && cur.hp < cur.cost * 2 + 3) {
              ov.hp = cur.hp + 1;
              touched += 1;
            } else if (cur.atk <= base.atk + 1) {
              ov.atk = cur.atk + 1;
              touched += 1;
            }
          } else if (raw.v2Type === 'common' && cur.hp <= base.hp + 1 && cur.hp < 6) {
            ov.hp = cur.hp + 1;
            touched += 1;
          }
        }

        if (Object.keys(ov).length > 0) overrides[raw.id] = ov;
      }

      console.log(`  Époque ${ep}/${opts.epochs} (180k duels) -> Parité 🌱 ${regWr.toFixed(1)}% / 🔥 ${(100 - regWr).toFixed(1)}% | J1 ${p1Wr.toFixed(1)}% | ${touched} cartes ajustées`);
    }
  }

  // --------------------------------------------------------------------------
  // CAMPAGNE FINALE DE CERTIFICATION (1 000 000+ DE MATCHS)
  // --------------------------------------------------------------------------
  const halfMatches = Math.floor(opts.matches / 2);
  const otherHalf = opts.matches - halfMatches;
  console.log(`\n[CAMPAGNE DE CERTIFICATION] Lancement de ${opts.matches.toLocaleString('fr-FR')} matchs (${halfMatches.toLocaleString('fr-FR')} Championnat 6 Decks + ${otherHalf.toLocaleString('fr-FR')} Open-Meta 732 Cartes)...`);

  const t0 = performance.now();
  const finalCards = serializeCatalogForWorkers(rawCatalog, overrides);

  const [startersRes, openPoolRes] = await Promise.all([
    runParallelBatch({
      mode: 'starters', totalGames: halfMatches, threads: opts.threads,
      cards: finalCards, starterDecks: starterDecksIdx, engineCfg, seedOffset: 900
    }),
    runParallelBatch({
      mode: 'open_pool', totalGames: otherHalf, threads: opts.threads,
      cards: finalCards, starterDecks: starterDecksIdx, engineCfg, seedOffset: 901
    })
  ]);

  const totalRes = mergeResults(startersRes, openPoolRes);
  const elapsedSec = (performance.now() - t0) / 1000;
  const speed = Math.round(totalRes.games / Math.max(0.01, elapsedSec));

  const regWinRate = Number(((100 * totalRes.regWins) / Math.max(1, totalRes.regWins + totalRes.desWins)).toFixed(2));
  const desWinRate = Number((100 - regWinRate).toFixed(2));
  const p1WinRate = Number(((100 * totalRes.p1Wins) / Math.max(1, totalRes.p1Wins + totalRes.p2Wins)).toFixed(2));
  const p2WinRate = Number((100 - p1WinRate).toFixed(2));
  const avgRounds = Number((totalRes.rounds / totalRes.games).toFixed(2));
  const manaEff = Number(((100 * totalRes.manaSpent) / Math.max(1, totalRes.manaAvail)).toFixed(1));
  const lowShare = Number(((100 * totalRes.lowPlayed) / Math.max(1, totalRes.lowPlayed + totalRes.highPlayed)).toFixed(1));

  console.log('\n==================================================================================');
  console.log(`  RÉSULTATS CERTIFIÉS SUR ${totalRes.games.toLocaleString('fr-FR')} MATCHS (${elapsedSec.toFixed(2)}s — ${speed.toLocaleString('fr-FR')} matchs/s)`);
  console.log('==================================================================================');
  console.log(`Parité Globale Factions : 🌱 Régénérateurs = ${regWinRate}% | 🔥 Destroyeurs = ${desWinRate}%`);
  console.log(`Équité Initiative J1/J2 : J1 = ${p1WinRate}% | J2 (${engineCfg.p2BalanceTokens} Jetons, +${engineCfg.p2BonusHp} PV) = ${p2WinRate}%`);
  console.log(`Dynamique Thermodynamique: ${avgRounds} tours moy. | ${manaEff}% Mana utilisé | ${lowShare}% cartes 1-5 Mana`);
  console.log('----------------------------------------------------------------------------------');
  console.log('MATRICE CHAMPIONNAT DES 6 ARCHÉTYPES OFFICIELS (Taux de victoire 🌱 en %) :');

  const colHeaders = desStarters.map((d) => d.id.replace('dest-', '').slice(0, 16).padEnd(18)).join('');
  console.log(`${'Deck Régénérateur'.padEnd(28)}${colHeaders}Moy. 🌱`);
  const matrixJson = {};
  for (let r = 0; r < 3; r += 1) {
    const rDeck = regStarters[r];
    matrixJson[rDeck.id] = {};
    let rowSum = 0;
    let cellsStr = '';
    for (let d = 0; d < 3; d += 1) {
      const dDeck = desStarters[d];
      const pct = Number(((100 * startersRes.matrixWins[r][d]) / Math.max(1, startersRes.matrixGames[r][d])).toFixed(1));
      matrixJson[rDeck.id][dDeck.id] = pct;
      rowSum += pct;
      cellsStr += `${(pct.toFixed(1) + '%').padEnd(18)}`;
    }
    console.log(`${rDeck.id.padEnd(28)}${cellsStr}${(rowSum / 3).toFixed(1)}%`);
  }

  // Audit détaillé des 732 cartes
  const cardTelemetry = rawCatalog.map((raw, i) => {
    const dCnt = totalRes.deckCount[i];
    const pCnt = totalRes.playedCount[i];
    const dWr = dCnt > 0 ? Number(((100 * totalRes.deckWins[i]) / dCnt).toFixed(2)) : 50;
    const pWr = pCnt > 0 ? Number(((100 * totalRes.playedWins[i]) / pCnt).toFixed(2)) : 50;
    const ebWr = Number(((100 * (totalRes.playedWins[i] + 80 * 0.5)) / (pCnt + 80)).toFixed(2));
    return {
      id: raw.id,
      name: raw.name,
      faction: raw.faction,
      type: raw.v2Type,
      cost: finalCards[i].cost,
      atk: finalCards[i].atk,
      hp: finalCards[i].hp,
      deckSamples: dCnt,
      playedSamples: pCnt,
      deckWinRatePct: dWr,
      playedWinRatePct: pWr,
      ebPlayedWinRatePct: ebWr
    };
  });

  const sortedByEb = [...cardTelemetry].sort((a, b) => b.ebPlayedWinRatePct - a.ebPlayedWinRatePct);
  console.log('----------------------------------------------------------------------------------');
  console.log('TOP 5 CARTES LES PLUS PERFORMANTES (Empirical Bayes Winrate sur 1M+) :');
  sortedByEb.slice(0, 5).forEach((c) => {
    console.log(`  [+] ${c.ebPlayedWinRatePct.toFixed(1)}% (${c.playedSamples.toLocaleString()}x jouée) | [${c.cost}M ${c.atk}/${c.hp}] ${c.name} (${c.id})`);
  });
  console.log('TOP 5 CARTES LES PLUS DISCRÈTES :');
  sortedByEb.slice(-5).reverse().forEach((c) => {
    console.log(`  [-] ${c.ebPlayedWinRatePct.toFixed(1)}% (${c.playedSamples.toLocaleString()}x jouée) | [${c.cost}M ${c.atk}/${c.hp}] ${c.name} (${c.id})`);
  });
  console.log('==================================================================================');

  const summaryMeta = {
    date: new Date().toISOString().slice(0, 10),
    totalMatches: totalRes.games,
    speedMatchesPerSec: speed,
    regWinRate,
    desWinRate,
    p1WinRate,
    p2WinRate,
    avgRounds,
    manaEfficiencyPct: manaEff,
    lowCostPlayedPct: lowShare,
    patchedCardsCount: Object.keys(overrides).length,
    matchupMatrix: matrixJson
  };

  const reportPath = path.join(ROOT_DIR, 'scripts', 'balance_report_1m.json');
  fs.writeFileSync(
    reportPath,
    JSON.stringify({ summary: summaryMeta, engineConfig: engineCfg, overrides, cards732: sortedByEb }, null, 2),
    'utf-8'
  );
  console.log(`Rapport JSON complet (732 cartes) écrit dans : scripts/balance_report_1m.json`);

  if (opts.apply) {
    const targetJs = path.join(ROOT_DIR, 'src', 'data', 'balanceOverrides.js');
    const helperFunctionSource = `/**
 * Applique un override sur les stats de base (\`baseStats\`) de manière idempotente
 */
export function applyCardBalanceOverride(card, overrideMap = CARD_BALANCE_OVERRIDES) {
  if (!card || !card.id) return card;
  const baseStats = card.baseStats || {
    manaCost: card.manaCost,
    atk: card.atk,
    hp: card.hp,
    v2Effect: { ...(card.v2Effect || {}) }
  };

  const ov = overrideMap?.[card.id];
  if (!ov) {
    return { ...card, baseStats };
  }

  const nextCost = typeof ov.manaCost === 'number' ? ov.manaCost : baseStats.manaCost;
  const nextAtk = typeof ov.atk === 'number' ? ov.atk : baseStats.atk;
  const nextHp = typeof ov.hp === 'number' ? ov.hp : baseStats.hp;
  const nextEffect = ov.v2Effect ? { ...baseStats.v2Effect, ...ov.v2Effect } : { ...baseStats.v2Effect };

  return {
    ...card,
    baseStats,
    manaCost: nextCost,
    atk: nextAtk,
    hp: nextHp,
    power: card.v2Type === 'spell' ? 0 : Math.max(1, nextAtk + nextHp),
    v2Effect: nextEffect
  };
}
`;

    const newFileContent = [
      '// src/data/balanceOverrides.js',
      `// Mis à jour automatiquement par scripts/rebalance_1m.mjs (${summaryMeta.totalMatches.toLocaleString('fr-FR')} matchs)`,
      '',
      `export const ENGINE_BALANCE_CONFIG = ${JSON.stringify(engineCfg, null, 2)};`,
      '',
      `export const CARD_BALANCE_OVERRIDES = ${JSON.stringify(overrides, null, 2)};`,
      '',
      `export const LAST_1M_REPORT = ${JSON.stringify(summaryMeta, null, 2)};`,
      '',
      helperFunctionSource
    ].join('\n');

    fs.writeFileSync(targetJs, newFileContent, 'utf-8');
    console.log(`Patch appliqué en direct dans : src/data/balanceOverrides.js (${Object.keys(overrides).length} cartes ajustées) !`);
    await import('./sync_doc_counts.mjs');
  }
}

main().catch((err) => {
  console.error('Erreur dans rebalance_1m.mjs :', err);
  process.exit(1);
});