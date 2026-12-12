// src/i18n.js
import { GENERATED_TRANSLATIONS_EN } from './data/generatedTranslationsEn';
import { EXPANSION_300_EN } from './data/expansion_300_en';
import { DESTROYERS_15_BOSSES_EN } from './data/destroyers_15_bosses';
import { GENERATED_CARD_BIOS } from './data/generatedCardBios';

export const UI_TEXT = {
  fr: {
    subtitleTag: 'Les Boss de la Terre',
    headerDesc: 'Prix Nobel, Médailles Fields, Scientifiques & Sentinelles des Limites Planétaires',
    tabs: {
      collection: 'Grimoire & Deck',
      forge: 'Forger une Carte',
      duel: 'Duel Noosphere',
      print: 'Imprimer (École)',
      rules: 'Règles & Guide',
      demo: 'Démo & Balance'
    },
    manifestoTitle: 'Rappeler à Geralt et aux Pokémon qui sont les vrais Boss sur Terre',
    manifestoBody:
      'Survole les cartes pour admirer leur reflet holographique 3D. Chaque scientifique combine une capacité tactique de Noosphere et un rappel physique sur les limites planétaires. Enrichis ce deck dans Forger une Carte ou exporte le JSON pour GitHub Pages.',
    exportJson: 'Exporter JSON',
    importJson: 'Importer JSON',
    newCard: 'Nouvelle Carte',
    filters: {
      allRows: 'Toutes les lignes',
      biosphere: '🌍 Biosphère',
      matter_energy: '⚛️ Matière & Énergie',
      pure_theory: '📐 Théorie Pure',
      economy_philosophy: '⚖️ Économie & Philosophie',
      planetary_boundary: '⚠️ Limites Planétaires',
      allDistinctions: 'Toutes distinctions',
      searchPlaceholder: 'Chercher Curie, Ranaora, climat, entropie...'
    },
    cardLabelBio: 'Vie & Découverte :',
    cardLabelProblem: 'Enjeu & Résolution :',
    cardLabelLimit: 'Limite & Réel :',
    cardBackTopRight: 'TERRE FINIE',
    cardBackQuote: '« On ne négocie pas avec les lois de la physique. »',
    customize: 'Personnaliser',
    delete: 'Supprimer',
    close: 'Fermer',
    editInForge: 'Modifier dans la Forge',
    modalBadge: 'Fiche Pédagogique & Tactique',
    modalDiscipline: 'Discipline :',
    modalTeaches: 'Ce que cette carte enseigne :',
    rows: {
      biosphere: { label: 'Biosphère & Terrain', short: 'Biosphère' },
      matter_energy: { label: 'Matière & Énergie', short: 'Matière & Énergie' },
      pure_theory: { label: 'Théorie Pure', short: 'Théorie Pure' },
      economy_philosophy: { label: 'Économie & Philosophie', short: 'Éco & Philo' },
      planetary_boundary: { label: 'Limite Planétaire / Spécial', short: 'Limite / Climat' }
    },
    forge: {
      editTitle: 'Modifier une Carte existante',
      createTitle: 'Atelier de Forge : Créer une Carte',
      subtitle: 'Ajoute Gérard Mourou, Serge Haroche, Laurent Schwartz, Emmanuelle Charpentier ou tes propres héros !',
      blankBtn: 'Nouvelle carte vierge',
      quickPresets: 'Modèles rapides :',
      nameLabel: 'Nom du Scientifique (ou Crise)',
      yearsLabel: 'Dates / Époque',
      disciplineLabel: 'Discipline scientifique',
      distinctionLabel: 'Distinction / Rareté',
      rowLabel: 'Ligne de combat Noosphere',
      powerLabel: 'Force de Rigueur :',
      specialZero: 'Spécial (0)',
      holoLabel: 'Finition Holographique',
      mechanicLabel: 'Mécanique active en Duel',
      abilityNameLabel: 'Nom de la Capacité',
      abilityEffectLabel: 'Description de l’effet en jeu',
      shortBioLabel: 'Résumé Biographique & Accomplissement (ou Problème → Résolution)',
      warningLabel: 'Alerte Planétaire / Leçon scientifique pour l’école',
      quoteLabel: 'Citation authentique',
      artworkTitle: 'Gravure Scientifique ou Portrait Image',
      backToVector: 'Revenir aux gravures vectorielles',
      uploadPortrait: 'Importer un portrait (PNG/JPG)',
      urlPlaceholder: "...ou coller l'URL d'une image Wikimedia Commons",
      saveChanges: 'Enregistrer les modifications',
      forgeAdd: 'Forger & Ajouter au Deck',
      resetDefault: 'Synchroniser / Réinitialiser le deck d’origine',
      previewTitle: 'Aperçu Holographique 3D en Direct',
      previewDesc: 'Passe ta souris sur la carte pour tester ses reflets avant de la forger',
      customListTitle: 'Tes cartes forgées sur mesure'
    },
    duel: {
      round: 'Manche',
      replay: 'Rejouer',
      aiName: 'Coalition Extractiviste',
      playerName: 'Alliance des Scientifiques',
      hand: 'Main :',
      aiPassedBadge: 'A PASSÉ',
      playerPassedBadge: 'PASSÉ',
      passBtn: 'Passer cette Manche (Sobriété)',
      biophysicalTitle: 'État Biophysique du Plateau',
      crisisBio: 'Chaos Climatique (Biosphère)',
      crisisMatter: 'Entropie Fossile (Matière)',
      crisisTheory: 'Brouillard (Théorie Pure)',
      exceeded: 'DÉPASSÉE (Force=2)',
      stable: 'STABLE',
      logTitle: 'Chronique du Duel',
      winTitle: 'Victoire de la Rigueur Scientifique !',
      loseTitle: 'Défaite : Les Limites Planétaires ont cédé...',
      drawTitle: 'Match Nul sur le Fil du Rasoir !',
      winDesc: 'Tu as géré tes ressources sur la durée comme un vrai stratège du climat et de la physique.',
      loseDesc: 'Astuce Noosphere : laisse parfois filer une manche où l’adversaire sur-investit ses cartes fossiles !',
      newMatch: 'Nouvelle Partie',
      emptyAiRow: 'Ligne adverse vide',
      emptyPlayerRow: 'Clique sur une carte de ta main pour la déployer sur',
      handTitle: 'Ta Main Scientifique',
      cardsLeft: 'cartes restantes pour la partie',
      clickToPlay: 'Clique sur une carte pour la jouer immédiatement',
      noCardsLeft: 'Tu as joué toutes tes cartes pour cette partie.',
      startLog: 'Manche 1 engagée ! Gérez vos 10 cartes avec sobriété : pas de repioche entre les manches.',
      youPlay: 'Vous jouez',
      aiPlays: 'La Coalition joue',
      youPassLog: 'Vous passez la manche (Sobriété stratégique).',
      aiPassLog: 'La Coalition passe son tour pour préserver ses réserves.'
    },
    print: {
      title: 'Planche A4 à Découper pour l’École (Format Pokémon / Magic 63 × 88 mm)',
      desc: 'Sélectionne jusqu’à 9 cartes ci-dessous, imprime le Recto, puis retourne ta feuille et clique sur Verso Officiel !',
      frontBtn: '1. Voir Recto',
      backBtn: '2. Voir Verso Officiel',
      printBtn: 'Lancer l’Impression A4',
      selectCount: 'Coche les cartes à inclure sur cette feuille',
      first9: 'Prendre les 9 premières',
      next9: 'Prendre les suivantes',
      clearAll: 'Tout décocher'
    }
  },
  en: {
    subtitleTag: 'Earth’s True Bosses',
    headerDesc: 'Nobel Laureates, Fields Medalists & Planetary Boundaries Sentinels',
    tabs: {
      collection: 'Codex & Deck',
      forge: 'Card Forge',
      duel: 'Gwent Duel',
      print: 'Print (A4 Sheet)',
      rules: 'Rules & Guide',
      demo: 'Demo & Balance'
    },
    manifestoTitle: 'Reminding Geralt and Pokémon Who the Real Bosses on Earth Are',
    manifestoBody:
      'Hover over cards to inspect their 3D holographic foil. Each scientist pairs a tactical Gwent ability with a real-world physical law on planetary boundaries. Craft new cards in the Card Forge or export JSON for GitHub Pages.',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    newCard: 'New Card',
    filters: {
      allRows: 'All Rows',
      biosphere: '🌍 Biosphere',
      matter_energy: '⚛️ Matter & Energy',
      pure_theory: '📐 Pure Theory',
      economy_philosophy: '⚖️ Economy & Philosophy',
      planetary_boundary: '⚠️ Planetary Boundaries',
      allDistinctions: 'All Distinctions',
      searchPlaceholder: 'Search Curie, Ranaora, climate, entropy...'
    },
    cardLabelBio: 'Bio & Achievement:',
    cardLabelProblem: 'Issue & Resolution:',
    cardLabelLimit: 'Boundary & Reality:',
    cardBackTopRight: 'FINITE EARTH',
    cardBackQuote: '“You cannot negotiate with the laws of physics.”',
    customize: 'Customize',
    delete: 'Delete',
    close: 'Close',
    editInForge: 'Edit in Forge',
    modalBadge: 'Educational & Tactical File',
    modalDiscipline: 'Discipline:',
    modalTeaches: 'What this card teaches:',
    rows: {
      biosphere: { label: 'Biosphere & Field', short: 'Biosphere' },
      matter_energy: { label: 'Matter & Energy', short: 'Matter & Energy' },
      pure_theory: { label: 'Pure Theory', short: 'Pure Theory' },
      economy_philosophy: { label: 'Economy & Philosophy', short: 'Econ & Philo' },
      planetary_boundary: { label: 'Planetary Boundary / Special', short: 'Boundary / Weather' }
    },
    forge: {
      editTitle: 'Edit Existing Card',
      createTitle: 'Card Forge: Craft a New Scientist',
      subtitle: 'Add Gérard Mourou, Serge Haroche, Laurent Schwartz, Emmanuelle Charpentier, or your own heroes!',
      blankBtn: 'New Blank Card',
      quickPresets: 'Quick Presets:',
      nameLabel: 'Scientist (or Crisis) Name',
      yearsLabel: 'Years / Era',
      disciplineLabel: 'Scientific Discipline',
      distinctionLabel: 'Distinction / Rarity',
      rowLabel: 'Gwent Combat Row',
      powerLabel: 'Rigor Power:',
      specialZero: 'Special (0)',
      holoLabel: 'Holographic Foil',
      mechanicLabel: 'Active Duel Mechanic',
      abilityNameLabel: 'Ability Name',
      abilityEffectLabel: 'In-Game Effect Description',
      shortBioLabel: 'Short Bio & Key Achievement (or Issue → Resolution)',
      warningLabel: 'Planetary Warning / Scientific Lesson',
      quoteLabel: 'Authentic Quote',
      artworkTitle: 'Scientific Engraving or Custom Portrait',
      backToVector: 'Switch back to vector engravings',
      uploadPortrait: 'Upload Portrait (PNG/JPG)',
      urlPlaceholder: '...or paste a Wikimedia Commons image URL',
      saveChanges: 'Save Changes',
      forgeAdd: 'Forge & Add to Deck',
      resetDefault: 'Sync / Reset Default Deck',
      previewTitle: 'Live 3D Holographic Preview',
      previewDesc: 'Hover over the card to test its holographic glare before forging',
      customListTitle: 'Your Custom Forged Cards'
    },
    duel: {
      round: 'Round',
      replay: 'Restart',
      aiName: 'Extractivist Coalition',
      playerName: 'Alliance of Scientists',
      hand: 'Hand:',
      aiPassedBadge: 'PASSED',
      playerPassedBadge: 'PASSED',
      passBtn: 'Pass This Round (Sobriety)',
      biophysicalTitle: 'Board Biophysical State',
      crisisBio: 'Climate Chaos (Biosphere)',
      crisisMatter: 'Fossil Entropy (Matter)',
      crisisTheory: 'Disinformation Fog (Theory)',
      exceeded: 'BREACHED (Power=2)',
      stable: 'STABLE',
      logTitle: 'Duel Chronicle',
      winTitle: 'Victory for Scientific Rigor!',
      loseTitle: 'Defeat: Planetary Boundaries Breached...',
      drawTitle: 'Razor-Thin Draw!',
      winDesc: 'You managed your 10 cards across rounds like a true climate and physics strategist.',
      loseDesc: 'Gwent Tip: let the opponent overcommit fossil cards in one round so you dominate the final round!',
      newMatch: 'New Match',
      emptyAiRow: 'Empty opponent row',
      emptyPlayerRow: 'Click a matching card in your hand to deploy on',
      handTitle: 'Your Scientific Hand',
      cardsLeft: 'cards left for the entire match',
      clickToPlay: 'Click a card to deploy immediately',
      noCardsLeft: 'You have played all your cards for this match.',
      startLog: 'Round 1 started! Manage your 10 cards wisely: no automatic redraw between rounds.',
      youPlay: 'You play',
      aiPlays: 'Coalition plays',
      youPassLog: 'You pass the round (Strategic sobriety).',
      aiPassLog: 'The Coalition passes to save its reserves.'
    },
    print: {
      title: 'Printable A4 School Sheet (Standard TCG 63 × 88 mm)',
      desc: 'Select up to 9 cards below, print the Front sheet, flip the paper in your printer, and print the Official Back!',
      frontBtn: '1. View Fronts',
      backBtn: '2. View Official Backs',
      printBtn: 'Print A4 Sheet',
      selectCount: 'Select cards to include on this A4 sheet',
      first9: 'Select first 9',
      next9: 'Select next 9',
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
    abilityEffect: 'HERO: Immune to all Planetary Crises and adverse effects.',
    planetaryWarning: 'Fundamental science is a universal common good: she refused to patent radium.',
    quote: 'Nothing in life is to be feared, it is only to be understood.'
  },
  'grothendieck-alexandre': {
    discipline: 'Algebraic Geometry & Radical Ecology',
    abilityName: 'Survive and Live (1970)',
    abilityEffect: 'HERO + LUCIDITY: Clears all active Planetary Crises upon deployment.',
    planetaryWarning: 'Warned CERN and Collège de France as early as 1970 about ecological collapse and blind scientism.',
    quote: 'Are we going to continue scientific research toward destruction?'
  },
  'carnot-sadi': {
    discipline: 'Thermodynamics',
    abilityName: 'Second Law (Entropy)',
    abilityEffect: 'PHYSICAL LAW: Destroys the strongest non-Hero card on the opponent’s board (Power ≥ 9).',
    planetaryWarning: 'No heat engine has 100% efficiency: infinite material growth violates thermodynamics.',
    quote: 'The motive power of heat is independent of the agents employed to realize it.'
  },
  'lorius-claude': {
    discipline: 'Glaciology & Paleoclimatology',
    abilityName: 'Memory of Ice (Vostok)',
    abilityEffect: 'ICE CORE: Immediately draw 1 extra card from your reserve deck.',
    planetaryWarning: 'By analyzing air bubbles trapped in Antarctic ice over 150,000 years, he proved the CO₂–climate link in 1987.',
    quote: 'In a glass of whisky with polar ice cubes, I saw bubbles of the past atmosphere.'
  },
  'de-gennes-pg': {
    discipline: 'Soft Matter Physics',
    abilityName: 'Phase Transition',
    abilityEffect: 'SYNERGY: Grants +2 Power to all other allied units on the Matter & Energy row.',
    planetaryWarning: 'Complex systems tip abruptly from one state to another once a critical threshold is crossed.',
    quote: 'Cross disciplines and never fear the mud of reality.'
  },
  'duminil-copin-hugo': {
    years: 'Born 1985',
    discipline: 'Probability & Statistical Physics',
    abilityName: 'Percolation Threshold',
    abilityEffect: 'LOGIC SHIELD: Protects the entire Pure Theory row from Disinformation Fog.',
    planetaryWarning: 'Advocates integrating planetary boundaries and climate transitions at the core of school curricula.',
    quote: 'Understanding how countless microscopic interactions trigger a global tipping point.'
  },
  'aspect-alain': {
    years: 'Born 1947',
    discipline: 'Quantum Optics & Entanglement',
    abilityName: 'Quantum Entanglement (Orsay)',
    abilityEffect: 'ENTANGLEMENT: Gains +5 Power if at least one other scientist is present on his row.',
    planetaryWarning: 'Bell inequality violation: the Universe is deeply interconnected and non-local.',
    quote: 'Quantum mechanics compels us to abandon our local prejudices.'
  },
  'lhuillier-anne': {
    years: 'Born 1958',
    discipline: 'Attosecond Physics',
    abilityName: 'Attosecond Pulse',
    abilityEffect: 'LASER FLASH: Draw 1 extra card from your scientific reserve.',
    planetaryWarning: 'Tracking electron motion unlocks the primary mechanisms of photosynthesis and solar energy.',
    quote: 'An attosecond is to one second what one second is to the age of the Universe.'
  },
  'masson-delmotte-jouzel': {
    years: 'IPCC • 2007–2026',
    discipline: 'Climate Science & Public Alert',
    abilityName: 'Rigorous IPCC Consensus',
    abilityEffect: 'TOTAL LUCIDITY: Cancels all active Planetary Boundary crises and grants +2 to Biosphere allies.',
    planetaryWarning: 'Every tenth of a degree avoided matters to preserve Earth’s habitability.',
    quote: 'Inaction costs infinitely more than ecological transformation.'
  },
  'villani-cedric': {
    years: 'Born 1973',
    discipline: 'Mathematical Analysis & Kinetic Gases',
    abilityName: 'Landau Damping',
    abilityEffect: 'SYNERGY: Grants +2 Power to all other theorists on the Pure Theory row.',
    planetaryWarning: 'Mathematical bridge between irreversibility, Boltzmann entropy, and plasma stability.',
    quote: 'Mathematics is the poetry of exact sciences.'
  },
  'duflo-esther': {
    years: 'Born 1972',
    discipline: 'Experimental Economics & Climate Justice',
    abilityName: 'Field Evidence (RCT)',
    abilityEffect: 'EMPIRICAL METHOD: Draw 1 extra card.',
    planetaryWarning: 'The poorest nations bear the brunt of global warming caused by the wealthiest emitters.',
    quote: 'Replacing economic dogmas with concrete field experiments.'
  },
  'dumont-rene': {
    discipline: 'Tropical Agronomy & Political Ecology',
    abilityName: 'The Glass of Water & The Apple (1974)',
    abilityEffect: 'SOBRIETY: Eliminates the opponent’s most wasteful non-Hero card (Power ≥ 9).',
    planetaryWarning: 'First green presidential candidate in 1974: warned live on TV about freshwater and soil depletion.',
    quote: 'We are heading toward famine and climate chaos if we continue this waste.'
  },
  'ranaora-pascal': {
    years: 'Born 1987',
    discipline: 'Nashian Aquapoetry & Satoshi Thermodynamics',
    abilityName: 'Reality of the World & Creator of the Game',
    abilityEffect:
      'HERO OF THE LITTLE MADAGASCAN KIDS: KMS Complex Thermal Time. Defends a Peaceful Kardashev-I transition. Disciple of John Nash. Decorative Card. Very Hard To Get.',
    planetaryWarning:
      'Better to sunbathe peacefully at 37°C all your life. We can mess around occasionally, just not too long all at once.',
    quote: 'Explaining joyful coexistence to everyone over some Coconut Water and 37°C Sunbathing.'
  },
  'crisis-climate': {
    name: 'Climate Chaos (+2.5 °C)',
    years: 'Planetary Boundary #1',
    discipline: 'Radiative Forcing & Extreme Events',
    abilityName: 'Biosphere Rupture',
    abilityEffect: 'GLOBAL CRISIS: Reduces base Power of all non-Hero units on both Biosphere rows to 2.',
    planetaryWarning: 'Safe threshold of 350 ppm CO₂ largely breached (> 425 ppm).',
    quote: 'Earth does not negotiate with human accounting.'
  },
  'crisis-entropy': {
    name: 'Depletion & Fossil Entropy',
    years: 'Planetary Boundary #2',
    discipline: 'Energy Peak & Biogeochemical Cycles',
    abilityName: 'Thermodynamic Scarcity',
    abilityEffect: 'MATERIAL CRISIS: Reduces base Power of all non-Hero units on Matter & Energy rows to 2.',
    planetaryWarning: 'Mining extraction and burning millions of years of fossil carbon within two centuries.',
    quote: 'Anyone who believes in infinite exponential growth on a finite planet is either a madman or an economist.'
  },
  'crisis-fog': {
    name: 'Disinformation Fog',
    years: 'Cognitive Boundary',
    discipline: 'Manufactured Doubt & Algorithms',
    abilityName: 'Noise Over Signal',
    abilityEffect: 'COGNITIVE CRISIS: Reduces base Power of non-Hero units on Pure Theory rows to 2 (unless shielded).',
    planetaryWarning: 'For 40 years, lobbies funded doubt against peer-reviewed scientific publications.',
    quote: 'Scientific truth requires method; falsehood only needs a megaphone.'
  },
  'awakening-sobriety': {
    name: 'Ecological Awakening & Sobriety',
    years: 'Civic Tipping Point',
    discipline: 'Scientific Literacy & Cooperation',
    abilityName: 'Scientific Clarity',
    abilityEffect: 'PURIFICATION: Immediately clears all active Planetary Crises across the board.',
    planetaryWarning: 'Grasping physical orders of magnitude lets society act where it truly counts.',
    quote: 'To know in order to foresee, and to foresee in order to protect life.'
  },
  'ai-baron-coal': {
    name: 'Coal & Oil Tycoon',
    years: 'Thermo-Industrial Era',
    discipline: 'Intensive Extractivism',
    abilityName: 'Carbon Rent',
    abilityEffect: 'Raw short-term power, highly vulnerable to Sadi Carnot, René Dumont, and crises.',
    planetaryWarning: '80% of global primary energy still comes from fossil fuels.',
    quote: 'Just one last drilling rig before the transition...'
  },
  'ai-infinite-growth': {
    name: 'Infinite Growth Dogma',
    years: 'Economic Myth',
    discipline: 'Cornucopian Illusion',
    abilityName: 'Magical Decoupling',
    abilityEffect: 'Ignores laws of physics... until Carnot’s Second Law enters the board.',
    planetaryWarning: 'GDP counts money flows while recording forest destruction as wealth creation.',
    quote: 'Technology will solve everything later!'
  },
  'ai-greenwashing': {
    name: 'Greenwashing Alchemist',
    years: 'Modern Marketing',
    discipline: 'Deceptive PR',
    abilityName: 'Green Paint',
    abilityEffect: 'Grants +2 Power to other opponent units on the Biosphere row.',
    planetaryWarning: 'Planting eucalyptus monocultures never replaces a primary old-growth forest.',
    quote: 'Our 2.4-ton SUV is now emotionally carbon-neutral!'
  },
  'ai-doubt-merchant': {
    name: 'Merchant of Doubt',
    years: '1970 – Present',
    discipline: 'Organized Disinformation',
    abilityName: 'Manufactured Controversy',
    abilityEffect: 'Attempts to sow confusion against scientific consensus.',
    planetaryWarning: 'The exact same playbook once used to deny tobacco toxicity.',
    quote: 'It snowed yesterday morning, so global warming is fake!'
  },
  'ai-megabasin': {
    name: 'Soil & Water Hoarder',
    years: 'Agribusiness',
    discipline: 'Pedological Depletion',
    abilityName: 'Aquifer Depletion',
    abilityEffect: 'High base value on the Biosphere row.',
    planetaryWarning: 'Biodiversity erosion and disruption of nitrogen and phosphorus cycles.',
    quote: 'After me, the desert.'
  },
  'ai-planned-obsolescence': {
    name: 'Obsolescence Golem',
    years: 'Hyper-Consumption',
    discipline: 'Rare Metals Waste',
    abilityName: 'Irreversible E-Waste',
    abilityEffect: 'Consumes copper, lithium, and cobalt without true entropic recycling.',
    planetaryWarning: 'The more complex an electronic alloy, the harder its thermodynamic recovery.',
    quote: 'Upgrade your device every ten months!'
  },
  'ai-short-term-djinn': {
    name: 'Short-Term Djinn',
    years: 'High-Frequency Speculation',
    discipline: 'Temporal Blindness',
    abilityName: 'Next Quarter (Hero)',
    abilityEffect: 'OPPONENT HERO: Immune to Planetary Crises.',
    planetaryWarning: 'Financial horizons span 3 months; the carbon cycle spans millennia.',
    quote: 'Only Friday evening’s balance sheet matters.'
  },
  'ai-jet-baron': {
    name: 'Kerosene Warlord',
    years: 'Hypermobility',
    discipline: 'Luxury Emissions',
    abilityName: 'Rebound Effect (Jevons)',
    abilityEffect: 'Gains +5 Power if another opponent unit is on Matter & Energy (Jevons Paradox).',
    planetaryWarning: 'Every efficiency gain absorbed by heavier vehicles cancels energy savings.',
    quote: 'The more efficient the engine, the farther we fly!'
  },
  'ai-crisis-climate': {
    name: 'Climate Chaos (+2.5 °C)',
    years: 'Systemic Shock',
    discipline: 'Biogeophysical Overshoot',
    abilityName: 'Biosphere Rupture',
    abilityEffect: 'Reduces base Power of all non-Hero units on Biosphere rows to 2.',
    planetaryWarning: 'Even extractivists eventually get hit by climate physics.',
    quote: 'There is no profit on a dead planet.'
  },
  'ai-crisis-fog': {
    name: 'Disinformation Fog',
    years: 'Media Storm',
    discipline: 'Public Confusion',
    abilityName: 'Algorithmic Noise',
    abilityEffect: 'Reduces base Power of non-Hero units on Pure Theory rows to 2.',
    planetaryWarning: 'Delaying collective awareness wastes precious decades.',
    quote: 'Everything is relative, nobody knows anything!'
  }
};

Object.assign(CARD_TRANSLATIONS_EN, {
  'reg-rockstrom': {
    years: 'Born 1965',
    discipline: 'Sustainability Science & Planetary Boundaries',
    abilityName: 'The 9 Planetary Boundaries (2009)',
    abilityEffect: 'HERO + LUCIDITY: Clears all active Planetary Crises and grants +2 to Biosphere.',
    planetaryWarning: 'Six of the nine planetary boundaries are already breached: Earth is leaving Holocene stability.',
    quote: 'We are the first generation to know we are destroying Earth, and the last that can act.'
  },
  'reg-spell-montreal': {
    name: 'Spell: Montreal Protocol',
    years: '1987 • Universal Treaty',
    discipline: 'Atmospheric Chemistry & Cooperation',
    abilityName: 'CFC Phase-Out Spell',
    abilityEffect: 'INSTANT SPELL: Clears all active Crises and draws 1 extra card.',
    planetaryWarning: 'Historical proof that humanity can heal a planetary boundary when it listens to chemists.',
    quote: 'The ozone layer is healing thanks to a binding scientific treaty.'
  },
  'reg-meadows': {
    discipline: 'Biophysics & Systems Dynamics (MIT)',
    abilityName: 'The Limits to Growth (1972)',
    abilityEffect: 'SYSTEMS THINKING: Draw 1 card and shield the Pure Theory row.',
    planetaryWarning: 'The 1972 Meadows report modeled 21st-century industrial overshoot without sobriety.',
    quote: 'A system must be judged by its resilience, not its speed of growth.'
  },
  'des-spell-methane': {
    name: 'Spell: Permafrost Methane Bomb',
    years: 'Positive Feedback Loop',
    discipline: 'Arctic Geochemistry',
    abilityName: 'Tipping Point Spell',
    abilityEffect: 'CRISIS SPELL: Reduces all non-Hero units on Biosphere rows to 2 Power.',
    planetaryWarning: 'Arctic permafrost holds twice as much carbon as the entire current atmosphere.',
    quote: 'Certain climate thresholds trigger their own irreversible acceleration.'
  },
  'nash-ideal-21': {
    name: 'John Nash — The Solar Equilibrium (21)',
    years: '1928 – 2015 • Mythic Edition',
    discipline: 'Cooperative Game Theory & Ideal Money',
    abilityName: 'Asymptotic Convergence & Thermodynamic Standard (21M)',
    abilityEffect: 'MYTHIC (HERO + LUCIDITY): Unalterable 21 Power. Clears all active Planetary Crises and grants +2 across Biosphere.',
    planetaryWarning: 'A currency anchored to an incorruptible physical benchmark aligns individual self-interest with long-term planetary stewardship.',
    quote: 'Good money should approach the constancy of a universal physical standard of measure.'
  },
  'moloch-trap-21': {
    name: 'Trap of Moloch — Multipolar Dilemma',
    years: 'Global Coordination Failure',
    discipline: 'Sub-Optimal Non-Cooperative Equilibrium & Race to the Bottom',
    abilityName: 'Planetary Prisoner’s Dilemma',
    abilityEffect: 'MYTHIC (SYSTEMIC HERO): Unalterable 21 Power. Immune to crises and the Second Law while global actors fail to cooperate.',
    planetaryWarning: 'When every actor fears slowing down alone against rivals, blind multipolar competition sacrifices the shared biosphere.',
    quote: 'Individually rational in the short run, collectively catastrophic on a geological scale.'
  },
  'des-pfas-forever': {
    name: 'Forever Chemicals (PFAS)',
    years: 'Boundary #9: Novel Entities',
    discipline: 'Persistent Industrial Chemistry',
    abilityName: 'Unbreakable Carbon-Fluorine Bond',
    abilityEffect: 'Persistently contaminates aquifers and food webs.',
    planetaryWarning: 'Synthetic chemical production now exceeds the biosphere’s assimilation capacity.',
    quote: 'A molecule that never degrades accumulates everywhere.'
  }
});

Object.assign(
  CARD_TRANSLATIONS_EN,
  GENERATED_TRANSLATIONS_EN,
  EXPANSION_300_EN,
  DESTROYERS_15_BOSSES_EN
);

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
  const isSci =
    (card.cardType || (card.row === 'planetary_boundary' ? 'spell' : 'scientist')) === 'scientist' &&
    card.faction !== 'destroyers';

  const fallbackEnBio = isSci
    ? `${distEn ? distEn + ' • ' : ''}${discEn}. Key milestone: ${abEn}.`
    : card.faction === 'destroyers'
    ? `Systemic Lock-In (${discEn}): ${warnEn}`
    : `Issue → Resolution (${discEn}): ${warnEn}`;

  return {
    ...card,
    ...tr,
    distinction: distEn,
    shortBio: tr.shortBio || bioEntry?.en || fallbackEnBio
  };
}