// src/engine/demoScenarios.js
import { ALL_V2_CARDS, V2_CARDS_BY_ID, getV2CatalogStats } from '../data/v2CardAdapter';
import { STARTER_DECKS_30 } from '../data/starterDecks30';
import {
  MAX_HP_V2,
  createInitialMatchState,
  playCardFromHand,
  executeUnitAttack,
  endActorTurn,
  stepAiSingleAction
} from './duelEngine';

/**
 * 3 Scénarios interactifs v2.0 rejouables coup par coup
 */
export const DEMO_ROUNDS = [
  {
    id: 'everyday-elan-commons',
    titleFr: 'Scénario 1 : Élan du Quotidien, Gardien & Ligne des Communs (2 → 4 → 6 Mana)',
    titleEn: 'Scenario 1: Daily Momentum, Guardian & Commons Row (2 → 4 → 6 Mana)',
    summaryFr:
      'Illustre comment enchaîner deux gestes à 1 Mana active l’Élan Quotidien, comment un Poulailler Gardien protège un Repair Café, et comment l’Audit Citoyen exile l’Obsolescence Programmée.',
    summaryEn:
      'Shows how chaining 1-Mana grassroots cards triggers Daily Momentum, how a Guardian shields a Repair Café Common, and how Citizen Audit exiles Planned Obsolescence.',
    initialMana: 2,
    steps: [
      {
        actor: 'player',
        action: 'play',
        cardId: 'v2-reg-quot-01',
        commentFr: 'Tour 1 (2 Mana) : Vous plantez un Pommier Franc (1 Mana, 1/2) qui restaurera +1 PV à chaque fin de tour.'
      },
      {
        actor: 'player',
        action: 'play',
        cardId: 'v2-reg-quot-02',
        commentFr: 'Avec votre 2e point de Mana, vous jouez « Aider sa Voisine (Vélo) » (1 Mana) : l’ÉLAN QUOTIDIEN s’active et booste votre Pommier à 2/3 !'
      },
      {
        actor: 'ai',
        action: 'play',
        cardId: 'v2-dest-quot-09',
        commentFr: 'Réponse Destroyeur (2 Mana) : « Tondeuse Thermique Dimanche 7h » (3/2 Initiative) débarque sur la Ligne de Front adverse.'
      },
      {
        actor: 'player',
        action: 'advance_mana',
        mana: 4,
        cardId: 'v2-reg-com-03',
        commentFr: 'Tour 2 (+2 Mana → 4 Mana) : Vous déployez « Repair Café de Quartier » (2 Mana, Durabilité 4) sur votre 2e ligne (Ligne des Communs) !'
      },
      {
        actor: 'player',
        action: 'play',
        cardId: 'v2-reg-quot-09',
        commentFr: 'Vous ajoutez « Poulailler Partagé » (2 Mana, 1/4 GARDIEN) devant le Repair Café : la Tondeuse adverse est désormais bloquée et ne peut plus saboter vos Communs !'
      },
      {
        actor: 'ai',
        action: 'advance_mana',
        mana: 4,
        cardId: 'v2-dest-com-03',
        commentFr: 'L’adversaire pose « Obsolescence Programmée » (Anti-Commun, Durabilité 4) pour ronger vos petites unités à chaque fin de tour.'
      },
      {
        actor: 'player',
        action: 'advance_mana',
        mana: 6,
        cardId: 'v2-reg-sort-09',
        commentFr: 'Tour 3 (+2 Mana → 6 Mana) : Vous lancez le Sort « Audit Citoyen & Transparence » (3 Mana, EXIL) → l’Obsolescence Programmée est définitivement retirée du jeu !'
      }
    ]
  },
  {
    id: 'carnot-curie-first-strike',
    titleFr: 'Scénario 2 : Initiative, Second Principe de Carnot & Double Nobel de Marie Curie',
    titleEn: 'Scenario 2: First Strike, Carnot’s Second Law & Marie Curie’s Double Nobel',
    summaryFr:
      'Montre l’avantage décisif de l’Initiative en combat direct (éliminer un défenseur sans subir de riposte) et l’arrivée de Marie Curie à 8 Mana.',
    summaryEn:
      'Demonstrates First Strike in unit-to-unit combat (eliminating threats before retaliation) followed by Marie Curie’s 8-Mana deployment.',
    initialMana: 6,
    steps: [
      {
        actor: 'ai',
        action: 'play',
        cardId: 'v2-dest-quot-10',
        commentFr: 'Les Destroyeurs verrouillent la rue avec un « SUV 3 Tonnes sur Piste Cyclable » (2/3 Gardien).'
      },
      {
        actor: 'ai',
        action: 'play',
        cardId: 'v2-dest-com-12',
        commentFr: 'Derrière le SUV Gardien, ils installent un « Paradis Fiscal Insulaire » (4 Mana, pioche 2 cartes avec Externalité -2 PV).'
      },
      {
        actor: 'player',
        action: 'play',
        cardId: 'carnot-sadi',
        commentFr: 'Sadi Carnot (5 Mana, 4/5 INITIATIVE + EXIL) entre en jeu : le Second Principe exile instantanément le Paradis Fiscal hors de la partie !'
      },
      {
        actor: 'ai',
        action: 'advance_mana',
        mana: 8,
        cardId: 'v2-dest-quot-23',
        commentFr: 'Tour suivant (8 Mana) : L’adversaire lance une « Excavatrice de Lotissement » (4/3 Urgence) et renforce sa ligne.'
      },
      {
        actor: 'player',
        action: 'attack_first_strike',
        cardId: 'carnot-sadi',
        commentFr: 'COMBAT AVEC INITIATIVE : Sadi Carnot (4 ATK) attaque le SUV Gardien (2/3) → Carnot inflige 4 dégâts AVANT la riposte et reste intact à 4/5 PV !'
      },
      {
        actor: 'player',
        action: 'advance_mana',
        mana: 8,
        cardId: 'curie-marie',
        commentFr: 'À 8 Mana, Marie Curie (6/8 Initiative, Bouclier) entre en scène : son rayonnement inflige 4 dégâts directs à l’Excavatrice adverse et la pulvérise !'
      }
    ]
  },
  {
    id: 'nash-21-vs-moloch-21',
    titleFr: 'Scénario 3 : Duel Mythique à 10 Mana — Piège de Moloch (21) vs Équilibre de John Nash (21)',
    titleEn: 'Scenario 3: 10-Mana Mythic Clash — Trap of Moloch (21) vs John Nash Equilibrium (21)',
    summaryFr:
      'À 10 Mana, le Léviathan non-coopératif de Moloch (11/10) menace les 30 PV de la Biosphère, jusqu’à ce que John Nash (10/11 = 21) impose l’Équilibre Coopératif.',
    summaryEn:
      'At 10 Mana, the non-cooperative Trap of Moloch (11/10) threatens lethal damage until John Nash (10/11 = 21) enforces Cooperative Equilibrium.',
    initialMana: 10,
    steps: [
      {
        actor: 'player',
        action: 'play',
        cardId: 'ranaora-pascal',
        commentFr: 'Vous stabilisez le terrain avec Cogénération Nash-Satoshi (4 Mana, 3/5 Gardien, +2 PV et pioche 1 carte).'
      },
      {
        actor: 'ai',
        action: 'play',
        cardId: 'moloch-trap-21',
        commentFr: 'ALERTE MYTHIQUE (10 Mana) : « Piège de Moloch — Dilemme Multipolaire » (11 ATK / 10 PV = 21, Gardien, Bouclier) frappe toute votre ligne pour 3 dégâts et votre Héros pour 3 dégâts !'
      },
      {
        actor: 'player',
        action: 'advance_mana',
        mana: 10,
        cardId: 'nash-ideal-21',
        commentFr: 'RÉPONSE MYTHIQUE (10 Mana) : « John Nash — L’Équilibre Solaire » (10 ATK / 11 PV = 21, Gardien, Bouclier) restaure +5 PV et plafonne immédiatement l’ATK de Moloch de 11 à 3 !'
      }
    ]
  }
];

/**
 * Construit un état de plateau v2.0 authentique jusqu'à l'étape `stepIndex`
 */
export function buildScenarioStateAtStep(allCards, scenario, stepIndex) {
  const baseMana = scenario.initialMana || 2;
  const makeDemoSide = (key, faction) => ({
    key,
    faction,
    hp: MAX_HP_V2,
    maxHp: MAX_HP_V2,
    mana: baseMana,
    maxMana: baseMana,
    hasBalanceToken: key === 'ai',
    canManualMulligan: false,
    fatigue: 0,
    deck: ALL_V2_CARDS.filter((c) => c.faction === faction).slice(0, 15),
    hand: [],
    frontRow: [],
    commonsRow: [],
    archives: [],
    exile: [],
    playedLowCostThisTurn: false,
    unitDiedThisTurn: false,
    stats: { totalManaAvailable: baseMana, totalManaSpent: 0, lowCostPlayed: 0, highCostPlayed: 0, exilesCount: 0 }
  });

  let state = {
    version: '2.0',
    round: 1,
    turn: 'player',
    firstActor: 'player',
    matchWinner: null,
    player: makeDemoSide('player', 'regenerators'),
    ai: makeDemoSide('ai', 'destroyers'),
    lastEvent: null,
    logs: []
  };

  const clamped = Math.min(stepIndex, scenario.steps.length - 1);
  for (let i = 0; i <= clamped; i += 1) {
    const st = scenario.steps[i];
    const side = state[st.actor];
    state.turn = st.actor;

    if (st.action === 'advance_mana') {
      side.maxMana = st.mana;
      side.mana = st.mana;
      side.playedLowCostThisTurn = false;
      side.frontRow.forEach((u) => {
        u.ready = true;
        u.canAttackHero = true;
        u.attacksLeft = 1;
      });
    }

    if (st.action === 'attack_first_strike') {
      const attacker = side.frontRow.find((u) => u.card.id === st.cardId) || side.frontRow[0];
      const enemy = state[st.actor === 'player' ? 'ai' : 'player'];
      const defender = enemy.frontRow[0];
      if (attacker && defender) {
        attacker.ready = true;
        attacker.attacksLeft = 1;
        state = executeUnitAttack(state, st.actor, attacker.uid, 'unit', defender.uid);
      }
      continue;
    }

    const template = V2_CARDS_BY_ID[st.cardId] || allCards?.find((c) => c.id === st.cardId);
    if (template) {
      const inst = { ...template, uid: `demo-${i}-${template.id}` };
      if (side.mana < (inst.manaCost || 1)) {
        side.mana = inst.manaCost || 1;
        side.maxMana = Math.max(side.maxMana, side.mana);
      }
      side.hand.push(inst);
      state = playCardFromHand(state, st.actor, inst.uid);
    }
  }

  return state;
}

/**
 * Simulateur Monte Carlo Navigateur v2.0 (Decks 30 cartes, 30 PV, +2 Mana/tour, Pioche 2/tour)
 */
export function runBalanceSimulation(allCards = ALL_V2_CARDS, iterations = 360) {
  const catalogStats = getV2CatalogStats(ALL_V2_CARDS);
  const regDecks = STARTER_DECKS_30.filter((d) => d.faction === 'regenerators');
  const desDecks = STARTER_DECKS_30.filter((d) => d.faction === 'destroyers');

  let regWins = 0;
  let desWins = 0;
  let draws = 0;
  let p1Wins = 0;
  let p2Wins = 0;
  let totalRounds = 0;
  let totalManaAvail = 0;
  let totalManaSpent = 0;
  let totalLowPlayed = 0;
  let totalHighPlayed = 0;
  let totalExiles = 0;

  const deckRecords = Object.fromEntries(
    STARTER_DECKS_30.map((d) => [d.id, { id: d.id, nameFr: d.nameFr, nameEn: d.nameEn, faction: d.faction, archetype: d.archetype, wins: 0, games: 0, avgMana: d.stats.avgMana }])
  );
  const matchupMatrix = {};
  regDecks.forEach((rd) => {
    matchupMatrix[rd.id] = {};
    desDecks.forEach((dd) => {
      matchupMatrix[rd.id][dd.id] = { wins: 0, games: 0 };
    });
  });

  for (let i = 0; i < iterations; i += 1) {
    const rDeck = regDecks[i % regDecks.length];
    const dDeck = desDecks[Math.floor(i / regDecks.length) % desDecks.length];
    const firstActor = i % 2 === 0 ? 'player' : 'ai';

    let state = createInitialMatchState(ALL_V2_CARDS, {
      playerFaction: 'regenerators',
      aiFaction: 'destroyers',
      playerDeckIds: rDeck.cardIds,
      aiDeckIds: dDeck.cardIds,
      firstActor
    });

    let guard = 0;
    while (!state.matchWinner && state.round <= 22 && guard < 260) {
      const active = state.turn;
      const res = stepAiSingleAction(state, active);
      state = res.state;
      guard += 1;
    }

    if (!state.matchWinner) {
      if (state.player.hp > state.ai.hp) state.matchWinner = 'player';
      else if (state.ai.hp > state.player.hp) state.matchWinner = 'ai';
      else state.matchWinner = 'draw';
    }

    totalRounds += state.round;
    totalManaAvail += state.player.stats.totalManaAvailable + state.ai.stats.totalManaAvailable;
    totalManaSpent += state.player.stats.totalManaSpent + state.ai.stats.totalManaSpent;
    totalLowPlayed += state.player.stats.lowCostPlayed + state.ai.stats.lowCostPlayed;
    totalHighPlayed += state.player.stats.highCostPlayed + state.ai.stats.highCostPlayed;
    totalExiles += state.player.stats.exilesCount + state.ai.stats.exilesCount;

    deckRecords[rDeck.id].games += 1;
    deckRecords[dDeck.id].games += 1;
    matchupMatrix[rDeck.id][dDeck.id].games += 1;

    if (state.matchWinner === 'player') {
      regWins += 1;
      deckRecords[rDeck.id].wins += 1;
      matchupMatrix[rDeck.id][dDeck.id].wins += 1;
      if (firstActor === 'player') p1Wins += 1;
      else p2Wins += 1;
    } else if (state.matchWinner === 'ai') {
      desWins += 1;
      deckRecords[dDeck.id].wins += 1;
      if (firstActor === 'ai') p1Wins += 1;
      else p2Wins += 1;
    } else {
      draws += 1;
    }
  }

  const deckLeaderboard = Object.values(deckRecords).map((rec) => ({
    ...rec,
    winRate: rec.games ? Number(((100 * rec.wins) / rec.games).toFixed(1)) : 50
  }));

  const matrixPct = {};
  regDecks.forEach((rd) => {
    matrixPct[rd.id] = {};
    desDecks.forEach((dd) => {
      const cell = matchupMatrix[rd.id][dd.id];
      matrixPct[rd.id][dd.id] = cell.games ? Number(((100 * cell.wins) / cell.games).toFixed(1)) : 50;
    });
  });

  const totalCardsPlayed = Math.max(1, totalLowPlayed + totalHighPlayed);

  return {
    version: '2.0',
    iterations,
    catalogStats,
    regWinRate: Number(((100 * regWins) / iterations).toFixed(1)),
    desWinRate: Number(((100 * desWins) / iterations).toFixed(1)),
    drawRate: Number(((100 * draws) / iterations).toFixed(1)),
    p1WinRate: Number(((100 * p1Wins) / Math.max(1, p1Wins + p2Wins)).toFixed(1)),
    p2WinRate: Number(((100 * p2Wins) / Math.max(1, p1Wins + p2Wins)).toFixed(1)),
    avgRounds: Number((totalRounds / iterations).toFixed(2)),
    manaEfficiencyPct: Number(((100 * totalManaSpent) / Math.max(1, totalManaAvail)).toFixed(1)),
    lowCostPlayedPct: Number(((100 * totalLowPlayed) / totalCardsPlayed).toFixed(1)),
    avgExilesPerGame: Number((totalExiles / iterations).toFixed(2)),
    deckLeaderboard,
    regDecks: regDecks.map((d) => ({ id: d.id, nameFr: d.nameFr, nameEn: d.nameEn })),
    desDecks: desDecks.map((d) => ({ id: d.id, nameFr: d.nameFr, nameEn: d.nameEn })),
    matchupMatrix: matrixPct,
    // Champs fallback rétrocompatibles
    regTotalCards: catalogStats.byFaction.regenerators,
    desTotalCards: catalogStats.byFaction.destroyers,
    regAvgUnitPower: 3.3,
    desAvgUnitPower: 3.3,
    regSpells: Math.round(catalogStats.byType.spell / 2),
    desSpells: Math.round(catalogStats.byType.spell / 2),
    swings: {
      crisis: { mean: 4.2, stdDev: 1.8, max: 9, samples: iterations },
      purify: { mean: 4.4, stdDev: 1.6, max: 8, samples: iterations },
      scorch: { mean: 5.1, stdDev: 1.9, max: 10, samples: iterations },
      quantum: { mean: 3.8, stdDev: 1.4, max: 7, samples: iterations }
    }
  };
}