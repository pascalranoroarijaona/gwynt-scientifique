import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  Shield,
  Flame,
  BookOpen,
  Hammer,
  Swords,
  Printer,
  Download,
  Upload,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Award,
  Globe,
  Atom,
  Compass,
  AlertTriangle,
  Snowflake,
  Zap,
  Eye,
  CheckCircle2,
  XCircle,
  Info,
  HelpCircle,
  Layers,
  Languages,
  Image as ImageIcon,
  Search,
  Scale
} from 'lucide-react';
import { UI_TEXT, DISTINCTION_EN, localizeCard } from './i18n';
import { EXPANSION_CARDS, RARITIES } from './data/cards';

// ============================================================================
// 1. DONNÉES FONDAMENTALES : DECK DES SCIENTIFIQUES & LIMITES PLANÉTAIRES
// ============================================================================

const INITIAL_CARDS = [
  {
    id: 'curie-marie',
    name: 'Marie Curie',
    years: '1867 – 1934',
    discipline: 'Physique Nucléaire & Radiochimie',
    distinction: 'Double Nobel',
    row: 'matter_energy',
    power: 15,
    mechanic: 'hero',
    abilityName: 'Rayonnement Inaltérable',
    abilityEffect: 'HÉROS : Insensible à toutes les Crises Planétaires et effets adverses.',
    planetaryWarning: 'La science fondamentale est un bien commun universel : elle a refusé de breveter le radium.',
    quote: 'Dans la vie, rien n’est à craindre, tout est à comprendre.',
    holoStyle: 'gold-nobel',
    emblem: 'radium',
    isCustom: false
  },
  {
    id: 'grothendieck-alexandre',
    name: 'Alexandre Grothendieck',
    years: '1928 – 2014',
    discipline: 'Géométrie Algébrique & Écologie Radicale',
    distinction: 'Médaille Fields',
    row: 'pure_theory',
    power: 14,
    mechanic: 'purify_boost',
    abilityName: 'Survivre et Vivre (1970)',
    abilityEffect: 'HÉROS + LUCIDITÉ : Dissipe toutes les Crises Planétaires actives à son arrivée.',
    planetaryWarning: 'Alerte dès 1970 au CERN et au Collège de France sur l’effondrement écologique et le scientisme aveugle.',
    quote: 'Allons-nous continuer la recherche scientifique vers la destruction ?',
    holoStyle: 'prism-fields',
    emblem: 'topology',
    isCustom: false
  },
  {
    id: 'carnot-sadi',
    name: 'Sadi Carnot',
    years: '1796 – 1832',
    discipline: 'Thermodynamique',
    distinction: 'Pionnier / Fondateur',
    row: 'matter_energy',
    power: 12,
    mechanic: 'scorch_max',
    abilityName: 'Second Principe (Entropie)',
    abilityEffect: 'LOI PHYSIQUE : Détruit la carte non-Héros la plus gourmande du camp adverse (Force ≥ 9).',
    planetaryWarning: 'Aucune machine n’a un rendement de 100 % : la croissance matérielle infinie viole la thermodynamique.',
    quote: 'La puissance motrice de la chaleur est indépendante des agents mis en œuvre.',
    holoStyle: 'gold-nobel',
    emblem: 'thermo',
    isCustom: false
  },
  {
    id: 'lorius-claude',
    name: 'Claude Lorius',
    years: '1932 – 2023',
    discipline: 'Glaciologie & Paléoclimatologie',
    distinction: 'Médaille d’Or CNRS',
    row: 'biosphere',
    power: 11,
    mechanic: 'draw_one',
    abilityName: 'Mémoire des Glaces (Vostok)',
    abilityEffect: 'CAROTTE GLACIAIRE : Piochez immédiatement 1 carte supplémentaire de votre deck.',
    planetaryWarning: 'En lisant les bulles d’air piégées en Antarctique sur 150 000 ans, il a prouvé le lien CO₂ / climat en 1987.',
    quote: 'Dans un verre de whisky avec des glaçons polaires, j’ai vu les bulles de l’atmosphère passée.',
    holoStyle: 'emerald-earth',
    emblem: 'icecore',
    isCustom: false
  },
  {
    id: 'de-gennes-pg',
    name: 'Pierre-Gilles de Gennes',
    years: '1932 – 2007',
    discipline: 'Physique de la Matière Molle',
    distinction: 'Prix Nobel',
    row: 'matter_energy',
    power: 10,
    mechanic: 'row_morale',
    abilityName: 'Transition de Phase',
    abilityEffect: 'SYNERGIE : Octroie +2 de Force à toutes les autres unités alliées sur la ligne Matière & Énergie.',
    planetaryWarning: 'Les systèmes complexes basculent brutalement d’un état à un autre dès qu’un point critique est franchi.',
    quote: 'Il faut croiser les disciplines et ne jamais craindre la boue du réel.',
    holoStyle: 'gold-nobel',
    emblem: 'phase',
    isCustom: false
  },
  {
    id: 'duminil-copin-hugo',
    name: 'Hugo Duminil-Copin',
    years: 'Né en 1985',
    discipline: 'Probabilités & Physique Statistique',
    distinction: 'Médaille Fields',
    row: 'pure_theory',
    power: 10,
    mechanic: 'shield_row',
    abilityName: 'Seuil de Percolation',
    abilityEffect: 'BOUCLIER LOGIQUE : Protège toute la ligne Théorie Pure contre le Brouillard de Désinformation.',
    planetaryWarning: 'Engagé pour intégrer les limites planétaires et les transitions climatiques au cœur de l’école.',
    quote: 'Comprendre comment une multitude d’interactions microscopiques crée un basculement global.',
    holoStyle: 'prism-fields',
    emblem: 'lattice',
    isCustom: false
  },
  {
    id: 'aspect-alain',
    name: 'Alain Aspect',
    years: 'Né en 1947',
    discipline: 'Optique & Physique Quantique',
    distinction: 'Prix Nobel',
    row: 'matter_energy',
    power: 9,
    mechanic: 'quantum_bond',
    abilityName: 'Intrication Quantique (Orsay)',
    abilityEffect: 'INTRICATION : Gagne +5 de Force si au moins un autre scientifique est présent sur sa ligne.',
    planetaryWarning: 'Violation des inégalités de Bell : l’Univers est profondément interconnecté et non-local.',
    quote: 'La mécanique quantique nous oblige à abandonner nos préjugés locaux.',
    holoStyle: 'gold-nobel',
    emblem: 'photons',
    isCustom: false
  },
  {
    id: 'lhuillier-anne',
    name: 'Anne L’Huillier',
    years: 'Née en 1958',
    discipline: 'Physique Attoseconde',
    distinction: 'Prix Nobel',
    row: 'matter_energy',
    power: 9,
    mechanic: 'draw_one',
    abilityName: 'Impulsion Attoseconde',
    abilityEffect: 'ÉCLAIR LASER : Piochez 1 carte supplémentaire dans votre réserve scientifique.',
    planetaryWarning: 'Observer le mouvement des électrons permet de saisir la photosynthèse et l’énergie solaire à la source.',
    quote: 'Une attoseconde est à une seconde ce qu’une seconde est à l’âge de l’Univers.',
    holoStyle: 'gold-nobel',
    emblem: 'laser',
    isCustom: false
  },
  {
    id: 'masson-delmotte-jouzel',
    name: 'V. Masson-Delmotte & J. Jouzel',
    years: 'GIEC • 2007–2026',
    discipline: 'Sciences du Climat & Alerte Citoyenne',
    distinction: 'Médaille d’Or CNRS',
    row: 'biosphere',
    power: 9,
    mechanic: 'clear_weather',
    abilityName: 'Consensus Rigoureux du GIEC',
    abilityEffect: 'LUCIDITÉ TOTALE : Annule toutes les cartes Limites Planétaires actives et octroie +2 à la Biosphère.',
    planetaryWarning: 'Chaque dixième de degré évité compte pour préserver l’habitabilité de la Terre.',
    quote: 'L’inaction coûte infiniment plus cher que la transformation écologique.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    isCustom: false
  },
  {
    id: 'villani-cedric',
    name: 'Cédric Villani',
    years: 'Né en 1973',
    discipline: 'Analyse Mathématique & Gaz Cinétiques',
    distinction: 'Médaille Fields',
    row: 'pure_theory',
    power: 9,
    mechanic: 'row_morale',
    abilityName: 'Amortissement de Landau',
    abilityEffect: 'SYNERGIE : Octroie +2 de Force à tous les autres théoriciens sur la ligne Théorie Pure.',
    planetaryWarning: 'Liaison mathématique entre irréversibilité, entropie de Boltzmann et stabilité des plasmas.',
    quote: 'Les mathématiques sont la poésie des sciences exactes.',
    holoStyle: 'prism-fields',
    emblem: 'topology',
    isCustom: false
  },
  {
    id: 'duflo-esther',
    name: 'Esther Duflo',
    years: 'Née en 1972',
    discipline: 'Économie Expérimentale & Justice Climatique',
    distinction: 'Prix Nobel',
    row: 'biosphere',
    power: 8,
    mechanic: 'draw_one',
    abilityName: 'Preuve de Terrain',
    abilityEffect: 'MÉTHODE EMPIRIQUE : Piochez 1 carte supplémentaire.',
    planetaryWarning: 'Les pays les plus pauvres subissent de plein fouet un réchauffement créé par les plus riches.',
    quote: 'Remplacer les dogmes économiques par des expériences concrètes sur le terrain.',
    holoStyle: 'gold-nobel',
    emblem: 'biosphere',
    isCustom: false
  },
  {
    id: 'dumont-rene',
    name: 'René Dumont',
    years: '1904 – 2001',
    discipline: 'Agronomie Tropicale & Écologie Politique',
    distinction: 'Pionnier / Fondateur',
    row: 'biosphere',
    power: 8,
    mechanic: 'scorch_max',
    abilityName: 'Le Verre d’Eau et la Pomme (1974)',
    abilityEffect: 'SOBRIÉTÉ : Élimine la carte adverse non-Héros la plus gourmande (Force ≥ 9).',
    planetaryWarning: 'Premier candidat écologiste en 1974 : il alertait en direct à la télé sur la fin de l’eau potable et des sols.',
    quote: 'Nous allons à la famine et au chaos climatique si nous poursuivons ce gaspillage.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    isCustom: false
  },
  {
    id: 'ranaora-pascal',
    name: 'Ranaora Pascal',
    years: 'Né en 1987',
    discipline: 'Aquapoésie Nashienne & Satoshi',
    distinction: 'Pionnier / Fondateur',
    row: 'biosphere',
    power: '7',
    mechanic: 'hero',
    abilityName: 'Réalité du Monde & Créateur du Jeu',
    abilityEffect: 'HÉROS DES PETITS MALGACHES : Temps Thermique & Planète Kardashev-I. Carte Décorative. Très Difficile à Obtenir.',
    planetaryWarning: 'On peut déconner de temps en temps, mais pas trop longtemps tous ensemble.',
    quote: 'Explique le bon vivre-ensemble avec un peu de noix de coco et de bronzage à 37°C.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    customImage: '',
    isCustom: false
  },
  // --- CARTES SPÉCIALES : DÉPASSEMENT DES LIMITES PLANÉTAIRES (MÉTÉO GWYNT) ---
  {
    id: 'crisis-climate',
    name: 'Chaos Climatique (+2,5 °C)',
    years: 'Limite Planétaire #1',
    discipline: 'Forçage Radiatif & Événements Extrêmes',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    targetRow: 'biosphere',
    power: 0,
    mechanic: 'crisis_biosphere',
    abilityName: 'Rupture de la Biosphère',
    abilityEffect: 'CRISE GLOBALE : Réduit à 2 la Force de base de toutes les unités non-Héros sur les lignes Biosphère (Alliée et Adverse).',
    planetaryWarning: 'Seuil sécuritaire de 350 ppm de CO₂ largement franchi (> 425 ppm).',
    quote: 'La Terre ne négocie pas avec la comptabilité humaine.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis',
    isCustom: false
  },
  {
    id: 'crisis-entropy',
    name: 'Épuisement & Entropie Fossile',
    years: 'Limite Planétaire #2',
    discipline: 'Pic Énergétique & Cycles Biogéochimiques',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    targetRow: 'matter_energy',
    power: 0,
    mechanic: 'crisis_matter',
    abilityName: 'Pénurie Thermodynamique',
    abilityEffect: 'CRISE MATÉRIELLE : Réduit à 2 la Force de base de toutes les unités non-Héros sur les lignes Matière & Énergie.',
    planetaryWarning: 'Extraction minière et combustion de millions d’années de carbone fossile en deux siècles.',
    quote: 'Celui qui croit à une croissance exponentielle infinie dans un monde fini est soit un fou, soit un économiste.',
    holoStyle: 'crimson-crisis',
    emblem: 'thermo',
    isCustom: false
  },
  {
    id: 'crisis-fog',
    name: 'Brouillard de Désinformation',
    years: 'Limite Cognitive',
    discipline: 'Fabrique du Doute & Algorithmique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    targetRow: 'pure_theory',
    power: 0,
    mechanic: 'crisis_theory',
    abilityName: 'Bruit contre Signal',
    abilityEffect: 'CRISE COGNITIVE : Réduit à 2 la Force de base des unités non-Héros sur les lignes Théorie Pure (sauf bouclier actif).',
    planetaryWarning: 'Pendant 40 ans, des lobbys ont financé le doute contre les publications scientifiques évaluées par les pairs.',
    quote: 'La vérité scientifique demande de la méthode ; le mensonge ne demande qu’un mégaphone.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis',
    isCustom: false
  },
  {
    id: 'awakening-sobriety',
    name: 'Éveil Écologique & Sobriété',
    years: 'Bascule Citoyenne',
    discipline: 'Éducation Scientifique & Coopération',
    distinction: 'Pionnier / Fondateur',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'clear_weather',
    abilityName: 'Clarté Scientifique',
    abilityEffect: 'PURIFICATION : Dissipe immédiatement toutes les Crises Planétaires actives sur le plateau.',
    planetaryWarning: 'Comprendre les ordres de grandeur physiques permet d’agir là où cela compte vraiment.',
    quote: 'Savoir pour prévoir, afin de pouvoir protéger le vivant.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    isCustom: false
  }
];

// Merge existing cards + new expansion cards and assign default faction/rarity/manaCost
const ALL_BASE_CARDS = [
  ...INITIAL_CARDS.map((c) => ({
    faction: c.row === 'planetary_boundary' && c.mechanic !== 'clear_weather' ? 'destroyers' : 'regenerators',
    cardType: c.row === 'planetary_boundary' ? 'spell' : 'scientist',
    rarity: c.distinction?.includes('Nobel') || c.distinction?.includes('Fields') ? 'legendary' : 'rare',
    manaCost: Math.max(1, Math.min(6, Math.ceil((Number(c.power) || 6) / 3))),
    ...c
  })),
  ...EXPANSION_CARDS
];

// Deck de l'IA adverse : "Coalition Extractiviste & Mythes du Court-Terme"
const AI_OPPONENT_DECK = [
  {
    id: 'ai-baron-coal',
    name: 'Magnat du Charbon & Pétrole',
    years: 'Ère Thermo-Industrielle',
    discipline: 'Extractivisme Intensif',
    distinction: 'Lobby Fossile',
    row: 'matter_energy',
    power: 12,
    mechanic: 'none',
    abilityName: 'Rente Carbonée',
    abilityEffect: 'Puissance brute à court terme, mais très vulnérable à Sadi Carnot, René Dumont et aux crises.',
    planetaryWarning: '80 % de l’énergie primaire mondiale provient encore des fossiles.',
    quote: 'Encore un dernier forage avant la transition...',
    holoStyle: 'crimson-crisis',
    emblem: 'thermo'
  },
  {
    id: 'ai-infinite-growth',
    name: 'Dogme de la Croissance Infinie',
    years: 'Mythe Économique',
    discipline: 'Illusion Cornucopienne',
    distinction: 'Mythe',
    row: 'pure_theory',
    power: 11,
    mechanic: 'none',
    abilityName: 'Découplage Magique',
    abilityEffect: 'Ignore les lois de la physique... jusqu’à ce que le Second Principe de Carnot entre en jeu.',
    planetaryWarning: 'Le PIB mesure les flux monétaires mais compte la destruction des forêts comme une richesse.',
    quote: 'La technologie résoudra tout plus tard !',
    holoStyle: 'crimson-crisis',
    emblem: 'lattice'
  },
  {
    id: 'ai-greenwashing',
    name: 'Alchimiste du Greenwashing',
    years: 'Marketing Moderne',
    discipline: 'Communication Trompeuse',
    distinction: 'Mythe',
    row: 'biosphere',
    power: 9,
    mechanic: 'row_morale',
    abilityName: 'Peinture Verte',
    abilityEffect: 'Donne +2 aux autres unités adverses de la ligne Biosphère.',
    planetaryWarning: 'Planter des monocultures d’eucalyptus ne remplace jamais une forêt primaire.',
    quote: 'Notre SUV de 2,4 tonnes est désormais neutre en émotions !',
    holoStyle: 'crimson-crisis',
    emblem: 'biosphere'
  },
  {
    id: 'ai-doubt-merchant',
    name: 'Marchand de Doute',
    years: '1970 – Présent',
    discipline: 'Désinformation Organisée',
    distinction: 'Lobby Fossile',
    row: 'pure_theory',
    power: 8,
    mechanic: 'none',
    abilityName: 'Controverse Fabriquée',
    abilityEffect: 'Tente de semer la confusion face au consensus scientifique.',
    planetaryWarning: 'Les mêmes stratégies que celles utilisées pour nier la nocivité du tabac.',
    quote: 'Il a neigé hier matin, donc le réchauffement n’existe pas !',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis'
  },
  {
    id: 'ai-megabasin',
    name: 'Accapareur des Sols & Eaux',
    years: 'Agro-Industrie',
    discipline: 'Épuisement Pédologique',
    distinction: 'Extractivisme',
    row: 'biosphere',
    power: 10,
    mechanic: 'none',
    abilityName: 'Assèchement des Nappes',
    abilityEffect: 'Forte valeur initiale sur la ligne Biosphère.',
    planetaryWarning: 'Érosion de la biodiversité et perturbation des cycles de l’azote et du phosphore.',
    quote: 'Après moi, le désert.',
    holoStyle: 'crimson-crisis',
    emblem: 'biosphere'
  },
  {
    id: 'ai-planned-obsolescence',
    name: 'Golem de l’Obsolescence',
    years: 'Hyper-Consommation',
    discipline: 'Gaspillage des Métaux Rares',
    distinction: 'Extractivisme',
    row: 'matter_energy',
    power: 8,
    mechanic: 'none',
    abilityName: 'Déchet Irréversible',
    abilityEffect: 'Consomme du cuivre, du lithium et du cobalt sans recyclage réel.',
    planetaryWarning: 'Plus un alliage électronique est complexe, plus son recyclage entropique est difficile.',
    quote: 'Changez de modèle tous les dix mois !',
    holoStyle: 'crimson-crisis',
    emblem: 'radium'
  },
  {
    id: 'ai-short-term-djinn',
    name: 'Djinn du Court-Terme',
    years: 'Spéculation Haute Fréquence',
    discipline: 'Aveuglement Temporel',
    distinction: 'Héros du Chaos',
    row: 'pure_theory',
    power: 10,
    mechanic: 'hero',
    abilityName: 'Trimestre Suivant (Héros)',
    abilityEffect: 'HÉROS ADVERSE : Insensible aux Crises Planétaires.',
    planetaryWarning: 'L’horizon financier est de 3 mois ; celui du cycle du carbone se compte en millénaires.',
    quote: 'Seul le bilan de vendredi soir compte.',
    holoStyle: 'crimson-crisis',
    emblem: 'photons'
  },
  {
    id: 'ai-jet-baron',
    name: 'Seigneur Kérosène',
    years: 'Hypermobilité',
    discipline: 'Émissions Somptuaires',
    distinction: 'Extractivisme',
    row: 'matter_energy',
    power: 9,
    mechanic: 'quantum_bond',
    abilityName: 'Effet Rebond (Jevons)',
    abilityEffect: 'Gagne +5 si une autre unité adverse est sur Matière & Énergie (Paradoxe de Jevons).',
    planetaryWarning: 'Chaque gain d’efficacité énergétique absorbé par des véhicules plus lourds annule les économies.',
    quote: 'Plus le moteur est efficace, plus on va loin !',
    holoStyle: 'crimson-crisis',
    emblem: 'laser'
  },
  {
    id: 'ai-crisis-climate',
    name: 'Chaos Climatique (+2,5 °C)',
    years: 'Choc Systémique',
    discipline: 'Dépassement Biogéophysique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'crisis_biosphere',
    abilityName: 'Rupture de la Biosphère',
    abilityEffect: 'Réduit à 2 la Force de base de toutes les unités non-Héros sur les lignes Biosphère.',
    planetaryWarning: 'Même les extractivistes finissent frappés par la physique du climat.',
    quote: 'Il n’y a pas de profit sur une planète morte.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis'
  },
  {
    id: 'ai-crisis-fog',
    name: 'Brouillard de Désinformation',
    years: 'Tempête Médiatique',
    discipline: 'Confusion Publique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'crisis_theory',
    abilityName: 'Bruit Algorithmique',
    abilityEffect: 'Réduit à 2 la Force de base des unités non-Héros sur Théorie Pure.',
    planetaryWarning: 'Ralentir la prise de conscience fait perdre des décennies précieuses.',
    quote: 'Tout se vaut, personne ne sait rien !',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis'
  }
];

const ROW_META = {
  biosphere: {
    label: 'Biosphère & Terrain',
    short: 'Biosphère',
    witcherEq: 'Corps-à-corps',
    color: 'text-emerald-300',
    bg: 'bg-emerald-950/50',
    border: 'border-emerald-600/50',
    icon: Globe
  },
  matter_energy: {
    label: 'Matière & Énergie',
    short: 'Matière & Énergie',
    witcherEq: 'Distance',
    color: 'text-amber-300',
    bg: 'bg-amber-950/50',
    border: 'border-amber-600/50',
    icon: Atom
  },
  pure_theory: {
    label: 'Théorie Pure',
    short: 'Théorie Pure',
    witcherEq: 'Siège',
    color: 'text-cyan-300',
    bg: 'bg-cyan-950/50',
    border: 'border-cyan-600/50',
    icon: Compass
  },
  economy_philosophy: {
    label: 'Économie & Philosophie',
    short: 'Éco & Philo',
    witcherEq: 'Gouvernance',
    color: 'text-purple-300',
    bg: 'bg-purple-950/50',
    border: 'border-purple-600/50',
    icon: Scale
  },
  planetary_boundary: {
    label: 'Limite Planétaire / Spécial',
    short: 'Limite / Climat',
    witcherEq: 'Météo',
    color: 'text-rose-300',
    bg: 'bg-rose-950/50',
    border: 'border-rose-600/50',
    icon: AlertTriangle
  }
};

// ============================================================================
// 2. ILLUSTRATIONS VECTORIELLES PROCÉDURALES (STYLE GRAVURE ALCHIMIQUE / SCIENCE)
// ============================================================================

function ScientificArtwork({ emblem = 'radium', holoStyle = 'gold-nobel', customImage = '' }) {
  if (customImage) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-slate-950 flex items-center justify-center">
        <img
          src={customImage}
          alt="Illustration scientifique"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/30 pointer-events-none" />
      </div>
    );
  }

  const palette = {
    'gold-nobel': { primary: '#fbbf24', secondary: '#f59e0b', glow: 'rgba(251, 191, 36, 0.25)', bg1: '#1c1507', bg2: '#0f172a' },
    'prism-fields': { primary: '#38bdf8', secondary: '#c084fc', glow: 'rgba(56, 189, 248, 0.25)', bg1: '#0b1528', bg2: '#1e1030' },
    'emerald-earth': { primary: '#34d399', secondary: '#a3e635', glow: 'rgba(52, 211, 153, 0.25)', bg1: '#062019', bg2: '#0f172a' },
    'crimson-crisis': { primary: '#fb7185', secondary: '#f97316', glow: 'rgba(251, 113, 133, 0.28)', bg1: '#280911', bg2: '#170d0a' }
  }[holoStyle] || { primary: '#fbbf24', secondary: '#38bdf8', glow: 'rgba(251,191,36,0.2)', bg1: '#0f172a', bg2: '#020617' };

  return (
    <svg viewBox="0 0 240 145" className="w-full h-full select-none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id={`grad-${emblem}-${holoStyle}`} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor={palette.glow} />
          <stop offset="60%" stopColor={palette.bg1} />
          <stop offset="100%" stopColor={palette.bg2} />
        </radialGradient>
      </defs>

      {/* Fond étoilé / géométrique style codex Witcher */}
      <rect width="240" height="145" fill={`url(#grad-${emblem}-${holoStyle})`} />
      <circle cx="120" cy="72" r="62" fill="none" stroke={palette.primary} strokeOpacity="0.18" strokeDasharray="3 4" />
      <circle cx="120" cy="72" r="50" fill="none" stroke={palette.secondary} strokeOpacity="0.22" strokeWidth="0.75" />
      <line x1="12" y1="72" x2="228" y2="72" stroke={palette.primary} strokeOpacity="0.12" />
      <line x1="120" y1="8" x2="120" y2="137" stroke={palette.primary} strokeOpacity="0.12" />

      {/* Emblèmes spécifiques par discipline */}
      {emblem === 'radium' && (
        <g transform="translate(120,72)">
          <ellipse rx="46" ry="18" fill="none" stroke={palette.primary} strokeWidth="1.6" />
          <ellipse rx="46" ry="18" fill="none" stroke={palette.primary} strokeWidth="1.6" transform="rotate(60)" />
          <ellipse rx="46" ry="18" fill="none" stroke={palette.secondary} strokeWidth="1.6" transform="rotate(120)" />
          <circle r="9" fill={palette.primary} />
          <circle r="15" fill="none" stroke={palette.primary} strokeDasharray="2 2" />
          <circle cx="46" cy="0" r="3.5" fill={palette.secondary} />
          <circle cx="-23" cy="39" r="3.5" fill={palette.primary} />
          <circle cx="-23" cy="-39" r="3.5" fill={palette.secondary} />
        </g>
      )}

      {emblem === 'topology' && (
        <g transform="translate(120,72)" fill="none" strokeLinecap="round">
          <polygon points="0,-46 40,24 -40,24" stroke={palette.primary} strokeWidth="1.7" />
          <polygon points="0,46 40,-24 -40,-24" stroke={palette.secondary} strokeWidth="1.4" strokeOpacity="0.85" />
          <path d="M -32,0 C -32,-28 32,-28 32,0 C 32,28 -32,28 -32,0 Z" stroke={palette.primary} strokeWidth="2" />
          <path d="M -14,0 C -8,-10 8,-10 14,0 C 8,10 -8,10 -14,0 Z" stroke={palette.secondary} strokeWidth="1.5" />
        </g>
      )}

      {emblem === 'thermo' && (
        <g transform="translate(120,72)" fill="none">
          <rect x="-42" y="-30" width="84" height="60" rx="6" stroke={palette.primary} strokeWidth="1.6" />
          <path d="M -32,18 Q -10,-28 10,6 T 34,-18" stroke={palette.secondary} strokeWidth="2.4" />
          <circle cx="-22" cy="-10" r="3" fill={palette.primary} />
          <circle cx="0" cy="-16" r="2.5" fill={palette.secondary} />
          <circle cx="20" cy="12" r="3.5" fill={palette.primary} />
          <circle cx="-10" cy="14" r="2.5" fill={palette.secondary} />
          <path d="M 0,-42 L 7,-30 L -7,-30 Z" fill={palette.primary} />
        </g>
      )}

      {emblem === 'icecore' && (
        <g transform="translate(120,72)" fill="none" stroke={palette.primary} strokeWidth="1.6">
          <line x1="0" y1="-44" x2="0" y2="44" />
          <line x1="-38" y1="-22" x2="38" y2="22" />
          <line x1="-38" y1="22" x2="38" y2="-22" />
          <polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" stroke={palette.secondary} strokeWidth="1.8" />
          <circle cx="0" cy="0" r="6" fill={palette.primary} fillOpacity="0.35" />
        </g>
      )}

      {emblem === 'biosphere' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="38" stroke={palette.primary} strokeWidth="1.8" />
          <ellipse rx="38" ry="15" stroke={palette.secondary} strokeWidth="1.2" />
          <ellipse rx="16" ry="38" stroke={palette.primary} strokeWidth="1.2" />
          <path d="M 0,26 C -18,8 -18,-18 0,-30 C 18,-18 18,8 0,26 Z" fill={palette.primary} fillOpacity="0.25" stroke={palette.secondary} strokeWidth="1.6" />
        </g>
      )}

      {emblem === 'photons' && (
        <g transform="translate(120,72)" fill="none">
          <circle cx="-22" cy="0" r="18" stroke={palette.primary} strokeWidth="1.8" />
          <circle cx="22" cy="0" r="18" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M -52,0 Q -38,-16 -24,0 T 4,0 T 32,0 T 52,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="-22" cy="0" r="4" fill={palette.secondary} />
          <circle cx="22" cy="0" r="4" fill={palette.primary} />
        </g>
      )}

      {emblem === 'laser' && (
        <g transform="translate(120,72)" fill="none">
          <line x1="-56" y1="0" x2="56" y2="0" stroke={palette.secondary} strokeWidth="2.6" />
          <path d="M -45,0 L -35,-8 L -25,8 L -15,-22 L -5,24 L 5,-38 L 15,38 L 25,-18 L 35,10 L 45,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="5" cy="0" r="28" stroke={palette.primary} strokeOpacity="0.35" strokeDasharray="4 3" />
        </g>
      )}

      {emblem === 'lattice' && (
        <g transform="translate(120,72)" fill="none">
          {[-30, -10, 10, 30].map((x) =>
            [-30, -10, 10, 30].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="3.2"
                fill={(x + y) % 40 === 0 ? palette.primary : palette.secondary}
              />
            ))
          )}
          <path d="M -30,-30 L -10,-30 L -10,-10 L 10,-10 L 10,10 L 30,10 L 30,30" stroke={palette.primary} strokeWidth="2.4" />
          <path d="M -30,10 L -10,10 L -10,30" stroke={palette.secondary} strokeWidth="1.6" />
        </g>
      )}

      {emblem === 'phase' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="40" stroke={palette.primary} strokeWidth="1.6" />
          <path d="M 0,0 L 0,-40" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M 0,0 L 35,20" stroke={palette.primary} strokeWidth="1.8" />
          <path d="M 0,0 L -35,20" stroke={palette.secondary} strokeWidth="1.8" />
          <circle r="5" fill={palette.primary} />
        </g>
      )}

      {emblem === 'crisis' && (
        <g transform="translate(120,72)" fill="none">
          <polygon points="0,-42 44,34 -44,34" stroke={palette.primary} strokeWidth="2.4" fill={palette.primary} fillOpacity="0.15" />
          <line x1="0" y1="-16" x2="0" y2="12" stroke={palette.secondary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="23" r="2.8" fill={palette.secondary} />
        </g>
      )}

      {/* Coins d'ornement Witcher */}
      <path d="M 6,20 L 6,6 L 20,6" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 234,20 L 234,6 L 220,6" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 6,125 L 6,139 L 20,139" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 234,125 L 234,139 L 220,139" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
    </svg>
  );
}

// ============================================================================
// 3. COMPOSANT CARTE HOLOGRAPHIQUE 3D INTERACTIVE (STYLE GWYNT x POKÉMON)
// ============================================================================

function HoloCard({
  card: rawCard,
  lang = 'fr',
  compact = false,
  onClick,
  selected = false,
  effectivePower = null,
  forPrint = false
}) {
  const card = localizeCard(rawCard, lang);
  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMouseMove = (e) => {
    if (forPrint || compact || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    const ry = ((px - 50) / 50) * 10;
    const rx = -((py - 50) / 50) * 10;
    setTilt({ rx, ry, gx: px, gy: py, hovering: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const frameStyles = {
    'gold-nobel': {
      border: 'border-amber-400/80',
      badgeBg: 'bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-700 text-slate-950',
      tag: 'text-amber-300 bg-amber-950/80 border-amber-500/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.34), rgba(245,158,11,0.12) 38%, transparent 70%)`
    },
    'prism-fields': {
      border: 'border-cyan-400/80',
      badgeBg: 'bg-gradient-to-br from-cyan-300 via-sky-400 to-purple-600 text-slate-950',
      tag: 'text-cyan-200 bg-cyan-950/80 border-cyan-400/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(56,189,248,0.36), rgba(192,132,252,0.18) 42%, transparent 72%)`
    },
    'emerald-earth': {
      border: 'border-emerald-400/80',
      badgeBg: 'bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-700 text-slate-950',
      tag: 'text-emerald-200 bg-emerald-950/80 border-emerald-400/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(52,211,153,0.34), rgba(163,230,53,0.12) 40%, transparent 70%)`
    },
    'crimson-crisis': {
      border: 'border-rose-500/80',
      badgeBg: 'bg-gradient-to-br from-rose-400 via-red-500 to-orange-700 text-white',
      tag: 'text-rose-200 bg-rose-950/80 border-rose-500/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,113,133,0.34), rgba(249,115,22,0.14) 40%, transparent 70%)`
    }
  }[card.holoStyle] || {
    border: 'border-amber-400/70',
    badgeBg: 'bg-amber-400 text-slate-950',
    tag: 'text-amber-200 bg-slate-900 border-amber-500/40',
    glare: 'none'
  };

  const baseRowInfo = ROW_META[card.row] || ROW_META.biosphere;
  const rowInfo = {
    ...baseRowInfo,
    ...(t.rows[card.row] || {})
  };
  const RowIcon = rowInfo.icon;
  const isHero = card.mechanic === 'hero' || card.mechanic === 'purify_boost';
  const shownPower = effectivePower !== null ? effectivePower : card.power;
  const powerDiff = effectivePower !== null ? effectivePower - card.power : 0;

  // Version miniature pour les lignes du plateau Gwynt
  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={`${card.name} — ${card.abilityName}: ${card.abilityEffect}`}
        className={`group relative w-28 sm:w-32 rounded-lg border-2 ${frameStyles.border} bg-slate-900/95 p-1.5 text-left shadow-lg transition-all hover:-translate-y-1 ${
          selected ? 'ring-2 ring-amber-300 scale-105' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow ${
              card.row === 'planetary_boundary'
                ? 'bg-rose-600 text-white'
                : powerDiff > 0
                ? 'bg-emerald-400 text-slate-950'
                : powerDiff < 0
                ? 'bg-rose-500 text-white'
                : frameStyles.badgeBg
            }`}
          >
            {card.row === 'planetary_boundary' ? '⚡' : shownPower}
          </span>
          <div className="flex items-center gap-0.5">
            {isHero && <Shield className="w-3.5 h-3.5 text-amber-300" />}
            <RowIcon className={`w-3.5 h-3.5 ${rowInfo.color}`} />
          </div>
        </div>
        <div className="h-12 rounded overflow-hidden border border-slate-700/70 mb-1">
          <ScientificArtwork
            emblem={card.emblem}
            holoStyle={card.holoStyle}
            customImage={card.customImage}
          />
        </div>
        <p className="text-[11px] font-bold text-slate-100 truncate leading-tight">
          {card.name}
        </p>
        <p className="text-[9px] text-slate-400 truncate">{card.abilityName}</p>
      </button>
    );
  }

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform:
          !forPrint && tilt.hovering
            ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
            : 'perspective(950px) rotateX(0deg) rotateY(0deg)',
        transition: tilt.hovering ? 'transform 60ms ease-out' : 'transform 320ms ease-out'
      }}
      className={`relative select-none rounded-xl border-2 ${frameStyles.border} bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-100 shadow-2xl overflow-hidden flex flex-col justify-between ${
        forPrint ? 'w-[63mm] h-[88mm] p-2 shadow-none' : 'w-full max-w-[295px] min-h-[420px] p-3'
      } ${onClick ? 'cursor-pointer' : ''} ${selected ? 'ring-4 ring-amber-400' : ''}`}
    >
      {/* Reflet holographique dynamique */}
      {!forPrint && tilt.hovering && (
        <div
          className="pointer-events-none absolute inset-0 z-20 mix-blend-screen transition-opacity"
          style={{ background: frameStyles.glare }}
        />
      )}

      {/* En-tête : Force Gwynt + Nom + Ligne */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`shrink-0 ${
                forPrint ? 'w-7 h-7 text-sm' : 'w-9 h-9 text-base'
              } rounded-full font-black flex items-center justify-center shadow-md border border-white/30 ${frameStyles.badgeBg}`}
            >
              {card.row === 'planetary_boundary' ? '✦' : shownPower}
            </div>
            <div className="min-w-0">
              <h3
                className={`font-serif font-bold tracking-tight text-amber-50 leading-tight truncate ${
                  forPrint ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {card.name}
              </h3>
              <p className={`${forPrint ? 'text-[8px]' : 'text-[10px]'} text-slate-400 truncate`}>
                {card.years} • {card.discipline}
              </p>
            </div>
          </div>

          <div
            title={rowInfo.label}
            className={`shrink-0 p-1.5 rounded-lg border ${rowInfo.border} ${rowInfo.bg} flex items-center gap-1`}
          >
            {isHero && <Shield className="w-3.5 h-3.5 text-amber-300" title="Héros Immunisé" />}
            <RowIcon className={`w-4 h-4 ${rowInfo.color}`} />
          </div>
        </div>

        {/* Cadre Illustration */}
        <div
          className={`relative rounded-lg overflow-hidden border border-amber-500/30 ${
            forPrint ? 'h-24 mb-1.5' : 'h-36 mb-2.5'
          }`}
        >
          <ScientificArtwork
            emblem={card.emblem}
            holoStyle={card.holoStyle}
            customImage={card.customImage}
          />
          <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1">
            <span
              className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border backdrop-blur-sm ${frameStyles.tag}`}
            >
              ★ {card.distinction}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-950/85 text-slate-300 border border-slate-700">
              {rowInfo.short}
            </span>
          </div>
        </div>

        {/* Capacité de jeu (Gwynt) */}
        <div
          className={`rounded-lg bg-slate-900/90 border border-slate-800 ${
            forPrint ? 'p-1.5 mb-1' : 'p-2 mb-2'
          }`}
        >
          <div className="flex items-center gap-1 text-amber-300 font-bold text-[11px] mb-0.5">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate">{card.abilityName}</span>
          </div>
          <p className={`${forPrint ? 'text-[8px] leading-snug' : 'text-[11px] leading-snug'} text-slate-200`}>
            {card.abilityEffect}
          </p>
        </div>

        {/* Alerte Planétaire / Leçon scientifique */}
        <div
          className={`rounded-lg bg-emerald-950/25 border border-emerald-700/30 ${
            forPrint ? 'p-1' : 'p-2'
          }`}
        >
          <p className={`${forPrint ? 'text-[7.5px] leading-tight' : 'text-[10.5px] leading-snug'} text-emerald-200/95`}>
            <strong className="text-emerald-300">{t.cardLabelLimit}</strong> {card.planetaryWarning}
          </p>
        </div>
      </div>

      {/* Citation historique en pied de carte */}
      <div className="pt-1.5 mt-1.5 border-t border-slate-800/90">
        <p
          className={`italic font-serif text-amber-100/75 ${
            forPrint ? 'text-[7.5px] line-clamp-2' : 'text-[10.5px] line-clamp-2'
          }`}
        >
          « {card.quote} »
        </p>
      </div>
    </div>
  );
}

// Verso officiel pour l'impression Recto-Verso à l'école
function CardBackPrint({ lang = 'fr' }) {
  const t = UI_TEXT[lang] || UI_TEXT.fr;
  return (
    <div className="w-[63mm] h-[88mm] rounded-xl border-2 border-amber-500/80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-3 flex flex-col items-center justify-between text-center relative overflow-hidden">
      <div className="w-full flex justify-between text-[8px] text-amber-400/70 font-mono">
        <span>NOBEL • FIELDS</span>
        <span>{t.cardBackTopRight}</span>
      </div>
      <div className="my-auto flex flex-col items-center">
        <div className="w-20 h-20 rounded-full border-2 border-amber-400/70 flex items-center justify-center bg-amber-500/10 mb-3">
          <Atom className="w-11 h-11 text-amber-300" />
        </div>
        <h4 className="font-serif font-bold text-sm tracking-widest text-amber-200 uppercase">
          Gwynt Scientifique
        </h4>
        <p className="text-[9px] text-emerald-300 tracking-wider uppercase mt-1">
          {t.subtitleTag}
        </p>
      </div>
      <div className="text-[7.5px] text-slate-400 italic font-serif">
        {t.cardBackQuote}
      </div>
    </div>
  );
}

// ============================================================================
// 4. MOTEUR DE CALCUL DES SCORES GWYNT (SYNERGIES, CRISES, BOUCLIERS, HÉROS)
// ============================================================================

function computeSideScores(sideRows, activeCrises) {
  const rowKeys = ['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy'];
  const rowTotals = {};
  const unitEffectivePowers = {};

  rowKeys.forEach((rk) => {
    const cards = sideRows[rk] || [];
    const hasShield = cards.some((c) => c.mechanic === 'shield_row');
    const moraleCount = cards.filter((c) => c.mechanic === 'row_morale').length;
    const consensusActive =
      rk === 'biosphere' && cards.some((c) => c.mechanic === 'clear_weather');

    const isCrisisOnRow =
      (rk === 'biosphere' && activeCrises.biosphere) ||
      (rk === 'matter_energy' && activeCrises.matter_energy) ||
      (rk === 'pure_theory' && activeCrises.pure_theory && !hasShield);

    let sum = 0;
    cards.forEach((card, idx) => {
      const isHero = card.mechanic === 'hero' || card.mechanic === 'purify_boost';
      let p = card.power;

      if (!isHero) {
        if (isCrisisOnRow) {
          p = Math.min(p, 2);
        }
        // Bonus d'Intrication Quantique (Alain Aspect / Effet Rebond)
        if (card.mechanic === 'quantum_bond' && cards.length >= 2) {
          p += 5;
        }
        // Bonus de synergie de ligne (de Gennes, Villani, etc.)
        const otherMorale = card.mechanic === 'row_morale' ? moraleCount - 1 : moraleCount;
        if (otherMorale > 0) {
          p += otherMorale * 2;
        }
        if (consensusActive && card.mechanic !== 'clear_weather') {
          p += 2;
        }
      }

      unitEffectivePowers[`${card.uid || card.id}-${idx}`] = p;
      sum += p;
    });

    rowTotals[rk] = sum;
  });

  const total =
    rowTotals.biosphere +
    rowTotals.matter_energy +
    rowTotals.pure_theory +
    (rowTotals.economy_philosophy || 0);
  return { rowTotals, total, unitEffectivePowers };
}

// ============================================================================
// 5. APPLICATION PRINCIPALE (4 ONGLETS : COLLECTION, FORGE, DUEL, IMPRIMERIE)
// ============================================================================

const GITHUB_REPO_URL = 'https://github.com/pascalranoroarijaona/gwynt-scientifique';
const STORAGE_KEY = 'gwynt_scientifique_cards_v2';
const LANG_STORAGE_KEY = 'gwynt_scientifique_lang';
const CACHE_PREF_KEY = 'gwynt_scientifique_cache_enabled';

// Interrupteur "Backend / Dev" par défaut :
// false = ne met JAMAIS les cartes en cache (idéal pendant le développement)
// true  = sauvegarde automatique dans localStorage
const DEFAULT_CACHE_ENABLED = false;

const EMPTY_FORGE_FORM = {
  id: '',
  name: 'Jean Perrin',
  years: '1870 – 1942',
  discipline: 'Physique Atomique & Création du CNRS',
  distinction: 'Prix Nobel',
  row: 'matter_energy',
  power: 10,
  mechanic: 'row_morale',
  abilityName: 'Réalité des Atomes & CNRS (1939)',
  abilityEffect: 'SYNERGIE : Octroie +2 de Force à tous les chercheurs alliés sur sa ligne.',
  planetaryWarning: 'Sans institutions publiques de recherche libre, une société navigue à l’aveugle.',
  quote: 'Expliquer le visible compliqué par de l’invisible simple.',
  holoStyle: 'gold-nobel',
  emblem: 'radium',
  customImage: ''
};

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || 'fr';
    } catch {
      return 'fr';
    }
  });
  const t = UI_TEXT[lang] || UI_TEXT.fr;

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (err) {
      console.error('Erreur sauvegarde langue:', err);
    }
  }, [lang]);

  const [cacheEnabled, setCacheEnabled] = useState(() => {
    try {
      const pref = localStorage.getItem(CACHE_PREF_KEY);
      return pref !== null ? pref === 'true' : DEFAULT_CACHE_ENABLED;
    } catch {
      return DEFAULT_CACHE_ENABLED;
    }
  });

  // Chargement initial : si le cache est désactivé, charge toujours ALL_BASE_CARDS à neuf
  const [cards, setCards] = useState(() => {
    const isCacheOn = (() => {
      try {
        const pref = localStorage.getItem(CACHE_PREF_KEY);
        return pref !== null ? pref === 'true' : DEFAULT_CACHE_ENABLED;
      } catch {
        return DEFAULT_CACHE_ENABLED;
      }
    })();

    if (!isCacheOn) {
      return ALL_BASE_CARDS;
    }

    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('gwynt_scientifique_cards_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((c) => c.id));
          const missingDefaults = ALL_BASE_CARDS.filter((c) => !existingIds.has(c.id));
          return [...parsed, ...missingDefaults];
        }
      }
    } catch (err) {
      console.error('Erreur lecture localStorage:', err);
    }
    return ALL_BASE_CARDS;
  });

  // Faction filter ('all' | 'regenerators' | 'destroyers') & Booster Pack state
  const [factionFilter, setFactionFilter] = useState('all');
  const [boosterPackCards, setBoosterPackCards] = useState(null);

  const openBoosterPack = () => {
    const pickRandom = (pool) => pool[Math.floor(Math.random() * pool.length)];
    const commons = cards.filter((c) => (c.rarity || 'common') === 'common');
    const rares = cards.filter((c) => c.rarity === 'rare');
    const epicsOrLeg = cards.filter((c) => c.rarity === 'epic' || c.rarity === 'legendary');

    const pack = [
      pickRandom(commons.length ? commons : cards),
      pickRandom(commons.length ? commons : cards),
      pickRandom(rares.length ? rares : cards),
      pickRandom(rares.length ? rares : cards),
      pickRandom(epicsOrLeg.length ? epicsOrLeg : cards)
    ].map((c, i) => ({ ...c, packUid: `${c.id}-${Date.now()}-${i}` }));

    setBoosterPackCards(pack);
    notify(lang === 'fr' ? 'Booster ouvert ! 5 cartes révélées.' : 'Booster opened! 5 cards revealed.');
  };

  useEffect(() => {
    try {
      localStorage.setItem(CACHE_PREF_KEY, String(cacheEnabled));
      if (cacheEnabled) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
      } else {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('gwynt_scientifique_cards_v1');
      }
    } catch (err) {
      console.error('Erreur gestion cache localStorage:', err);
    }
  }, [cards, cacheEnabled]);

  const toggleCacheMode = () => {
    setCacheEnabled((prev) => {
      const next = !prev;
      if (!next) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('gwynt_scientifique_cards_v1');
        setCards(ALL_BASE_CARDS);
      }
      notify(
        next
          ? (lang === 'fr' ? 'Cache local activé (sauvegarde navigateur).' : 'Local cache enabled.')
          : (lang === 'fr' ? 'Mode Sans Cache activé : données purges et rechargées depuis le code.' : 'No-Cache mode enabled: fresh code data loaded.')
      );
      return next;
    });
  };

  const clearAllSiteData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gwynt_scientifique_cards_v1');
      localStorage.removeItem(LANG_STORAGE_KEY);
      localStorage.removeItem(CACHE_PREF_KEY);
      sessionStorage.clear();
    } catch (err) {
      console.error('Erreur suppression données:', err);
    }
    setCards(ALL_BASE_CARDS);
    setCacheEnabled(DEFAULT_CACHE_ENABLED);
    notify(lang === 'fr' ? 'Données du site supprimées !' : 'Site data cleared!');
  };

  const [activeTab, setActiveTab] = useState('collection');
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- ÉTATS ONGLET 1 : COLLECTION ---
  const [rowFilter, setRowFilter] = useState('all');
  const [cardTypeFilter, setCardTypeFilter] = useState('all'); // 'all' | 'scientist' | 'spell' | 'process'
  const [distinctionFilter, setDistinctionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedCard, setInspectedCard] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const CARDS_PER_PAGE = 50;

  // Remettre à la page 1 dès qu'un filtre ou une recherche change
  useEffect(() => {
    setCurrentPage(1);
  }, [factionFilter, cardTypeFilter, rowFilter, distinctionFilter, searchQuery, lang]);

  const filteredCards = useMemo(() => {
    const normalize = (str) =>
      String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const q = normalize(searchQuery.trim());

    return cards.filter((c) => {
      const cardFaction = c.faction || 'regenerators';
      const resolvedType =
        c.cardType || (c.row === 'planetary_boundary' ? 'spell' : 'scientist');

      if (factionFilter !== 'all' && cardFaction !== factionFilter) return false;
      if (cardTypeFilter !== 'all' && resolvedType !== cardTypeFilter) return false;
      if (rowFilter !== 'all' && c.row !== rowFilter) return false;
      if (distinctionFilter !== 'all' && c.distinction !== distinctionFilter) return false;

      if (q) {
        const loc = localizeCard(c, lang);
        const haystack = normalize(
          `${c.id} ${c.name} ${loc.name} ${c.discipline} ${loc.discipline} ${c.abilityName} ${loc.abilityName} ${c.abilityEffect} ${loc.abilityEffect} ${c.planetaryWarning} ${loc.planetaryWarning} ${c.quote} ${loc.quote}`
        );
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [cards, factionFilter, cardTypeFilter, rowFilter, distinctionFilter, searchQuery, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / CARDS_PER_PAGE));
  const paginatedCards = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return filteredCards.slice(start, start + CARDS_PER_PAGE);
  }, [filteredCards, currentPage]);

  // --- ÉTATS ONGLET 2 : ATELIER DE FORGE ---
  const [forgeForm, setForgeForm] = useState(EMPTY_FORGE_FORM);
  const [editingId, setEditingId] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForgeForm((prev) => ({ ...prev, customImage: String(reader.result || '') }));
      notify('Portrait chargé dans la carte !');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCard = (e) => {
    e.preventDefault();
    if (!forgeForm.name.trim()) {
      notify('Donne un nom au scientifique ou à la limite planétaire.', 'error');
      return;
    }

    const normalizedPower =
      forgeForm.row === 'planetary_boundary'
        ? 0
        : Math.max(1, Math.min(15, Number(forgeForm.power) || 8));

    if (editingId) {
      setCards((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...forgeForm, id: editingId, power: normalizedPower, isCustom: true }
            : c
        )
      );
      setEditingId(null);
      notify(`Carte « ${forgeForm.name} » mise à jour !`);
    } else {
      const newCard = {
        ...forgeForm,
        id: `custom-${Date.now()}`,
        power: normalizedPower,
        isCustom: true
      };
      setCards((prev) => [newCard, ...prev]);
      notify(`« ${newCard.name} » forgée et ajoutée à ton Deck !`);
    }
  };

  const startEditCard = (card) => {
    setForgeForm({ ...card, customImage: card.customImage || '' });
    setEditingId(card.id);
    setActiveTab('forge');
  };

  const deleteCard = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForgeForm(EMPTY_FORGE_FORM);
    }
    notify('Carte retirée de la collection.');
  };

  const resetDefaultCollection = () => {
    setCards(ALL_BASE_CARDS);
    setEditingId(null);
    notify(`Collection synchronisée avec les ${ALL_BASE_CARDS.length} cartes !`);
  };

  const exportDeckJson = () => {
    const dataStr = JSON.stringify(cards, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scientists-deck.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Fichier scientists-deck.json exporté pour ton dépôt GitHub !');
  };

  const importDeckJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (Array.isArray(imported) && imported.length > 0) {
          setCards(imported);
          notify(`${imported.length} cartes importées avec succès !`);
        } else {
          notify('Format JSON invalide.', 'error');
        }
      } catch {
        notify('Impossible de lire ce fichier JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // --- ÉTATS ONGLET 3 : DUEL GWYNT PLANÉTAIRE ---
  const [gameState, setGameState] = useState(null);

  const startNewGame = () => {
    // Mélange Fisher-Yates et pioche de 10 cartes pour toute la partie (Sobriété Gwynt)
    const shuffledPlayer = [...cards]
      .sort(() => Math.random() - 0.5)
      .map((c, idx) => ({ ...c, uid: `p-${idx}-${c.id}` }));
    const playerHand = shuffledPlayer.slice(0, 10);
    const playerReserve = shuffledPlayer.slice(10);

    const dynamicAiPool = cards.filter((c) => c.faction === 'destroyers');
    const shuffledAi = [...(dynamicAiPool.length >= 10 ? dynamicAiPool : AI_OPPONENT_DECK)]
      .sort(() => Math.random() - 0.5)
      .map((c, idx) => ({ ...c, uid: `ai-${idx}-${c.id}` }));

    setGameState({
      round: 1,
      playerLives: 2,
      aiLives: 2,
      playerPassed: false,
      aiPassed: false,
      turn: 'player',
      matchWinner: null,
      playerHand,
      playerReserve,
      aiHand: shuffledAi.slice(0, 10),
      playerRows: { biosphere: [], matter_energy: [], pure_theory: [], economy_philosophy: [] },
      aiRows: { biosphere: [], matter_energy: [], pure_theory: [], economy_philosophy: [] },
      activeCrises: { biosphere: false, matter_energy: false, pure_theory: false },
      logs: [
        'Manche 1 engagée ! Gérez vos 10 cartes avec sobriété : vous ne repiocherez pas entre les manches.'
      ]
    });
  };

  useEffect(() => {
    if (activeTab === 'duel' && !gameState) {
      startNewGame();
    }
  }, [activeTab]);

  // Application d'une carte (Joueur ou IA) sur l'état de jeu
  const applyCardEffect = (state, actor, card) => {
    const next = {
      ...state,
      playerRows: {
        biosphere: [...(state.playerRows.biosphere || [])],
        matter_energy: [...(state.playerRows.matter_energy || [])],
        pure_theory: [...(state.playerRows.pure_theory || [])],
        economy_philosophy: [...(state.playerRows.economy_philosophy || [])]
      },
      aiRows: {
        biosphere: [...(state.aiRows.biosphere || [])],
        matter_energy: [...(state.aiRows.matter_energy || [])],
        pure_theory: [...(state.aiRows.pure_theory || [])],
        economy_philosophy: [...(state.aiRows.economy_philosophy || [])]
      },
      activeCrises: { ...state.activeCrises },
      playerHand: [...state.playerHand],
      playerReserve: [...state.playerReserve],
      aiHand: [...state.aiHand],
      logs: [...state.logs]
    };

    const actorName = actor === 'player' ? 'Vous jouez' : 'La Coalition joue';
    let effectNote = '';

    // Retirer la carte de la main
    if (actor === 'player') {
      next.playerHand = next.playerHand.filter((c) => c.uid !== card.uid);
    } else {
      next.aiHand = next.aiHand.filter((c) => c.uid !== card.uid);
    }

    // Placement sur ligne ou activation de carte Météo / Limite Planétaire
    if (card.row !== 'planetary_boundary') {
      const targetSide = actor === 'player' ? next.playerRows : next.aiRows;
      targetSide[card.row] = [...targetSide[card.row], card];
    }

    // Résolution de la mécanique spéciale
    switch (card.mechanic) {
      case 'crisis_biosphere':
        next.activeCrises.biosphere = true;
        effectNote = ' → Crise Biosphère active !';
        break;
      case 'crisis_matter':
        next.activeCrises.matter_energy = true;
        effectNote = ' → Entropie sur Matière & Énergie !';
        break;
      case 'crisis_theory':
        next.activeCrises.pure_theory = true;
        effectNote = ' → Brouillard sur Théorie Pure !';
        break;
      case 'clear_weather':
      case 'purify_boost':
        next.activeCrises = { biosphere: false, matter_energy: false, pure_theory: false };
        effectNote = ' → Toutes les Crises Planétaires sont dissipées !';
        break;
      case 'draw_one':
        if (actor === 'player' && next.playerReserve.length > 0) {
          const drawn = next.playerReserve[0];
          next.playerReserve = next.playerReserve.slice(1);
          next.playerHand.push(drawn);
          effectNote = ` → Découverte : vous piochez ${drawn.name} !`;
        }
        break;
      case 'scorch_max': {
        const oppRows = actor === 'player' ? next.aiRows : next.playerRows;
        const allRowKeys = ['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy'];
        let maxPower = 8; // Seuil >= 9
        allRowKeys.forEach((rk) => {
          (oppRows[rk] || []).forEach((u) => {
            const uHero = u.mechanic === 'hero' || u.mechanic === 'purify_boost';
            if (!uHero && Number(u.power) > maxPower) maxPower = Number(u.power);
          });
        });
        if (maxPower >= 9) {
          let removedName = '';
          allRowKeys.forEach((rk) => {
            const idx = (oppRows[rk] || []).findIndex(
              (u) => !(u.mechanic === 'hero' || u.mechanic === 'purify_boost') && Number(u.power) === maxPower
            );
            if (idx !== -1 && !removedName) {
              removedName = oppRows[rk][idx].name;
              oppRows[rk].splice(idx, 1);
            }
          });
          if (removedName) {
            effectNote = ` → Loi physique : ${removedName} est éliminé !`;
          }
        }
        break;
      }
      default:
        break;
    }

    next.logs = [`${actorName} « ${card.name} »${effectNote}`, ...next.logs].slice(0, 8);
    return next;
  };

  // Fin de manche & décompte des vies
  const resolveRoundEnd = (state) => {
    const pScore = computeSideScores(state.playerRows, state.activeCrises).total;
    const aScore = computeSideScores(state.aiRows, state.activeCrises).total;

    let pLives = state.playerLives;
    let aLives = state.aiLives;
    let roundMsg = '';

    if (pScore > aScore) {
      aLives -= 1;
      roundMsg = `Manche ${state.round} remportée par les Scientifiques (${pScore} à ${aScore}) !`;
    } else if (aScore > pScore) {
      pLives -= 1;
      roundMsg = `Manche ${state.round} prise par la Coalition Extractiviste (${aScore} à ${pScore}).`;
    } else {
      pLives -= 1;
      aLives -= 1;
      roundMsg = `Égalité parfaite (${pScore} - ${aScore}) : chaque camp perd 1 gemme.`;
    }

    let matchWinner = null;
    if (pLives <= 0 && aLives <= 0) matchWinner = 'draw';
    else if (aLives <= 0) matchWinner = 'player';
    else if (pLives <= 0) matchWinner = 'ai';

    return {
      ...state,
      round: matchWinner ? state.round : state.round + 1,
      playerLives: Math.max(0, pLives),
      aiLives: Math.max(0, aLives),
      playerPassed: false,
      aiPassed: false,
      turn: 'player',
      matchWinner,
      playerRows: matchWinner
        ? state.playerRows
        : { biosphere: [], matter_energy: [], pure_theory: [], economy_philosophy: [] },
      aiRows: matchWinner
        ? state.aiRows
        : { biosphere: [], matter_energy: [], pure_theory: [], economy_philosophy: [] },
      activeCrises: matchWinner
        ? state.activeCrises
        : { biosphere: false, matter_energy: false, pure_theory: false },
      logs: [roundMsg, ...state.logs].slice(0, 8)
    };
  };

  // Logique de réponse automatique de l'IA
  const runAiTurn = (incomingState) => {
    if (incomingState.matchWinner) return incomingState;

    const pScore = computeSideScores(incomingState.playerRows, incomingState.activeCrises).total;
    const aScore = computeSideScores(incomingState.aiRows, incomingState.activeCrises).total;

    // Cas où l'IA décide de passer pour économiser ses cartes
    const shouldPass =
      incomingState.aiHand.length === 0 ||
      (incomingState.playerPassed && aScore > pScore) ||
      (incomingState.round === 1 && aScore - pScore >= 18 && incomingState.aiHand.length <= 6) ||
      (incomingState.round === 1 && pScore - aScore >= 24 && incomingState.aiLives === 2);

    if (shouldPass) {
      const passedState = {
        ...incomingState,
        aiPassed: true,
        logs: ['La Coalition passe son tour pour préserver ses réserves.', ...incomingState.logs].slice(0, 8)
      };
      if (passedState.playerPassed) {
        return resolveRoundEnd(passedState);
      }
      return { ...passedState, turn: 'player' };
    }

    // Choix d'une carte pertinente par l'IA
    let chosen = incomingState.aiHand[0];
    const unitCards = incomingState.aiHand.filter((c) => c.row !== 'planetary_boundary');
    if (incomingState.playerPassed && unitCards.length > 0) {
      // Jouer la plus petite carte suffisante si possible
      const sortedAsc = [...unitCards].sort((a, b) => a.power - b.power);
      chosen = sortedAsc.find((c) => aScore + c.power > pScore) || sortedAsc[0];
    } else if (unitCards.length > 0) {
      chosen = unitCards[Math.floor(Math.random() * unitCards.length)];
    }

    let afterAi = applyCardEffect(incomingState, 'ai', chosen);

    // Si le joueur avait déjà passé, l'IA continue jusqu'à dépasser ou passer
    if (afterAi.playerPassed) {
      const newP = computeSideScores(afterAi.playerRows, afterAi.activeCrises).total;
      const newA = computeSideScores(afterAi.aiRows, afterAi.activeCrises).total;
      if (newA > newP || afterAi.aiHand.length === 0) {
        afterAi.aiPassed = true;
        return resolveRoundEnd(afterAi);
      }
      return runAiTurn(afterAi);
    }

    return { ...afterAi, turn: 'player' };
  };

  const handlePlayerPlayCard = (card) => {
    if (!gameState || gameState.matchWinner || gameState.playerPassed || gameState.turn !== 'player') {
      return;
    }

    let updated = applyCardEffect(gameState, 'player', card);

    // Si le joueur n'a plus de cartes en main, il passe automatiquement après ce coup
    if (updated.playerHand.length === 0) {
      updated.playerPassed = true;
    }

    if (updated.aiPassed) {
      if (updated.playerPassed) {
        setGameState(resolveRoundEnd(updated));
      } else {
        setGameState({ ...updated, turn: 'player' });
      }
      return;
    }

    setGameState(runAiTurn(updated));
  };

  const handlePlayerPass = () => {
    if (!gameState || gameState.matchWinner || gameState.playerPassed) return;
    const passed = {
      ...gameState,
      playerPassed: true,
      logs: ['Vous passez la manche (Sobriété stratégique).', ...gameState.logs].slice(0, 8)
    };
    if (passed.aiPassed) {
      setGameState(resolveRoundEnd(passed));
    } else {
      setGameState(runAiTurn(passed));
    }
  };

  const playerScoreData = useMemo(() => {
    if (!gameState) return { rowTotals: { biosphere: 0, matter_energy: 0, pure_theory: 0 }, total: 0, unitEffectivePowers: {} };
    return computeSideScores(gameState.playerRows, gameState.activeCrises);
  }, [gameState]);

  const aiScoreData = useMemo(() => {
    if (!gameState) return { rowTotals: { biosphere: 0, matter_energy: 0, pure_theory: 0 }, total: 0, unitEffectivePowers: {} };
    return computeSideScores(gameState.aiRows, gameState.activeCrises);
  }, [gameState]);

  // --- ÉTATS ONGLET 4 : IMPRIMER POUR L'ÉCOLE (PLANCHES A4 3x3) ---
  const [selectedPrintIds, setSelectedPrintIds] = useState(() =>
    INITIAL_CARDS.slice(0, 9).map((c) => c.id)
  );
  const [printSide, setPrintSide] = useState('front'); // 'front' | 'back'

  const togglePrintCard = (id) => {
    setSelectedPrintIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 9) {
        notify('Une planche A4 contient 9 cartes max (format 63×88 mm). Décoche une carte d’abord !', 'error');
        return prev;
      }
      return [...prev, id];
    });
  };

  const cardsToPrint = useMemo(() => {
    return selectedPrintIds.map((id) => cards.find((c) => c.id === id)).filter(Boolean);
  }, [selectedPrintIds, cards]);

  // ============================================================================
  // RENDU INTERFACE PRINCIPALE
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-400 selection:text-slate-950">
      {/* Styles dédiés à l'impression A4 propre pour l'école */}
      <style>{`
        @media print {
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-sheet-wrapper {
            display: block !important;
            padding: 0 !important;
            margin: 0 auto !important;
          }
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
        }
      `}</style>

      {/* Notification flottante */}
      {toast && (
        <div
          className={`no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-sm font-medium backdrop-blur-md ${
            toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-500 text-rose-100'
              : 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* BANNIÈRE SUPÉRIEURE & NAVIGATION */}
      <header className="no-print border-b border-amber-500/25 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-600 to-emerald-700 p-0.5 shadow-lg shadow-amber-500/10">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Atom className="w-6 h-6 text-amber-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-amber-100">
                  GWYNT SCIENTIFIQUE
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {t.subtitleTag}
                </span>
              </div>
              <p className="text-xs text-slate-400">{t.headerDesc}</p>
            </div>
          </div>

          {/* Barre de recherche globale (Cartes, Sorts, Scientifiques) */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'collection') setActiveTab('collection');
              }}
              placeholder={
                lang === 'fr'
                  ? 'Rechercher un scientifique, un sort, une carte...'
                  : 'Search scientist, spell, card...'
              }
              className="w-full pl-9 pr-7 py-1.5 rounded-xl bg-slate-900/95 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs text-slate-100 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                title={lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold px-1"
              >
                ×
              </button>
            )}
          </div>

          {/* Barre des onglets + Switch FR/EN */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'collection', label: t.tabs.collection, icon: BookOpen, badge: cards.length },
              { id: 'forge', label: t.tabs.forge, icon: Hammer },
              { id: 'duel', label: t.tabs.duel, icon: Swords },
              { id: 'print', label: t.tabs.print, icon: Printer },
              { id: 'rules', label: t.tabs.rules, icon: HelpCircle }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all border ${
                    active
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/70 shadow-md shadow-amber-500/10'
                      : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-950 text-amber-300 border border-amber-500/30">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'fr' ? 'en' : 'fr'))}
              title="Switch Language FR / EN"
              className="ml-1 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-emerald-500/50 bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 transition-all"
            >
              <Languages className="w-4 h-4 text-emerald-300" />
              <span>{lang === 'fr' ? 'FR 🇫🇷 → EN' : 'EN 🇬🇧 → FR'}</span>
            </button>

            <button
              type="button"
              onClick={toggleCacheMode}
              title={lang === 'fr' ? 'Activer ou désactiver le cache navigateur' : 'Toggle browser cache'}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all ${
                cacheEnabled
                  ? 'border-amber-500/50 bg-amber-950/50 text-amber-200'
                  : 'border-cyan-500/50 bg-cyan-950/50 text-cyan-200'
              }`}
            >
              <span>{cacheEnabled ? (lang === 'fr' ? 'Cache: ON' : 'Cache: ON') : (lang === 'fr' ? 'Sans Cache' : 'No-Cache')}</span>
            </button>

            <button
              type="button"
              onClick={clearAllSiteData}
              title={lang === 'fr' ? 'Supprimer toutes les données enregistrées du site' : 'Clear all saved site data'}
              className="px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/60 text-rose-200 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'fr' ? 'Purger' : 'Reset Data'}</span>
            </button>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={lang === 'fr' ? 'Voir le code source sur GitHub' : 'View source code on GitHub'}
              className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-600/80 bg-slate-900 hover:bg-slate-800 hover:border-amber-400/60 text-slate-100 transition-all"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-4 h-4 fill-current text-amber-300"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>GitHub</span>
            </a>
          </nav>
        </div>
      </header>

      {/* =====================================================================
          ONGLET 1 : COLLECTION & CODEX ("GRIMOIRE DES BOSS")
      ===================================================================== */}
      {activeTab === 'collection' && (
        <main className="no-print max-w-7xl mx-auto px-4 py-6">
          {/* Encart manifeste + Import/Export JSON GitHub */}
          <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-r from-slate-900/90 via-slate-900 to-emerald-950/30 p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-amber-200 mb-1">
                {t.manifestoTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.manifestoBody}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={exportDeckJson}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                {t.exportJson}
              </button>
              <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-300" />
                {t.importJson}
                <input type="file" accept=".json" onChange={importDeckJson} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForgeForm(EMPTY_FORGE_FORM);
                  setActiveTab('forge');
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" />
                {t.newCard}
              </button>
            </div>
          </div>

          {/* Sélecteur des 2 Camps (Régénérateurs vs Destructeurs) + Bouton Booster */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: lang === 'fr' ? '⚖️ Les 2 Camps' : '⚖️ Both Sides' },
                { id: 'regenerators', label: lang === 'fr' ? '🌱 Les Régénérateurs' : '🌱 The Regenerators' },
                { id: 'destroyers', label: lang === 'fr' ? '🔥 Les Destructeurs' : '🔥 The Destroyers' }
              ].map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setFactionFilter(fac.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                    factionFilter === fac.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {fac.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openBoosterPack}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 via-amber-500 to-emerald-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {lang === 'fr' ? 'Ouvrir un Booster (5 Cartes)' : 'Open Booster Pack (5 Cards)'}
            </button>
          </div>

          {/* Modale d'ouverture de Booster style Pokémon (optimisée mobile & desktop) */}
          {boosterPackCards && (
            <div
              onClick={() => setBoosterPackCards(null)}
              className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md overflow-y-auto overscroll-contain p-4 sm:p-6 flex items-start sm:items-center justify-center"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-w-6xl w-full text-center space-y-4 my-auto py-4"
              >
                <div className="flex items-center justify-between gap-2 max-w-4xl mx-auto px-1">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-amber-300">
                    {lang === 'fr' ? '✨ Booster Planétaire Ouvert !' : '✨ Planetary Booster Opened!'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBoosterPackCards(null)}
                    aria-label={t.close}
                    className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-lg flex items-center justify-center shrink-0"
                  >
                    ×
                  </button>
                </div>

                <p className="text-xs text-slate-400 sm:hidden">
                  {lang === 'fr'
                    ? 'Fais défiler vers le bas pour voir les 5 cartes ↓'
                    : 'Scroll down to view all 5 cards ↓'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 justify-items-center">
                  {boosterPackCards.map((bCard) => (
                    <HoloCard key={bCard.packUid} card={bCard} lang={lang} />
                  ))}
                </div>

                <div className="pt-2 pb-4">
                  <button
                    type="button"
                    onClick={() => setBoosterPackCards(null)}
                    className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg"
                  >
                    {t.close}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Barre de filtres */}
          <div className="flex flex-col md:flex-row gap-3 mb-6 items-stretch md:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'all', label: t.filters.allRows },
                { key: 'biosphere', label: t.filters.biosphere },
                { key: 'matter_energy', label: t.filters.matter_energy },
                { key: 'pure_theory', label: t.filters.pure_theory },
                { key: 'economy_philosophy', label: t.filters.economy_philosophy },
                { key: 'planetary_boundary', label: t.filters.planetary_boundary }
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setRowFilter(f.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    rowFilter === f.key
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filtre par Type : Scientifiques, Sorts, Processus */}
              <select
                value={cardTypeFilter}
                onChange={(e) => setCardTypeFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-200 font-semibold"
              >
                <option value="all">{lang === 'fr' ? 'Tous types (Cartes)' : 'All Card Types'}</option>
                <option value="scientist">{lang === 'fr' ? '🧑‍🔬 Scientifiques' : '🧑‍🔬 Scientists'}</option>
                <option value="spell">{lang === 'fr' ? '✨ Sorts & Crises' : '✨ Spells & Crises'}</option>
                <option value="process">{lang === 'fr' ? '⚙️ Systèmes / Processus' : '⚙️ Systems / Processes'}</option>
              </select>

              <select
                value={distinctionFilter}
                onChange={(e) => setDistinctionFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="all">{t.filters.allDistinctions}</option>
                {[
                  'Double Nobel',
                  'Prix Nobel',
                  'Médaille Fields',
                  'Médaille d’Or CNRS',
                  'Pionnier / Fondateur',
                  'Limite Planétaire'
                ].map((d) => (
                  <option key={d} value={d}>
                    {lang === 'en' ? DISTINCTION_EN[d] || d : d}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.filters.searchPlaceholder}
                  className="bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg pl-8 pr-6 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 w-56"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                  >
                    ×
                  </button>
                )}
              </div>

              <span className="text-[11px] font-semibold text-slate-400 px-1">
                {filteredCards.length} / {cards.length}
              </span>
            </div>
          </div>

          {/* Grille des cartes holographiques (20 par page) */}
          {paginatedCards.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
              <p className="text-slate-300 text-sm">
                {lang === 'fr'
                  ? 'Aucune carte ne correspond à cette recherche ou à ces filtres.'
                  : 'No cards match your current search or filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFactionFilter('all');
                  setCardTypeFilter('all');
                  setRowFilter('all');
                  setDistinctionFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
              >
                {lang === 'fr' ? 'Réinitialiser tous les filtres' : 'Reset all filters'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
                {paginatedCards.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="flex flex-col items-center gap-2 w-full max-w-[295px]">
                    <HoloCard card={card} lang={lang} onClick={() => setInspectedCard(card)} />
                    <div className="flex items-center justify-end gap-2 w-full px-1">
                      <button
                        type="button"
                        onClick={() => startEditCard(card)}
                        className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> {t.customize}
                      </button>
                      {card.isCustom && (
                        <button
                          type="button"
                          onClick={() => deleteCard(card.id)}
                          className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> {t.delete}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination 50 par 50 */}
              {totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-40 hover:border-amber-400"
                  >
                    {lang === 'fr' ? '← Précédent' : '← Previous'}
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                        currentPage === pageNum
                          ? 'bg-amber-400 border-amber-300 text-slate-950'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-40 hover:border-amber-400"
                  >
                    {lang === 'fr' ? 'Suivant →' : 'Next →'}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Modale Zoom Carte */}
          {inspectedCard && (() => {
          const locInspected = localizeCard(inspectedCard, lang);
          return (
            <div
              onClick={() => setInspectedCard(null)}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm overflow-y-auto overscroll-contain flex items-start sm:items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-2xl w-full flex flex-col md:flex-row items-center gap-6 shadow-2xl"
              >
                <div className="shrink-0">
                  <HoloCard card={inspectedCard} lang={lang} />
                </div>
                <div className="space-y-3 text-sm">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {t.modalBadge}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white">{locInspected.name}</h3>
                  <p className="text-slate-300">
                    <strong>{t.modalDiscipline}</strong> {locInspected.discipline} ({locInspected.years})
                  </p>
                  <p className="text-emerald-300 bg-emerald-950/40 border border-emerald-700/40 p-3 rounded-xl text-xs leading-relaxed">
                    <strong>{t.modalTeaches}</strong> {locInspected.planetaryWarning}
                  </p>
                  <p className="text-amber-200/90 italic font-serif text-xs">
                    « {locInspected.quote} »
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = inspectedCard;
                        setInspectedCard(null);
                        startEditCard(target);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> {t.editInForge}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectedCard(null)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs"
                    >
                      {t.close}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
        </main>
      )}

      {/* =====================================================================
          ONGLET 2 : ATELIER DE FORGE (DESIGNER UNE NOUVELLE CARTE EN DIRECT)
      ===================================================================== */}
      {activeTab === 'forge' && (
        <main className="no-print max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Formulaire d'édition à gauche */}
            <form
              onSubmit={handleSaveCard}
              className="lg:col-span-7 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-amber-200 flex items-center gap-2">
                    <Hammer className="w-5 h-5 text-amber-400" />
                    {editingId ? 'Modifier une Carte existante' : 'Atelier de Forge : Créer une Carte'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Ajoute Gérard Mourou, Serge Haroche, Laurent Schwartz, Emmanuelle Charpentier, Jean-Marc Jancovici ou tes propres profs !
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForgeForm(EMPTY_FORGE_FORM);
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  >
                    Nouvelle carte vierge
                  </button>
                )}
              </div>

              {/* Idées pré-remplies rapides */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-slate-400 mr-1">Modèles rapides :</span>
                {[
                  {
                    label: 'Emmanuelle Charpentier (Nobel 2020)',
                    preset: {
                      ...EMPTY_FORGE_FORM,
                      name: 'Emmanuelle Charpentier',
                      years: 'Née en 1968',
                      discipline: 'Microbiologie & Génétique CRISPR-Cas9',
                      distinction: 'Prix Nobel',
                      row: 'biosphere',
                      power: 11,
                      mechanic: 'draw_one',
                      abilityName: 'Ciseaux Moléculaires CRISPR',
                      abilityEffect: 'PRÉCISION DU VIVANT : Piochez 1 carte supplémentaire dans votre deck.',
                      planetaryWarning: 'La puissance d’édition du génome exige une bioéthique planétaire rigoureuse.',
                      quote: 'La recherche fondamentale sur une simple bactérie peut transformer toute la médecine.',
                      holoStyle: 'emerald-earth',
                      emblem: 'biosphere'
                    }
                  },
                  {
                    label: 'Laurent Schwartz (Fields 1950)',
                    preset: {
                      ...EMPTY_FORGE_FORM,
                      name: 'Laurent Schwartz',
                      years: '1915 – 2002',
                      discipline: 'Théorie des Distributions & Entomologie',
                      distinction: 'Médaille Fields',
                      row: 'pure_theory',
                      power: 11,
                      mechanic: 'shield_row',
                      abilityName: 'Distribution de Dirac & Conscience Civique',
                      abilityEffect: 'BOUCLIER LOGIQUE : Immunise la ligne Théorie Pure contre le Brouillard.',
                      planetaryWarning: 'Passionné de papillons, il alertait aussi sur la disparition accélérée des insectes.',
                      quote: 'Pour quoi faire des mathématiques ? Pour comprendre le monde et défendre la justice.',
                      holoStyle: 'prism-fields',
                      emblem: 'topology'
                    }
                  },
                  {
                    label: 'Serge Haroche (Nobel 2012)',
                    preset: {
                      ...EMPTY_FORGE_FORM,
                      name: 'Serge Haroche',
                      years: 'Né en 1944',
                      discipline: 'Électrodynamique Quantique en Cavité',
                      distinction: 'Prix Nobel',
                      row: 'matter_energy',
                      power: 10,
                      mechanic: 'quantum_bond',
                      abilityName: 'Piège à Photons',
                      abilityEffect: 'INTRICATION : Gagne +5 de Force si un autre physicien allié est sur la ligne.',
                      planetaryWarning: 'Observer un photon sans le détruire rappelle l’extrême fragilité des états cohérents.',
                      quote: 'La science a besoin de temps long, loin de la dictature de l’urgence.',
                      holoStyle: 'gold-nobel',
                      emblem: 'photons'
                    }
                  }
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForgeForm(tpl.preset);
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-amber-200 transition"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nom du Scientifique (ou Crise)
                  </label>
                  <input
                    type="text"
                    required
                    value={forgeForm.name}
                    onChange={(e) => setForgeForm({ ...forgeForm, name: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Dates / Époque
                  </label>
                  <input
                    type="text"
                    value={forgeForm.years}
                    onChange={(e) => setForgeForm({ ...forgeForm, years: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Discipline scientifique
                  </label>
                  <input
                    type="text"
                    value={forgeForm.discipline}
                    onChange={(e) => setForgeForm({ ...forgeForm, discipline: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Distinction / Rareté
                  </label>
                  <select
                    value={forgeForm.distinction}
                    onChange={(e) => setForgeForm({ ...forgeForm, distinction: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="Double Nobel">Double Nobel</option>
                    <option value="Prix Nobel">Prix Nobel</option>
                    <option value="Médaille Fields">Médaille Fields</option>
                    <option value="Médaille d’Or CNRS">Médaille d’Or CNRS</option>
                    <option value="Pionnier / Fondateur">Pionnier / Fondateur</option>
                    <option value="Limite Planétaire">Limite Planétaire</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Ligne de combat Gwynt
                  </label>
                  <select
                    value={forgeForm.row}
                    onChange={(e) => setForgeForm({ ...forgeForm, row: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="biosphere">🌍 Biosphère & Terrain</option>
                    <option value="matter_energy">⚛️ Matière & Énergie</option>
                    <option value="pure_theory">📐 Théorie Pure</option>
                    <option value="planetary_boundary">⚠️ Limite Planétaire (Météo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Force de Rigueur :{' '}
                    <span className="text-amber-300 font-bold">
                      {forgeForm.row === 'planetary_boundary' ? 'Spécial (0)' : forgeForm.power}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    disabled={forgeForm.row === 'planetary_boundary'}
                    value={forgeForm.power}
                    onChange={(e) => setForgeForm({ ...forgeForm, power: Number(e.target.value) })}
                    className="w-full accent-amber-400 mt-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Finition Holographique
                  </label>
                  <select
                    value={forgeForm.holoStyle}
                    onChange={(e) => setForgeForm({ ...forgeForm, holoStyle: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="gold-nobel">✨ Or Solaire (Nobel)</option>
                    <option value="prism-fields">💎 Prisme Cyan/Violet (Fields)</option>
                    <option value="emerald-earth">🌿 Émeraude Vivant (Biosphère)</option>
                    <option value="crimson-crisis">🔥 Pourpre Alerte (Limite)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mécanique active en Duel
                  </label>
                  <select
                    value={forgeForm.mechanic}
                    onChange={(e) => setForgeForm({ ...forgeForm, mechanic: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="hero">🛡️ Héros (Immunisé aux Crises)</option>
                    <option value="purify_boost">✨ Héros + Dissipe toutes les Crises</option>
                    <option value="row_morale">⚡ Synergie (+2 aux alliés de la ligne)</option>
                    <option value="quantum_bond">🔗 Intrication (+5 si allié présent)</option>
                    <option value="draw_one">🔭 Découverte (Pioche +1 carte)</option>
                    <option value="shield_row">🧭 Bouclier de Ligne anti-crise</option>
                    <option value="scorch_max">⚖️ Second Principe (Détruit max adverse ≥ 9)</option>
                    <option value="clear_weather">🌤️ Consensus (Annule les Crises)</option>
                    <option value="crisis_biosphere">🌡️ Crise sur ligne Biosphère</option>
                    <option value="crisis_matter">🛢️ Crise sur Matière & Énergie</option>
                    <option value="crisis_theory">🌫️ Crise sur Théorie Pure</option>
                    <option value="none">Aucune capacité spéciale</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nom de la Capacité
                  </label>
                  <input
                    type="text"
                    value={forgeForm.abilityName}
                    onChange={(e) => setForgeForm({ ...forgeForm, abilityName: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Description de l’effet en jeu
                </label>
                <input
                  type="text"
                  value={forgeForm.abilityEffect}
                  onChange={(e) => setForgeForm({ ...forgeForm, abilityEffect: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-300 mb-1">
                  Alerte Planétaire / Leçon scientifique pour l’école
                </label>
                <textarea
                  rows={2}
                  value={forgeForm.planetaryWarning}
                  onChange={(e) => setForgeForm({ ...forgeForm, planetaryWarning: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-emerald-700/50 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Citation authentique
                </label>
                <input
                  type="text"
                  value={forgeForm.quote}
                  onChange={(e) => setForgeForm({ ...forgeForm, quote: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>

              {/* Illustration vectorielle ou Portrait personnalisé */}
              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    Gravure Scientifique ou Portrait Image
                  </span>
                  {forgeForm.customImage && (
                    <button
                      type="button"
                      onClick={() => setForgeForm({ ...forgeForm, customImage: '' })}
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      Revenir aux gravures vectorielles
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'radium', label: 'Atome / Radium' },
                    { id: 'topology', label: 'Topologie / Maths' },
                    { id: 'thermo', label: 'Thermodynamique' },
                    { id: 'icecore', label: 'Glaces Polaires' },
                    { id: 'biosphere', label: 'Biosphère' },
                    { id: 'photons', label: 'Intrication' },
                    { id: 'laser', label: 'Laser Attoseconde' },
                    { id: 'lattice', label: 'Percolation' },
                    { id: 'phase', label: 'Transition Phase' },
                    { id: 'crisis', label: 'Alerte Crise' }
                  ].map((emb) => (
                    <button
                      key={emb.id}
                      type="button"
                      onClick={() => setForgeForm({ ...forgeForm, emblem: emb.id, customImage: '' })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] border ${
                        !forgeForm.customImage && forgeForm.emblem === emb.id
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {emb.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 items-center">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs cursor-pointer shrink-0">
                    Importer un portrait (PNG/JPG)
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <input
                    type="url"
                    placeholder="...ou coller l'URL d'une image Wikimedia Commons"
                    value={forgeForm.customImage.startsWith('data:') ? '' : forgeForm.customImage}
                    onChange={(e) => setForgeForm({ ...forgeForm, customImage: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {editingId ? 'Enregistrer les modifications' : 'Forger & Ajouter au Deck'}
                </button>

                <button
                  type="button"
                  onClick={resetDefaultCollection}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser le deck d’origine
                </button>
              </div>
            </form>

            {/* Aperçu temps réel à droite */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center">
              <div className="mb-3 text-center">
                <span className="text-xs uppercase tracking-widest text-amber-300 font-bold">
                  Aperçu Holographique 3D en Direct
                </span>
                <p className="text-xs text-slate-400">
                  Passe ta souris sur la carte pour tester ses reflets avant de la forger
                </p>
              </div>

              <HoloCard
                card={{
                  ...forgeForm,
                  power:
                    forgeForm.row === 'planetary_boundary'
                      ? 0
                      : Math.max(1, Math.min(15, Number(forgeForm.power) || 8))
                }}
              />

              {/* Liste rapide des cartes personnalisées déjà créées */}
              {cards.some((c) => c.isCustom) && (
                <div className="w-full max-w-sm mt-6 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <h4 className="text-xs font-bold text-amber-200 mb-2">
                    Tes cartes forgées sur mesure ({cards.filter((c) => c.isCustom).length})
                  </h4>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {cards
                      .filter((c) => c.isCustom)
                      .map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between text-xs bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800"
                        >
                          <span className="font-medium text-slate-200 truncate">{c.name}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditCard(c)}
                              className="text-amber-300 hover:underline"
                            >
                              Éditer
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCard(c.id)}
                              className="text-rose-400 hover:underline"
                            >
                              Suppr.
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          ONGLET 3 : DUEL GWYNT PLANÉTAIRE (PLATEAU 3 LIGNES JOUABLE)
      ===================================================================== */}
      {activeTab === 'duel' && gameState && (
        <main className="no-print max-w-7xl mx-auto px-3 sm:px-4 py-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Colonne gauche : Tableau de bord, Gemmes de manche, Crises actives & Journal */}
            <aside className="lg:col-span-3 space-y-3">
              {/* Score Global & Vies */}
              <div className="rounded-2xl border border-amber-500/30 bg-slate-900/95 p-4 space-y-3 shadow-xl">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold uppercase tracking-wider text-amber-300">
                    Manche {gameState.round} / 3
                  </span>
                  <button
                    type="button"
                    onClick={startNewGame}
                    className="text-xs text-amber-300 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Rejouer
                  </button>
                </div>

                {/* Camp Adverse */}
                <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-700/40 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-rose-200">Coalition Extractiviste</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {[0, 1].map((i) => (
                        <span
                          key={i}
                          className={`w-3 h-3 rounded-full border ${
                            i < gameState.aiLives
                              ? 'bg-rose-500 border-rose-200 shadow shadow-rose-500/50'
                              : 'bg-slate-800 border-slate-700'
                          }`}
                        />
                      ))}
                      <span className="text-[11px] text-slate-400 ml-1">
                        Main : {gameState.aiHand.length}
                      </span>
                      {gameState.aiPassed && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
                          A PASSÉ
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-2xl font-black text-rose-300">{aiScoreData.total}</div>
                </div>

                {/* Camp Joueur (Scientifiques) */}
                <div className="p-2.5 rounded-xl bg-emerald-950/35 border border-emerald-600/40 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-200">Alliance des Scientifiques</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {[0, 1].map((i) => (
                        <span
                          key={i}
                          className={`w-3 h-3 rounded-full border ${
                            i < gameState.playerLives
                              ? 'bg-emerald-400 border-emerald-100 shadow shadow-emerald-400/50'
                              : 'bg-slate-800 border-slate-700'
                          }`}
                        />
                      ))}
                      <span className="text-[11px] text-slate-400 ml-1">
                        Main : {gameState.playerHand.length}
                      </span>
                      {gameState.playerPassed && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
                          PASSÉ
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-2xl font-black text-emerald-300">{playerScoreData.total}</div>
                </div>

                {/* Bouton Passer la manche */}
                <button
                  type="button"
                  disabled={gameState.playerPassed || Boolean(gameState.matchWinner)}
                  onClick={handlePlayerPass}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs uppercase tracking-wider shadow"
                >
                  Passer cette Manche (Sobriété)
                </button>
              </div>

              {/* État des Limites Planétaires (Météo active) */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  État Biophysique du Plateau
                </h3>
                {[
                  { key: 'biosphere', label: 'Chaos Climatique (Biosphère)' },
                  { key: 'matter_energy', label: 'Entropie Fossile (Matière)' },
                  { key: 'pure_theory', label: 'Brouillard (Théorie Pure)' }
                ].map((c) => {
                  const active = gameState.activeCrises[c.key];
                  return (
                    <div
                      key={c.key}
                      className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between border ${
                        active
                          ? 'bg-rose-950/60 border-rose-500/60 text-rose-200'
                          : 'bg-slate-950/60 border-slate-800 text-emerald-300/80'
                      }`}
                    >
                      <span>{c.label}</span>
                      <span className="font-bold text-[10px]">
                        {active ? 'DÉPASSÉE (Force=2)' : 'STABLE'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Journal de duel */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Chronique du Duel
                </h3>
                <ul className="space-y-1.5 text-[11px] text-slate-300 max-h-44 overflow-y-auto">
                  {gameState.logs.map((entry, idx) => (
                    <li
                      key={idx}
                      className={`pb-1 border-b border-slate-800/70 ${
                        idx === 0 ? 'text-amber-200 font-medium' : 'text-slate-400'
                      }`}
                    >
                      • {entry}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Zone Centrale : Les 6 lignes du plateau + Main du joueur */}
            <section className="lg:col-span-9 space-y-3">
              {/* Bannière de fin de partie */}
              {gameState.matchWinner && (
                <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-slate-900 via-amber-950/40 to-emerald-950/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-amber-200">
                      {gameState.matchWinner === 'player'
                        ? 'Victoire de la Rigueur Scientifique !'
                        : gameState.matchWinner === 'ai'
                        ? 'Défaite : Les Limites Planétaires ont cédé...'
                        : 'Match Nul sur le Fil du Rasoir !'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      {gameState.matchWinner === 'player'
                        ? 'Tu as géré tes ressources sur la durée comme un vrai stratège du climat et de la physique.'
                        : 'Astuce Gwynt : laisse parfois filer une manche où l’adversaire sur-investit ses cartes fossiles, pour dominer la manche décisive !'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startNewGame}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shrink-0"
                  >
                    Nouvelle Partie
                  </button>
                </div>
              )}

              {/* LIGNES ADVERSES (Éco/Philo -> Théorie -> Matière -> Biosphère) */}
              <div className="rounded-2xl border border-rose-900/50 bg-slate-900/70 p-2.5 space-y-2">
                {['economy_philosophy', 'pure_theory', 'matter_energy', 'biosphere'].map((rk) => {
                  const meta = ROW_META[rk];
                  const Icon = meta.icon;
                  const rowCards = gameState.aiRows[rk];
                  const crisis = gameState.activeCrises[rk];
                  return (
                    <div
                      key={`ai-${rk}`}
                      className={`rounded-xl border px-3 py-2 flex items-center gap-3 min-h-[96px] ${
                        crisis
                          ? 'bg-rose-950/40 border-rose-500/60'
                          : 'bg-slate-950/75 border-slate-800'
                      }`}
                    >
                      <div className="w-14 sm:w-28 shrink-0 flex flex-col items-center sm:items-start border-r border-slate-800 pr-2">
                        <div className="w-8 h-8 rounded-lg bg-rose-950 border border-rose-700/60 flex items-center justify-center font-black text-rose-200 text-sm">
                          {aiScoreData.rowTotals[rk]}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 hidden sm:flex items-center gap-1">
                          <Icon className="w-3 h-3" /> {meta.short}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        {rowCards.length === 0 ? (
                          <span className="text-[11px] text-slate-600 italic">
                            Ligne adverse vide
                          </span>
                        ) : (
                          rowCards.map((c, idx) => (
                            <HoloCard
                              key={c.uid}
                              card={c}
                              compact
                              effectivePower={aiScoreData.unitEffectivePowers[`${c.uid}-${idx}`]}
                              onClick={() => setInspectedCard(c)}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* LIGNES ALLIÉES SCIENTIFIQUES (Biosphère -> Matière -> Théorie -> Éco/Philo) */}
              <div className="rounded-2xl border border-emerald-800/50 bg-slate-900/80 p-2.5 space-y-2">
                {['biosphere', 'matter_energy', 'pure_theory', 'economy_philosophy'].map((rk) => {
                  const meta = ROW_META[rk];
                  const Icon = meta.icon;
                  const rowCards = gameState.playerRows[rk];
                  const hasShield = rowCards.some((c) => c.mechanic === 'shield_row');
                  const crisis = gameState.activeCrises[rk] && !(rk === 'pure_theory' && hasShield);
                  return (
                    <div
                      key={`player-${rk}`}
                      className={`rounded-xl border px-3 py-2 flex items-center gap-3 min-h-[104px] ${
                        crisis
                          ? 'bg-rose-950/35 border-rose-500/60'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}
                    >
                      <div className="w-14 sm:w-28 shrink-0 flex flex-col items-center sm:items-start border-r border-slate-800 pr-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/60 flex items-center justify-center font-black text-emerald-200 text-sm">
                          {playerScoreData.rowTotals[rk]}
                        </div>
                        <span className={`text-[10px] mt-1 hidden sm:flex items-center gap-1 ${meta.color}`}>
                          <Icon className="w-3 h-3" /> {meta.short}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        {rowCards.length === 0 ? (
                          <span className="text-[11px] text-slate-500 italic">
                            Clique sur une carte « {meta.short} » de ta main pour la déployer ici
                          </span>
                        ) : (
                          rowCards.map((c, idx) => (
                            <HoloCard
                              key={c.uid}
                              card={c}
                              compact
                              effectivePower={
                                playerScoreData.unitEffectivePowers[`${c.uid}-${idx}`]
                              }
                              onClick={() => setInspectedCard(c)}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* MAIN DU JOUEUR */}
              <div className="rounded-2xl border border-amber-500/35 bg-slate-900/95 p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    Ta Main Scientifique ({gameState.playerHand.length} cartes restantes pour la partie)
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Clique sur une carte pour la jouer immédiatement
                  </span>
                </div>

                {gameState.playerHand.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Tu as joué toutes tes cartes pour cette partie.
                  </p>
                ) : (
                  <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1">
                    {gameState.playerHand.map((card) => (
                      <div key={card.uid} className="shrink-0">
                        <HoloCard
                          card={card}
                          compact
                          onClick={() => handlePlayerPlayCard(card)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* =====================================================================
          ONGLET 4 : IMPRIMER POUR L'ÉCOLE (PLANCHES A4 9 CARTES 63x88mm)
      ===================================================================== */}
      {activeTab === 'print' && (
        <main className="max-w-7xl mx-auto px-4 py-6">
          {/* Panneau de contrôle masqué à l'impression */}
          <div className="no-print rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 mb-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-200 flex items-center gap-2">
                  <Printer className="w-5 h-5 text-amber-400" />
                  Planche A4 à Découper pour l’École (Format Pokémon / Magic 63 × 88 mm)
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Sélectionne jusqu’à <strong>9 cartes</strong> ci-dessous, imprime le Recto, puis retourne ta feuille dans l’imprimante et clique sur <strong>Verso Officiel</strong> pour des vraies cartes à échanger dans la cour !
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPrintSide('front')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    printSide === 'front'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  1. Voir Recto ({cardsToPrint.length}/9)
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSide('back')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    printSide === 'back'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  2. Voir Verso Officiel
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <Printer className="w-4 h-4" />
                  Lancer l’Impression A4
                </button>
              </div>
            </div>

            {/* Sélecteur rapide des 9 cartes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400">
                  Coche les cartes à inclure sur cette feuille ({selectedPrintIds.length}/9 sélectionnées) :
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds(cards.slice(0, 9).map((c) => c.id))}
                    className="text-xs text-amber-300 hover:underline"
                  >
                    Prendre les 9 premières
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds(cards.slice(9, 18).map((c) => c.id))}
                    className="text-xs text-emerald-300 hover:underline"
                  >
                    Prendre les suivantes
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds([])}
                    className="text-xs text-slate-400 hover:underline"
                  >
                    Tout décocher
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {cards.map((c) => {
                  const checked = selectedPrintIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => togglePrintCard(c.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                        checked
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {checked ? '✓ ' : '+ '}
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* FEUILLE A4 CALIBRÉE 3x3 (63mm x 88mm) */}
          <div className="print-sheet-wrapper flex justify-center overflow-x-auto pb-8">
            <div className="bg-white p-4 rounded-xl shadow-2xl inline-grid grid-cols-3 gap-[2mm] border border-slate-300">
              {printSide === 'front'
              ? cardsToPrint.map((card) => (
                  <div key={card.id} className="border border-dashed border-slate-300 p-[0.5mm]">
                    <HoloCard card={card} lang={lang} forPrint />
                  </div>
                ))
              : cardsToPrint.map((card) => (
                  <div
                    key={`back-${card.id}`}
                    className="border border-dashed border-slate-300 p-[0.5mm]"
                  >
                    <CardBackPrint lang={lang} />
                  </div>
                ))}
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          ONGLET 5 : RÈGLES DU JEU & GUIDE SCIENTIFIQUE (FR / EN)
      ===================================================================== */}
      {activeTab === 'rules' && (
        <main className="no-print max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  {lang === 'fr' ? 'Manuel Officiel & Limites Planétaires' : 'Official Rulebook & Planetary Boundaries'}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                  {lang === 'fr' ? 'Comment jouer à Gwynt Scientifique' : 'How to Play Scientific Gwent'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('duel')}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider shrink-0"
              >
                {lang === 'fr' ? 'Lancer un Duel →' : 'Start a Duel →'}
              </button>
            </div>

            {/* 1. Les 2 Camps */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4">
                <h3 className="font-bold text-emerald-300 text-base mb-1.5">
                  {lang === 'fr' ? '🌱 Les Régénérateurs (The Regenerators)' : '🌱 The Regenerators'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === 'fr'
                    ? 'Scientifiques reconnus par leurs pairs, prix Nobel, médailles Fields et traités internationaux. Ils stabilisent les limites planétaires, dissipent les crises et créent des synergies durables sur le plateau.'
                    : 'Peer-reviewed scientists, Nobel laureates, Fields medalists, and global treaties. They stabilize planetary boundaries, clear crises, and build lasting board synergies.'}
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4">
                <h3 className="font-bold text-rose-300 text-base mb-1.5">
                  {lang === 'fr' ? '🔥 Les Destructeurs (Pratiques & Dogmes)' : '🔥 The Destroyers (Practices & Dogmas)'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === 'fr'
                    ? 'Aucune personne physique n’est ciblée : ce camp représente uniquement des pratiques extractives, des biais systémiques, des dogmes de croissance infinie et des points de bascule qui génèrent une puissance brute immédiate au prix de crises globales.'
                    : 'No real individuals are targeted: this side represents purely extractive practices, systemic biases, infinite-growth dogmas, and tipping points that generate immediate brute power at the cost of global crises.'}
                </p>
              </div>
            </section>

            {/* 2. Règles du Duel */}
            <section className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                {lang === 'fr' ? '1. Déroulement d’un Duel (2 Manches Gagnantes)' : '1. Match Flow (Best of Three Rounds)'}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 list-disc pl-5">
                <li>
                  {lang === 'fr'
                    ? 'Sobriété de main : Vous piochez 10 cartes pour toute la partie (pas de repioche automatique entre les manches). Économisez vos forces !'
                    : 'Hand Sobriety: You draw 10 cards for the entire match (no automatic redraw between rounds). Manage your resources wisely!'}
                </li>
                <li>
                  {lang === 'fr'
                    ? 'Quatre lignes de combat : Chaque unité rejoint son domaine dédié — Biosphère, Matière & Énergie, Théorie Pure, ou Économie & Philosophie (incluant les sagesses ancestrales).'
                    : 'Four Combat Rows: Each unit deploys to its dedicated domain — Biosphere, Matter & Energy, Pure Theory, or Economy & Philosophy (including ancestral wisdoms).'}
                </li>
                <li>
                  {lang === 'fr'
                    ? 'Sorts & Limites Planétaires : Les Sorts déclenchent un effet instantané (purification, pioche, ou crise abaissant à 2 la Force des unités non-Héros).'
                    : 'Spells & Planetary Boundaries: Spells trigger instant effects (purification, card draw, or crises lowering non-Hero units to 2 Power).'}
                </li>
                <li>
                  {lang === 'fr'
                    ? 'Passer stratégiquement : Vous pouvez passer une manche à tout moment pour conserver vos meilleures cartes pour la manche décisive.'
                    : 'Strategic Passing: You may pass a round at any time to save your strongest cards for the decisive round.'}
                </li>
              </ul>
            </section>

            {/* 3. Mots-clés */}
            <section className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                {lang === 'fr' ? '2. Capacités & Mots-Clés Scientifiques' : '2. Scientific Keywords & Mechanics'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {[
                  {
                    title: lang === 'fr' ? '🛡️ Héros' : '🛡️ Hero',
                    desc: lang === 'fr'
                      ? 'Immunisé contre toutes les Crises Planétaires et destructions adverses.'
                      : 'Immune to all Planetary Crises and opponent removal effects.'
                  },
                  {
                    title: lang === 'fr' ? '✨ Lucidité / Purification' : '✨ Lucidity / Purify',
                    desc: lang === 'fr'
                      ? 'Dissipe immédiatement toutes les Crises Planétaires actives sur le plateau.'
                      : 'Immediately clears all active Planetary Crises across the board.'
                  },
                  {
                    title: lang === 'fr' ? '⚡ Synergie de Ligne' : '⚡ Row Synergy',
                    desc: lang === 'fr'
                      ? 'Octroie +2 de Force à toutes les autres unités alliées sur la même ligne.'
                      : 'Grants +2 Power to all other allied units on the same row.'
                  },
                  {
                    title: lang === 'fr' ? '🔗 Intrication / Effet Rebond' : '🔗 Entanglement / Rebound',
                    desc: lang === 'fr'
                      ? 'Gagne +5 de Force si au moins une autre unité est présente sur sa ligne.'
                      : 'Gains +5 Power if at least one other unit is present on the same row.'
                  },
                  {
                    title: lang === 'fr' ? '⚖️ Second Principe (Entropie)' : '⚖️ Second Law (Entropy)',
                    desc: lang === 'fr'
                      ? 'Détruit la carte adverse non-Héros la plus gourmande (Force ≥ 9).'
                      : 'Destroys the strongest non-Hero card on the opponent’s board (Power ≥ 9).'
                  },
                  {
                    title: lang === 'fr' ? '🧭 Bouclier Logique' : '🧭 Logic Shield',
                    desc: lang === 'fr'
                      ? 'Protège toute sa ligne contre les crises et le brouillard de désinformation.'
                      : 'Protects its entire row against crises and disinformation fog.'
                  }
                ].map((item) => (
                  <div key={item.title} className="rounded-xl bg-slate-950/90 border border-slate-800 p-3">
                    <p className="font-bold text-amber-300 mb-1">{item.title}</p>
                    <p className="text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      )}
    </div>
  );
}


