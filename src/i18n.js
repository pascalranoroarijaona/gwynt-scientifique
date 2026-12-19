// src/i18n.js
import { GENERATED_TRANSLATIONS_EN } from './data/generatedTranslationsEn';
import { EXPANSION_300_EN } from './data/expansion_300_en';
import { DESTROYERS_15_BOSSES_EN } from './data/destroyers_15_bosses';
import { GENERATED_CARD_BIOS } from './data/generatedCardBios';
import { EVERYDAY_COMMONS_380_EN } from './data/everyday_commons_380_en';
import { SYMMETRIC_PAIRS_EN } from './data/symmetricPairs_en';
import { ALL_V2_CARDS } from './data/v2CardAdapter';

const CATALOG_COUNT = ALL_V2_CARDS.length;

export const UI_TEXT = {
  fr: {
    subtitleTag: 'L’Âge des Communs • TCG v2.0',
    headerDesc: `${CATALOG_COUNT} Cartes • Deck de 30 Cartes • 30 PV • +2 Mana / Tour • Du Quotidien aux Prix Nobel`,
    tabs: {
      collection: 'Grimoire',
      deckbuilder: 'Deck 30',
      duel: 'Duel (30 PV)',
      demo: 'Démo & Monte-Carlo',
      forge: 'Forge',
      print: 'Imprimer A4',
      rules: 'Règles v2.0'
    },
    manifestoTitle: 'Du geste citoyen à 1 Mana jusqu’à Marie Curie et l’Équilibre de Nash (21)',
    manifestoBody:
      'Bâtissez un Deck de 30 cartes combinant actions ludiques du quotidien (1–5 Mana), Communs coopératifs de 2e ligne (Repair Café, AMAP, Open-Source Lab), Sorts civiques et grands scientifiques face à la satire extractiviste.',
    exportJson: 'Exporter JSON',
    importJson: 'Importer JSON',
    newCard: 'Forger une Carte',
    filters: {
      allRows: 'Tous domaines',
      biosphere: '🌍 Biosphère & Eau',
      matter_energy: '⚛️ Climat & Matière',
      pure_theory: '📐 Théorie Pure',
      economy_philosophy: '⚖️ Communs & Noosphère',
      planetary_boundary: '⚠️ Chocs & Limites',
      allDistinctions: 'Toutes distinctions',
      searchPlaceholder: 'Chercher pommier, vélo, Repair Café, Curie, Nash...'
    },
    cardLabelBio: 'Vie & Découverte :',
    cardLabelProblem: 'Enjeu & Terrain :',
    cardLabelLimit: 'Limite & Réel :',
    cardBackTopRight: '30 PV • TERRE FINIE',
    cardBackQuote: '« On ne négocie pas avec les lois de la physique. »',
    customize: 'Personnaliser',
    delete: 'Supprimer',
    close: 'Fermer',
    editInForge: 'Modifier dans la Forge',
    modalBadge: 'Fiche Pédagogique & Tactique v2.0',
    modalDiscipline: 'Domaine :',
    modalTeaches: 'Ce que cette carte enseigne :',
    rows: {
      biosphere: { label: 'Biosphère & Terrain', short: 'Biosphère' },
      matter_energy: { label: 'Matière & Énergie', short: 'Matière & Énergie' },
      pure_theory: { label: 'Théorie Pure', short: 'Théorie Pure' },
      economy_philosophy: { label: 'Communs & Noosphère', short: 'Noosphère' },
      planetary_boundary: { label: 'Choc / Limite Planétaire', short: 'Choc / Sort' }
    },
    forge: {
      editTitle: 'Modifier une Carte (Format TCG v2.0)',
      createTitle: 'Atelier de Forge v2.0 : Créer une Unité, un Commun ou un Sort',
      subtitle: 'Définissez son coût en Mana (1–10), ses stats ATK/PV, ses mots-clés tactiques et son message scientifique.',
      blankBtn: 'Nouvelle carte vierge',
      nameLabel: 'Nom de la Carte (Geste, Commun, Scientifique ou Machine)',
      yearsLabel: 'Époque / Sous-titre',
      disciplineLabel: 'Discipline ou Domaine',
      distinctionLabel: 'Distinction',
      rowLabel: 'Domaine thématique',
      powerLabel: 'Force :',
      specialZero: 'Sort (0)',
      holoLabel: 'Finition Holographique',
      mechanicLabel: 'Effet déclenché',
      abilityNameLabel: 'Titre de la Capacité',
      abilityEffectLabel: 'Texte de règle sur la carte',
      shortBioLabel: 'Résumé Biographique ou Contexte concret du quotidien',
      warningLabel: 'Alerte Planétaire / Leçon scientifique',
      quoteLabel: 'Citation ou trait d’humour',
      artworkTitle: 'Scène Vectorielle ou Portrait Image',
      backToVector: 'Revenir aux gravures vectorielles',
      uploadPortrait: 'Importer une image (PNG/JPG)',
      urlPlaceholder: '...ou coller une URL d’image',
      saveChanges: 'Enregistrer les modifications',
      forgeAdd: 'Forger & Ajouter au Grimoire',
      resetDefault: `Réinitialiser le catalogue (${CATALOG_COUNT} cartes)`,
      previewTitle: 'Aperçu Holographique TCG en Direct',
      previewDesc: 'Survolez la carte pour vérifier son Cristal de Mana, ses mots-clés et ses badges ATK/PV',
      customListTitle: 'Vos cartes forgées sur mesure'
    },
    print: {
      title: 'Planche A4 à Découper (Format Magic / Pokémon 63 × 88 mm)',
      desc: 'Sélectionnez 9 cartes de votre Deck de 30 cartes, imprimez le Recto, puis retournez la feuille pour le Verso !',
      frontBtn: '1. Voir Recto',
      backBtn: '2. Voir Verso Officiel',
      printBtn: 'Lancer l’Impression A4',
      selectCount: 'Cartes sélectionnées pour cette planche A4',
      first9: '9 premières',
      next9: '9 suivantes',
      clearAll: 'Tout décocher'
    }
  },
  en: {
    subtitleTag: 'Age of the Commons • TCG v2.0',
    headerDesc: `${CATALOG_COUNT} Cards • 30-Card Decks • 30 HP • +2 Mana / Turn • From Everyday Habits to Nobel Legends`,
    tabs: {
      collection: 'Codex',
      deckbuilder: 'Deck 30',
      duel: 'Duel (30 HP)',
      demo: 'Demo & Monte-Carlo',
      forge: 'Card Forge',
      print: 'Print A4',
      rules: 'Rules v2.0'
    },
    manifestoTitle: 'From 1-Mana Everyday Actions to Marie Curie and John Nash’s Equilibrium (21)',
    manifestoBody:
      'Build a 30-card deck blending playful everyday actions (1–5 Mana), 2nd-row cooperative Commons (Repair Café, CSA, Open-Source Lab), civic Spells, and iconic scientists against consumerist satire.',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    newCard: 'Forge Card',
    filters: {
      allRows: 'All Domains',
      biosphere: '🌍 Biosphere & Water',
      matter_energy: '⚛️ Climate & Matter',
      pure_theory: '📐 Pure Theory',
      economy_philosophy: '⚖️ Commons & Noosphere',
      planetary_boundary: '⚠️ Shocks & Boundaries',
      allDistinctions: 'All Distinctions',
      searchPlaceholder: 'Search apple tree, bike, Repair Café, Curie, Nash...'
    },
    cardLabelBio: 'Bio & Achievement:',
    cardLabelProblem: 'Context & Field:',
    cardLabelLimit: 'Boundary & Reality:',
    cardBackTopRight: '30 HP • FINITE EARTH',
    cardBackQuote: '“You cannot negotiate with the laws of physics.”',
    customize: 'Customize',
    delete: 'Delete',
    close: 'Close',
    editInForge: 'Edit in Forge',
    modalBadge: 'Educational & Tactical File v2.0',
    modalDiscipline: 'Domain:',
    modalTeaches: 'What this card teaches:',
    rows: {
      biosphere: { label: 'Biosphere & Field', short: 'Biosphere' },
      matter_energy: { label: 'Matter & Energy', short: 'Matter & Energy' },
      pure_theory: { label: 'Pure Theory', short: 'Pure Theory' },
      economy_philosophy: { label: 'Commons & Noosphere', short: 'Noosphere' },
      planetary_boundary: { label: 'Planetary Shock / Spell', short: 'Shock / Spell' }
    },
    forge: {
      editTitle: 'Edit Card (TCG v2.0 Format)',
      createTitle: 'Card Forge v2.0: Craft a Unit, Common, or Spell',
      subtitle: 'Configure Mana cost (1–10), ATK/HP stats, tactical keywords, and scientific lesson.',
      blankBtn: 'New Blank Card',
      nameLabel: 'Card Name (Habit, Common, Scientist, or Machine)',
      yearsLabel: 'Era / Subtitle',
      disciplineLabel: 'Scientific Domain',
      distinctionLabel: 'Distinction',
      rowLabel: 'Thematic Domain',
      powerLabel: 'Power:',
      specialZero: 'Spell (0)',
      holoLabel: 'Holographic Foil',
      mechanicLabel: 'Triggered Effect',
      abilityNameLabel: 'Ability Title',
      abilityEffectLabel: 'Rules Text on Card',
      shortBioLabel: 'Short Bio or Everyday Context',
      warningLabel: 'Planetary Warning / Scientific Lesson',
      quoteLabel: 'Quote or Witty Flavor Text',
      artworkTitle: 'Vector Scene or Custom Portrait',
      backToVector: 'Switch back to vector scenes',
      uploadPortrait: 'Upload Image (PNG/JPG)',
      urlPlaceholder: '...or paste an image URL',
      saveChanges: 'Save Changes',
      forgeAdd: 'Forge & Add to Codex',
      resetDefault: `Reset Full Catalog (${CATALOG_COUNT} cards)`,
      previewTitle: 'Live 3D TCG Holographic Preview',
      previewDesc: 'Hover over the card to check its Mana Crystal, keywords, and ATK/HP badges',
      customListTitle: 'Your Custom Forged Cards'
    },
    print: {
      title: 'Printable A4 Sheet (Standard TCG 63 × 88 mm)',
      desc: 'Select up to 9 cards from your 30-card deck, print Fronts, flip the sheet, and print Official Backs!',
      frontBtn: '1. View Fronts',
      backBtn: '2. View Official Backs',
      printBtn: 'Print A4 Sheet',
      selectCount: 'Selected cards for this A4 sheet',
      first9: 'First 9',
      next9: 'Next 9',
      clearAll: 'Unselect all'
    }
  }
};

export const DISTINCTION_EN = {
  'Double Nobel': 'Double Nobel',
  'Prix Nobel': 'Nobel Prize',
  'Médaille Fields': 'Fields Medal',
  'Médaille d’Or CNRS': 'CNRS Gold Medal',
  'Pionnier / Fondateur': 'Pioneer / Founder',
  'Commun Coopératif': 'Cooperative Common',
  'Limite Planétaire': 'Planetary Boundary',
  'Lobby Fossile': 'Fossil Lobby',
  Mythe: 'Economic Myth',
  Extractivisme: 'Extractivism',
  'Héros du Chaos': 'Chaos Hero'
};

export const CARD_TRANSLATIONS_EN = {
  'curie-marie': {
    discipline: 'Nuclear Physics & Radiochemistry',
    abilityName: 'Unalterable Radiation',
    planetaryWarning: 'Fundamental science is a universal common good: she refused to patent radium.',
    quote: 'Nothing in life is to be feared, it is only to be understood.'
  },
  'grothendieck-alexandre': {
    discipline: 'Algebraic Geometry & Radical Ecology',
    abilityName: 'Survive and Live (1970)',
    planetaryWarning: 'Warned CERN and Collège de France as early as 1970 about ecological collapse and blind scientism.',
    quote: 'Are we going to continue scientific research toward destruction?'
  },
  'carnot-sadi': {
    discipline: 'Thermodynamics',
    abilityName: 'Second Law (Entropy)',
    planetaryWarning: 'No heat engine has 100% efficiency: infinite material growth violates thermodynamics.',
    quote: 'The motive power of heat is independent of the agents employed to realize it.'
  },
  'lorius-claude': {
    discipline: 'Glaciology & Paleoclimatology',
    abilityName: 'Memory of Ice (Vostok)',
    planetaryWarning: 'By analyzing air bubbles trapped in Antarctic ice over 150,000 years, he proved the CO₂–climate link in 1987.',
    quote: 'In a glass of whisky with polar ice cubes, I saw bubbles of the past atmosphere.'
  },
  'de-gennes-pg': {
    discipline: 'Soft Matter Physics',
    abilityName: 'Phase Transition',
    planetaryWarning: 'Complex systems tip abruptly from one state to another once a critical threshold is crossed.',
    quote: 'Cross disciplines and never fear the mud of reality.'
  },
  'duminil-copin-hugo': {
    years: 'Born 1985',
    discipline: 'Probability & Statistical Physics',
    abilityName: 'Percolation Threshold',
    planetaryWarning: 'Advocates integrating planetary boundaries and climate transitions at the core of school curricula.',
    quote: 'Understanding how countless microscopic interactions trigger a global tipping point.'
  },
  'aspect-alain': {
    years: 'Born 1947',
    discipline: 'Quantum Optics & Entanglement',
    abilityName: 'Quantum Entanglement (Orsay)',
    planetaryWarning: 'Bell inequality violation: the Universe is deeply interconnected and non-local.',
    quote: 'Quantum mechanics compels us to abandon our local prejudices.'
  },
  'lhuillier-anne': {
    years: 'Born 1958',
    discipline: 'Attosecond Physics',
    abilityName: 'Attosecond Pulse',
    planetaryWarning: 'Tracking electron motion unlocks the primary mechanisms of photosynthesis and solar energy.',
    quote: 'An attosecond is to one second what one second is to the age of the Universe.'
  },
  'masson-delmotte-jouzel': {
    years: 'IPCC • 2007–2026',
    discipline: 'Climate Science & Public Alert',
    abilityName: 'Rigorous IPCC Consensus',
    planetaryWarning: 'Every tenth of a degree avoided matters to preserve Earth’s habitability.',
    quote: 'Inaction costs infinitely more than ecological transformation.'
  },
  'villani-cedric': {
    years: 'Born 1973',
    discipline: 'Mathematical Analysis & Kinetic Gases',
    abilityName: 'Landau Damping',
    planetaryWarning: 'Mathematical bridge between irreversibility, Boltzmann entropy, and plasma stability.',
    quote: 'Mathematics is the poetry of exact sciences.'
  },
  'duflo-esther': {
    years: 'Born 1972',
    discipline: 'Experimental Economics & Climate Justice',
    abilityName: 'Field Evidence (RCT)',
    planetaryWarning: 'The poorest nations bear the brunt of global warming caused by the wealthiest emitters.',
    quote: 'Replacing economic dogmas with concrete field experiments.'
  },
  'dumont-rene': {
    discipline: 'Tropical Agronomy & Political Ecology',
    abilityName: 'The Glass of Water & The Apple (1974)',
    planetaryWarning: 'First green presidential candidate in 1974: warned live on TV about freshwater and soil depletion.',
    quote: 'We are heading toward famine and climate chaos if we continue this waste.'
  },
  'ranaora-pascal': {
    years: 'Born 1987',
    discipline: 'Nashian Aquapoetry & Satoshi Thermodynamics',
    abilityName: 'Thermodynamic Cogeneration & Creator of the Game',
    planetaryWarning: 'Hero of the little Malagasy. Coupling decentralized compute heat with living greenhouses turns wasted entropy into local abundance.',
    quote: 'Explaining joyful coexistence over coconut water and 37°C sunbathing.'
  },
  'nash-ideal-21': {
    name: 'John Nash — The Solar Equilibrium (21)',
    years: '1928 – 2015 • Mythic Edition',
    discipline: 'Cooperative Game Theory & Ideal Money',
    abilityName: 'Asymptotic Convergence & Thermodynamic Standard (21M)',
    planetaryWarning: 'A currency anchored to an incorruptible physical benchmark aligns self-interest with long-term planetary care.',
    quote: 'Good money should approach the constancy of a universal physical standard of measure.'
  },
  'moloch-trap-21': {
    name: 'Trap of Moloch — Multipolar Dilemma',
    years: 'Global Coordination Failure',
    discipline: 'Sub-Optimal Non-Cooperative Equilibrium',
    abilityName: 'Planetary Prisoner’s Dilemma',
    planetaryWarning: 'When every actor fears slowing down alone against rivals, blind competition sacrifices the shared biosphere.',
    quote: 'Individually rational in the short run, collectively catastrophic on a geological scale.'
  },
  'reg-rockstrom': {
    years: 'Born 1965',
    discipline: 'Sustainability Science & Planetary Boundaries',
    abilityName: 'The 9 Planetary Boundaries (2009)',
    planetaryWarning: 'Six of the nine planetary boundaries are already breached: Earth is leaving Holocene stability.',
    quote: 'We are the first generation to know we are destroying Earth, and the last that can act.'
  },
  'reg-spell-montreal': {
    name: 'Spell: Montreal Protocol',
    years: '1987 • Universal Treaty',
    discipline: 'Atmospheric Chemistry & Cooperation',
    abilityName: 'CFC Phase-Out Treaty',
    planetaryWarning: 'Historical proof that humanity can heal a planetary boundary when it listens to chemists.',
    quote: 'The ozone layer is healing thanks to a binding scientific treaty.'
  },
  'reg-meadows': {
    discipline: 'Biophysics & Systems Dynamics (MIT)',
    abilityName: 'The Limits to Growth (1972)',
    planetaryWarning: 'The 1972 Meadows report modeled 21st-century industrial overshoot without sobriety.',
    quote: 'A system must be judged by its resilience, not its speed of growth.'
  },
  'des-spell-methane': {
    name: 'Spell: Permafrost Methane Bomb',
    years: 'Positive Feedback Loop',
    discipline: 'Arctic Geochemistry',
    abilityName: 'Tipping Point Shock',
    planetaryWarning: 'Arctic permafrost holds twice as much carbon as the entire current atmosphere.',
    quote: 'Certain climate thresholds trigger their own irreversible acceleration.'
  },
  'des-pfas-forever': {
    name: 'Forever Chemicals (PFAS)',
    years: 'Boundary #9: Novel Entities',
    discipline: 'Persistent Industrial Chemistry',
    abilityName: 'Unbreakable Carbon-Fluorine Bond',
    planetaryWarning: 'Synthetic chemical production now exceeds the biosphere’s assimilation capacity.',
    quote: 'A molecule that never degrades accumulates everywhere.'
  },
  ...GENERATED_TRANSLATIONS_EN,
  ...EXPANSION_300_EN,
  ...DESTROYERS_15_BOSSES_EN,
  ...EVERYDAY_COMMONS_380_EN,
  ...SYMMETRIC_PAIRS_EN
};

export function localizeCard(card, lang = 'fr') {
  if (!card) return card;
  const bioEntry = GENERATED_CARD_BIOS[card.id];
  if (lang !== 'en') {
    return {
      ...card,
      shortBio: card.shortBio || bioEntry?.fr || ''
    };
  }
  const tr = CARD_TRANSLATIONS_EN[card.id] || {};
  const distEn = DISTINCTION_EN[card.distinction] || card.distinction;
  const discEn = tr.discipline || card.discipline;
  const abEn = tr.abilityName || card.abilityName;
  const warnEn = tr.planetaryWarning || card.planetaryWarning;

  const fallbackEnBio =
    card.expansion === 'v2_everyday_commons_380'
      ? card.faction === 'destroyers'
        ? `Everyday lock-in (${discEn}): externalizes hidden entropy onto the shared biosphere.`
        : `Everyday action (${discEn}): anchors ecological transition in local mutual aid and Commons.`
      : `${distEn ? distEn + ' • ' : ''}${discEn}. ${abEn || ''}`.trim();

  return {
    ...card,
    ...tr,
    distinction: distEn,
    shortBio: tr.shortBio || bioEntry?.en || fallbackEnBio
  };
}