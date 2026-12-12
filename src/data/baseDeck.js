// src/data/baseDeck.js
import { Globe, Atom, Compass, Scale, AlertTriangle } from 'lucide-react';
import { EXPANSION_CARDS } from './cards';
import { DESTROYERS_15_BOSSES } from './destroyers_15_bosses';
import { GENERATED_CARD_IMAGES } from './generatedCardImages';
import { GENERATED_CARD_BIOS } from './generatedCardBios';

function buildFallbackShortBioFr(c) {
  if (c.shortBio) return c.shortBio;
  if (GENERATED_CARD_BIOS[c.id]?.fr) return GENERATED_CARD_BIOS[c.id].fr;
  const isSci = (c.cardType || (c.row === 'planetary_boundary' ? 'spell' : 'scientist')) === 'scientist' && c.faction !== 'destroyers';
  if (isSci) {
    return `${c.distinction ? c.distinction + ' • ' : ''}${c.discipline}. Travaux majeurs : ${c.abilityName}.`;
  }
  return c.faction === 'destroyers'
    ? `Verrou systémique (${c.discipline}) : ${c.planetaryWarning}`
    : `Problème → Résolution (${c.discipline}) : ${c.planetaryWarning}`;
}

export const INITIAL_CARDS = [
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
    abilityEffect: 'HÉROS + LUCIDITÉ : Dissipe toutes les Crises Planétaires actives et octroie +2 à la Biosphère.',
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
    power: 7,
    mechanic: 'hero',
    abilityName: 'Réalité du Monde & Créateur du Jeu',
    abilityEffect: 'HÉROS DES PETITS MALGACHES : Temps Thermique Complexe & Planète Kardashev-I. Disciple de John Nash. Carte Décorative. Très difficile à obtenir.',
    planetaryWarning: 'On peut déconner de temps en temps, mais pas trop longtemps tous ensemble.',
    quote: 'Explique le bon vivre-ensemble avec un peu de noix de coco et de bronzage à 37°C.',
    holoStyle: 'emerald-earth',
    emblem: 'biosphere',
    customImage: '',
    isCustom: false
  },
  {
    id: 'nash-ideal-21',
    faction: 'regenerators',
    cardType: 'scientist',
    rarity: 'mythic',
    manaCost: 7,
    name: 'John Nash — L’Équilibre Solaire (21)',
    years: '1928 – 2015 • Édition Mythique',
    discipline: 'Théorie des Jeux Coopératifs & Monnaie Idéale (Ideal Money)',
    distinction: 'Prix Nobel',
    row: 'economy_philosophy',
    power: 21,
    mechanic: 'purify_boost',
    abilityName: 'Convergence Asymptotique & Étalon Énergétique (21M)',
    abilityEffect: 'MYTHIQUE (HÉROS + LUCIDITÉ) : Force inaltérable de 21. Dissipe toutes les Crises Planétaires actives et octroie +2 à toute la Biosphère.',
    planetaryWarning: 'Une monnaie adossée à une constante physique incorruptible aligne l’intérêt individuel sur la préservation long-terme de la Terre.',
    quote: 'Une bonne monnaie devrait avoir la constance d’une mesure physique universelle.',
    holoStyle: 'gold-nobel',
    emblem: 'topology',
    customImage: '',
    isCustom: false
  },
  {
    id: 'moloch-trap-21',
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'mythic',
    manaCost: 7,
    name: 'Piège de Moloch — Dilemme Multipolaire',
    years: 'Défaillance de Coordination Globale',
    discipline: 'Équilibre Non-Coopératif Sous-Optimal & Course à l’Abîme',
    distinction: 'Limite Planétaire',
    row: 'economy_philosophy',
    power: 21,
    mechanic: 'hero',
    abilityName: 'Dilemme du Prisonnier Planétaire',
    abilityEffect: 'MYTHIQUE (HÉROS SYSTÉMIQUE) : Force brute inaltérable de 21. Insensible aux crises et au Second Principe tant que personne ne coopère.',
    planetaryWarning: 'Quand chaque acteur craint de ralentir seul face à ses rivaux, la compétition aveugle sacrifie la biosphère commune.',
    quote: 'Individuellement rationnel à court terme, collectivement suicidaire à l’échelle géologique.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis',
    customImage: '',
    isCustom: false
  },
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

export const AI_OPPONENT_DECK = [
  {
    id: 'ai-baron-coal',
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'epic',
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
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'epic',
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
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'rare',
    name: 'Alchimiste du Greenwashing',
    years: 'Marketing Moderne',
    discipline: 'Communication Trompeuse',
    distinction: 'Mythe',
    row: 'biosphere',
    power: 9,
    mechanic: 'row_morale',
    abilityName: 'Peinture Verte',
    abilityEffect: 'SYNERGIE : Donne +2 aux autres unités adverses de la ligne Biosphère.',
    planetaryWarning: 'Planter des monocultures d’eucalyptus ne remplace jamais une forêt primaire.',
    quote: 'Notre SUV de 2,4 tonnes est désormais neutre en émotions !',
    holoStyle: 'crimson-crisis',
    emblem: 'biosphere'
  },
  {
    id: 'ai-doubt-merchant',
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'common',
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
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'rare',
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
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'common',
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
    faction: 'destroyers',
    cardType: 'scientist',
    rarity: 'legendary',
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
    faction: 'destroyers',
    cardType: 'process',
    rarity: 'rare',
    name: 'Seigneur Kérosène',
    years: 'Hypermobilité',
    discipline: 'Émissions Somptuaires',
    distinction: 'Extractivisme',
    row: 'matter_energy',
    power: 9,
    mechanic: 'quantum_bond',
    abilityName: 'Effet Rebond (Jevons)',
    abilityEffect: 'INTRICATION : Gagne +5 si une autre unité adverse est sur Matière & Énergie (Paradoxe de Jevons).',
    planetaryWarning: 'Chaque gain d’efficacité énergétique absorbé par des véhicules plus lourds annule les économies.',
    quote: 'Plus le moteur est efficace, plus on va loin !',
    holoStyle: 'crimson-crisis',
    emblem: 'laser'
  },
  {
    id: 'ai-crisis-climate',
    faction: 'destroyers',
    cardType: 'spell',
    rarity: 'epic',
    name: 'Chaos Climatique (+2,5 °C)',
    years: 'Choc Systémique',
    discipline: 'Dépassement Biogéophysique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'crisis_biosphere',
    abilityName: 'Rupture de la Biosphère',
    abilityEffect: 'SORT DE CRISE : Réduit à 2 la Force de base de toutes les unités non-Héros sur les lignes Biosphère.',
    planetaryWarning: 'Même les extractivistes finissent frappés par la physique du climat.',
    quote: 'Il n’y a pas de profit sur une planète morte.',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis'
  },
  {
    id: 'ai-crisis-fog',
    faction: 'destroyers',
    cardType: 'spell',
    rarity: 'epic',
    name: 'Brouillard de Désinformation',
    years: 'Tempête Médiatique',
    discipline: 'Confusion Publique',
    distinction: 'Limite Planétaire',
    row: 'planetary_boundary',
    power: 0,
    mechanic: 'crisis_theory',
    abilityName: 'Bruit Algorithmique',
    abilityEffect: 'SORT DE CRISE : Réduit à 2 la Force de base des unités non-Héros sur Théorie Pure.',
    planetaryWarning: 'Ralentir la prise de conscience fait perdre des décennies précieuses.',
    quote: 'Tout se vaut, personne ne sait rien !',
    holoStyle: 'crimson-crisis',
    emblem: 'crisis'
  }
];

// Rééquilibrage systémique des Destructeurs :
// 1. Les pratiques extractives brutes ("none") gagnent +2 de Rente Court-Termiste (densité fossile immédiate)
// 2. Les cartes "Lobby Fossile" sans mécanique gagnent "draw_one" (financement & lobbying agressif)
// 3. Les cartes "Limite Planétaire" (unités de bascule épiques) deviennent immunisées aux crises ("hero" si power >= 10 et none)
// Équilibrage carte par carte des Destructeurs existants ("mechanic: none") pour combler
// le déficit de Pioche (26 vs 0), de Boucliers (26 vs 0) et de Héros (29 vs 0) sans créer de cibles gratuites à Scorch :
function balanceDestroyerCard(card, index = 0) {
  const basePower = Number(card.power) || 0;
  if (card.faction !== 'destroyers') {
    return { ...card, power: basePower };
  }

  // 1. Alignement des 30 Sorts de Crise sur les 4 lignes SANS écraser la vraie description scientifique !
  if (card.row === 'planetary_boundary') {
    let nextSpellMechanic = card.mechanic;

    if (
      card.id === 'econ-des-spl-01' ||
      card.id === 'trad-des-spl-01' ||
      (card.mechanic === 'crisis_biosphere' && index % 4 === 0)
    ) {
      nextSpellMechanic = 'crisis_economy';
    } else if (card.mechanic === 'crisis_biosphere' && index % 4 === 1) {
      nextSpellMechanic = 'crisis_matter';
    } else if (card.mechanic === 'crisis_biosphere' && index % 4 === 2) {
      nextSpellMechanic = 'crisis_theory';
    }

    return {
      ...card,
      power: 0,
      mechanic: nextSpellMechanic
    };
  }

  if (card.id?.startsWith('des-boss-') || card.rarity === 'mythic' || basePower >= 21) {
    return { ...card, power: basePower };
  }

  let nextPower = basePower;
  let nextMechanic = card.mechanic || 'none';

  // 2. Alignement des Forces & Mécaniques SANS altérer abilityEffect ni abilityName d'origine !
  if (nextMechanic === 'none') {
    if (card.distinction === 'Lobby Fossile') {
      nextMechanic = 'draw_one';
      nextPower = 9;
    } else if (basePower >= 9) {
      nextMechanic = 'hero';
      nextPower = 12;
    } else if (card.rarity === 'rare' && index % 2 === 0) {
      nextMechanic = 'shield_row';
      nextPower = 9;
    } else if (card.rarity === 'rare') {
      nextMechanic = 'draw_one';
      nextPower = 9;
    } else if (index % 3 === 0) {
      nextMechanic = 'row_morale';
      nextPower = 8;
    } else if (index % 3 === 1) {
      nextMechanic = 'quantum_bond';
      nextPower = 8;
    } else {
      nextPower = 9;
    }
  } else if (nextMechanic === 'row_morale' || nextMechanic === 'quantum_bond') {
    nextPower = Math.max(9, basePower + 1);
  } else if (nextMechanic === 'scorch_max') {
    nextPower = Math.max(basePower, 11);
  }

  return {
    ...card,
    power: nextPower,
    mechanic: nextMechanic
  };
}

export const ALL_BASE_CARDS = [
  ...INITIAL_CARDS.map((c, idx) =>
    balanceDestroyerCard(
      {
        faction: c.row === 'planetary_boundary' && c.mechanic !== 'clear_weather' ? 'destroyers' : 'regenerators',
        cardType: c.row === 'planetary_boundary' ? 'spell' : 'scientist',
        rarity: c.distinction?.includes('Nobel') || c.distinction?.includes('Fields') ? 'legendary' : 'rare',
        manaCost: Math.max(1, Math.min(6, Math.ceil((Number(c.power) || 6) / 3))),
        ...c,
        power: Number(c.power) || 0
      },
      idx
    )
  ),
  ...EXPANSION_CARDS.map((c, idx) => balanceDestroyerCard(c, idx)),
  ...DESTROYERS_15_BOSSES
].map((c) => ({
  ...c,
  shortBio: buildFallbackShortBioFr(c),
  customImage: c.customImage || GENERATED_CARD_IMAGES[c.id] || ''
}));

export const ROW_META = {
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