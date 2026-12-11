// src/data/cards.js
import { GENERATED_CARDS } from './generatedCards';
import { EXPANSION_300_CARDS } from './expansion_300_cards';

export const FACTIONS = {
  REGENERATORS: 'regenerators',
  DESTROYERS: 'destroyers'
};

export const CARD_TYPES = {
  SCIENTIST: 'scientist', // Units with ongoing passive buffs / Heroes
  PROCESS: 'process',     // Standard playable systems/industries
  SPELL: 'spell',         // Instant policy shifts, breakthroughs, or tipping points
  BOUNDARY: 'boundary'    // Weather / Row modifiers
};

export const RARITIES = {
  common: { fr: 'Commune', en: 'Common', weight: 59 },
  rare: { fr: 'Rare', en: 'Rare', weight: 25 },
  epic: { fr: 'Épique', en: 'Epic', weight: 10 },
  legendary: { fr: 'Nobel / Légendaire', en: 'Nobel / Legendary', weight: 5 },
  mythic: { fr: '★ Super-Rare (21)', en: '★ Mythic Rare (21)', weight: 1 }
};

// New Faction, Spell & Booster cards built directly in your existing HoloCard format
export const EXPANSION_CARDS = [
  ...GENERATED_CARDS,
  ...EXPANSION_300_CARDS,
  // --- THE REGENERATORS (Les Régénérateurs) ---
  {
    id: 'reg-rockstrom',
    faction: 'regenerators',
    cardType: 'scientist',
    rarity: 'legendary',
    manaCost: 5,
    name: 'Johan Rockström',
    years: 'Né en 1965',
    discipline: 'Sciences de la Durabilité & Limites Planétaires',
    distinction: 'Pionnier / Fondateur',
    row: 'biosphere',
    power: 12,
    mechanic: 'purify_boost',
    abilityName: 'Les 9 Limites Planétaires (2009)',
    abilityEffect: 'HÉROS + LUCIDITÉ : Dissipe toutes les Crises Planétaires actives et octroie +2 à la Biosphère.',
    planetaryWarning: 'Six des neuf limites planétaires sont déjà franchies : nous sortons de la stabilité de l’Holocène.',
    quote: 'Nous sommes la première génération à savoir que nous détruisons la Terre, et la dernière à pouvoir agir.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    isCustom: false
  },
  {
    id: 'reg-spell-montreal',
    faction: 'regenerators',
    cardType: 'spell',
    rarity: 'epic',
    manaCost: 3,
    name: 'Sort : Protocole de Montréal',
    years: '1987 • Traité Universel',
    discipline: 'Chimie Atmosphérique & Coopération',
    distinction: 'Pionnier / Fondateur',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'clear_weather',
    abilityName: 'Sort d’Interdiction des CFC',
    abilityEffect: 'SORT INSTANTANÉ : Dissipe toutes les Crises actives et pioche 1 carte supplémentaire.',
    planetaryWarning: 'Preuve historique que l’humanité peut réparer une limite planétaire quand elle écoute les chimistes.',
    quote: 'La couche d’ozone se reconstitue grâce à une décision scientifique contraignante.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    isCustom: false
  },
  {
    id: 'reg-meadows',
    faction: 'regenerators',
    cardType: 'scientist',
    rarity: 'legendary',
    manaCost: 4,
    name: 'Donella Meadows',
    years: '1941 – 2001',
    discipline: 'Biophysique & Dynamique des Systèmes (MIT)',
    distinction: 'Pionnier / Fondateur',
    row: 'pure_theory',
    power: 11,
    mechanic: 'draw_one',
    abilityName: 'Les Limites à la Croissance (1972)',
    abilityEffect: 'SYSTÉMIQUE : Piochez 1 carte et protège la ligne Théorie Pure.',
    planetaryWarning: 'Le rapport Meadows modélisait dès 1972 l’effondrement industriel au XXIe siècle sans sobriété.',
    quote: 'Un système doit être jugé sur sa résilience, pas sur sa vitesse de croissance.',
    holoStyle: 'prism-fields',
    emblem: 'topology',
    isCustom: false
  },

  // --- THE DESTROYERS (Les Destructeurs) ---
  {
    id: 'des-spell-methane',
    faction: 'destroyers',
    cardType: 'spell',
    rarity: 'legendary',
    manaCost: 4,
    name: 'Sort : Bombe Méthane du Pergélisol',
    years: 'Boucle de Rétroaction Positive',
    discipline: 'Géochimie Arctique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'crisis_biosphere',
    abilityName: 'Sort de Point de Bascule',
    abilityEffect: 'SORT DE CRISE : Réduit à 2 toutes les unités non-Héros sur Biosphère.',
    planetaryWarning: 'Le pergélisol arctique renferme deux fois plus de carbone que toute l’atmosphère actuelle.',
    quote: 'Certains seuils climatiques déclenchent leur propre accélération irréversible.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis',
    isCustom: false
  },
  {
    id: 'des-pfas-forever',
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'rare',
    manaCost: 2,
    name: 'Polluants Éternels (PFAS)',
    years: 'Limite #9 : Entités Nouvelles',
    discipline: 'Chimie Industrielle Persistante',
    distinction: 'Extractivisme',
    row: 'biosphere',
    power: 8,
    mechanic: 'none',
    abilityName: 'Liaison Carbone-Fluor Indestructible',
    abilityEffect: 'Contamine durablement les nappes phréatiques et les chaînes alimentaires.',
    planetaryWarning: 'La production chimique dépasse désormais la capacité de surveillance et d’assimilation de la biosphère.',
    quote: 'Une molécule qui ne se dégrade jamais s’accumule partout.',
    holoStyle: 'crimson-crisis',
    emblem: 'radium',
    isCustom: false
  }
];