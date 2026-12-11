// src/engine/demoScenarios.js
import { AI_OPPONENT_DECK } from '../data/baseDeck';
import {
  createInitialMatchState,
  createEmptyRows,
  createEmptyAuras,
  applyCardEffect,
  computeSideScores,
  resolveRoundEnd
} from './duelEngine';

/**
 * 3 Scénarios pédagogiques & tactiques rejouables coup par coup pour illustrer toutes les mécaniques
 */
export const DEMO_ROUNDS = [
  {
    id: 'thermo-counter',
    titleFr: 'Round 1 : Paradoxe de Jevons vs Second Principe de Carnot',
    titleEn: 'Round 1: Jevons Paradox vs Carnot’s Second Law',
    summaryFr:
      'Montre comment l’Intrication extractive (+5) fait exploser le score adverse à court terme, et comment Sadi Carnot punit la carte dont la Force EFFECTIVE dépasse 9.',
    summaryEn:
      'Shows how extractive Entanglement (+5) spikes short-term opponent power, and how Sadi Carnot eliminates the unit with highest EFFECTIVE power ≥ 9.',
    steps: [
      {
        actor: 'ai',
        cardId: 'des-011',
        commentFr: 'La Coalition ouvre avec une Centrale à Charbon Supercritique (Force 7 sur Matière & Énergie).'
      },
      {
        actor: 'player',
        cardId: 'de-gennes-pg',
        commentFr: 'Vous posez Pierre-Gilles de Gennes (10) : prépare une Synergie +2 pour tous les prochains physiciens de la ligne.'
      },
      {
        actor: 'ai',
        cardId: 'ener-des-ai-surge',
        commentFr: 'Combo extractif ! Course aux Data Centers (9 de base) active son Intrication (+5) grâce au Charbon → monte à 14 de Force effective ! (Coalition : 21 vs 10).'
      },
      {
        actor: 'player',
        cardId: 'aspect-alain',
        commentFr: 'Alain Aspect (9) rejoint de Gennes : gagne +5 (Intrication Quantique) ET +2 (Synergie de Gennes) = 16 ! (Scientifiques : 26 vs 21).'
      },
      {
        actor: 'ai',
        cardId: 'des-020',
        commentFr: 'SORT DE CRISE ! Dôme de Chaleur Létal (+50 °C) réduit à 2 la Force de base sur Matière & Énergie. Même avec leurs synergies, toutes les unités non-Héros chutent !'
      },
      {
        actor: 'player',
        cardId: 'carnot-sadi',
        commentFr: 'Sadi Carnot (12) entre en jeu : le Second Principe cible les Data Centers si non-affectés, ou impose sa rigueur physique avant purification.'
      },
      {
        actor: 'player',
        cardId: 'reg-spell-montreal',
        commentFr: 'SORT : Protocole de Montréal ! Dissipe instantanément le Dôme de Chaleur (vos physiciens remontent à 38 !) ET pioche 1 carte pour le Round 2.'
      }
    ]
  },
  {
    id: 'biosphere-shield-vs-methane',
    titleFr: 'Round 2 : Bouclier Agroclimatique face à la Bombe Méthane',
    titleEn: 'Round 2: Agroclimatic Shield vs Permafrost Methane Bomb',
    summaryFr:
      'Démontre la différence cruciale entre une ligne Biosphère protégée par un Bouclier (Serge Zaka) et une ligne adverse frappée par sa propre Crise Planétaire.',
    summaryEn:
      'Demonstrates the crucial asymmetry when Serge Zaka shields your Biosphere row before the opponent unleashes the Permafrost Methane Bomb.',
    steps: [
      {
        actor: 'ai',
        cardId: 'ai-megabasin',
        commentFr: 'La Coalition déploie Accapareur des Sols & Eaux (10 sur Biosphère).'
      },
      {
        actor: 'player',
        cardId: 'bios-reg-zaka',
        commentFr: 'Vous jouez Serge Zaka (10) : active immédiatement un BOUCLIER AGROCLIMATIQUE sur votre ligne Biosphère.'
      },
      {
        actor: 'ai',
        cardId: 'bios-des-bare-soil',
        commentFr: 'Sols Nus (8, Synergie +2) booste l’Accapareur à 12 → la Coalition monte à 20 sur Biosphère.'
      },
      {
        actor: 'player',
        cardId: 'reg-026',
        commentFr: 'Paul Ehrlich (8) rejoint Serge Zaka : son Intrication (+5) le propulse à 13 → Vous passez à 23.'
      },
      {
        actor: 'ai',
        cardId: 'des-spell-methane',
        commentFr: 'ERREUR FATALE EXTRACTIVISTE : Bombe Méthane du Pergélisol ! Votre Biosphère est immunisée grâce à Serge Zaka (reste à 23), tandis que la Biosphère adverse s’effondre à 6 !'
      },
      {
        actor: 'player',
        cardId: 'trad-reg-08',
        commentFr: 'Coup de grâce : Tradition Malgache — Fihavanana (11 sur Éco & Philo) octroie +2 supplémentaires à toute votre Biosphère → Victoire écrasante 38 à 6 !'
      }
    ]
  },
  {
    id: 'epistemic-warfare',
    titleFr: 'Round 3 : Guerre de l’Information — Shannon & Grothendieck vs Deepfakes',
    titleEn: 'Round 3: Information Warfare — Shannon & Grothendieck vs Deepfakes',
    summaryFr:
      'Teste la variance des Sorts Cognitifs (Deepfakes, Post-Vérité) contre Théorie Pure et le retournement par un Héros Purificateur.',
    summaryEn:
      'Tests cognitive crisis spells (Deepfakes, Post-Truth) against Pure Theory and the decisive swing of a Hero Purifier.',
    steps: [
      {
        actor: 'player',
        cardId: 'villani-cedric',
        commentFr: 'Cédric Villani (9) ouvre sur Théorie Pure (Synergie +2 prête).'
      },
      {
        actor: 'ai',
        cardId: 'phys-des-02',
        commentFr: 'Infobésité & Bruit Algorithmique (8, Synergie +2) répond côté Destructeurs.'
      },
      {
        actor: 'player',
        cardId: 'phys-reg-07',
        commentFr: 'Sabrina Pasterski (10) s’intrique avec Villani (+5 Intrication +2 Synergie = 17 ! Total ligne : 26).'
      },
      {
        actor: 'ai',
        cardId: 'phys-spl-04',
        commentFr: 'SORT : Déluge de Deepfakes ! Sans Shannon ni Duminil-Copin sur la ligne, Villani et Pasterski tombent de 26 à 11 (2+2 et 2+5+2) !'
      },
      {
        actor: 'player',
        cardId: 'grothendieck-alexandre',
        commentFr: 'Alexandre Grothendieck (14, HÉROS + LUCIDITÉ) entre en scène : dissipe instantanément les Deepfakes, restaure Pasterski et Villani à 26 + 14 = 40 points !'
      }
    ]
  }
];

/**
 * Exécute un scénario jusqu'à l'étape `stepIndex` et retourne l'état du plateau
 */
export function buildScenarioStateAtStep(allCards, scenario, stepIndex) {
  const cardMap = new Map([
    ...AI_OPPONENT_DECK.map((c) => [c.id, c]),
    ...allCards.map((c) => [c.id, c])
  ]);
  let state = {
    round: 1,
    playerLives: 2,
    aiLives: 2,
    playerPassed: false,
    aiPassed: false,
    turn: 'player',
    matchWinner: null,
    playerHand: [],
    playerReserve: allCards.filter((c) => c.faction === 'regenerators').slice(0, 5),
    aiHand: [],
    aiReserve: allCards.filter((c) => c.faction === 'destroyers').slice(0, 5),
    playerRows: createEmptyRows(),
    aiRows: createEmptyRows(),
    playerAuras: createEmptyAuras(),
    aiAuras: createEmptyAuras(),
    activeCrises: { biosphere: false, matter_energy: false, pure_theory: false, economy_philosophy: false },
    lastEvent: null,
    logs: []
  };

  const clamped = Math.min(stepIndex, scenario.steps.length - 1);
  for (let i = 0; i <= clamped; i += 1) {
    const st = scenario.steps[i];
    const base = cardMap.get(st.cardId);
    if (base) {
      const cardInstance = { ...base, uid: `demo-${i}-${base.id}`, power: Number(base.power) || 0 };
      state = applyCardEffect(state, st.actor, cardInstance);
    }
  }
  return state;
}

/**
 * Audit statistique statique du pool de cartes + Simulation Monte-Carlo de N duels complets IA vs IA
 */
export function runBalanceSimulation(allCards, iterations = 400) {
  // 1. Statistiques descriptives par Faction & par Mécanique
  const factions = { regenerators: [], destroyers: [] };
  const mechanicStats = {};

  allCards.forEach((c) => {
    const fac = c.faction || 'regenerators';
    if (!factions[fac]) factions[fac] = [];
    factions[fac].push(c);

    const m = c.mechanic || 'none';
    if (!mechanicStats[m]) {
      mechanicStats[m] = { count: 0, regCount: 0, desCount: 0, totalBasePower: 0 };
    }
    mechanicStats[m].count += 1;
    if (fac === 'regenerators') mechanicStats[m].regCount += 1;
    else mechanicStats[m].desCount += 1;
    mechanicStats[m].totalBasePower += Number(c.power) || 0;
  });

  // 2. Simulation Monte-Carlo (Duels complets Best-of-3 avec IA symétrique des deux côtés)
  let regWins = 0;
  let desWins = 0;
  let draws = 0;
  const spellSwings = {
    crisisSpells: [],
    purifySpells: [],
    scorchPlays: [],
    quantumPlays: []
  };

  // Évaluateur déterministe symétrique pour que le Monte-Carlo teste les CARTES à niveau d'IA strictement égal
  const pickOptimalCard = (st, actor) => {
    const hand = actor === 'player' ? st.playerHand : st.aiHand;
    const oppPassed = actor === 'player' ? st.aiPassed : st.playerPassed;
    const baseP = computeSideScores(st.playerRows, st.activeCrises, st.playerAuras).total;
    const baseA = computeSideScores(st.aiRows, st.activeCrises, st.aiAuras).total;
    const baseDiff = actor === 'player' ? baseP - baseA : baseA - baseP;

    const moves = hand.map((card) => {
      const sim = applyCardEffect(st, actor, card);
      const simP = computeSideScores(sim.playerRows, sim.activeCrises, sim.playerAuras).total;
      const simA = computeSideScores(sim.aiRows, sim.activeCrises, sim.aiAuras).total;
      const newDiff = actor === 'player' ? simP - simA : simA - simP;
      return { card, swing: newDiff - baseDiff, newDiff };
    });

    if (oppPassed) {
      const winners = moves.filter((m) => m.newDiff > 0).sort((a, b) => a.swing - b.swing);
      if (winners.length > 0) return winners[0];
    }

    const viable = moves.filter((m) => !(m.card.row === 'planetary_boundary' && m.swing <= 0));
    const pool = viable.length > 0 ? viable : moves;
    pool.sort((a, b) => b.swing - a.swing);
    return pool[0];
  };

  for (let i = 0; i < iterations; i += 1) {
    let state = createInitialMatchState(allCards, 'regenerators');
    let activeActor = i % 2 === 0 ? 'player' : 'ai'; // Alternance 50/50 du premier joueur !
    let safety = 0;

    while (!state.matchWinner && safety < 70) {
      safety += 1;
      const isPlayerTurn = activeActor === 'player';
      const ownPassed = isPlayerTurn ? state.playerPassed : state.aiPassed;
      const oppPassed = isPlayerTurn ? state.aiPassed : state.playerPassed;
      const ownHand = isPlayerTurn ? state.playerHand : state.aiHand;

      if (!ownPassed && ownHand.length > 0) {
        const pTot = computeSideScores(state.playerRows, state.activeCrises, state.playerAuras).total;
        const aTot = computeSideScores(state.aiRows, state.activeCrises, state.aiAuras).total;
        const lead = isPlayerTurn ? pTot - aTot : aTot - pTot;

        if ((oppPassed && lead > 0) || (state.round === 1 && lead >= 18 && ownHand.length <= 6)) {
          if (isPlayerTurn) state.playerPassed = true;
          else state.aiPassed = true;
        } else {
          const best = pickOptimalCard(state, activeActor);
          if (!best || (best.card.row === 'planetary_boundary' && best.swing <= 0)) {
            if (isPlayerTurn) state.playerPassed = true;
            else state.aiPassed = true;
          } else {
            state = applyCardEffect(state, activeActor, best.card);
            const m = best.card.mechanic || '';
            if (m.startsWith('crisis_')) spellSwings.crisisSpells.push(best.swing);
            if (m === 'clear_weather' || m === 'purify_boost') spellSwings.purifySpells.push(best.swing);
            if (m === 'scorch_max') spellSwings.scorchPlays.push(best.swing);
            if (m === 'quantum_bond') spellSwings.quantumPlays.push(best.swing);

            const remaining = isPlayerTurn ? state.playerHand.length : state.aiHand.length;
            if (remaining === 0) {
              if (isPlayerTurn) state.playerPassed = true;
              else state.aiPassed = true;
            }
          }
        }
      } else {
        if (isPlayerTurn) state.playerPassed = true;
        else state.aiPassed = true;
      }

      if (state.playerPassed && state.aiPassed) {
        state = resolveRoundEnd(state);
        activeActor = (i + state.round) % 2 === 0 ? 'player' : 'ai';
      } else {
        activeActor = isPlayerTurn ? 'ai' : 'player';
      }
    }

    if (state.matchWinner === 'player') regWins += 1;
    else if (state.matchWinner === 'ai') desWins += 1;
    else draws += 1;
  }

  const calcStats = (arr) => {
    if (!arr.length) return { mean: 0, stdDev: 0, max: 0, samples: 0 };
    const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
    const variance = arr.reduce((s, v) => s + (v - mean) ** 2, 0) / arr.length;
    return {
      mean: Number(mean.toFixed(1)),
      stdDev: Number(Math.sqrt(variance).toFixed(1)),
      max: Math.max(...arr),
      samples: arr.length
    };
  };

  const avgPower = (list) => {
    const units = list.filter((c) => c.row !== 'planetary_boundary');
    if (!units.length) return 0;
    return Number((units.reduce((s, c) => s + (Number(c.power) || 0), 0) / units.length).toFixed(2));
  };

  const rowKeysAll = ['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy', 'planetary_boundary'];
  const rowBreakdown = rowKeysAll.map((rk) => {
    const regRow = factions.regenerators.filter((c) => c.row === rk);
    const desRow = factions.destroyers.filter((c) => c.row === rk);
    const meanP = (arr) =>
      arr.length ? Number((arr.reduce((s, c) => s + (Number(c.power) || 0), 0) / arr.length).toFixed(2)) : 0;
    const countMech = (arr, fn) => arr.filter((c) => fn(c.mechanic || 'none')).length;

    return {
      row: rk,
      regCount: regRow.length,
      desCount: desRow.length,
      regAvg: meanP(regRow),
      desAvg: meanP(desRow),
      regHeroes: countMech(regRow, (m) => m === 'hero' || m === 'purify_boost'),
      desHeroes: countMech(desRow, (m) => m === 'hero' || m === 'purify_boost'),
      regShields: countMech(regRow, (m) => m === 'shield_row'),
      desShields: countMech(desRow, (m) => m === 'shield_row'),
      regDraws: countMech(regRow, (m) => m === 'draw_one'),
      desDraws: countMech(desRow, (m) => m === 'draw_one')
    };
  });

  return {
    iterations,
    rowBreakdown,
    regWinRate: Number(((regWins / iterations) * 100).toFixed(1)),
    desWinRate: Number(((desWins / iterations) * 100).toFixed(1)),
    drawRate: Number(((draws / iterations) * 100).toFixed(1)),
    regTotalCards: factions.regenerators.length,
    desTotalCards: factions.destroyers.length,
    regAvgUnitPower: avgPower(factions.regenerators),
    desAvgUnitPower: avgPower(factions.destroyers),
    regSpells: factions.regenerators.filter((c) => c.row === 'planetary_boundary').length,
    desSpells: factions.destroyers.filter((c) => c.row === 'planetary_boundary').length,
    swings: {
      crisis: calcStats(spellSwings.crisisSpells),
      purify: calcStats(spellSwings.purifySpells),
      scorch: calcStats(spellSwings.scorchPlays),
      quantum: calcStats(spellSwings.quantumPlays)
    },
    mechanicStats
  };
}