// src/data/v2CardAdapter.js
import { ALL_BASE_CARDS, AI_OPPONENT_DECK } from './baseDeck';
import { GENERATED_CARD_IMAGES } from './generatedCardImages';
import { GENERATED_CARD_BIOS } from './generatedCardBios';
import { EVERYDAY_COMMONS_380 } from './everyday_commons_380';
import { EVERYDAY_COMMONS_380_EN } from './everyday_commons_380_en';
import { SYMMETRIC_PAIRS_CARDS } from './symmetricPairs';
import { applyCardBalanceOverride } from './balanceOverrides';

export const V2_KEYWORDS_META = {
  initiative: {
    fr: 'Initiative',
    en: 'First Strike',
    icon: '⚡',
    color: 'text-amber-300 border-amber-400/50 bg-amber-950/70',
    descFr: 'Frappe avant la riposte lorsqu’elle attaque une unité.',
    descEn: 'Deals combat damage first when attacking a unit.'
  },
  urgence: {
    fr: 'Urgence',
    en: 'Rush',
    icon: '🏃',
    color: 'text-orange-300 border-orange-400/50 bg-orange-950/70',
    descFr: 'Peut attaquer une Unité ou un Commun adverse dès son arrivée.',
    descEn: 'Can attack an enemy Unit or Common immediately on deploy.'
  },
  gardien: {
    fr: 'Gardien',
    en: 'Guardian',
    icon: '🛡️',
    color: 'text-emerald-300 border-emerald-400/50 bg-emerald-950/70',
    descFr: 'Protège votre Héros et votre Ligne des Communs.',
    descEn: 'Protects your Hero and your Commons Row.'
  },
  bouclier: {
    fr: 'Bouclier',
    en: 'Shield',
    icon: '💠',
    color: 'text-cyan-200 border-cyan-400/50 bg-cyan-950/70',
    descFr: 'Absorbe intégralement la première source de dégâts subie.',
    descEn: 'Completely absorbs the first instance of damage taken.'
  },
  exil: {
    fr: 'Exil',
    en: 'Exile',
    icon: '🌀',
    color: 'text-purple-200 border-purple-400/50 bg-purple-950/70',
    descFr: 'Retire définitivement la cible de la partie (hors Archives).',
    descEn: 'Permanently removes the target from the match.'
  },
  recyclage: {
    fr: 'Recyclage',
    en: 'Recycle',
    icon: '♻️',
    color: 'text-lime-300 border-lime-400/50 bg-lime-950/70',
    descFr: 'Récupère une carte dans vos Archives et la renvoie en main.',
    descEn: 'Returns a card from your Archives back to your hand.'
  },
  elan: {
    fr: 'Élan Quotidien',
    en: 'Daily Momentum',
    icon: '🌱',
    color: 'text-teal-200 border-teal-400/50 bg-teal-950/70',
    descFr: 'Bonus actif si vous avez déjà joué une carte de 1 ou 2 Mana ce tour.',
    descEn: 'Bonus triggered if you already played a 1- or 2-Mana card this turn.'
  },
  externalite: {
    fr: 'Externalité',
    en: 'Externality',
    icon: '☢️',
    color: 'text-rose-300 border-rose-500/50 bg-rose-950/70',
    descFr: 'Puissance immédiate payée par un dégât collatéral sur votre Biosphère.',
    descEn: 'Short-term power at the cost of collateral damage to your own Hero.'
  }
};

const DOMAIN_METADATA = {
  climate: {
    row: 'matter_energy',
    emblem: 'thermo',
    discFr: 'Climat & Sobriété Énergétique',
    discEn: 'Climate & Energy Sobriety',
    warnRegFr: 'Chaque geste sobre couplé aux réseaux collectifs réduit la demande de pointe fossile.',
    warnRegEn: 'Everyday sufficiency paired with collective grids cuts fossil peak demand.',
    warnDesFr: 'Le gaspillage thermique et l’hypermobilité saturent le bilan radiatif terrestre (> 425 ppm CO₂).',
    warnDesEn: 'Thermal waste and hypermobility overload Earth’s radiative balance (> 425 ppm CO₂).'
  },
  biosphere: {
    row: 'biosphere',
    emblem: 'biosphere',
    discFr: 'Biosphère & Trames Vivantes',
    discEn: 'Biosphere & Living Webs',
    warnRegFr: 'La micro-biodiversité de voisinage restaure les pollinisateurs et la résilience trophique.',
    warnRegEn: 'Neighborhood habitats restore wild pollinators and trophic resilience.',
    warnDesFr: 'L’artificialisation et les biocides fragmentent les corridors écologiques vitaux.',
    warnDesEn: 'Habitat fragmentation and pesticides collapse local food webs.'
  },
  water: {
    row: 'biosphere',
    emblem: 'icecore',
    discFr: 'Cycle de l’Eau Douce',
    discEn: 'Freshwater Cycle',
    warnRegFr: 'Infiltrer et économiser l’eau localement recharge durablement les nappes phréatiques.',
    warnRegEn: 'Infiltrating rainwater locally recharges aquifers against summer droughts.',
    warnDesFr: 'Surexploiter les nappes en période sèche rompt le cycle hydrologique continental.',
    warnDesEn: 'Over-pumping aquifers during droughts breaks the continental water cycle.'
  },
  land: {
    row: 'biosphere',
    emblem: 'biosphere',
    discFr: 'Sols Vivants & Agroécologie',
    discEn: 'Living Soils & Agroecology',
    warnRegFr: 'Un sol riche en humus absorbe jusqu’à 10 fois plus d’eau lors des pluies intenses.',
    warnRegEn: 'Humus-rich living soils absorb massive rainfall and store long-term carbon.',
    warnDesFr: 'Il faut plusieurs siècles pour former 3 cm de terre arable détruite en une journée de bétonnage.',
    warnDesEn: 'Centuries of topsoil formation can be paved over in a single afternoon.'
  },
  ocean: {
    row: 'biosphere',
    emblem: 'icecore',
    discFr: 'Océans & Vie Marine',
    discEn: 'Oceans & Marine Life',
    warnRegFr: 'L’océan absorbe près de 30 % du CO₂ anthropique grâce au plancton et aux herbiers côtiers.',
    warnRegEn: 'Healthy coastal ecosystems and plankton drive the ocean’s biological carbon pump.',
    warnDesFr: '80 % des plastiques marins proviennent d’usages jetables terrestres mal conçus.',
    warnDesEn: 'Most marine plastic pollution originates from single-use throwaway packaging on land.'
  },
  biogeochem: {
    row: 'biosphere',
    emblem: 'radium',
    discFr: 'Cycles Azote & Phosphore',
    discEn: 'Nitrogen & Phosphorus Loops',
    warnRegFr: 'Composter et cultiver des légumineuses referme le cycle des nutriments sans gaz fossile.',
    warnRegEn: 'Composting and legumes close nutrient loops without fossil Haber-Bosch inputs.',
    warnDesFr: 'Le ruissellement d’engrais de synthèse asphyxie les rivières et crée des zones mortes côtières.',
    warnDesEn: 'Synthetic fertilizer runoff triggers toxic algal blooms and coastal dead zones.'
  },
  aerosols: {
    row: 'matter_energy',
    emblem: 'phase',
    discFr: 'Qualité de l’Air & Aérosols',
    discEn: 'Clean Air & Aerosols',
    warnRegFr: 'Les mobilités actives et la canopée urbaine divisent drastiquement l’exposition aux PM2.5.',
    warnRegEn: 'Active mobility and urban trees sharply reduce fine-particulate exposure.',
    warnDesFr: 'Les particules fines issues des moteurs thermiques et brûlages causent des millions de décès prématurés.',
    warnDesEn: 'Combustion aerosols and soot degrade both human lungs and regional monsoon cycles.'
  },
  ozone: {
    row: 'matter_energy',
    emblem: 'photons',
    discFr: 'Bouclier Stratosphérique d’Ozone',
    discEn: 'Stratospheric Ozone Shield',
    warnRegFr: 'Récupérer les fluides frigorigènes prolonge le succès historique du Protocole de Montréal.',
    warnRegEn: 'Recovering refrigerants safeguards the historic Montreal Protocol recovery.',
    warnDesFr: 'Chaque fuite sauvage de gaz halogénés détruit catalytiquement des milliers de molécules d’ozone.',
    warnDesEn: 'Vented halocarbon refrigerants catalytically destroy stratospheric ozone molecules.'
  },
  novel_entities: {
    row: 'matter_energy',
    emblem: 'radium',
    discFr: 'Réparation, Low-Tech & Chimie Sûre',
    discEn: 'Right-to-Repair & Safe Materials',
    warnRegFr: 'Prolonger de 3 ans la vie d’un appareil électronique évite 50 % de son empreinte minière.',
    warnRegEn: 'Extending hardware lifespan through repair slashes raw-material extraction.',
    warnDesFr: 'L’obsolescence programmée et les PFAS accumulent des déchets impossibles à métaboliser par le vivant.',
    warnDesEn: 'Planned obsolescence and forever chemicals outpace Earth’s assimilation boundaries.'
  },
  noosphere: {
    row: 'economy_philosophy',
    emblem: 'lattice',
    discFr: 'Noosphère, Communs & Science Ouverte',
    discEn: 'Noosphere, Commons & Open Science',
    warnRegFr: 'Un savoir ouvert et vérifiable se multiplie lorsqu’on le partage au lieu de s’épuiser.',
    warnRegEn: 'Open verifiable knowledge multiplies when shared rather than depleting.',
    warnDesFr: 'La captation algorithmique de l’attention sabote la capacité de coordination démocratique.',
    warnDesEn: 'Algorithmic outrage loops erode collective epistemic coordination.'
  }
};

function stableHash(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// ============================================================================
// PROFILS SUR-MESURE DES LÉGENDES SCIENTIFIQUES & MYTHIQUES (21)
// ============================================================================

export const ICONIC_V2_OVERRIDES = {
  'nash-ideal-21': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'mythic',
    manaCost: 10,
    atk: 10,
    hp: 11, // 10 + 11 = 21 !
    keywords: ['gardien', 'bouclier'],
    v2Effect: { healHero: 5, special: 'nash_equilibrium' },
    v2AbilityFr: 'MYTHIQUE (10/11 = 21) • Gardien, Bouclier. Restaure +5 PV et plafonne l’ATK des unités ennemies actuelles à 3.',
    v2AbilityEn: 'MYTHIC (10/11 = 21) • Guardian, Shield. Restore +5 HP and cap current enemy units’ ATK at 3.'
  },
  'moloch-trap-21': {
    faction: 'destroyers',
    v2Type: 'unit',
    rarity: 'mythic',
    manaCost: 10,
    atk: 11,
    hp: 10, // 11 + 10 = 21 !
    keywords: ['gardien', 'bouclier'],
    v2Effect: { aoeEnemyUnits: 3, dmgEnemyHero: 3 },
    v2AbilityFr: 'MYTHIQUE (11/10 = 21) • Gardien, Bouclier. Inflige 3 dégâts à toutes les unités adverses et 3 au Héros ennemi.',
    v2AbilityEn: 'MYTHIC (11/10 = 21) • Guardian, Shield. Deal 3 damage to all enemy units and 3 to the enemy Hero.'
  },
  'grothendieck-alexandre': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 9,
    atk: 7,
    hp: 9,
    keywords: ['gardien', 'exil'],
    v2Effect: { exileMode: 'strongest', draw: 1, healHero: 2 },
    v2AbilityFr: 'Gardien. Survivre et Vivre : exile la plus forte menace adverse, restaure +2 PV et piochez 1 carte.',
    v2AbilityEn: 'Guardian. Exile the strongest enemy threat, restore +2 HP, and draw 1 card.'
  },
  'curie-marie': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 8,
    atk: 6,
    hp: 8,
    keywords: ['initiative', 'bouclier'],
    v2Effect: { special: 'curie_double_4' },
    v2AbilityFr: 'Initiative, Bouclier. Double Nobel : inflige 4 dégâts aux 2 unités ennemies les plus puissantes.',
    v2AbilityEn: 'First Strike, Shield. Double Nobel: deal 4 damage to the 2 strongest enemy units.'
  },
  'aspect-alain': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 7,
    atk: 5,
    hp: 6,
    keywords: ['bouclier'],
    v2Effect: { summonToken: ['Photon Intriqué', 3, 3, ['bouclier']] },
    v2AbilityFr: 'Bouclier. Intrication d’Orsay : invoque immédiatement un Photon Intriqué 3/3 avec Bouclier.',
    v2AbilityEn: 'Shield. Quantum Entanglement: summon a 3/3 Entangled Photon with Shield.'
  },
  'lhuillier-anne': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 7,
    atk: 6,
    hp: 6,
    keywords: ['initiative'],
    v2Effect: { special: 'lhuillier_double_3', draw: 1 },
    v2AbilityFr: 'Initiative. Laser attoseconde : inflige 3 dégâts à 2 unités ennemies et piochez 1 carte.',
    v2AbilityEn: 'First Strike. Attosecond pulse: deal 3 damage to 2 enemy units and draw 1 card.'
  },
  'duflo-esther': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 7,
    atk: 5,
    hp: 6,
    keywords: ['elan'],
    v2Effect: { buffAlliesAtk: 1, buffAlliesHp: 2, healHero: 3 },
    v2AbilityFr: 'Preuve de terrain : donne +1/+2 à toutes vos unités citoyennes et restaure +3 PV.',
    v2AbilityEn: 'Field evidence: give all friendly units +1/+2 and restore +3 HP.'
  },
  'de-gennes-pg': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 6,
    atk: 5,
    hp: 6,
    keywords: ['bouclier', 'recyclage'],
    v2Effect: { recycleMaxCost: 3, draw: 1 },
    v2AbilityFr: 'Bouclier. Matière molle : recyclez une carte ≤ 3 Mana de vos Archives et piochez 1 carte.',
    v2AbilityEn: 'Shield. Soft matter: recycle a card ≤ 3 Mana from Archives and draw 1 card.'
  },
  'villani-cedric': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 6,
    atk: 5,
    hp: 6,
    keywords: ['recyclage'],
    v2Effect: { draw: 1, recycleMaxCost: 3 },
    v2AbilityFr: 'Transport optimal : piochez 1 carte et recyclez une carte ≤ 3 Mana de vos Archives.',
    v2AbilityEn: 'Optimal transport: draw 1 card and recycle a card ≤ 3 Mana from Archives.'
  },
  'masson-delmotte-jouzel': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 6,
    atk: 5,
    hp: 6,
    keywords: ['gardien'],
    v2Effect: { draw: 2, healHero: 3 },
    v2AbilityFr: 'Gardien. Consensus du GIEC : piochez 2 cartes et restaurez +3 PV à votre Biosphère.',
    v2AbilityEn: 'Guardian. IPCC Synthesis: draw 2 cards and restore +3 HP to your Biosphere.'
  },
  'duminil-copin-hugo': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 6,
    atk: 5,
    hp: 5,
    keywords: ['initiative', 'bouclier'],
    v2Effect: { buffAlliesAtk: 1, draw: 1 },
    v2AbilityFr: 'Initiative, Bouclier. Seuil de percolation : donne +1 ATK à vos alliés et piochez 1 carte.',
    v2AbilityEn: 'First Strike, Shield. Percolation: give allies +1 ATK and draw 1 card.'
  },
  'reg-rockstrom': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 6,
    atk: 4,
    hp: 7,
    keywords: ['gardien', 'bouclier'],
    v2Effect: { healHero: 3, buffAlliesHp: 1 },
    v2AbilityFr: 'Gardien, Bouclier. Les 9 Limites Planétaires : restaure +3 PV et donne +1 PV à vos unités.',
    v2AbilityEn: 'Guardian, Shield. Planetary Boundaries: restore +3 HP and give allies +1 HP.'
  },
  'reg-meadows': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 5,
    atk: 4,
    hp: 6,
    keywords: ['gardien'],
    v2Effect: { draw: 2 },
    v2AbilityFr: 'Gardien. Rapport Meadows (1972) : piochez immédiatement 2 cartes.',
    v2AbilityEn: 'Guardian. Limits to Growth: immediately draw 2 cards.'
  },
  'carnot-sadi': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 5,
    atk: 4,
    hp: 5,
    keywords: ['initiative', 'exil'],
    v2Effect: { exileMode: 'common_or_small' },
    v2AbilityFr: 'Initiative. Second Principe : exile un Anti-Commun ou une unité adverse ≤ 3 ATK.',
    v2AbilityEn: 'First Strike. Second Law: exile an enemy Anti-Common or unit with ≤ 3 ATK.'
  },
  'lorius-claude': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 5,
    atk: 3,
    hp: 6,
    keywords: ['gardien', 'bouclier'],
    v2Effect: { healHero: 3, draw: 1 },
    v2AbilityFr: 'Gardien, Bouclier. Carottes de Vostok : restaure +3 PV et piochez 1 carte.',
    v2AbilityEn: 'Guardian, Shield. Vostok ice cores: restore +3 HP and draw 1 card.'
  },
  'dumont-rene': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 5,
    atk: 3,
    hp: 5,
    keywords: ['gardien'],
    v2Effect: { summonToken: ['Arbre Citoyen', 1, 2, ['gardien']], healHero: 2 },
    v2AbilityFr: 'Gardien. Le Verre d’Eau et la Pomme : invoque un Arbre Citoyen 1/2 Gardien et restaure +2 PV.',
    v2AbilityEn: 'Guardian. Summon a 1/2 Citizen Tree with Guardian and restore +2 HP.'
  },
  'clim-reg-jancovici': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 5,
    atk: 4,
    hp: 5,
    keywords: ['initiative', 'exil'],
    v2Effect: { exileMode: 'common_or_small', draw: 1 },
    v2AbilityFr: 'Initiative. Ordres de grandeur physiques : exile un Anti-Commun adverse et piochez 1 carte.',
    v2AbilityEn: 'First Strike. Physical accounting: exile an enemy Anti-Common and draw 1 card.'
  },
  'ranaora-pascal': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'legendary',
    manaCost: 0,
    atk: 0,
    hp: 1,
    keywords: ['gardien', 'elan'],
    v2Effect: { healHero: 2, draw: 1, eotHealHero: 1 },
    v2AbilityFr: 'Gardien. Cogénération Nash-Satoshi : +2 PV et piochez 1 carte. Fin de tour : +1 PV.',
    v2AbilityEn: 'Guardian. Thermodynamic cogeneration: +2 HP and draw 1 card. End of turn: +1 HP.'
  },
  'bios-reg-zaka': {
    faction: 'regenerators',
    v2Type: 'unit',
    rarity: 'epic',
    manaCost: 4,
    atk: 4,
    hp: 4,
    keywords: ['initiative', 'elan'],
    v2Effect: { healHero: 2, elanBuffAlly: [1, 2] },
    v2AbilityFr: 'Initiative. Agroclimatologie : +2 PV. Élan Quotidien : donne +1/+2 à un allié.',
    v2AbilityEn: 'First Strike. Agroclimatology: +2 HP. Daily Momentum: give an ally +1/+2.'
  },
  'reg-spell-montreal': {
    faction: 'regenerators',
    v2Type: 'spell',
    rarity: 'epic',
    manaCost: 3,
    atk: 0,
    hp: 0,
    keywords: ['exil'],
    v2Effect: { exileMode: 'common_or_small', healHero: 3, draw: 1 },
    v2AbilityFr: 'SORT • Exile un Anti-Commun ou ennemi ≤ 3 ATK, restaure +3 PV et piochez 1 carte.',
    v2AbilityEn: 'SPELL • Exile an enemy Anti-Common or ≤ 3 ATK unit, restore +3 HP, draw 1 card.'
  },
  'des-spell-methane': {
    faction: 'destroyers',
    v2Type: 'spell',
    rarity: 'legendary',
    manaCost: 5,
    atk: 0,
    hp: 0,
    keywords: ['externalite'],
    v2Effect: { aoeEnemyUnits: 3, dmgEnemyHero: 2, selfDmg: 2 },
    v2AbilityFr: 'SORT • Bombe Méthane : 3 dégâts à toutes les unités ennemies et 2 à chaque Héros.',
    v2AbilityEn: 'SPELL • Methane Bomb: deal 3 damage to all enemy units and 2 to each Hero.'
  }
};

function normalizeFaction(raw) {
  const fac = String(raw.faction || raw.side || '').toLowerCase();
  const id = String(raw.id || '').toLowerCase();
  if (raw.isDestroyer || fac.startsWith('destroy') || id.startsWith('des-') || id.startsWith('v2-dest') || id.includes('-dest-') || id.startsWith('ai-')) {
    return 'destroyers';
  }
  return 'regenerators';
}

function normalizeRarity(rawRarity, cost) {
  if (rawRarity === 'mythic') return 'mythic';
  if (rawRarity === 'legendary') return 'legendary';
  if (rawRarity === 'epic') return 'epic';
  if (rawRarity === 'uncommon') return 'rare';
  if (rawRarity === 'rare') return cost >= 5 ? 'epic' : 'rare';
  if (rawRarity === 'common') return 'common';
  if (cost >= 7) return 'legendary';
  if (cost >= 5) return 'epic';
  if (cost >= 3) return 'rare';
  return 'common';
}

/**
 * Enrichit une carte (qu'elle vienne de baseDeck, expansion_300 ou everyday_commons_380)
 * avec 100 % des champs v2.0 ET 100 % des champs visuels HoloCard.
 */
export function adaptCardToV2(raw) {
  if (!raw || !raw.id) return null;
  const id = String(raw.id);
  const hash = stableHash(id);
  const override = ICONIC_V2_OVERRIDES[id];
  const faction = override?.faction || normalizeFaction(raw);
  const isReg = faction === 'regenerators';

  // --- CAS 0 : Carte v2.0 native (ex: SYMMETRIC_PAIRS_CARDS créées par add_symmetric_card.py) ---
  if (raw.isNativeV2 || raw.expansion === 'v2_symmetric_pairs') {
    const v2Type = raw.v2Type || 'unit';
    const cost = Math.max(1, Math.min(10, Number(raw.manaCost) || 3));
    const atk = v2Type === 'unit' ? (Number(raw.atk) || 0) : 0;
    const hp = v2Type === 'spell' ? 0 : (Number(raw.hp) || 3);
    return {
      ...raw,
      id,
      faction,
      v2Type,
      cardType: raw.cardType || v2Type,
      v2Row: v2Type === 'common' ? 'commons' : v2Type === 'spell' ? 'spell' : 'front',
      rarity: normalizeRarity(raw.rarity, cost),
      manaCost: cost,
      atk,
      hp,
      power: v2Type === 'spell' ? 0 : Math.max(1, atk + hp),
      keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
      v2Effect: raw.v2Effect || {},
      customImage: raw.customImage || GENERATED_CARD_IMAGES[id] || '',
      shortBio: raw.shortBio || GENERATED_CARD_BIOS[id]?.fr || ''
    };
  }

  // --- CAS 1 : Carte issue de la nouvelle extension EVERYDAY_COMMONS_380 ---
  if (raw.expansion === 'v2_everyday_commons_380') {
    const domMeta = DOMAIN_METADATA[raw.domain] || DOMAIN_METADATA.noosphere;
    const v2Type = raw.cardType || 'unit'; // 'unit' | 'common' | 'spell'
    const cost = Number(raw.manaCost) || 1;
    const rarity = normalizeRarity(raw.rarity, cost);

    let holoStyle = 'emerald-earth';
    if (!isReg) {
      holoStyle = 'crimson-crisis';
    } else if (cost >= 7 || rarity === 'legendary') {
      holoStyle = raw.domain === 'noosphere' ? 'prism-fields' : 'gold-nobel';
    } else if (v2Type === 'spell' || raw.domain === 'noosphere') {
      holoStyle = 'prism-fields';
    }

    const yearsFr =
      v2Type === 'common'
        ? isReg ? `Commun (Durabilité ${raw.hp})` : `Anti-Commun (Durabilité ${raw.hp})`
        : v2Type === 'spell'
        ? isReg ? 'Action Civique Instantanée' : 'Choc Extractiviste'
        : isReg ? 'Terrain & Vie Quotidienne' : 'Dérive du Quotidien';

    const distinctionFr =
      v2Type === 'common'
        ? isReg ? 'Commun Coopératif' : 'Extractivisme'
        : v2Type === 'spell'
        ? isReg ? 'Pionnier / Fondateur' : 'Limite Planétaire'
        : cost >= 7
        ? isReg ? 'Prix Nobel' : 'Lobby Fossile'
        : isReg ? 'Pionnier / Fondateur' : 'Mythe';

    return {
      ...raw,
      id,
      faction,
      v2Type,
      cardType: v2Type,
      v2Row: v2Type === 'common' ? 'commons' : v2Type === 'spell' ? 'spell' : 'front',
      row: v2Type === 'spell' && !isReg ? 'planetary_boundary' : domMeta.row,
      rarity,
      manaCost: cost,
      atk: Number(raw.atk) || 0,
      hp: Number(raw.hp) || 0,
      power: v2Type === 'spell' ? 0 : Math.max(1, (Number(raw.atk) || 0) + (Number(raw.hp) || 0)),
      holoStyle,
      emblem: !isReg && v2Type === 'spell' ? 'crisis' : domMeta.emblem,
      v2Domain: raw.domain,
      years: yearsFr,
      discipline: domMeta.discFr,
      distinction: distinctionFr,
      shortBio: raw.shortBio || GENERATED_CARD_BIOS[id]?.fr || (
        isReg
          ? `Pratique concrète (${domMeta.discFr}) : ancre la transition dans l’entraide locale et les Communs.`
          : `Verrou du quotidien (${domMeta.discFr}) : externalise ses coûts sur la biosphère commune.`
      ),
      planetaryWarning: raw.planetaryWarning || (isReg ? domMeta.warnRegFr : domMeta.warnDesFr),
      customImage: raw.customImage || GENERATED_CARD_IMAGES[id] || ''
    };
  }

  // --- CAS 2 : Carte historique / extension v1 (~350 cartes existantes) ---
  let v2Type = override?.v2Type;
  if (!v2Type) {
    if (raw.row === 'planetary_boundary' || raw.cardType === 'spell') {
      v2Type = 'spell';
    } else if (raw.cardType === 'process' && hash % 3 === 0 && !id.startsWith('des-boss-')) {
      v2Type = 'common';
    } else {
      v2Type = 'unit';
    }
  }

  const legacyPower = Number(raw.power) || 6;
  let manaCost = override?.manaCost;
  if (typeof manaCost !== 'number') {
    if (raw.rarity === 'mythic' || legacyPower >= 20) manaCost = 10;
    else if (id.startsWith('des-boss-') || legacyPower >= 13) manaCost = 7 + (hash % 3);
    else if (legacyPower >= 11) manaCost = 6 + (hash % 2);
    else if (legacyPower >= 10 && raw.rarity === 'legendary') manaCost = 5 + (hash % 2);
    else {
      // Distribution équilibrée sur 1..5 Mana pour densifier les choix de deckbuilding
      const bucket = hash % 100;
      if (bucket < 16) manaCost = 1;
      else if (bucket < 40) manaCost = 2;
      else if (bucket < 65) manaCost = 3;
      else if (bucket < 84) manaCost = 4;
      else manaCost = 5;
    }
  }

  let atk = override?.atk;
  let hp = override?.hp;
  const keywords = override?.keywords ? [...override.keywords] : [];
  let v2Effect = override?.v2Effect ? { ...override.v2Effect } : {};

  if (typeof atk !== 'number' || typeof hp !== 'number') {
    if (v2Type === 'spell') {
      atk = 0;
      hp = 0;
    } else if (v2Type === 'common') {
      atk = 0;
      hp = Math.min(6, Math.max(3, Math.floor(manaCost * 0.65) + 2));
    } else {
      const budget = manaCost * 2 + 1;
      if (isReg) {
        atk = Math.max(1, Math.floor(budget * 0.46));
        hp = Math.max(2, budget - atk);
      } else {
        atk = Math.max(1, Math.ceil(budget * 0.54));
        hp = Math.max(1, budget - atk);
      }
    }
  }

  // Conversion fidèle de l'ancienne mécanique Gwent vers les mots-clés & effets v2.0
  if (!override) {
    const mech = raw.mechanic || 'none';
    if (v2Type === 'unit') {
      if (mech === 'shield_row' || mech === 'hero') {
        keywords.push('gardien');
        if (manaCost >= 5) keywords.push('bouclier');
      } else if (mech === 'purify_boost' || mech === 'clear_weather') {
        keywords.push('gardien');
        v2Effect.healHero = Math.max(2, Math.floor(manaCost / 2));
      } else if (mech === 'draw_one') {
        v2Effect.draw = 1;
        if (!isReg) {
          keywords.push('externalite');
          v2Effect.selfDmg = 1;
        }
      } else if (mech === 'scorch_max') {
        keywords.push('initiative', 'exil');
        v2Effect.exileMode = manaCost >= 6 ? 'strongest' : 'common_or_small';
      } else if (mech === 'quantum_bond') {
        keywords.push('elan', 'initiative');
        if (isReg) v2Effect.elanBuffAlly = [1, 2];
        else v2Effect.elanDmgHero = 2;
      } else if (mech === 'row_morale') {
        v2Effect.buffAlliesAtk = 1;
        if (isReg && manaCost >= 4) v2Effect.healHero = 1;
      } else {
        if (hash % 3 === 0) keywords.push('initiative');
        else if (hash % 3 === 1) keywords.push('urgence');
        else keywords.push('gardien');
      }
    } else if (v2Type === 'common') {
      if (isReg) {
        v2Effect = { eotHealHero: Math.max(1, Math.floor(manaCost / 2)), eotHealUnits: 1 };
      } else {
        v2Effect = { eotDmgEnemyHero: Math.max(1, Math.floor(manaCost / 2)), auraAllyAtk: manaCost >= 3 ? 1 : 0 };
      }
    } else if (v2Type === 'spell') {
      if (isReg) {
        v2Effect = { healHero: 3, draw: 1 };
        if (manaCost >= 3) {
          keywords.push('exil');
          v2Effect.exileMode = 'common_or_small';
        }
      } else {
        keywords.push('externalite');
        v2Effect = manaCost <= 2
          ? { singleTargetDmg: 3, selfDmg: 1 }
          : { aoeEnemyUnits: 2, dmgEnemyHero: 1, selfDmg: 1 };
      }
    }
  }

  return {
    ...raw,
    id,
    faction,
    v2Type,
    v2Row: v2Type === 'common' ? 'commons' : v2Type === 'spell' ? 'spell' : 'front',
    rarity: override?.rarity || normalizeRarity(raw.rarity, manaCost),
    manaCost,
    atk,
    hp,
    keywords: Array.from(new Set(keywords)),
    v2Effect,
    v2AbilityFr: override?.v2AbilityFr || null,
    v2AbilityEn: override?.v2AbilityEn || null,
    customImage: raw.customImage || GENERATED_CARD_IMAGES[id] || '',
    shortBio: raw.shortBio || GENERATED_CARD_BIOS[id]?.fr || ''
  };
}

// ============================================================================
// CONSTRUCTION DU CATALOGUE COMPLET (730 CARTES UNIQUES)
// ============================================================================

const mergedCatalogMap = new Map();
for (const c of [...ALL_BASE_CARDS, ...AI_OPPONENT_DECK, ...EVERYDAY_COMMONS_380, ...SYMMETRIC_PAIRS_CARDS]) {
  if (c && c.id && !mergedCatalogMap.has(c.id)) {
    mergedCatalogMap.set(c.id, applyCardBalanceOverride(adaptCardToV2(c)));
  }
}

export const ALL_V2_CARDS = Array.from(mergedCatalogMap.values()).filter(Boolean);
export const V2_CARDS_BY_ID = Object.fromEntries(ALL_V2_CARDS.map((c) => [c.id, c]));
export { EVERYDAY_COMMONS_380_EN };

export function getV2CatalogStats(cards = ALL_V2_CARDS) {
  const byFaction = { regenerators: 0, destroyers: 0 };
  const byType = { unit: 0, common: 0, spell: 0 };
  const byCost = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 };

  cards.forEach((c) => {
    const fac = c.faction === 'destroyers' ? 'destroyers' : 'regenerators';
    byFaction[fac] += 1;
    const tp = c.v2Type || 'unit';
    byType[tp] = (byType[tp] || 0) + 1;
    const m = Math.min(10, Math.max(1, Number(c.manaCost) || 1));
    byCost[m] += 1;
  });

  const lowCost = byCost[1] + byCost[2] + byCost[3] + byCost[4] + byCost[5];
  return {
    total: cards.length,
    byFaction,
    byType,
    byCost,
    lowCostSharePct: cards.length ? Number(((100 * lowCost) / cards.length).toFixed(1)) : 0
  };
}