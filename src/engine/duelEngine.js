// src/engine/duelEngine.js
import { AI_OPPONENT_DECK } from '../data/baseDeck';

export const COMBAT_ROWS = ['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy'];

export function createEmptyRows() {
  return {
    biosphere: [],
    matter_energy: [],
    pure_theory: [],
    economy_philosophy: []
  };
}

export function createEmptyAuras() {
  return {
    biosphereBonus: 0, // +2 accordé par un Sort de Purification
    entropyScore: 0,   // Irréversibilité thermodynamique : +4 pts résiduels par Sort de Crise lancé
    shields: {
      biosphere: false,
      matter_energy: false,
      pure_theory: false,
      economy_philosophy: false
    }
  };
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Calcule les scores exacts d'un camp en tenant compte :
 * 1. Des Héros (immunisés à tout : Crises ET boosts passifs de ligne, fidèle au Noosphere Witcher 3)
 * 2. Des Boucliers de ligne (unités shield_row + sorts de bouclier + Donella Meadows reg-meadows)
 * 3. Des Crises Planétaires actives sur chaque ligne non-protégée
 * 4. De l'Intrication Quantique / Effet Rebond (+5 si >= 2 unités sur la ligne)
 * 5. De la Synergie de ligne (+2 par autre unité row_morale sur la ligne)
 * 6. Du Bonus Lucidité Biosphère (+2 aux unités non-Héros Biosphère si un allié purify_boost,
 *    Masson-Delmotte/GIEC ou un sort purify_boost est actif dans ce camp)
 */
export function computeSideScores(sideRows, activeCrises, sideAuras = createEmptyAuras()) {
  const rowTotals = {};
  const rowShielded = {};
  const unitEffectivePowers = {};

  // Vérifie si une unité présente sur N'IMPORTE QUELLE ligne alliée possède purify_boost
  // (ex: Rockström sur biosphere, Manabe/Grothendieck sur pure_theory, Laudato Si'/Fihavanana sur economy_philosophy)
  const hasPurifyBoostUnit = COMBAT_ROWS.some((rk) =>
    (sideRows[rk] || []).some((c) => c.mechanic === 'purify_boost')
  );
  const hasGiecConsensusOnBio = (sideRows.biosphere || []).some(
    (c) => c.mechanic === 'clear_weather'
  );
  const biosphereLucidityBonus =
    (hasPurifyBoostUnit ? 2 : 0) +
    (hasGiecConsensusOnBio ? 2 : 0) +
    (sideAuras?.biosphereBonus || 0);

  COMBAT_ROWS.forEach((rk) => {
    const cards = sideRows[rk] || [];
    const hasUnitShield = cards.some(
      (c) => c.mechanic === 'shield_row' || c.id === 'reg-meadows'
    );
    const hasAuraShield = Boolean(sideAuras?.shields?.[rk]);
    const isShielded = hasUnitShield || hasAuraShield;
    rowShielded[rk] = isShielded;

    const moraleCount = cards.filter((c) => c.mechanic === 'row_morale').length;
    const isCrisisOnRow = Boolean(activeCrises?.[rk]) && !isShielded;

    let sum = 0;
    cards.forEach((card, idx) => {
      const isHero = card.mechanic === 'hero' || card.mechanic === 'purify_boost';
      let p = Number(card.power) || 0;

      if (!isHero) {
        if (isCrisisOnRow) {
          // Capitalisme du Désastre & Externalisation :
          // Les pratiques Destructrices externalisent totalement la Crise qu'elles provoquent (+1 Spéculation de Crise),
          // tandis que les unités Régénératrices non-protégées par un Bouclier tombent à 2 de Force !
          if (card.faction === 'destroyers') {
            p += 1;
          } else {
            p = Math.min(p, 2);
          }
        }
        // Intrication Quantique / Effet Rebond (+5 si au moins un autre allié sur la ligne)
        if (card.mechanic === 'quantum_bond' && cards.length >= 2) {
          p += 5;
        }
        // Synergie de ligne (+2 par autre unité row_morale)
        const otherMorale = card.mechanic === 'row_morale' ? moraleCount - 1 : moraleCount;
        if (otherMorale > 0) {
          p += otherMorale * 2;
        }
        // Bonus Lucidité sur la Biosphère
        if (rk === 'biosphere' && biosphereLucidityBonus > 0) {
          // Masson-Delmotte ne se booste pas elle-même via son propre clear_weather
          const selfGiecOffset = card.mechanic === 'clear_weather' ? 2 : 0;
          p += Math.max(0, biosphereLucidityBonus - selfGiecOffset);
        }
      }

      const key = `${card.uid || card.id}-${idx}`;
      unitEffectivePowers[key] = p;
      sum += p;
    });

    rowTotals[rk] = sum;
  });

  const total =
    COMBAT_ROWS.reduce((acc, rk) => acc + (rowTotals[rk] || 0), 0) +
    (sideAuras?.entropyScore || 0);
  return { rowTotals, total, unitEffectivePowers, rowShielded };
}

/**
 * Initialise un nouveau duel équilibré (10 cartes en main + réserve pour les cartes de pioche)
 */
export function createInitialMatchState(allCards, playerFaction = 'regenerators') {
  const playerPool = allCards.filter((c) => (c.faction || 'regenerators') === playerFaction);
  const sourcePlayer = playerPool.length >= 12 ? playerPool : allCards;

  const opponentFaction = playerFaction === 'regenerators' ? 'destroyers' : 'regenerators';
  const aiPool = allCards.filter((c) => c.faction === opponentFaction);
  const sourceAi = aiPool.length >= 12 ? aiPool : AI_OPPONENT_DECK;

  // Tirage équilibré type Mulligan Noosphere : garantit au moins 8 unités (max 2 Sorts planetary_boundary) en main de départ
  const drawBalancedTen = (pool, prefix) => {
    const shuffled = shuffleArray(pool).map((c, idx) => ({
      ...c,
      power: Number(c.power) || 0,
      uid: `${prefix}-${idx}-${c.id}`
    }));
    const hand = [];
    const reserve = [];
    let spellCount = 0;

    shuffled.forEach((card) => {
      const isSpell = card.row === 'planetary_boundary';
      if (hand.length < 10 && (!isSpell || spellCount < 2)) {
        hand.push(card);
        if (isSpell) spellCount += 1;
      } else {
        reserve.push(card);
      }
    });
    return { hand, reserve };
  };

  const pDraw = drawBalancedTen(sourcePlayer, 'p');
  const aDraw = drawBalancedTen(sourceAi, 'ai');

  return {
    round: 1,
    playerLives: 2,
    aiLives: 2,
    playerPassed: false,
    aiPassed: false,
    turn: 'player',
    matchWinner: null,
    playerHand: pDraw.hand,
    playerReserve: pDraw.reserve,
    aiHand: aDraw.hand,
    aiReserve: aDraw.reserve,
    playerRows: createEmptyRows(),
    aiRows: createEmptyRows(),
    playerAuras: createEmptyAuras(),
    aiAuras: createEmptyAuras(),
    activeCrises: {
      biosphere: false,
      matter_energy: false,
      pure_theory: false,
      economy_philosophy: false
    },
    lastEvent: null, // Sert à déclencher les animations sur le plateau (deploy, scorch, crisis, purify)
    logs: [
      'Manche 1 engagée ! Gérez vos 10 cartes avec sobriété : aucune repioche automatique entre les manches.'
    ]
  };
}

/**
 * Applique une carte (Unité ou Sort) de façon pure et déterministe
 */
export function applyCardEffect(state, actor, card) {
  const next = {
    ...state,
    playerRows: {
      biosphere: [...state.playerRows.biosphere],
      matter_energy: [...state.playerRows.matter_energy],
      pure_theory: [...state.playerRows.pure_theory],
      economy_philosophy: [...state.playerRows.economy_philosophy]
    },
    aiRows: {
      biosphere: [...state.aiRows.biosphere],
      matter_energy: [...state.aiRows.matter_energy],
      pure_theory: [...state.aiRows.pure_theory],
      economy_philosophy: [...state.aiRows.economy_philosophy]
    },
    playerAuras: {
      biosphereBonus: state.playerAuras?.biosphereBonus || 0,
      entropyScore: state.playerAuras?.entropyScore || 0,
      shields: { ...(state.playerAuras?.shields || {}) }
    },
    aiAuras: {
      biosphereBonus: state.aiAuras?.biosphereBonus || 0,
      entropyScore: state.aiAuras?.entropyScore || 0,
      shields: { ...(state.aiAuras?.shields || {}) }
    },
    activeCrises: { ...state.activeCrises },
    playerHand: [...state.playerHand],
    playerReserve: [...state.playerReserve],
    aiHand: [...state.aiHand],
    aiReserve: [...(state.aiReserve || [])],
    logs: [...state.logs]
  };

  const isPlayer = actor === 'player';
  const actorName = isPlayer ? 'Vous jouez' : 'La Coalition joue';
  const ownAuras = isPlayer ? next.playerAuras : next.aiAuras;
  const effectNotes = [];
  let eventType = 'deploy';

  // 1. Retirer la carte de la main
  if (isPlayer) {
    next.playerHand = next.playerHand.filter((c) => c.uid !== card.uid);
  } else {
    next.aiHand = next.aiHand.filter((c) => c.uid !== card.uid);
  }

  // 2. Déployer sur la ligne si c'est une unité
  const isBoundarySpell = card.row === 'planetary_boundary';
  if (!isBoundarySpell) {
    const targetSide = isPlayer ? next.playerRows : next.aiRows;
    const rowKey = COMBAT_ROWS.includes(card.row) ? card.row : 'biosphere';
    targetSide[rowKey] = [...targetSide[rowKey], card];
  }

  // Helper de pioche symétrique (Joueur & IA)
  const triggerDraw = () => {
    if (isPlayer && next.playerReserve.length > 0) {
      const drawn = next.playerReserve[0];
      next.playerReserve = next.playerReserve.slice(1);
      next.playerHand.push(drawn);
      effectNotes.push(`Pioche « ${drawn.name} »`);
    } else if (!isPlayer && next.aiReserve.length > 0) {
      const drawn = next.aiReserve[0];
      next.aiReserve = next.aiReserve.slice(1);
      next.aiHand.push(drawn);
      effectNotes.push('Pioche +1 carte de réserve');
    }
  };

  // 3. Résolution exacte de la mécanique principale + effets secondaires de certains Sorts
  switch (card.mechanic) {
    case 'crisis_biosphere':
      next.activeCrises.biosphere = true;
      if (isBoundarySpell) ownAuras.entropyScore = (ownAuras.entropyScore || 0) + 4;
      eventType = 'crisis';
      effectNotes.push('Crise Biosphère active (+4 Choc Irréversible)');
      break;
    case 'crisis_matter':
      next.activeCrises.matter_energy = true;
      if (isBoundarySpell) ownAuras.entropyScore = (ownAuras.entropyScore || 0) + 4;
      eventType = 'crisis';
      effectNotes.push('Crise Matière & Énergie active (+4 Choc Irréversible)');
      break;
    case 'crisis_theory':
      next.activeCrises.pure_theory = true;
      if (isBoundarySpell) ownAuras.entropyScore = (ownAuras.entropyScore || 0) + 4;
      eventType = 'crisis';
      effectNotes.push('Brouillard Théorie Pure actif (+4 Choc Irréversible)');
      break;
    case 'crisis_economy':
      next.activeCrises.economy_philosophy = true;
      if (isBoundarySpell) ownAuras.entropyScore = (ownAuras.entropyScore || 0) + 4;
      eventType = 'crisis';
      effectNotes.push('Crise Éco & Philo active (+4 Choc Irréversible)');
      break;
    case 'clear_weather':
      next.activeCrises = {
        biosphere: false,
        matter_energy: false,
        pure_theory: false,
        economy_philosophy: false
      };
      eventType = 'purify';
      effectNotes.push('Crises Planétaires dissipées');
      // Cas spécifique du Sort Protocole de Montréal : dissipe + pioche 1 carte
      if (card.id === 'reg-spell-montreal') {
        triggerDraw();
      }
      break;
    case 'purify_boost':
      next.activeCrises = {
        biosphere: false,
        matter_energy: false,
        pure_theory: false,
        economy_philosophy: false
      };
      if (isBoundarySpell) {
        ownAuras.biosphereBonus += 2;
      }
      eventType = 'purify';
      effectNotes.push('Crises dissipées et +2 Force sur Biosphère');
      break;
    case 'draw_one':
      triggerDraw();
      // Cas spécifique Sort Sobriété Numérique (phys-spl-02) ou Donella Meadows : protège aussi Théorie Pure
      if (card.id === 'phys-spl-02' || card.id === 'reg-meadows') {
        ownAuras.shields.pure_theory = true;
        effectNotes.push('Bouclier actif sur Théorie Pure');
      }
      break;
    case 'shield_row':
      if (isBoundarySpell) {
        ownAuras.shields.biosphere = true;
      }
      effectNotes.push(`Bouclier actif sur ${card.row}`);
      break;
    case 'scorch_max': {
      // Calcul sur la FORCE EFFECTIVE actuelle du camp adverse !
      const oppRows = isPlayer ? next.aiRows : next.playerRows;
      const oppAuras = isPlayer ? next.aiAuras : next.playerAuras;
      const oppScores = computeSideScores(oppRows, next.activeCrises, oppAuras);

      let maxEffective = 8; // Seuil >= 9 requis
      COMBAT_ROWS.forEach((rk) => {
        (oppRows[rk] || []).forEach((u, idx) => {
          const uHero = u.mechanic === 'hero' || u.mechanic === 'purify_boost';
          const eff = oppScores.unitEffectivePowers[`${u.uid || u.id}-${idx}`] ?? Number(u.power);
          if (!uHero && eff > maxEffective) {
            maxEffective = eff;
          }
        });
      });

      if (maxEffective >= 9) {
        let removedCard = null;
        for (const rk of COMBAT_ROWS) {
          const list = oppRows[rk] || [];
          const targetIdx = list.findIndex((u, idx) => {
            const uHero = u.mechanic === 'hero' || u.mechanic === 'purify_boost';
            const eff = oppScores.unitEffectivePowers[`${u.uid || u.id}-${idx}`] ?? Number(u.power);
            return !uHero && eff === maxEffective;
          });
          if (targetIdx !== -1) {
            removedCard = list[targetIdx];
            oppRows[rk].splice(targetIdx, 1);
            break;
          }
        }
        if (removedCard) {
          eventType = 'scorch';
          effectNotes.push(`Loi physique : « ${removedCard.name} » (${maxEffective}) éliminé !`);
        }
      }
      break;
    }
    default:
      break;
  }

  next.lastEvent = {
    type: eventType,
    actor,
    cardId: card.id,
    cardUid: card.uid,
    cardName: card.name,
    timestamp: Date.now()
  };

  const suffix = effectNotes.length > 0 ? ` → ${effectNotes.join(' • ')}` : '';
  next.logs = [`${actorName} « ${card.name} »${suffix}`, ...next.logs].slice(0, 12);
  return next;
}

/**
 * Clôture une manche, décrémente les gemmes et nettoie le plateau (et les auras de manche)
 */
export function resolveRoundEnd(state) {
  const pScore = computeSideScores(state.playerRows, state.activeCrises, state.playerAuras).total;
  const aScore = computeSideScores(state.aiRows, state.activeCrises, state.aiAuras).total;

  let pLives = state.playerLives;
  let aLives = state.aiLives;
  let roundMsg = '';

  if (pScore > aScore) {
    aLives -= 1;
    roundMsg = `🏆 Manche ${state.round} remportée (${pScore} à ${aScore}) !`;
  } else if (aScore > pScore) {
    pLives -= 1;
    roundMsg = `⚠️ Manche ${state.round} prise par la Coalition (${aScore} à ${pScore}).`;
  } else {
    pLives -= 1;
    aLives -= 1;
    roundMsg = `⚖️ Égalité parfaite (${pScore} - ${aScore}) : chaque camp perd 1 gemme.`;
  }

  let matchWinner = null;
  if (pLives <= 0 && aLives <= 0) matchWinner = 'draw';
  else if (aLives <= 0) matchWinner = 'player';
  else if (pLives <= 0) matchWinner = 'ai';

  const nextPlayerEmpty = !matchWinner && state.playerHand.length === 0;
  const nextAiEmpty = !matchWinner && state.aiHand.length === 0;

  const baseNextState = {
    ...state,
    round: matchWinner ? state.round : state.round + 1,
    playerLives: Math.max(0, pLives),
    aiLives: Math.max(0, aLives),
    playerPassed: nextPlayerEmpty,
    aiPassed: nextAiEmpty,
    turn: nextPlayerEmpty && !nextAiEmpty ? 'ai' : 'player',
    matchWinner,
    playerRows: matchWinner ? state.playerRows : createEmptyRows(),
    aiRows: matchWinner ? state.aiRows : createEmptyRows(),
    playerAuras: matchWinner ? state.playerAuras : createEmptyAuras(),
    aiAuras: matchWinner ? state.aiAuras : createEmptyAuras(),
    activeCrises: matchWinner
      ? state.activeCrises
      : { biosphere: false, matter_energy: false, pure_theory: false, economy_philosophy: false },
    logs: [roundMsg, ...state.logs].slice(0, 12)
  };

  // Edge case ultime : les deux mains sont vides à l'entame de la manche décisive -> résolution instantanée 0-0
  if (!matchWinner && nextPlayerEmpty && nextAiEmpty) {
    return resolveRoundEnd(baseNextState);
  }
  // Si seul le joueur est à 0 carte en début de nouvelle manche, l'IA joue immédiatement son tour pour finir
  if (!matchWinner && nextPlayerEmpty && !nextAiEmpty) {
    return stepAiTurn(baseNextState);
  }
  return baseNextState;
}

/**
 * IA Tactique par Évaluation de Gain Marginal :
 * Simule l'effet réel de chaque carte (Sorts de Crise, Rupture Scorch, Intrication, Unités)
 */
export function chooseBestAiCard(state) {
  const baseP = computeSideScores(state.playerRows, state.activeCrises, state.playerAuras).total;
  const baseA = computeSideScores(state.aiRows, state.activeCrises, state.aiAuras).total;
  const currentDiff = baseA - baseP;

  const evaluated = state.aiHand.map((card) => {
    const sim = applyCardEffect(state, 'ai', card);
    const simP = computeSideScores(sim.playerRows, sim.activeCrises, sim.playerAuras).total;
    const simA = computeSideScores(sim.aiRows, sim.activeCrises, sim.aiAuras).total;
    const newDiff = simA - simP;
    const swing = newDiff - currentDiff;
    return { card, swing, simA, simP };
  });

  // Si le joueur a déjà passé, l'IA cherche la PLUS PETITE carte qui suffit à passer devant (sobriété IA)
  if (state.playerPassed) {
    const winningMoves = evaluated
      .filter((m) => m.simA > m.simP)
      .sort((a, b) => a.swing - b.swing);
    if (winningMoves.length > 0) return winningMoves[0].card;
  }

  // Trie par impact net décroissant ; évite de gaspiller un Sort de Crise si son swing est <= 0
  evaluated.sort((a, b) => b.swing - a.swing);
  const viableMoves = evaluated.filter(
    (m) => !(m.card.row === 'planetary_boundary' && m.swing <= 0)
  );
  const pool = viableMoves.length > 0 ? viableMoves : evaluated;

  if (pool.length >= 2 && pool[0].swing - pool[1].swing <= 2) {
    return Math.random() < 0.65 ? pool[0].card : pool[1].card;
  }
  return pool[0]?.card || state.aiHand[0];
}

export function stepAiTurn(incomingState) {
  if (incomingState.matchWinner) return incomingState;

  const pScore = computeSideScores(
    incomingState.playerRows,
    incomingState.activeCrises,
    incomingState.playerAuras
  ).total;
  const aScore = computeSideScores(
    incomingState.aiRows,
    incomingState.activeCrises,
    incomingState.aiAuras
  ).total;

  const shouldPass =
    incomingState.aiHand.length === 0 ||
    (incomingState.playerPassed && aScore > pScore) ||
    (incomingState.round === 1 && aScore - pScore >= 18 && incomingState.aiHand.length <= 6) ||
    (incomingState.round === 1 && pScore - aScore >= 24 && incomingState.aiLives === 2);

  if (shouldPass) {
    const passedState = {
      ...incomingState,
      aiPassed: true,
      logs: ['La Coalition passe son tour pour préserver ses réserves.', ...incomingState.logs].slice(0, 12)
    };
    if (passedState.playerPassed) {
      return resolveRoundEnd(passedState);
    }
    return { ...passedState, turn: 'player' };
  }

  const chosen = chooseBestAiCard(incomingState);
  // Si la seule carte restante est un Sort de Crise à impact nul ou négatif, l'IA passe au lieu de se saboter
  if (chosen && chosen.row === 'planetary_boundary') {
    const testSim = applyCardEffect(incomingState, 'ai', chosen);
    const simP = computeSideScores(testSim.playerRows, testSim.activeCrises, testSim.playerAuras).total;
    const simA = computeSideScores(testSim.aiRows, testSim.activeCrises, testSim.aiAuras).total;
    if (simA - simP <= aScore - pScore) {
      const passedState = {
        ...incomingState,
        aiPassed: true,
        logs: ['La Coalition retient ses crises et passe la manche.', ...incomingState.logs].slice(0, 12)
      };
      return passedState.playerPassed ? resolveRoundEnd(passedState) : { ...passedState, turn: 'player' };
    }
  }
  if (incomingState.playerPassed && incomingState.aiLives === 2 && pScore - aScore > 20) {
    const passedState = {
      ...incomingState,
      aiPassed: true,
      logs: ['La Coalition concède la manche pour garder ses cartes.', ...incomingState.logs].slice(0, 12)
    };
    return resolveRoundEnd(passedState);
  }

  const afterAi = applyCardEffect(incomingState, 'ai', chosen);

  if (afterAi.playerPassed) {
    const newP = computeSideScores(afterAi.playerRows, afterAi.activeCrises, afterAi.playerAuras).total;
    const newA = computeSideScores(afterAi.aiRows, afterAi.activeCrises, afterAi.aiAuras).total;
    if (newA > newP || afterAi.aiHand.length === 0) {
      afterAi.aiPassed = true;
      return resolveRoundEnd(afterAi);
    }
    return stepAiTurn(afterAi);
  }

  return { ...afterAi, turn: 'player' };
}