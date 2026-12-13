// src/engine/duelEngine.js
import { ALL_V2_CARDS, V2_CARDS_BY_ID, adaptCardToV2 } from '../data/v2CardAdapter';
import { STARTER_DECKS_30, autoCompleteDeck30 } from '../data/starterDecks30';
import { ENGINE_BALANCE_CONFIG } from '../data/balanceOverrides';

export const MAX_HP_V2 = 30;
export const MAX_MANA_V2 = 10;
export const MANA_PER_TURN_V2 = 2;
export const DRAW_PER_TURN_V2 = 2;
export const MAX_HAND_SIZE_V2 = 9;
export const MAX_FRONT_UNITS_V2 = 6;
export const MAX_COMMONS_V2 = 3;

// Exports legacy conservés pour éviter toute rupture d'import transitoire
export const COMBAT_ROWS = ['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy'];
export function computeSideScores() {
  return { rowTotals: {}, total: 0, unitEffectivePowers: {}, rowShielded: {} };
}

let uidSeq = 1;
function nextUid(prefix = 'ent') {
  uidSeq += 1;
  return `${prefix}-${uidSeq}`;
}

export function shuffleArray(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cloneSide(side) {
  return {
    ...side,
    deck: [...side.deck],
    hand: [...side.hand],
    frontRow: side.frontRow.map((u) => ({ ...u, keywords: [...u.keywords] })),
    commonsRow: side.commonsRow.map((c) => ({ ...c, keywords: [...c.keywords] })),
    archives: [...side.archives],
    exile: [...side.exile]
  };
}

function cloneGameState(state) {
  return {
    ...state,
    player: cloneSide(state.player),
    ai: cloneSide(state.ai),
    logs: [...state.logs]
  };
}

function pushLog(state, msg) {
  state.logs = [msg, ...state.logs].slice(0, 18);
}

// ============================================================================
// 1. CALCUL DES AURAS & COÛTS EFFECTIFS
// ============================================================================

export function getSideAuraAtkBonus(side) {
  const raw = side.commonsRow.reduce((sum, c) => sum + (Number(c.card.v2Effect?.auraAllyAtk) || 0), 0);
  return Math.min(ENGINE_BALANCE_CONFIG.maxAuraAtkBonus ?? 2, raw);
}

export function getEffectiveUnitAtk(unit, side) {
  return Math.max(0, (Number(unit.atk) || 0) + getSideAuraAtkBonus(side));
}

export function getEffectiveCardCost(side, card) {
  const base = Number(card.manaCost) || 1;
  if (base < 5) return base;
  const discount = Math.min(
    ENGINE_BALANCE_CONFIG.maxDiscount5Plus ?? 2,
    side.commonsRow.reduce((sum, c) => sum + (Number(c.card.v2Effect?.auraDiscount5Plus) || 0), 0)
  );
  return Math.max(1, base - discount);
}

export function canPlayCardNow(state, actorKey, card) {
  const side = state[actorKey];
  if (!side || state.turn !== actorKey || state.matchWinner) return false;
  const cost = getEffectiveCardCost(side, card);
  if (cost > side.mana) return false;
  const tp = card.v2Type || 'unit';
  if (tp === 'unit' && side.frontRow.length >= MAX_FRONT_UNITS_V2) return false;
  if (tp === 'common' && side.commonsRow.length >= MAX_COMMONS_V2) return false;
  return true;
}

// ============================================================================
// 2. INITIALISATION D'UN DUEL 30 CARTES vs 30 CARTES
// ============================================================================

function resolveDeckCards(deckIds, fallbackFaction, catalogMap) {
  let ids = Array.isArray(deckIds) && deckIds.length === 30 ? deckIds : null;
  if (!ids) {
    const starter = STARTER_DECKS_30.find((d) => d.faction === fallbackFaction);
    ids = starter ? starter.cardIds : autoCompleteDeck30([], fallbackFaction, ALL_V2_CARDS);
  }
  return ids
    .map((cid, idx) => {
      const base = catalogMap[cid] || ALL_V2_CARDS[idx % ALL_V2_CARDS.length];
      return {
        ...base,
        uid: nextUid(`card-${fallbackFaction.slice(0, 3)}`)
      };
    });
}

function drawCardsMut(side, count, actorLabel, state) {
  for (let i = 0; i < count; i += 1) {
    if (side.deck.length === 0) {
      side.fatigue += 1;
      side.hp -= side.fatigue;
      pushLog(state, `⚠️ Fatigue thermodynamique ! ${actorLabel} subit -${side.fatigue} PV.`);
      state.lastEvent = { type: 'fatigue', actor: side.key, amount: side.fatigue, timestamp: Date.now() };
    } else {
      const card = side.deck.pop();
      if (side.hand.length < MAX_HAND_SIZE_V2) {
        side.hand.push(card);
      } else {
        side.archives.push(card);
        pushLog(state, `🔥 Main pleine (9) : « ${card.name} » part aux Archives.`);
      }
    }
  }
}

function autoMulliganHeavyMut(side, rng = Math.random) {
  const heavy = side.hand.filter((c) => (c.manaCost || 1) >= 6);
  if (heavy.length === 0 || side.deck.length === 0) return;
  side.hand = side.hand.filter((c) => (c.manaCost || 1) < 6);
  side.deck.unshift(...heavy);
  side.deck = shuffleArray(side.deck, rng);
  for (let i = 0; i < heavy.length && side.deck.length > 0; i += 1) {
    side.hand.push(side.deck.pop());
  }
}

export function createInitialMatchState(allCards = ALL_V2_CARDS, options = {}) {
  const opts = typeof options === 'string' ? { playerFaction: options } : options;
  const playerFaction = opts.playerFaction === 'destroyers' ? 'destroyers' : 'regenerators';
  const aiFaction = opts.aiFaction || (playerFaction === 'regenerators' ? 'destroyers' : 'regenerators');
  const rng = opts.rng || Math.random;

  const catalogMap = { ...V2_CARDS_BY_ID };
  if (Array.isArray(allCards)) {
    allCards.forEach((raw) => {
      if (raw && raw.id && !catalogMap[raw.id]) {
        catalogMap[raw.id] = adaptCardToV2(raw);
      }
    });
  }

  const pDeck = shuffleArray(resolveDeckCards(opts.playerDeckIds, playerFaction, catalogMap), rng);
  const aDeck = shuffleArray(resolveDeckCards(opts.aiDeckIds, aiFaction, catalogMap), rng);

  const firstActor = opts.firstActor || (rng() < 0.5 ? 'player' : 'ai');

  const p2HpBonus = ENGINE_BALANCE_CONFIG.p2BonusHp || 0;
  const p2Tokens = ENGINE_BALANCE_CONFIG.p2BalanceTokens ?? 2;
  const makeSide = (key, faction, deck, isSecond) => ({
    key,
    faction,
    hp: MAX_HP_V2 + (isSecond ? p2HpBonus : 0),
    maxHp: MAX_HP_V2 + (isSecond ? p2HpBonus : 0),
    mana: 0,
    maxMana: 0,
    balanceTokens: isSecond ? p2Tokens : 0,
    usedTokenThisTurn: false,
    hasBalanceToken: isSecond && p2Tokens > 0,
    canManualMulligan: key === 'player',
    fatigue: 0,
    deck,
    hand: [],
    frontRow: [],
    commonsRow: [],
    archives: [],
    exile: [],
    playedLowCostThisTurn: false,
    unitDiedThisTurn: false,
    stats: {
      totalManaAvailable: 0,
      totalManaSpent: 0,
      lowCostPlayed: 0,
      highCostPlayed: 0,
      exilesCount: 0
    }
  });

  const state = {
    version: '2.0',
    round: 1,
    turn: firstActor,
    firstActor,
    matchWinner: null,
    player: makeSide('player', playerFaction, pDeck, firstActor !== 'player'),
    ai: makeSide('ai', aiFaction, aDeck, firstActor !== 'ai'),
    lastEvent: null,
    logs: []
  };

  // Mains initiales : 4 cartes pour le 1er joueur, 5 cartes + Jeton d'Équilibre pour le 2e
  const pStartCount = firstActor === 'player' ? 4 : 5;
  const aStartCount = firstActor === 'ai' ? 4 : 5;
  for (let i = 0; i < pStartCount; i += 1) state.player.hand.push(state.player.deck.pop());
  for (let i = 0; i < aStartCount; i += 1) state.ai.hand.push(state.ai.deck.pop());

  autoMulliganHeavyMut(state.player, rng);
  autoMulliganHeavyMut(state.ai, rng);

  // Démarre immédiatement le Tour 1 du premier joueur (+2 Mana, 1 carte piochée au Tour 1)
  startActorTurnMut(state, firstActor);
  pushLog(
    state,
    firstActor === 'player'
      ? '⚡ Duel engagé (30 PV, Deck 30) ! Vous avez l’initiative (2 Mana).'
      : '⚡ Duel engagé ! L’adversaire commence ; vous recevez 5 cartes + le Jeton d’Équilibre (+1 Mana).'
  );

  return state;
}

/** Permet au joueur de relancer sa main initiale une fois au Tour 1 avant de jouer */
export function mulliganOpeningHand(prevState) {
  if (!prevState || !prevState.player.canManualMulligan || prevState.matchWinner) return prevState;
  const state = cloneGameState(prevState);
  const p = state.player;
  const count = p.hand.length;
  p.deck.unshift(...p.hand);
  p.hand = [];
  p.deck = shuffleArray(p.deck);
  for (let i = 0; i < count && p.deck.length > 0; i += 1) {
    p.hand.push(p.deck.pop());
  }
  autoMulliganHeavyMut(p);
  p.canManualMulligan = false;
  pushLog(state, '🔄 Mulligan effectué : nouvelle main initiale piochée !');
  return state;
}

// ============================================================================
// 3. DÉBUT DE TOUR, JETON D'ÉQUILIBRE & VÉRIFICATION DE VICTOIRE
// ============================================================================

function checkWinnerMut(state) {
  if (state.player.hp <= 0 && state.ai.hp <= 0) {
    state.matchWinner = 'draw';
  } else if (state.ai.hp <= 0) {
    state.matchWinner = 'player';
  } else if (state.player.hp <= 0) {
    state.matchWinner = 'ai';
  }
}

function startActorTurnMut(state, actorKey) {
  const side = state[actorKey];
  state.turn = actorKey;
  side.maxMana = Math.min(MAX_MANA_V2, side.maxMana + MANA_PER_TURN_V2);
  side.mana = side.maxMana;
  side.stats.totalManaAvailable += side.mana;
  side.playedLowCostThisTurn = false;
  side.unitDiedThisTurn = false;

  side.frontRow.forEach((u) => {
    u.ready = true;
    u.canAttackHero = true;
    u.attacksLeft = 1;
    u.justDeployed = false;
  });
  side.commonsRow.forEach((c) => {
    c.justDeployed = false;
  });

  side.usedTokenThisTurn = false;
  side.hasBalanceToken = (side.balanceTokens || 0) > 0;

  const drawCount =
    state.round === 1
      ? actorKey === state.firstActor
        ? (ENGINE_BALANCE_CONFIG.p1Round1Draw ?? 0)
        : (ENGINE_BALANCE_CONFIG.p2Round1Draw ?? 1)
      : DRAW_PER_TURN_V2;
  if (drawCount > 0) {
    const label = actorKey === 'player' ? 'Vous' : 'L’Adversaire';
    drawCardsMut(side, drawCount, label, state);
  }
  checkWinnerMut(state);
}

export function useBalanceToken(prevState, actorKey = 'player') {
  if (!prevState || prevState.turn !== actorKey || prevState.matchWinner) return prevState;
  const side = prevState[actorKey];
  if (!side.hasBalanceToken || (side.balanceTokens || 0) <= 0 || side.usedTokenThisTurn) return prevState;

  const state = cloneGameState(prevState);
  const s = state[actorKey];
  s.balanceTokens = Math.max(0, (s.balanceTokens || 1) - 1);
  s.usedTokenThisTurn = true;
  s.hasBalanceToken = false;
  s.mana += 1;
  s.stats.totalManaAvailable += 1;
  s.canManualMulligan = false;
  state.lastEvent = { type: 'balance_token', actor: actorKey, timestamp: Date.now() };
  pushLog(state, `${actorKey === 'player' ? '🪙 Vous activez' : '🪙 L’adversaire active'} le Jeton d’Équilibre (+1 Mana ce tour) !`);
  return state;
}

// ============================================================================
// 4. POSE DE CARTES (UNITÉS, COMMUNS, SORTS & 9 MOTS-CLÉS)
// ============================================================================

function damageBoardEntityMut(entity, dmg, ownerSide, otherSide) {
  if (dmg <= 0) return false;
  if (entity.shieldActive) {
    entity.shieldActive = false;
    return false;
  }
  entity.hp -= dmg;
  if (entity.hp <= 0) {
    const fIdx = ownerSide.frontRow.findIndex((u) => u.uid === entity.uid);
    if (fIdx !== -1) {
      ownerSide.frontRow.splice(fIdx, 1);
      ownerSide.unitDiedThisTurn = true;
      otherSide.unitDiedThisTurn = true;
    } else {
      const cIdx = ownerSide.commonsRow.findIndex((c) => c.uid === entity.uid);
      if (cIdx !== -1) ownerSide.commonsRow.splice(cIdx, 1);
    }
    ownerSide.archives.push(entity.card);
    return true;
  }
  return false;
}

function summonUnitMut(side, cardTemplate, isToken = false) {
  if (side.frontRow.length >= MAX_FRONT_UNITS_V2) return null;
  const kws = cardTemplate.keywords || [];
  const hasUrgence = kws.includes('urgence');
  const unit = {
    uid: nextUid(isToken ? 'tok' : 'unit'),
    card: cardTemplate,
    atk: Number(cardTemplate.atk) || 0,
    hp: Number(cardTemplate.hp) || 1,
    maxHp: Number(cardTemplate.hp) || 1,
    keywords: [...kws],
    shieldActive: kws.includes('bouclier'),
    ready: hasUrgence,
    canAttackHero: false,
    attacksLeft: 1,
    justDeployed: true,
    isToken
  };
  side.frontRow.push(unit);
  return unit;
}

function resolveExileMut(actorSide, enemySide, mode, preferredTargetUid, notes, state) {
  let target = null;
  const allEnemy = [...enemySide.frontRow, ...enemySide.commonsRow];

  if (preferredTargetUid) {
    const candidate = allEnemy.find((e) => e.uid === preferredTargetUid);
    if (candidate) {
      if (mode === 'strongest') target = candidate;
      else if (mode === 'gardien_or_common' && (candidate.keywords.includes('gardien') || enemySide.commonsRow.includes(candidate))) {
        target = candidate;
      } else if (mode === 'common_or_small' && (enemySide.commonsRow.includes(candidate) || getEffectiveUnitAtk(candidate, enemySide) <= 3)) {
        target = candidate;
      }
    }
  }

  if (!target) {
    if (mode === 'common_or_small') {
      if (enemySide.commonsRow.length > 0) {
        target = [...enemySide.commonsRow].sort((a, b) => (b.card.manaCost || 0) - (a.card.manaCost || 0))[0];
      } else {
        const smalls = enemySide.frontRow.filter((u) => getEffectiveUnitAtk(u, enemySide) <= 3);
        if (smalls.length > 0) {
          target = smalls.sort((a, b) => (b.card.manaCost || 0) - (a.card.manaCost || 0))[0];
        }
      }
    } else if (mode === 'gardien_or_common') {
      const gardiens = enemySide.frontRow.filter((u) => u.keywords.includes('gardien'));
      if (gardiens.length > 0) {
        target = gardiens.sort((a, b) => (b.hp + b.atk) - (a.hp + a.atk))[0];
      } else if (enemySide.commonsRow.length > 0) {
        target = [...enemySide.commonsRow].sort((a, b) => (b.card.manaCost || 0) - (a.card.manaCost || 0))[0];
      }
    } else if (mode === 'strongest' && allEnemy.length > 0) {
      target = allEnemy.sort(
        (a, b) => ((b.card.manaCost || 0) * 2 + b.atk + b.hp) - ((a.card.manaCost || 0) * 2 + a.atk + a.hp)
      )[0];
    }
  }

  if (target) {
    enemySide.frontRow = enemySide.frontRow.filter((u) => u.uid !== target.uid);
    enemySide.commonsRow = enemySide.commonsRow.filter((c) => c.uid !== target.uid);
    enemySide.exile.push(target.card);
    actorSide.stats.exilesCount += 1;
    notes.push(`Exil de « ${target.card.name} »`);
    state.lastEvent = { type: 'exile', actor: actorSide.key, cardId: target.card.id, timestamp: Date.now() };
  }
}

export function playCardFromHand(prevState, actorKey, cardUid, optionalTargetUid = null) {
  if (!prevState || prevState.turn !== actorKey || prevState.matchWinner) return prevState;
  const side0 = prevState[actorKey];
  const card = side0.hand.find((c) => c.uid === cardUid);
  if (!card || !canPlayCardNow(prevState, actorKey, card)) return prevState;

  const state = cloneGameState(prevState);
  const actor = state[actorKey];
  const enemyKey = actorKey === 'player' ? 'ai' : 'player';
  const enemy = state[enemyKey];
  const cost = getEffectiveCardCost(actor, card);
  const wasElanReady = actor.playedLowCostThisTurn;

  actor.canManualMulligan = false;
  actor.hand = actor.hand.filter((c) => c.uid !== cardUid);
  actor.mana -= cost;
  actor.stats.totalManaSpent += cost;
  if ((card.manaCost || 1) <= 2) actor.playedLowCostThisTurn = true;
  if ((card.manaCost || 1) <= 5) actor.stats.lowCostPlayed += 1;
  else actor.stats.highCostPlayed += 1;

  const tp = card.v2Type || 'unit';
  let deployedEntity = null;
  let eventType = tp === 'common' ? 'deploy_common' : tp === 'spell' ? 'spell' : 'summon_unit';

  if (tp === 'unit') {
    deployedEntity = summonUnitMut(actor, card, false);
  } else if (tp === 'common') {
    deployedEntity = {
      uid: nextUid('com'),
      card,
      atk: 0,
      hp: Math.max(2, Number(card.hp) || 3),
      maxHp: Math.max(2, Number(card.hp) || 3),
      keywords: [...(card.keywords || [])],
      shieldActive: false,
      ready: false,
      attacksLeft: 0,
      justDeployed: true
    };
    actor.commonsRow.push(deployedEntity);
  } else {
    actor.archives.push(card);
  }

  const eff = card.v2Effect || {};
  const notes = [];

  if (eff.selfDmg) {
    actor.hp -= eff.selfDmg;
    notes.push(`Externalité -${eff.selfDmg} PV`);
    eventType = 'externality';
  }
  if (eff.healHero) {
    actor.hp = Math.min(actor.maxHp, actor.hp + eff.healHero);
    notes.push(`+${eff.healHero} PV`);
  }
  if (eff.dmgEnemyHero) {
    enemy.hp -= eff.dmgEnemyHero;
    notes.push(`-${eff.dmgEnemyHero} PV adverses`);
  }
  if (eff.draw) {
    drawCardsMut(actor, eff.draw, actorKey === 'player' ? 'Vous' : 'L’Adversaire', state);
    notes.push(`Pioche +${eff.draw}`);
  }
  if (eff.exileMode) {
    resolveExileMut(actor, enemy, eff.exileMode, optionalTargetUid, notes, state);
    eventType = 'exile';
  }
  if (eff.singleTargetDmg && enemy.frontRow.length > 0) {
    let target = optionalTargetUid ? enemy.frontRow.find((u) => u.uid === optionalTargetUid) : null;
    if (!target) {
      const killable = enemy.frontRow.filter((u) => u.hp <= eff.singleTargetDmg && !u.shieldActive);
      const pool = killable.length > 0 ? killable : enemy.frontRow;
      target = [...pool].sort((a, b) => getEffectiveUnitAtk(b, enemy) - getEffectiveUnitAtk(a, enemy))[0];
    }
    if (target) {
      damageBoardEntityMut(target, eff.singleTargetDmg, enemy, actor);
      notes.push(`${eff.singleTargetDmg} dégâts sur « ${target.card.name} »`);
    }
  }
  if (eff.aoeEnemyUnits) {
    [...enemy.frontRow].forEach((u) => damageBoardEntityMut(u, eff.aoeEnemyUnits, enemy, actor));
    notes.push(`${eff.aoeEnemyUnits} dégâts à la ligne ennemie`);
  }
  if (eff.aoeAllUnits) {
    [...enemy.frontRow].forEach((u) => damageBoardEntityMut(u, eff.aoeAllUnits, enemy, actor));
    [...actor.frontRow].forEach((u) => damageBoardEntityMut(u, eff.aoeAllUnits, actor, enemy));
    notes.push(`${eff.aoeAllUnits} dégâts à toutes les unités`);
  }
  if (eff.buffAlliesAtk || eff.buffAlliesHp) {
    actor.frontRow.forEach((u) => {
      u.atk += eff.buffAlliesAtk || 0;
      u.hp += eff.buffAlliesHp || 0;
      u.maxHp += eff.buffAlliesHp || 0;
    });
    notes.push(`Alliés +${eff.buffAlliesAtk || 0}/+${eff.buffAlliesHp || 0}`);
  }
  if (eff.recycleMaxCost) {
    const candidates = actor.archives.filter((c) => (c.manaCost || 1) <= eff.recycleMaxCost && c.uid !== card.uid);
    if (candidates.length > 0 && actor.hand.length < MAX_HAND_SIZE_V2) {
      candidates.sort((a, b) => (b.manaCost || 0) - (a.manaCost || 0));
      const picked = candidates[0];
      const idx = actor.archives.indexOf(picked);
      if (idx !== -1) actor.archives.splice(idx, 1);
      actor.hand.push({ ...picked, uid: nextUid('rec') });
      notes.push(`Recycle « ${picked.name} »`);
      eventType = 'recycle';
    }
  }
  if (Array.isArray(eff.summonToken) && actor.frontRow.length < MAX_FRONT_UNITS_V2) {
    const [tName, tAtk, tHp, tKws] = eff.summonToken;
    summonUnitMut(
      actor,
      {
        id: `tok-${tName.toLowerCase().replace(/\s+/g, '-')}`,
        name: tName,
        faction: actor.faction,
        v2Type: 'unit',
        cardType: 'unit',
        row: card.row || 'biosphere',
        holoStyle: card.holoStyle || 'emerald-earth',
        emblem: card.emblem || 'biosphere',
        manaCost: 1,
        atk: tAtk,
        hp: tHp,
        keywords: tKws || [],
        abilityName: 'Unité Invoquée',
        abilityEffect: (tKws || []).join(', ') || 'Soutien de terrain.'
      },
      true
    );
    notes.push(`Invoque ${tName} (${tAtk}/${tHp})`);
  }

  // Élan Quotidien
  if (wasElanReady) {
    if (eff.elanBuffAlly && actor.frontRow.length > 0) {
      const others = actor.frontRow.filter((u) => !deployedEntity || u.uid !== deployedEntity.uid);
      const ally = (others.length > 0 ? others : actor.frontRow).sort((a, b) => b.atk - a.atk)[0];
      if (ally) {
        ally.atk += eff.elanBuffAlly[0];
        ally.hp += eff.elanBuffAlly[1];
        ally.maxHp += eff.elanBuffAlly[1];
        notes.push(`Élan : +${eff.elanBuffAlly[0]}/+${eff.elanBuffAlly[1]} sur « ${ally.card.name} »`);
      }
    }
    if (eff.elanHealHero) {
      actor.hp = Math.min(actor.maxHp, actor.hp + eff.elanHealHero);
      notes.push(`Élan : +${eff.elanHealHero} PV`);
    }
    if (eff.elanDraw) {
      drawCardsMut(actor, eff.elanDraw, actorKey === 'player' ? 'Vous' : 'L’Adversaire', state);
      notes.push(`Élan : Pioche +${eff.elanDraw}`);
    }
    if (eff.elanDmgHero) {
      enemy.hp -= eff.elanDmgHero;
      notes.push(`Élan : -${eff.elanDmgHero} PV adverses`);
    }
  }

  // Capacités Légendaires & Mythiques Signatures
  if (eff.special === 'curie_double_4') {
    [...enemy.frontRow]
      .sort((a, b) => getEffectiveUnitAtk(b, enemy) - getEffectiveUnitAtk(a, enemy))
      .slice(0, 2)
      .forEach((t) => damageBoardEntityMut(t, 4, enemy, actor));
    notes.push('Radium : 4 dégâts à 2 ennemis');
  } else if (eff.special === 'lhuillier_double_3') {
    [...enemy.frontRow]
      .sort((a, b) => getEffectiveUnitAtk(b, enemy) - getEffectiveUnitAtk(a, enemy))
      .slice(0, 2)
      .forEach((t) => damageBoardEntityMut(t, 3, enemy, actor));
    notes.push('Laser : 3 dégâts à 2 ennemis');
  } else if (eff.special === 'nash_equilibrium') {
    enemy.frontRow.forEach((u) => {
      u.atk = Math.min(u.atk, 3);
    });
    notes.push('Équilibre de Nash : ATK ennemie plafonnée à 3');
  }

  if (!state.lastEvent || state.lastEvent.type !== 'exile') {
    state.lastEvent = {
      type: eventType,
      actor: actorKey,
      cardId: card.id,
      cardUid: deployedEntity?.uid || card.uid,
      cardName: card.name,
      timestamp: Date.now()
    };
  }

  const actorVerb = actorKey === 'player' ? '🌱 Vous jouez' : '🔥 Adversaire joue';
  pushLog(state, `${actorVerb} « ${card.name} » (${cost}M)${notes.length ? ' → ' + notes.join(' • ') : ''}`);
  checkWinnerMut(state);
  return state;
}

// ============================================================================
// 5. SYSTÈME DE COMBAT DIRECT (FRONT, COMMUNS, GARDIEN, INITIATIVE, BOUCLIER)
// ============================================================================

export function getValidAttackTargets(state, actorKey, attackerUid) {
  const empty = { canAttack: false, mustHitGuardian: false, unitUids: [], commonUids: [], canHitHero: false };
  if (!state || state.turn !== actorKey || state.matchWinner) return empty;
  const actor = state[actorKey];
  const enemy = state[actorKey === 'player' ? 'ai' : 'player'];
  const att = actor.frontRow.find((u) => u.uid === attackerUid);
  if (!att || !att.ready || att.attacksLeft <= 0 || getEffectiveUnitAtk(att, actor) <= 0) return empty;

  const guardians = enemy.frontRow.filter((u) => u.keywords.includes('gardien'));
  if (guardians.length > 0) {
    return {
      canAttack: true,
      mustHitGuardian: true,
      unitUids: guardians.map((g) => g.uid),
      commonUids: [],
      canHitHero: false
    };
  }

  return {
    canAttack: true,
    mustHitGuardian: false,
    unitUids: enemy.frontRow.map((u) => u.uid),
    commonUids: enemy.commonsRow.map((c) => c.uid),
    canHitHero: Boolean(att.canAttackHero)
  };
}

export function executeUnitAttack(prevState, actorKey, attackerUid, targetType, targetUid = null) {
  const valid = getValidAttackTargets(prevState, actorKey, attackerUid);
  if (!valid.canAttack) return prevState;
  if (targetType === 'hero' && !valid.canHitHero) return prevState;
  if (targetType === 'unit' && !valid.unitUids.includes(targetUid)) return prevState;
  if (targetType === 'common' && !valid.commonUids.includes(targetUid)) return prevState;

  const state = cloneGameState(prevState);
  const actor = state[actorKey];
  const enemy = state[actorKey === 'player' ? 'ai' : 'player'];
  const att = actor.frontRow.find((u) => u.uid === attackerUid);
  if (!att) return prevState;

  actor.canManualMulligan = false;
  att.attacksLeft = 0;
  att.ready = false;
  const attDmg = getEffectiveUnitAtk(att, actor);

  if (targetType === 'hero') {
    enemy.hp -= attDmg;
    state.lastEvent = { type: 'attack_hero', actor: actorKey, attackerUid, amount: attDmg, timestamp: Date.now() };
    pushLog(state, `⚔️ « ${att.card.name} » frappe le Héros adverse pour ${attDmg} dégâts !`);
  } else if (targetType === 'common') {
    const com = enemy.commonsRow.find((c) => c.uid === targetUid);
    if (com) {
      const destroyed = damageBoardEntityMut(com, attDmg, enemy, actor);
      state.lastEvent = { type: 'attack_unit', actor: actorKey, attackerUid, targetUid, timestamp: Date.now() };
      pushLog(
        state,
        `🔨 « ${att.card.name} » sabote le Commun « ${com.card.name} » (-${attDmg})${destroyed ? ' → Démantelé !' : ''}`
      );
    }
  } else if (targetType === 'unit') {
    const dfd = enemy.frontRow.find((u) => u.uid === targetUid);
    if (dfd) {
      const dfdDmg = getEffectiveUnitAtk(dfd, enemy);
      const hadShield = dfd.shieldActive || att.shieldActive;

      if (att.keywords.includes('initiative')) {
        const killed = damageBoardEntityMut(dfd, attDmg, enemy, actor);
        if (!killed && dfdDmg > 0) {
          damageBoardEntityMut(att, dfdDmg, actor, enemy);
        }
        state.lastEvent = { type: hadShield ? 'shield_break' : 'first_strike', actor: actorKey, attackerUid, targetUid, timestamp: Date.now() };
        pushLog(
          state,
          `⚡ Initiative ! « ${att.card.name} » (${attDmg}) frappe « ${dfd.card.name} »${killed ? ' sans subir de riposte !' : '.'}`
        );
      } else {
        damageBoardEntityMut(dfd, attDmg, enemy, actor);
        if (dfdDmg > 0) {
          damageBoardEntityMut(att, dfdDmg, actor, enemy);
        }
        state.lastEvent = { type: hadShield ? 'shield_break' : 'attack_unit', actor: actorKey, attackerUid, targetUid, timestamp: Date.now() };
        pushLog(state, `⚔️ « ${att.card.name} » (${attDmg}) affronte « ${dfd.card.name} » (${dfdDmg}).`);
      }
    }
  }

  checkWinnerMut(state);
  return state;
}

// ============================================================================
// 6. FIN DE TOUR (AURAS DES COMMUNS & PASSAGE DE MAIN)
// ============================================================================

export function endActorTurn(prevState, actorKey = prevState?.turn) {
  if (!prevState || prevState.turn !== actorKey || prevState.matchWinner) return prevState;
  const state = cloneGameState(prevState);
  const actor = state[actorKey];
  const enemyKey = actorKey === 'player' ? 'ai' : 'player';
  const enemy = state[enemyKey];

  actor.canManualMulligan = false;
  const permanents = [...actor.frontRow, ...actor.commonsRow];

  permanents.forEach((ent) => {
    const eff = ent.card.v2Effect || {};
    if (eff.eotHealHero) {
      actor.hp = Math.min(actor.maxHp, actor.hp + eff.eotHealHero);
    }
    if (eff.eotHealUnits) {
      actor.frontRow.forEach((u) => {
        u.hp = Math.min(u.maxHp, u.hp + eff.eotHealUnits);
      });
    }
    if (eff.eotDmgEnemyHero) {
      enemy.hp -= eff.eotDmgEnemyHero;
    }
    if (eff.eotDmgBothHeroes) {
      enemy.hp -= eff.eotDmgBothHeroes;
      actor.hp -= eff.eotDmgBothHeroes;
    }
    if (eff.eotDmgSmallEnemies) {
      [...enemy.frontRow].forEach((u) => {
        if ((u.card.manaCost || 1) <= 2) {
          damageBoardEntityMut(u, eff.eotDmgSmallEnemies, enemy, actor);
        }
      });
    }
    if (eff.eotSummonBot && actor.frontRow.length < MAX_FRONT_UNITS_V2) {
      summonUnitMut(
        actor,
        {
          id: 'tok-viral-bot',
          name: 'Bot Viral',
          faction: actor.faction,
          v2Type: 'unit',
          cardType: 'unit',
          row: 'pure_theory',
          holoStyle: 'crimson-crisis',
          emblem: 'photons',
          manaCost: 1,
          atk: 2,
          hp: 1,
          keywords: []
        },
        true
      );
    }
    if (eff.eotDrawIfDeath && actor.unitDiedThisTurn) {
      drawCardsMut(actor, 1, actorKey === 'player' ? 'Vous' : 'L’Adversaire', state);
    }

    // Usure douce d'1 point de Durabilité par tour sur les Communs
    if (actor.commonsRow.some((c) => c.uid === ent.uid)) {
      ent.hp -= 1;
      if (ent.hp <= 0) {
        actor.commonsRow = actor.commonsRow.filter((c) => c.uid !== ent.uid);
        actor.archives.push(ent.card);
      }
    }
  });

  checkWinnerMut(state);
  if (state.matchWinner) return state;

  // Si les deux joueurs ont joué ce round, on incrémente le numéro de round
  if (actorKey !== state.firstActor) {
    state.round += 1;
  }

  startActorTurnMut(state, enemyKey);
  return state;
}

// ============================================================================
// 7. IA TACTIQUE PAS-À-PAS (POUR ARÈNE ANIMÉE & MONTE CARLO NAVIGATEUR)
// ============================================================================

export function stepAiSingleAction(prevState, actorKey = 'ai') {
  if (!prevState || prevState.matchWinner || prevState.turn !== actorKey) {
    return { state: prevState, done: true };
  }
  const actor = prevState[actorKey];
  const enemy = prevState[actorKey === 'player' ? 'ai' : 'player'];

  // 1) Chercher une carte jouable en main (ou déblocable avec le Jeton d'Équilibre)
  const availMana = actor.mana + (actor.hasBalanceToken ? 1 : 0);
  const candidates = actor.hand.filter((c) => {
    const cost = getEffectiveCardCost(actor, c);
    if (cost > availMana) return false;
    const tp = c.v2Type || 'unit';
    if (tp === 'unit' && actor.frontRow.length >= MAX_FRONT_UNITS_V2) return false;
    if (tp === 'common' && actor.commonsRow.length >= MAX_COMMONS_V2) return false;
    if ((c.v2Effect?.selfDmg || 0) >= actor.hp) return false;
    return true;
  });

  if (candidates.length > 0) {
    const hasElanPayoff = actor.hand.some((c) => (c.keywords || []).includes('elan') && (c.manaCost || 1) >= 2);
    const scoreCard = (c) => {
      const eff = c.v2Effect || {};
      let s = (c.manaCost || 1) * 2.1;
      if (hasElanPayoff && !actor.playedLowCostThisTurn && (c.manaCost || 1) <= 2 && !(c.keywords || []).includes('elan')) {
        s += 9;
      }
      if (eff.aoeEnemyUnits || eff.aoeAllUnits) {
        s += enemy.frontRow.length * 3 - (eff.aoeAllUnits ? actor.frontRow.length * 2.2 : 0);
        if (enemy.frontRow.length <= 1) s -= 9;
      }
      if (eff.exileMode) {
        s += enemy.frontRow.length + enemy.commonsRow.length > 0 ? 4.5 : -10;
      }
      if (eff.singleTargetDmg) {
        s += enemy.frontRow.length > 0 ? 3.5 : (eff.draw ? -4 : -14);
      }
      if ((c.v2Type || 'unit') === 'unit' && actor.frontRow.length === 0) {
        s += 4.0;
      }
      if (eff.draw && actor.hand.length + eff.draw > MAX_HAND_SIZE_V2 + 1) {
        s -= 5.0;
      }
      if (eff.selfDmg) {
        s -= eff.selfDmg * (actor.hp <= 14 ? 3.0 : 0.9);
      }
      if (actor.hp <= 14 && (eff.healHero || (c.keywords || []).includes('gardien'))) {
        s += 5.5;
      }
      return s;
    };

    candidates.sort((a, b) => scoreCard(b) - scoreCard(a));
    const best = candidates[0];
    if (scoreCard(best) > -3) {
      let working = prevState;
      if (getEffectiveCardCost(actor, best) > actor.mana && actor.hasBalanceToken) {
        working = useBalanceToken(working, actorKey);
      }
      const afterPlay = playCardFromHand(working, actorKey, best.uid);
      return { state: afterPlay, done: Boolean(afterPlay.matchWinner) };
    }
  }

  // 2) Exécuter une attaque avec la meilleure unité prête (Initiative d'abord)
  const readyUnits = actor.frontRow
    .filter((u) => u.ready && u.attacksLeft > 0 && getEffectiveUnitAtk(u, actor) > 0)
    .sort((a, b) => {
      const aInit = a.keywords.includes('initiative') ? 1 : 0;
      const bInit = b.keywords.includes('initiative') ? 1 : 0;
      return bInit - aInit || getEffectiveUnitAtk(b, actor) - getEffectiveUnitAtk(a, actor);
    });

  for (const att of readyUnits) {
    const valid = getValidAttackTargets(prevState, actorKey, att.uid);
    if (!valid.canAttack) continue;
    const attPower = getEffectiveUnitAtk(att, actor);

    if (valid.mustHitGuardian) {
      const guards = enemy.frontRow.filter((u) => valid.unitUids.includes(u.uid));
      const killable = guards.filter((g) => g.hp <= attPower && !g.shieldActive);
      const target = (killable.length ? killable : guards).sort((a, b) => a.hp - b.hp)[0];
      if (target) {
        const afterAtt = executeUnitAttack(prevState, actorKey, att.uid, 'unit', target.uid);
        return { state: afterAtt, done: Boolean(afterAtt.matchWinner) };
      }
    }

    // Létal disponible sur le Héros ennemi ?
    const totalHeroBurst = readyUnits
      .filter((u) => u.canAttackHero)
      .reduce((sum, u) => sum + getEffectiveUnitAtk(u, actor), 0);
    if (valid.canHitHero && totalHeroBurst >= enemy.hp) {
      const afterHero = executeUnitAttack(prevState, actorKey, att.uid, 'hero');
      return { state: afterHero, done: Boolean(afterHero.matchWinner) };
    }

    // Trade avantageux sur une unité ennemie ?
    const enemyUnits = enemy.frontRow.filter((u) => valid.unitUids.includes(u.uid));
    const goodTrades = enemyUnits.filter((df) => {
      const dfAtk = getEffectiveUnitAtk(df, enemy);
      const kills = df.hp <= attPower && !df.shieldActive;
      const survives = (att.keywords.includes('initiative') && kills) || att.shieldActive || att.hp > dfAtk;
      return (kills && survives) || (kills && dfAtk >= attPower + 1) || !valid.canHitHero;
    });

    if (goodTrades.length > 0) {
      goodTrades.sort((a, b) => getEffectiveUnitAtk(b, enemy) - getEffectiveUnitAtk(a, enemy));
      const afterTrade = executeUnitAttack(prevState, actorKey, att.uid, 'unit', goodTrades[0].uid);
      return { state: afterTrade, done: Boolean(afterTrade.matchWinner) };
    }

    // Saboter un Commun adverse si l'unité a Urgence (ne peut pas viser le Héros) ou si le Commun est fragile
    if (valid.commonUids.length > 0 && (!valid.canHitHero || enemy.commonsRow.some((c) => c.hp <= attPower))) {
      const coms = enemy.commonsRow
        .filter((c) => valid.commonUids.includes(c.uid))
        .sort((a, b) => (b.card.manaCost || 0) - (a.card.manaCost || 0));
      const afterCom = executeUnitAttack(prevState, actorKey, att.uid, 'common', coms[0].uid);
      return { state: afterCom, done: Boolean(afterCom.matchWinner) };
    }

    if (valid.canHitHero) {
      const afterFace = executeUnitAttack(prevState, actorKey, att.uid, 'hero');
      return { state: afterFace, done: Boolean(afterFace.matchWinner) };
    }
  }

  // 3) Plus aucune action : fin du tour IA
  const ended = endActorTurn(prevState, actorKey);
  return { state: ended, done: true };
}

export function stepAiTurn(prevState) {
  let curr = prevState;
  let guard = 0;
  while (curr && !curr.matchWinner && curr.turn === 'ai' && guard < 24) {
    const res = stepAiSingleAction(curr, 'ai');
    curr = res.state;
    guard += 1;
    if (res.done) break;
  }
  return curr;
}

// Alias rétrocompatibles
export function applyCardEffect(state, actor, card) {
  return playCardFromHand(state, actor, card?.uid);
}
export function resolveRoundEnd(state) {
  return endActorTurn(state, state?.turn || 'player');
}