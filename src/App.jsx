// src/App.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  BookOpen,
  Layers,
  Hammer,
  Swords,
  Printer,
  Download,
  Upload,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Atom,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Languages,
  Image as ImageIcon,
  Search,
  BarChart3,
  Volume2,
  VolumeX
} from 'lucide-react';
import { UI_TEXT, localizeCard } from './i18n';
import {
  ALL_V2_CARDS,
  V2_KEYWORDS_META,
  adaptCardToV2,
  getV2CatalogStats
} from './data/v2CardAdapter';
import { STARTER_DECKS_30 } from './data/starterDecks30';
import {
  createInitialMatchState,
  stepAiSingleAction
} from './engine/duelEngine';
import HoloCard from './components/HoloCard';
import CardBack from './components/CardBack';
import BoosterModal from './components/BoosterModal';
import DuelArena from './components/DuelArena';
import DeckBuilder30, { loadSavedCustomDecks, CUSTOM_DECKS_STORAGE_KEY } from './components/DeckBuilder30';
import BalanceDemoLab from './components/BalanceDemoLab';
import {
  isSoundEnabled,
  setSoundEnabled,
  playBoosterOpenSound,
  playDuelEventSound,
  playRoundResultSound
} from './engine/soundEngine';

const GITHUB_REPO_URL = 'https://github.com/pascalranoroarijaona/gwynt-scientifique';
const STORAGE_KEY = 'noosphere_scientifique_cards_v2_tcg';
const LANG_STORAGE_KEY = 'gwynt_scientifique_lang';
const CACHE_PREF_KEY = 'gwynt_scientifique_cache_enabled';
const DEFAULT_CACHE_ENABLED = false;

const FORGE_EFFECT_PRESETS = {
  heal_2_draw_1: { label: '+2 PV & Pioche 1 carte', effect: { healHero: 2, draw: 1 } },
  draw_2: { label: 'Pioche 2 cartes', effect: { draw: 2 } },
  exile_small: { label: 'Exil (Commun ou unité ≤ 3 ATK)', effect: { exileMode: 'common_or_small' } },
  exile_strong: { label: 'Exil (Plus forte menace adverse)', effect: { exileMode: 'strongest' } },
  aoe_2: { label: '2 dégâts à toutes les unités ennemies', effect: { aoeEnemyUnits: 2 } },
  buff_team: { label: '+1/+1 à toutes vos unités', effect: { buffAlliesAtk: 1, buffAlliesHp: 1 } },
  recycle_3: { label: 'Recyclage (carte ≤ 3 Mana)', effect: { recycleMaxCost: 3 } },
  eot_heal_2: { label: 'Fin de tour : +2 PV au Héros (Commun)', effect: { eotHealHero: 2, eotHealUnits: 1 } },
  aura_atk_1: { label: 'Aura : +1 ATK aux alliés (Commun)', effect: { auraAllyAtk: 1 } },
  none: { label: 'Aucun effet additionnel (Stats pures)', effect: {} }
};

const EMPTY_FORGE_FORM = {
  id: '',
  faction: 'regenerators',
  v2Type: 'unit',
  rarity: 'rare',
  manaCost: 3,
  atk: 3,
  hp: 4,
  keywords: ['initiative'],
  effectPreset: 'heal_2_draw_1',
  name: 'Jean Perrin — Atelier Citoyen du CNRS',
  years: '1870 – 1942',
  discipline: 'Physique Atomique & Recherche Publique',
  distinction: 'Prix Nobel',
  row: 'matter_energy',
  abilityName: 'Mouvement Brownien & Science Publique',
  abilityEffect: 'Initiative. Déploiement : restaure +2 PV et piochez 1 carte.',
  shortBio: 'Physicien français (Nobel 1926), il prouva expérimentalement la réalité des atomes et fonda le CNRS et le Palais de la Découverte.',
  planetaryWarning: 'Sans recherche fondamentale ouverte et partagée avec les citoyens, une démocratie navigue à l’aveugle.',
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
    } catch {
      // ignore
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

  const [cards, setCards] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const adaptedCustom = parsed.filter((c) => c.isCustom).map((c) => adaptCardToV2(c));
          const customIds = new Set(adaptedCustom.map((c) => c.id));
          return [...adaptedCustom, ...ALL_V2_CARDS.filter((c) => !customIds.has(c.id))];
        }
      }
    } catch {
      // ignore
    }
    return ALL_V2_CARDS;
  });

  const [customDecks, setCustomDecks] = useState(() => loadSavedCustomDecks());
  const [activeTab, setActiveTab] = useState('collection');
  const [boosterPackCards, setBoosterPackCards] = useState(null);
  const [inspectedCard, setInspectedCard] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CACHE_PREF_KEY, String(cacheEnabled));
      const customOnly = cards.filter((c) => c.isCustom);
      if (cacheEnabled || customOnly.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
      }
    } catch {
      // ignore
    }
  }, [cards, cacheEnabled]);

  const catalogStats = useMemo(() => getV2CatalogStats(cards), [cards]);

  // --- OUVERTURE DE BOOSTER 5 CARTES (AVEC CHANCE MYTHIQUE 21) ---
  const openBoosterPack = () => {
    const pickRandom = (pool) => pool[Math.floor(Math.random() * pool.length)];
    const commons = cards.filter((c) => (c.rarity || 'common') === 'common');
    const rares = cards.filter((c) => c.rarity === 'rare');
    const epics = cards.filter((c) => c.rarity === 'epic');
    const legendaries = cards.filter((c) => c.rarity === 'legendary');
    const mythics = cards.filter((c) => c.rarity === 'mythic');

    const roll = Math.random();
    const highPool =
      roll < 0.04 && mythics.length
        ? mythics
        : roll < 0.38 && legendaries.length
        ? legendaries
        : epics.length
        ? epics
        : legendaries;

    const pack = [
      pickRandom(commons.length ? commons : cards),
      pickRandom(commons.length ? commons : cards),
      pickRandom(rares.length ? rares : cards),
      pickRandom(rares.length ? rares : cards),
      pickRandom(highPool.length ? highPool : cards)
    ].map((c, i) => ({ ...c, packUid: `${c.id}-${Date.now()}-${i}` }));

    setBoosterPackCards(pack);
    playBoosterOpenSound();
  };

  const clearAllSiteData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gwynt_scientifique_cards_v2');
      localStorage.removeItem('gwynt_scientifique_cards_v1');
      localStorage.removeItem(CUSTOM_DECKS_STORAGE_KEY);
      sessionStorage.clear();
    } catch {
      // ignore
    }
    setCards(ALL_V2_CARDS);
    setCustomDecks([]);
    notify(lang === 'fr' ? 'Catalogue (730+ cartes) et decks réinitialisés !' : 'Catalog (730+ cards) & decks reset!');
  };

  // --- FILTRES DU GRIMOIRE (730+ CARTES) ---
  const [factionFilter, setFactionFilter] = useState('all');
  const [manaBucketFilter, setManaBucketFilter] = useState('all');
  const [v2TypeFilter, setV2TypeFilter] = useState('all');
  const [keywordFilter, setKeywordFilter] = useState('all');
  const [setFilter, setSetFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const CARDS_PER_PAGE = 48;

  useEffect(() => {
    setCurrentPage(1);
  }, [factionFilter, manaBucketFilter, v2TypeFilter, keywordFilter, setFilter, searchQuery, lang]);

  const filteredCards = useMemo(() => {
    const normalize = (str) =>
      String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const q = normalize(searchQuery.trim());

    return cards.filter((c) => {
      if (factionFilter !== 'all' && c.faction !== factionFilter) return false;
      if (v2TypeFilter !== 'all' && c.v2Type !== v2TypeFilter) return false;
      if (keywordFilter !== 'all' && !(c.keywords || []).includes(keywordFilter)) return false;
      if (setFilter === 'everyday' && c.expansion !== 'v2_everyday_commons_380') return false;
      if (setFilter === 'legacy' && c.expansion === 'v2_everyday_commons_380') return false;

      const m = c.manaCost || 1;
      if (manaBucketFilter === '1-2' && m > 2) return false;
      if (manaBucketFilter === '3-4' && (m < 3 || m > 4)) return false;
      if (manaBucketFilter === '5-6' && (m < 5 || m > 6)) return false;
      if (manaBucketFilter === '7+' && m < 7) return false;

      if (q) {
        const loc = localizeCard(c, lang);
        const hay = normalize(
          `${c.id} ${c.name} ${loc.name} ${c.discipline} ${loc.discipline} ${c.shortBio} ${c.abilityName} ${c.abilityEffect} ${(c.keywords || []).join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cards, factionFilter, manaBucketFilter, v2TypeFilter, keywordFilter, setFilter, searchQuery, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / CARDS_PER_PAGE));
  const paginatedCards = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return filteredCards.slice(start, start + CARDS_PER_PAGE);
  }, [filteredCards, currentPage]);

  // --- AUDIO ---
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  };

  // --- DUEL TCG V2.0 (DECKS 30 CARTES, 30 PV, +2 MANA/TOUR & IA ANIMÉE) ---
  const [duelDeckConfig, setDuelDeckConfig] = useState({
    playerDeckId: STARTER_DECKS_30[0].id,
    aiDeckId: STARTER_DECKS_30[3].id
  });
  const [gameState, setGameState] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);

  const findDeckById = (id, list = [...customDecks, ...STARTER_DECKS_30]) =>
    list.find((d) => d.id === id);

  const startNewGame = (opts = {}) => {
    const allDecks = [...customDecks, ...STARTER_DECKS_30];
    const pId = opts.playerDeckId || duelDeckConfig.playerDeckId;
    const aId = opts.aiDeckId || duelDeckConfig.aiDeckId;
    const pDeck = opts.directPlayerDeck || findDeckById(pId, allDecks) || STARTER_DECKS_30[0];
    const aDeck =
      findDeckById(aId, allDecks) ||
      STARTER_DECKS_30.find((d) => d.faction !== pDeck.faction) ||
      STARTER_DECKS_30[3];

    setDuelDeckConfig({ playerDeckId: pDeck.id, aiDeckId: aDeck.id });
    setAiThinking(false);
    setGameState(
      createInitialMatchState(cards, {
        playerFaction: pDeck.faction,
        aiFaction: aDeck.faction,
        playerDeckIds: pDeck.cardIds,
        aiDeckIds: aDeck.cardIds
      })
    );
  };

  const handleLaunchDuelWithDeck = (builtDeck) => {
    const oppStarter =
      STARTER_DECKS_30.find((d) => d.faction !== builtDeck.faction) || STARTER_DECKS_30[3];
    startNewGame({ directPlayerDeck: builtDeck, aiDeckId: oppStarter.id });
    setActiveTab('duel');
    notify(
      lang === 'fr'
        ? `Duel lancé avec « ${builtDeck.name} » (30 cartes) !`
        : `Duel started with "${builtDeck.name}" (30 cards)!`
    );
  };

  useEffect(() => {
    if (activeTab === 'duel' && !gameState) {
      startNewGame();
    }
  }, [activeTab]);

  // Boucle d'animation coup par coup du tour IA (pose de cartes + attaques + fin de tour)
  useEffect(() => {
    if (activeTab !== 'duel' || !gameState || gameState.matchWinner || gameState.turn !== 'ai') {
      setAiThinking(false);
      return undefined;
    }
    setAiThinking(true);
    const timer = setTimeout(() => {
      setGameState((prev) => {
        if (!prev || prev.matchWinner || prev.turn !== 'ai') return prev;
        const { state: next } = stepAiSingleAction(prev, 'ai');
        return next;
      });
    }, 520);
    return () => clearTimeout(timer);
  }, [activeTab, gameState]);

  useEffect(() => {
    if (!gameState?.lastEvent) return;
    playDuelEventSound(gameState.lastEvent.type);
  }, [gameState?.lastEvent?.timestamp]);

  useEffect(() => {
    if (!gameState?.matchWinner) return;
    playRoundResultSound(gameState.matchWinner === 'player');
  }, [gameState?.matchWinner]);

  // --- FORGE V2.0 ---
  const [forgeForm, setForgeForm] = useState(EMPTY_FORGE_FORM);
  const [editingId, setEditingId] = useState(null);

  const toggleForgeKeyword = (kw) => {
    setForgeForm((prev) => {
      const has = (prev.keywords || []).includes(kw);
      const nextKws = has
        ? prev.keywords.filter((k) => k !== kw)
        : [...(prev.keywords || []), kw];
      return { ...prev, keywords: nextKws };
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForgeForm((prev) => ({ ...prev, customImage: String(reader.result || '') }));
      notify(lang === 'fr' ? 'Illustration chargée !' : 'Artwork uploaded!');
    };
    reader.readAsDataURL(file);
  };

  const buildForgedCardObject = (form, id) => {
    const tp = form.v2Type || 'unit';
    const cost = Math.max(1, Math.min(10, Number(form.manaCost) || 3));
    const atk = tp === 'unit' ? Math.max(0, Math.min(15, Number(form.atk) || 2)) : 0;
    const hp = tp === 'spell' ? 0 : Math.max(1, Math.min(15, Number(form.hp) || 3));
    const v2Effect = FORGE_EFFECT_PRESETS[form.effectPreset]?.effect || form.v2Effect || {};
    return {
      ...form,
      id,
      v2Type: tp,
      cardType: tp,
      manaCost: cost,
      atk,
      hp,
      power: tp === 'spell' ? 0 : atk + hp,
      keywords: form.keywords || [],
      v2Effect,
      v2AbilityFr: form.abilityEffect,
      v2AbilityEn: form.abilityEffect,
      isCustom: true
    };
  };

  const handleSaveCard = (e) => {
    e.preventDefault();
    if (!forgeForm.name.trim()) {
      notify('Donnez un nom à la carte.', 'error');
      return;
    }
    if (editingId) {
      const updated = buildForgedCardObject(forgeForm, editingId);
      setCards((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
      setEditingId(null);
      notify(`Carte « ${forgeForm.name} » mise à jour !`);
    } else {
      const created = buildForgedCardObject(forgeForm, `custom-${Date.now()}`);
      setCards((prev) => [created, ...prev]);
      notify(`« ${forgeForm.name} » forgée et ajoutée au catalogue !`);
    }
  };

  const startEditCard = (card) => {
    setForgeForm({
      ...EMPTY_FORGE_FORM,
      ...card,
      v2Type: card.v2Type || 'unit',
      manaCost: card.manaCost || 3,
      atk: card.atk ?? 2,
      hp: card.hp ?? 3,
      keywords: card.keywords || [],
      effectPreset: 'none',
      customImage: card.customImage || ''
    });
    setEditingId(card.id);
    setActiveTab('forge');
  };

  const deleteCard = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForgeForm(EMPTY_FORGE_FORM);
    }
    notify('Carte personnalisée supprimée.');
  };

  const exportCatalogJson = () => {
    const blob = new Blob([JSON.stringify(cards, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noosphere-730-cards-v2.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importCatalogJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (Array.isArray(imported) && imported.length > 0) {
          setCards(imported.map((c) => adaptCardToV2(c)));
          notify(`${imported.length} cartes chargées !`);
        }
      } catch {
        notify('Fichier JSON invalide.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // --- IMPRESSION A4 ---
  const [selectedPrintIds, setSelectedPrintIds] = useState(() =>
    STARTER_DECKS_30[0].cardIds.slice(0, 9)
  );
  const [printSide, setPrintSide] = useState('front');
  const [printSearch, setPrintSearch] = useState('');

  const togglePrintCard = (id) => {
    setSelectedPrintIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 9) {
        notify('Maximum 9 cartes par planche A4 (63×88 mm).', 'error');
        return prev;
      }
      return [...prev, id];
    });
  };

  const cardsToPrint = useMemo(
    () => selectedPrintIds.map((id) => cards.find((c) => c.id === id)).filter(Boolean),
    [selectedPrintIds, cards]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-400 selection:text-slate-950">
      <style>{`
        @media print {
          body { background: white !important; margin: 0 !important; padding: 0 !important; }
          .no-print { display: none !important; }
          .print-sheet-wrapper { display: block !important; padding: 0 !important; margin: 0 auto !important; }
          @page { size: A4 portrait; margin: 8mm; }
        }
      `}</style>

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

      {/* HEADER PRINCIPAL */}
      <header className="no-print border-b border-amber-500/25 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-600 to-emerald-700 p-0.5 shadow-lg">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Atom className="w-6 h-6 text-amber-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-amber-100">
                  NOOSPHÈRE SCIENTIFIQUE
                </h1>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {t.subtitleTag}
                </span>
              </div>
              <p className="text-xs text-slate-400">{t.headerDesc}</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'collection', label: t.tabs.collection, icon: BookOpen, badge: cards.length },
              { id: 'deckbuilder', label: t.tabs.deckbuilder, icon: Layers, badge: 30 },
              { id: 'duel', label: t.tabs.duel, icon: Swords },
              { id: 'demo', label: t.tabs.demo, icon: BarChart3 },
              { id: 'forge', label: t.tabs.forge, icon: Hammer },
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
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/70 shadow-md'
                      : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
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
              className="ml-0.5 px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border border-emerald-500/50 bg-emerald-950/60 text-emerald-200 cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-300" />
              <span>{lang === 'fr' ? 'FR → EN' : 'EN → FR'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                soundOn
                  ? 'border-amber-400/60 bg-amber-950/50 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={clearAllSiteData}
              title={lang === 'fr' ? 'Réinitialiser données locales' : 'Clear local data'}
              className="px-2.5 py-2 rounded-xl text-xs font-bold border border-rose-500/40 bg-rose-950/40 text-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-2 rounded-xl text-xs font-bold border border-slate-600/80 bg-slate-900 hover:border-amber-400/60 text-slate-100"
            >
              GitHub
            </a>
          </nav>
        </div>
      </header>

      {/* MODALE BOOSTER 5 CARTES */}
      <BoosterModal
        packCards={boosterPackCards}
        lang={lang}
        onClose={() => setBoosterPackCards(null)}
        onOpenAnother={openBoosterPack}
      />

      {/* MODALE INSPECTION FICHE CARTE */}
      {inspectedCard && (() => {
        const locInspected = localizeCard(inspectedCard, lang);
        return (
          <div
            onClick={() => setInspectedCard(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm overflow-y-auto flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-2xl w-full flex flex-col md:flex-row items-center gap-6 shadow-2xl"
            >
              <HoloCard card={inspectedCard} lang={lang} />
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {t.modalBadge}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-950 border border-sky-400/50 text-sky-200 text-xs font-black">
                    💎 {inspectedCard.manaCost} Mana
                  </span>
                  {inspectedCard.v2Type === 'unit' && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-amber-400/40 text-amber-200 text-xs font-black">
                      ⚔️ {inspectedCard.atk} / ❤️ {inspectedCard.hp}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-2xl font-bold text-white">{locInspected.name}</h3>
                <p className="text-slate-300 text-xs">
                  <strong>{t.modalDiscipline}</strong> {locInspected.discipline} ({locInspected.years})
                </p>

                {locInspected.shortBio && (
                  <p className="text-slate-200 bg-slate-950/80 border border-slate-700/70 p-3 rounded-xl text-xs leading-relaxed">
                    <strong className="text-amber-300">{t.cardLabelBio}</strong> {locInspected.shortBio}
                  </p>
                )}

                <p className="text-emerald-300 bg-emerald-950/40 border border-emerald-700/40 p-3 rounded-xl text-xs leading-relaxed">
                  <strong>{t.modalTeaches}</strong> {locInspected.planetaryWarning}
                </p>

                {locInspected.quote && (
                  <p className="text-amber-200/90 italic font-serif text-xs">« {locInspected.quote} »</p>
                )}

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = inspectedCard;
                      setInspectedCard(null);
                      startEditCard(target);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> {t.editInForge}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectedCard(null)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs cursor-pointer"
                  >
                    {t.close}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ONGLET 1 : GRIMOIRE COMPLET (730+ CARTES) */}
      {activeTab === 'collection' && (
        <main className="no-print max-w-7xl mx-auto px-4 py-6">
          <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-r from-slate-900/90 via-slate-900 to-emerald-950/30 p-4 sm:p-5 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-amber-200 mb-1">
                {t.manifestoTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{t.manifestoBody}</p>
              <p className="text-[11px] text-emerald-300/90 font-mono mt-2">
                📊 {catalogStats.total} cartes • {catalogStats.byType.unit} Unités • {catalogStats.byType.common} Communs •{' '}
                {catalogStats.byType.spell} Sorts • {catalogStats.lowCostSharePct}% entre 1 et 5 Mana
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('deckbuilder')}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                {lang === 'fr' ? 'Bâtir mon Deck (30)' : 'Build 30-Card Deck'}
              </button>
              <button
                type="button"
                onClick={exportCatalogJson}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" /> {t.exportJson}
              </button>
              <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-300" /> {t.importJson}
                <input type="file" accept=".json" onChange={importCatalogJson} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForgeForm(EMPTY_FORGE_FORM);
                  setActiveTab('forge');
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t.newCard}
              </button>
            </div>
          </div>

          {/* Barre Camp + Booster */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: lang === 'fr' ? '⚖️ Les 2 Camps (730+)' : '⚖️ Both Camps (730+)' },
                { id: 'regenerators', label: lang === 'fr' ? '🌱 Régénérateurs' : '🌱 Regenerators' },
                { id: 'destroyers', label: lang === 'fr' ? '🔥 Destroyeurs' : '🔥 Destroyers' }
              ].map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setFactionFilter(fac.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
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
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 via-amber-500 to-emerald-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {lang === 'fr' ? 'Ouvrir un Booster (5 Cartes)' : 'Open Booster Pack (5 Cards)'}
            </button>
          </div>

          {/* Filtres v2.0 : Mana, Type, Mot-Clé, Extension & Recherche */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: lang === 'fr' ? '💎 Tout Mana' : '💎 All Mana' },
                { id: '1-2', label: '1–2M (Quotidien)' },
                { id: '3-4', label: '3–4M (Terrain)' },
                { id: '5-6', label: '5–6M (Cadres)' },
                { id: '7+', label: '7–10M (Légendes)' }
              ].map((mb) => (
                <button
                  key={mb.id}
                  type="button"
                  onClick={() => setManaBucketFilter(mb.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    manaBucketFilter === mb.id
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {mb.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={v2TypeFilter}
                onChange={(e) => setV2TypeFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-200 font-semibold"
              >
                <option value="all">{lang === 'fr' ? 'Tous types' : 'All Types'}</option>
                <option value="unit">{lang === 'fr' ? '⚔️ Unités (Front)' : '⚔️ Units (Front)'}</option>
                <option value="common">{lang === 'fr' ? '🏛️ Communs (2e ligne)' : '🏛️ Commons (2nd row)'}</option>
                <option value="spell">{lang === 'fr' ? '✨ Sorts' : '✨ Spells'}</option>
              </select>

              <select
                value={keywordFilter}
                onChange={(e) => setKeywordFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-emerald-200 font-semibold"
              >
                <option value="all">{lang === 'fr' ? 'Tous Mots-Clés' : 'All Keywords'}</option>
                {Object.entries(V2_KEYWORDS_META).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.icon} {lang === 'en' ? meta.en : meta.fr}
                  </option>
                ))}
              </select>

              <select
                value={setFilter}
                onChange={(e) => setSetFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="all">{lang === 'fr' ? 'Toutes Extensions (730)' : 'All Sets (730)'}</option>
                <option value="everyday">{lang === 'fr' ? 'Quotidien & Communs (380)' : 'Everyday & Commons (380)'}</option>
                <option value="legacy">{lang === 'fr' ? 'Scientifiques & Boss (350)' : 'Scientists & Bosses (350)'}</option>
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.filters.searchPlaceholder}
                  className="bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg pl-8 pr-6 py-1.5 text-xs text-slate-100 w-52 sm:w-60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              <span className="text-[11px] font-mono text-slate-400">
                {filteredCards.length} / {cards.length}
              </span>
            </div>
          </div>

          {paginatedCards.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
              <p className="text-slate-300 text-sm">
                {lang === 'fr' ? 'Aucune carte ne correspond à ces filtres.' : 'No cards match your filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFactionFilter('all');
                  setManaBucketFilter('all');
                  setV2TypeFilter('all');
                  setKeywordFilter('all');
                  setSetFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {lang === 'fr' ? 'Réinitialiser les filtres' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
                {paginatedCards.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="flex flex-col items-center gap-2 w-[290px]">
                    <HoloCard card={card} lang={lang} onClick={() => setInspectedCard(card)} />
                    <div className="flex items-center justify-end gap-2 w-full px-1">
                      <button
                        type="button"
                        onClick={() => startEditCard(card)}
                        className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> {t.customize}
                      </button>
                      {card.isCustom && (
                        <button
                          type="button"
                          onClick={() => deleteCard(card.id)}
                          className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> {t.delete}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    ←
                  </button>
                  <span className="text-xs font-mono text-slate-300 px-2">
                    Page {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      )}

      {/* ONGLET 2 : CONSTRUCTEUR DE DECK (30 CARTES & COURBE DE MANA) */}
      {activeTab === 'deckbuilder' && (
        <DeckBuilder30
          cards={cards}
          lang={lang}
          customDecks={customDecks}
          onSaveCustomDecks={setCustomDecks}
          onLaunchDuelWithDeck={handleLaunchDuelWithDeck}
          onInspectCard={setInspectedCard}
          onNotify={notify}
        />
      )}

      {/* ONGLET 3 : ARÈNE DE DUEL TCG V2.0 (30 PV, +2 MANA, 2 LIGNES) */}
      {activeTab === 'duel' && (
        <DuelArena
          gameState={gameState}
          lang={lang}
          aiThinking={aiThinking}
          customDecks={customDecks}
          selectedPlayerDeckId={duelDeckConfig.playerDeckId}
          selectedAiDeckId={duelDeckConfig.aiDeckId}
          onStartNewGame={startNewGame}
          onUpdateGameState={setGameState}
          onOpenDeckBuilder={() => setActiveTab('deckbuilder')}
          onInspectCard={setInspectedCard}
        />
      )}

      {/* ONGLET 4 : DÉMO PAS-À-PAS & SIMULATEUR MONTE-CARLO */}
      {activeTab === 'demo' && (
        <BalanceDemoLab cards={cards} lang={lang} onInspectCard={setInspectedCard} />
      )}

      {/* ONGLET 5 : FORGE TCG V2.0 */}
      {activeTab === 'forge' && (
        <main className="no-print max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveCard}
              className="lg:col-span-7 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-amber-200 flex items-center gap-2">
                    <Hammer className="w-5 h-5 text-amber-400" />
                    {editingId ? t.forge.editTitle : t.forge.createTitle}
                  </h2>
                  <p className="text-xs text-slate-400">{t.forge.subtitle}</p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForgeForm(EMPTY_FORGE_FORM);
                    }}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                  >
                    {t.forge.blankBtn}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.nameLabel}</label>
                  <input
                    type="text"
                    required
                    value={forgeForm.name}
                    onChange={(e) => setForgeForm({ ...forgeForm, name: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.yearsLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.years}
                    onChange={(e) => setForgeForm({ ...forgeForm, years: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              {/* Paramètres TCG v2.0 : Camp, Type, Coût Mana, ATK, PV/Durabilité */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3 rounded-xl bg-slate-950/90 border border-sky-500/30">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Camp</label>
                  <select
                    value={forgeForm.faction}
                    onChange={(e) => setForgeForm({ ...forgeForm, faction: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-xs text-white"
                  >
                    <option value="regenerators">🌱 Régén.</option>
                    <option value="destroyers">🔥 Destr.</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-300 mb-1">Type v2.0</label>
                  <select
                    value={forgeForm.v2Type}
                    onChange={(e) => setForgeForm({ ...forgeForm, v2Type: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-xs text-white"
                  >
                    <option value="unit">⚔️ Unité</option>
                    <option value="common">🏛️ Commun</option>
                    <option value="spell">✨ Sort</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-sky-300 mb-1">💎 Mana (1–10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={forgeForm.manaCost}
                    onChange={(e) => setForgeForm({ ...forgeForm, manaCost: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-900 border border-sky-500/50 px-2 py-1.5 text-xs font-black text-sky-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-300 mb-1">⚔️ ATK</label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    disabled={forgeForm.v2Type !== 'unit'}
                    value={forgeForm.v2Type === 'unit' ? forgeForm.atk : 0}
                    onChange={(e) => setForgeForm({ ...forgeForm, atk: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-900 border border-amber-500/50 px-2 py-1.5 text-xs font-black text-amber-200 disabled:opacity-40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-emerald-300 mb-1">
                    {forgeForm.v2Type === 'common' ? '🏛️ Durab.' : '❤️ PV'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    disabled={forgeForm.v2Type === 'spell'}
                    value={forgeForm.v2Type === 'spell' ? 0 : forgeForm.hp}
                    onChange={(e) => setForgeForm({ ...forgeForm, hp: Number(e.target.value) })}
                    className="w-full rounded-lg bg-slate-900 border border-emerald-500/50 px-2 py-1.5 text-xs font-black text-emerald-200 disabled:opacity-40"
                  />
                </div>
              </div>

              {/* Sélecteur de Mots-Clés v2.0 */}
              <div>
                <label className="block text-xs font-semibold text-amber-200 mb-1.5">
                  Mots-Clés Tactiques v2.0 :
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(V2_KEYWORDS_META).map(([kw, meta]) => {
                    const active = (forgeForm.keywords || []).includes(kw);
                    return (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => toggleForgeKeyword(kw)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          active
                            ? meta.color
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {meta.icon} {lang === 'en' ? meta.en : meta.fr}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.disciplineLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.discipline}
                    onChange={(e) => setForgeForm({ ...forgeForm, discipline: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.holoLabel}</label>
                  <select
                    value={forgeForm.holoStyle}
                    onChange={(e) => setForgeForm({ ...forgeForm, holoStyle: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  >
                    <option value="gold-nobel">✨ Or Solaire (Nobel)</option>
                    <option value="prism-fields">💎 Prisme Cyan/Violet</option>
                    <option value="emerald-earth">🌿 Émeraude Vivant</option>
                    <option value="crimson-crisis">🔥 Pourpre Alerte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.mechanicLabel}</label>
                  <select
                    value={forgeForm.effectPreset || 'none'}
                    onChange={(e) => setForgeForm({ ...forgeForm, effectPreset: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  >
                    {Object.entries(FORGE_EFFECT_PRESETS).map(([k, item]) => (
                      <option key={k} value={k}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.abilityNameLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.abilityName}
                    onChange={(e) => setForgeForm({ ...forgeForm, abilityName: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.abilityEffectLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.abilityEffect}
                    onChange={(e) => setForgeForm({ ...forgeForm, abilityEffect: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">{t.forge.shortBioLabel}</label>
                <textarea
                  rows={2}
                  value={forgeForm.shortBio || ''}
                  onChange={(e) => setForgeForm({ ...forgeForm, shortBio: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-amber-500/40 px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-300 mb-1">{t.forge.warningLabel}</label>
                <textarea
                  rows={2}
                  value={forgeForm.planetaryWarning}
                  onChange={(e) => setForgeForm({ ...forgeForm, planetaryWarning: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-emerald-700/50 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    {t.forge.artworkTitle}
                  </span>
                  {forgeForm.customImage && (
                    <button
                      type="button"
                      onClick={() => setForgeForm({ ...forgeForm, customImage: '' })}
                      className="text-[11px] text-rose-400 hover:underline cursor-pointer"
                    >
                      {t.forge.backToVector}
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 items-center">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs cursor-pointer shrink-0">
                    {t.forge.uploadPortrait}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <input
                    type="url"
                    placeholder={t.forge.urlPlaceholder}
                    value={(forgeForm.customImage || '').startsWith('data:') ? '' : forgeForm.customImage || ''}
                    onChange={(e) => setForgeForm({ ...forgeForm, customImage: e.target.value })}
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {editingId ? t.forge.saveChanges : t.forge.forgeAdd}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCards(ALL_V2_CARDS);
                    setEditingId(null);
                    notify(`Catalogue synchronisé (${ALL_V2_CARDS.length} cartes) !`);
                  }}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> {t.forge.resetDefault}
                </button>
              </div>
            </form>

            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center">
              <span className="text-xs uppercase tracking-widest text-amber-300 font-bold mb-1">
                {t.forge.previewTitle}
              </span>
              <p className="text-xs text-slate-400 mb-3 text-center">{t.forge.previewDesc}</p>
              <HoloCard card={buildForgedCardObject(forgeForm, editingId || 'preview')} lang={lang} />
            </div>
          </div>
        </main>
      )}

      {/* ONGLET 6 : IMPRIMERIE A4 (63 × 88 MM) */}
      {activeTab === 'print' && (
        <main className="max-w-7xl mx-auto px-4 py-6">
          <div className="no-print rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 mb-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-amber-200">{t.print.title}</h2>
                <p className="text-xs text-slate-300 mt-1">{t.print.desc}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPrintSide('front')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    printSide === 'front'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {t.print.frontBtn} ({cardsToPrint.length}/9)
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSide('back')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    printSide === 'back'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {t.print.backBtn}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> {t.print.printBtn}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={printSearch}
                onChange={(e) => setPrintSearch(e.target.value)}
                placeholder={lang === 'fr' ? 'Filtrer une carte à imprimer...' : 'Filter cards to print...'}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 w-64"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPrintIds(Array.from(new Set(STARTER_DECKS_30[0].cardIds)).slice(0, 9))}
                  className="text-xs text-emerald-300 hover:underline cursor-pointer"
                >
                  Deck Communs (9)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPrintIds([])}
                  className="text-xs text-slate-400 hover:underline cursor-pointer"
                >
                  {t.print.clearAll}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-950/70 border border-slate-800">
              {cards
                .filter((c) => !printSearch || c.name.toLowerCase().includes(printSearch.toLowerCase()))
                .slice(0, 140)
                .map((c) => {
                  const checked = selectedPrintIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => togglePrintCard(c.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer ${
                        checked
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {checked ? '✓ ' : '+ '}
                      [{c.manaCost}M] {c.name}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="print-sheet-wrapper flex justify-center overflow-x-auto pb-8">
            <div className="bg-white p-4 rounded-xl shadow-2xl inline-grid grid-cols-3 gap-[2mm] border border-slate-300">
              {printSide === 'front'
                ? cardsToPrint.map((card) => (
                    <div key={card.id} className="border border-dashed border-slate-300 p-[0.5mm]">
                      <HoloCard card={card} lang={lang} forPrint />
                    </div>
                  ))
                : cardsToPrint.map((card) => (
                    <div key={`back-${card.id}`} className="border border-dashed border-slate-300 p-[0.5mm]">
                      <CardBack lang={lang} forPrint />
                    </div>
                  ))}
            </div>
          </div>
        </main>
      )}

      {/* ONGLET 7 : MANUEL OFFICIEL V2.0 */}
      {activeTab === 'rules' && (
        <main className="no-print max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  {lang === 'fr'
                    ? `Règles Officielles v2.0 • ${cards.length} Cartes • Deck 30 • 30 PV • +2 Mana/Tour`
                    : `Official Rulebook v2.0 • ${cards.length} Cards • 30-Card Deck • 30 HP • +2 Mana/Turn`}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                  {lang === 'fr'
                    ? 'Noosphère Scientifique : L’Âge des Communs'
                    : 'Scientific Noosphere: Age of the Commons'}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('deckbuilder')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-400/50 text-emerald-200 font-bold text-xs uppercase cursor-pointer"
                >
                  {lang === 'fr' ? 'Bâtir un Deck 30' : 'Deck Builder 30'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('duel')}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs uppercase cursor-pointer"
                >
                  {lang === 'fr' ? 'Lancer un Duel →' : 'Play Duel →'}
                </button>
              </div>
            </div>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl border border-sky-500/40 bg-sky-950/20 p-4 space-y-1.5">
                <h3 className="font-bold text-sky-300 text-sm">💎 +2 Mana & Pioche 2 / Tour</h3>
                <p className="text-slate-300 leading-relaxed">
                  Chaque tour, votre réserve maximale gagne <strong>+2 Mana</strong> (<code>2 → 4 → 6 → 8 → 10</code>) et vous piochez <strong>2 cartes</strong> (1 carte au Tour 1). Le 2e joueur démarre avec 5 cartes + le <strong>Jeton d’Équilibre (+1 Mana)</strong>.
                </p>
              </div>
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-1.5">
                <h3 className="font-bold text-emerald-300 text-sm">🏛️ Front (6) + Ligne des Communs (3)</h3>
                <p className="text-slate-300 leading-relaxed">
                  Vos <strong>Unités</strong> combattent sur la Ligne de Front. Vos <strong>Communs</strong> (Repair Café, AMAP, Open-Source Lab) génèrent soins, pioche et réductions en 2e ligne : protégez-les derrière un <strong>Gardien</strong> !
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 space-y-1.5">
                <h3 className="font-bold text-amber-300 text-sm">📚 Deck de 30 Cartes & 30 PV</h3>
                <p className="text-slate-300 leading-relaxed">
                  85 % d’un bon deck coûte entre <strong>1 et 5 Mana</strong> (gestes citoyens, entraide, satire du quotidien) pour activer l’<strong>Élan Quotidien</strong> et préparer vos Prix Nobel (6–10 Mana). Réduisez le Héros adverse de <strong>30 à 0 PV</strong> !
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                {lang === 'fr' ? 'Les Mots-Clés Tactiques v2.0' : 'Tactical Keywords v2.0'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {Object.entries(V2_KEYWORDS_META).map(([kw, meta]) => (
                  <div key={kw} className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-1">
                    <p className="font-extrabold text-amber-300">
                      {meta.icon} {lang === 'en' ? meta.en : meta.fr}
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      {lang === 'en' ? meta.descEn : meta.descFr}
                    </p>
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