// src/data/starterDecks30.js
import { ALL_V2_CARDS, V2_CARDS_BY_ID } from './v2CardAdapter';

export const DECK_SIZE_V2 = 30;
export const MAX_COPIES_STANDARD = 2;
export const MAX_COPIES_LEGENDARY = 1; // S'applique aux cartes 'legendary' et 'mythic'

export const TARGET_MANA_CURVE_30 = {
  1: 6,
  2: 7,
  3: 6,
  4: 4,
  5: 3,
  6: 1,
  7: 1,
  8: 1,
  9: 0,
  10: 1
};

export function getMaxCopiesForCard(card) {
  if (!card) return 0;
  return card.rarity === 'legendary' || card.rarity === 'mythic'
    ? MAX_COPIES_LEGENDARY
    : MAX_COPIES_STANDARD;
}

export function autoCompleteDeck30(seedCardIds = [], faction = 'regenerators', catalog = ALL_V2_CARDS) {
  const normalizedFac = faction === 'destroyers' ? 'destroyers' : 'regenerators';
  const pool = catalog.filter((c) => c.faction === normalizedFac);
  const byId = Object.fromEntries(pool.map((c) => [c.id, c]));
  const counts = {};
  const deck = [];

  const canAdd = (card) => {
    if (!card || card.faction !== normalizedFac) return false;
    return (counts[card.id] || 0) < getMaxCopiesForCard(card);
  };

  seedCardIds.forEach((cid) => {
    if (deck.length >= DECK_SIZE_V2) return;
    const card = byId[cid];
    if (canAdd(card)) {
      deck.push(card.id);
      counts[card.id] = (counts[card.id] || 0) + 1;
    }
  });

  const costHist = {};
  deck.forEach((cid) => {
    const m = Math.min(10, Math.max(1, byId[cid]?.manaCost || 1));
    costHist[m] = (costHist[m] || 0) + 1;
  });

  Object.entries(TARGET_MANA_CURVE_30).forEach(([costStr, targetCount]) => {
    const cost = Number(costStr);
    const candidates = pool.filter((c) => Math.min(10, c.manaCost) === cost);
    let idx = 0;
    while (deck.length < DECK_SIZE_V2 && (costHist[cost] || 0) < targetCount && candidates.length > 0 && idx < candidates.length * 2) {
      const pick = candidates[idx % candidates.length];
      if (canAdd(pick)) {
        deck.push(pick.id);
        counts[pick.id] = (counts[pick.id] || 0) + 1;
        costHist[cost] = (costHist[cost] || 0) + 1;
      }
      idx += 1;
    }
  });

  for (const card of pool) {
    if (deck.length >= DECK_SIZE_V2) break;
    while (deck.length < DECK_SIZE_V2 && canAdd(card)) {
      deck.push(card.id);
      counts[card.id] = (counts[card.id] || 0) + 1;
    }
  }

  return deck.slice(0, DECK_SIZE_V2);
}

export function validateDeck30(cardIds = [], expectedFaction = null, catalogById = V2_CARDS_BY_ID) {
  const errors = [];
  const counts = {};
  const manaCurve = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 };
  const typeCounts = { unit: 0, common: 0, spell: 0 };
  let totalMana = 0;
  let faction = expectedFaction;

  cardIds.forEach((cid) => {
    const card = catalogById[cid];
    if (!card) {
      errors.push(`Carte introuvable : ${cid}`);
      return;
    }
    if (!faction) faction = card.faction;
    if (faction && card.faction !== faction) {
      errors.push(`Camp incompatible pour « ${card.name} »`);
    }
    counts[cid] = (counts[cid] || 0) + 1;
    const limit = getMaxCopiesForCard(card);
    if (counts[cid] === limit + 1) {
      errors.push(`Max ${limit} exemplaire(s) pour « ${card.name} »`);
    }
    const m = Math.min(10, Math.max(1, Number(card.manaCost) || 1));
    manaCurve[m] += 1;
    const tp = card.v2Type || 'unit';
    typeCounts[tp] = (typeCounts[tp] || 0) + 1;
    totalMana += m;
  });

  if (cardIds.length !== DECK_SIZE_V2) {
    errors.push(`Deck incomplet : ${cardIds.length} / ${DECK_SIZE_V2} cartes.`);
  }

  const lowCost = manaCurve[1] + manaCurve[2] + manaCurve[3] + manaCurve[4] + manaCurve[5];
  return {
    isValid: errors.length === 0,
    errors,
    faction: faction || 'regenerators',
    size: cardIds.length,
    avgMana: cardIds.length ? Number((totalMana / cardIds.length).toFixed(2)) : 0,
    lowCostSharePct: cardIds.length ? Number(((100 * lowCost) / cardIds.length).toFixed(1)) : 0,
    manaCurve,
    typeCounts
  };
}

const RAW_BLUEPRINTS = [
  {
    id: 'reg-everyday-commons',
    nameFr: '🌱 Entraide de Quartier & Communs',
    nameEn: '🌱 Neighborhood Mutual Aid & Commons',
    faction: 'regenerators',
    archetype: 'MIDRANGE',
    descFr: 'Gestes quotidiens (1–3M), Repair Café, AMAP, Cogénération et John Nash (21).',
    descEn: 'Everyday mutual aid (1–3M), Repair Café, CSA Commons, Cogeneration & John Nash (21).',
    entries: [
      ['v2-reg-quot-01', 2], ['v2-reg-quot-02', 2], ['v2-reg-sort-01', 2],
      ['v2-reg-quot-09', 2], ['v2-reg-com-03', 2], ['v2-reg-quot-10', 2], ['v2-reg-quot-11', 1],
      ['v2-reg-com-07', 2], ['v2-reg-quot-17', 2], ['v2-reg-sort-09', 2],
      ['ranaora-pascal', 1], ['v2-reg-com-12', 1], ['v2-reg-sort-13', 2],
      ['dumont-rene', 1], ['carnot-sadi', 1], ['v2-reg-com-17', 1],
      ['masson-delmotte-jouzel', 1], ['duflo-esther', 1], ['curie-marie', 1], ['nash-ideal-21', 1]
    ]
  },
  {
    id: 'reg-thermo-audit',
    nameFr: '🔭 Thermodynamique, Audit & Science Ouverte',
    nameEn: '🔭 Thermodynamics, Audit & Open Science',
    faction: 'regenerators',
    archetype: 'CONTROL',
    descFr: 'Sobriété, Exil des monopoles, Recyclage au fer à souder, Marie Curie & Grothendieck.',
    descEn: 'Sufficiency, Exiling monopolies, Soldering-iron Recycling, Marie Curie & Grothendieck.',
    entries: [
      ['v2-reg-sort-02', 2], ['v2-reg-sort-04', 2], ['v2-reg-com-01', 2],
      ['v2-reg-quot-15', 2], ['v2-reg-sort-06', 2], ['v2-reg-sort-07', 2],
      ['v2-reg-com-08', 2], ['v2-reg-quot-18', 2], ['reg-spell-montreal', 1], ['v2-reg-sort-10', 1],
      ['v2-reg-sort-14', 2], ['v2-reg-sort-15', 2],
      ['lorius-claude', 1], ['reg-meadows', 1], ['v2-reg-sort-17', 1],
      ['villani-cedric', 1], ['aspect-alain', 1], ['lhuillier-anne', 1],
      ['curie-marie', 1], ['grothendieck-alexandre', 1]
    ]
  },
  {
    id: 'reg-agro-elan',
    nameFr: '🌿 Élan Citoyen & Sols Vivants',
    nameEn: '🌿 Daily Momentum & Living Soils',
    faction: 'regenerators',
    archetype: 'TEMPO',
    descFr: 'Enchaîne les petites cartes 1–2 Mana pour activer l’Élan Quotidien à chaque tour.',
    descEn: 'Chains 1–2 Mana grassroots actions to trigger Daily Momentum bonuses every turn.',
    entries: [
      ['v2-reg-quot-04', 2], ['v2-reg-quot-06', 2], ['v2-reg-quot-08', 2],
      ['v2-reg-quot-14', 2], ['v2-reg-sort-05', 2], ['v2-reg-com-04', 2],
      ['v2-reg-quot-20', 2], ['v2-reg-quot-21', 2], ['v2-reg-sort-11', 2],
      ['bios-reg-zaka', 2], ['v2-reg-quot-23', 2], ['v2-reg-com-15', 1],
      ['dumont-rene', 1], ['v2-reg-sort-18', 2],
      ['reg-rockstrom', 1], ['duminil-copin-hugo', 1], ['duflo-esther', 1], ['nash-ideal-21', 1]
    ]
  },
  {
    id: 'dest-consumer-blitz',
    nameFr: '🔥 Blitz Consumériste du Dimanche 7h',
    nameEn: '🔥 Sunday 7AM Consumerist Blitz',
    faction: 'destroyers',
    archetype: 'AGGRO',
    descFr: 'Livraison par drone, Tondeuse à 7h, SUV sur piste cyclable, Obsolescence & Black Friday.',
    descEn: 'Drone deliveries, 7AM gas mowers, bike-lane SUVs, Planned Obsolescence & Black Friday.',
    entries: [
      ['v2-dest-quot-01', 2], ['v2-dest-quot-02', 2], ['v2-dest-quot-03', 2], ['v2-dest-sort-01', 2],
      ['v2-dest-quot-09', 2], ['v2-dest-quot-10', 2], ['v2-dest-com-03', 2], ['v2-dest-sort-05', 2],
      ['v2-dest-sort-09', 2], ['v2-dest-quot-17', 2], ['v2-dest-com-07', 2],
      ['v2-dest-quot-23', 2], ['v2-dest-sort-13', 2],
      ['des-spell-methane', 1], ['v2-dest-com-17', 1],
      ['v2-climate-dest-12', 1], ['moloch-trap-21', 1]
    ]
  },
  {
    id: 'dest-techno-monopoly',
    nameFr: '🤖 Monopole Algorithmique & Paradis Fiscal',
    nameEn: '🤖 Algorithmic Monopoly & Tax Haven',
    faction: 'destroyers',
    archetype: 'CONTROL',
    descFr: 'Scrolling à 3h du matin, Fermes à clics, Brevets prédateurs, Exil juridique & Moloch (21).',
    descEn: '3AM doomscrolling, click farms, predatory patents, legal Exile & Trap of Moloch (21).',
    entries: [
      ['v2-dest-sort-02', 2], ['v2-dest-quot-07', 2], ['v2-dest-com-01', 2],
      ['v2-dest-sort-06', 2], ['v2-dest-com-05', 2], ['v2-dest-quot-14', 2],
      ['v2-dest-com-08', 2], ['v2-dest-sort-10', 2], ['v2-dest-quot-19', 2],
      ['v2-dest-com-12', 2], ['v2-dest-com-13', 2], ['v2-dest-sort-15', 1],
      ['v2-dest-com-16', 1], ['v2-dest-com-18', 1], ['v2-dest-sort-18', 2],
      ['des-boss-08', 1], ['des-boss-06', 1], ['moloch-trap-21', 1]
    ]
  },
  {
    id: 'dest-petro-leviathan',
    nameFr: '🛢️ Coalition Pétro-Extractiviste',
    nameEn: '🛢️ Petro-Extractive Coalition',
    faction: 'destroyers',
    archetype: 'RAMP',
    descFr: 'Lobbies, Péages privés (-1 Mana sur cartes 5+), Marée Noire et Boss Verrouillage Carbone.',
    descEn: 'Corridor lobbies, tollways (-1 cost on 5+ cards), oil spills & Carbon Lock-In Bosses.',
    entries: [
      ['v2-dest-quot-04', 2], ['v2-dest-sort-04', 2],
      ['v2-dest-com-04', 2], ['v2-dest-quot-10', 2], ['v2-dest-quot-11', 2],
      ['v2-dest-com-11', 2], ['v2-dest-quot-18', 2], ['v2-dest-sort-11', 2],
      ['v2-dest-sort-14', 2], ['v2-dest-com-14', 2], ['v2-dest-quot-24', 2],
      ['v2-dest-com-17', 2], ['des-boss-05', 1], ['des-boss-07', 1],
      ['des-boss-01', 1], ['des-boss-03', 1], ['v2-ocean-dest-13', 1], ['moloch-trap-21', 1]
    ]
  }
];

export const STARTER_DECKS_30 = RAW_BLUEPRINTS.map((bp) => {
  const expanded = [];
  bp.entries.forEach(([cid, qty]) => {
    for (let i = 0; i < qty; i += 1) {
      if (V2_CARDS_BY_ID[cid]) expanded.push(cid);
    }
  });
  const cardIds = expanded.length === DECK_SIZE_V2
    ? expanded
    : autoCompleteDeck30(expanded, bp.faction, ALL_V2_CARDS);
  return {
    ...bp,
    cardIds,
    stats: validateDeck30(cardIds, bp.faction, V2_CARDS_BY_ID)
  };
});