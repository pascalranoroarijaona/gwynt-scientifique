// src/App.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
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
import { UI_TEXT, DISTINCTION_EN, localizeCard } from './i18n';
import { INITIAL_CARDS, ALL_BASE_CARDS, AI_OPPONENT_DECK } from './data/baseDeck';
import {
  createInitialMatchState,
  applyCardEffect,
  resolveRoundEnd,
  stepAiTurn
} from './engine/duelEngine';
import HoloCard from './components/HoloCard';
import CardBack from './components/CardBack';
import BoosterModal from './components/BoosterModal';
import DuelArena from './components/DuelArena';
import BalanceDemoLab from './components/BalanceDemoLab';
import {
  isSoundEnabled,
  setSoundEnabled,
  playBoosterOpenSound,
  playDuelEventSound,
  playRoundResultSound
} from './engine/soundEngine';

const GITHUB_REPO_URL = 'https://github.com/pascalranoroarijaona/gwynt-scientifique';
const STORAGE_KEY = 'gwynt_scientifique_cards_v2';
const LANG_STORAGE_KEY = 'gwynt_scientifique_lang';
const CACHE_PREF_KEY = 'gwynt_scientifique_cache_enabled';
const DEFAULT_CACHE_ENABLED = false;

const EMPTY_FORGE_FORM = {
  id: '',
  faction: 'regenerators',
  cardType: 'scientist',
  rarity: 'legendary',
  name: 'Jean Perrin',
  years: '1870 – 1942',
  discipline: 'Physique Atomique & Création du CNRS',
  distinction: 'Prix Nobel',
  row: 'matter_energy',
  power: 10,
  mechanic: 'row_morale',
  abilityName: 'Réalité des Atomes & CNRS (1939)',
  abilityEffect: 'SYNERGIE : Octroie +2 de Force à tous les chercheurs alliés sur sa ligne.',
  shortBio: 'Physicien français (Nobel 1926), il prouva expérimentalement l’existence des atomes par le mouvement brownien et fonda le CNRS en 1939.',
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

  const [cards, setCards] = useState(() => {
    const isCacheOn = (() => {
      try {
        const pref = localStorage.getItem(CACHE_PREF_KEY);
        return pref !== null ? pref === 'true' : DEFAULT_CACHE_ENABLED;
      } catch {
        return DEFAULT_CACHE_ENABLED;
      }
    })();

    if (!isCacheOn) return ALL_BASE_CARDS;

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

  const [factionFilter, setFactionFilter] = useState('all');
  const [boosterPackCards, setBoosterPackCards] = useState(null);
  const [activeTab, setActiveTab] = useState('collection');
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openBoosterPack = () => {
    const pickRandom = (pool) => pool[Math.floor(Math.random() * pool.length)];
    const commons = cards.filter((c) => (c.rarity || 'common') === 'common');
    const rares = cards.filter((c) => c.rarity === 'rare');
    const epics = cards.filter((c) => c.rarity === 'epic');
    const legendaries = cards.filter((c) => c.rarity === 'legendary');
    const mythics = cards.filter((c) => c.rarity === 'mythic');

    // Dernier slot à suspense style Hearthstone : 3% Super-Rare Mythique (21) | 33% Légendaire | 64% Épique !
    const roll = Math.random();
    const highPool =
      roll < 0.03 && mythics.length
        ? mythics
        : roll < 0.36 && legendaries.length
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
      console.error('Erreur gestion cache:', err);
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
      notify(next ? 'Cache local activé.' : 'Mode Sans Cache activé : données fraîches chargées.');
      return next;
    });
  };

  const clearAllSiteData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gwynt_scientifique_cards_v1');
      localStorage.removeItem(LANG_STORAGE_KEY);
      localStorage.removeItem(CACHE_PREF_KEY);
      localStorage.removeItem('gwynt_scientifique_sound_enabled');
      sessionStorage.clear();
    } catch (err) {
      console.error(err);
    }
    setCards(ALL_BASE_CARDS);
    setCacheEnabled(DEFAULT_CACHE_ENABLED);
    setSoundEnabled(true);
    setSoundOn(true);
    notify(lang === 'fr' ? 'Données du site supprimées !' : 'Site data cleared!');
  };

  // --- COLLECTION & FILTRES ---
  const [rowFilter, setRowFilter] = useState('all');
  const [cardTypeFilter, setCardTypeFilter] = useState('all');
  const [distinctionFilter, setDistinctionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedCard, setInspectedCard] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const CARDS_PER_PAGE = 50;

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
      const resolvedType = c.cardType || (c.row === 'planetary_boundary' ? 'spell' : 'scientist');

      if (factionFilter !== 'all' && cardFaction !== factionFilter) return false;
      if (cardTypeFilter !== 'all' && resolvedType !== cardTypeFilter) return false;
      if (rowFilter !== 'all' && c.row !== rowFilter) return false;
      if (distinctionFilter !== 'all' && c.distinction !== distinctionFilter) return false;

      if (q) {
        const loc = localizeCard(c, lang);
        const haystack = normalize(
          `${c.id} ${c.name} ${loc.name} ${c.discipline} ${loc.discipline} ${c.shortBio} ${loc.shortBio} ${c.abilityName} ${loc.abilityName} ${c.abilityEffect} ${loc.abilityEffect} ${c.planetaryWarning} ${loc.planetaryWarning} ${c.quote} ${loc.quote}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cards, factionFilter, cardTypeFilter, rowFilter, distinctionFilter, searchQuery, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / CARDS_PER_PAGE));
  const paginatedCards = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return filteredCards.slice(start, start + CARDS_PER_PAGE);
  }, [filteredCards, currentPage]);

  // --- FORGE ---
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

  const exportDeckJson = () => {
    const blob = new Blob([JSON.stringify(cards, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scientists-deck.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Fichier scientists-deck.json exporté !');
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
        }
      } catch {
        notify('Impossible de lire ce fichier JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // --- AUDIO WEBAUDIO ---
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  };

  // --- DUEL NOOSPHERE ANIMÉ ---
  const [gameState, setGameState] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);

  const startNewGame = () => {
    setAiThinking(false);
    setGameState(createInitialMatchState(cards, 'regenerators'));
  };

  useEffect(() => {
    if (activeTab === 'duel' && !gameState) {
      startNewGame();
    }
  }, [activeTab]);

  useEffect(() => {
    if (!gameState?.lastEvent) return;
    const { type, cardId } = gameState.lastEvent;
    const sourceCard =
      cards.find((c) => c.id === cardId) ||
      AI_OPPONENT_DECK.find((c) => c.id === cardId);
    playDuelEventSound(type, sourceCard?.mechanic || 'none');
  }, [gameState?.lastEvent?.timestamp]);

  useEffect(() => {
    if (!gameState?.matchWinner) return;
    playRoundResultSound(gameState.matchWinner === 'player');
  }, [gameState?.matchWinner]);

  const handlePlayerPlayCard = (card) => {
    if (!gameState || aiThinking || gameState.matchWinner || gameState.playerPassed || gameState.turn !== 'player') {
      return;
    }

    const updated = applyCardEffect(gameState, 'player', card);
    if (updated.playerHand.length === 0) {
      updated.playerPassed = true;
    }

    if (updated.aiPassed) {
      setGameState(updated.playerPassed ? resolveRoundEnd(updated) : { ...updated, turn: 'player' });
      return;
    }

    // Affiche d'abord le coup du joueur, puis déclenche la riposte animée de l'IA après 520ms
    setGameState({ ...updated, turn: 'ai' });
    setAiThinking(true);
    setTimeout(() => {
      setGameState((prev) => (prev ? stepAiTurn(prev) : prev));
      setAiThinking(false);
    }, 520);
  };

  const handlePlayerPass = () => {
    if (!gameState || aiThinking || gameState.matchWinner || gameState.playerPassed) return;
    const passed = {
      ...gameState,
      playerPassed: true,
      logs: ['Vous passez la manche (Sobriété stratégique).', ...gameState.logs].slice(0, 12)
    };
    if (passed.aiPassed) {
      setGameState(resolveRoundEnd(passed));
    } else {
      setGameState({ ...passed, turn: 'ai' });
      setAiThinking(true);
      setTimeout(() => {
        setGameState((prev) => (prev ? stepAiTurn(prev) : prev));
        setAiThinking(false);
      }, 520);
    }
  };

  // --- IMPRESSION A4 ---
  const [selectedPrintIds, setSelectedPrintIds] = useState(() =>
    INITIAL_CARDS.slice(0, 9).map((c) => c.id)
  );
  const [printSide, setPrintSide] = useState('front');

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

      {/* HEADER */}
      <header className="no-print border-b border-amber-500/25 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-600 to-emerald-700 p-0.5 shadow-lg">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Atom className="w-6 h-6 text-amber-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-amber-100">
                  NOOSPHERE SCIENTIFIQUE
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
              { id: 'duel', label: t.tabs.duel, icon: Swords },
              { id: 'demo', label: t.tabs.demo || (lang === 'fr' ? 'Démo & Balance' : 'Demo & Balance'), icon: BarChart3 },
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
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${
                    active
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/70 shadow-md'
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
              className="ml-1 px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border border-emerald-500/50 bg-emerald-950/60 text-emerald-200"
            >
              <Languages className="w-4 h-4 text-emerald-300" />
              <span>{lang === 'fr' ? 'FR → EN' : 'EN → FR'}</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              title={
                soundOn
                  ? lang === 'fr' ? 'Couper les effets sonores' : 'Mute sound effects'
                  : lang === 'fr' ? 'Activer les effets sonores' : 'Enable sound effects'
              }
              className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all ${
                soundOn
                  ? 'border-amber-400/60 bg-amber-950/50 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleCacheMode}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border ${
                cacheEnabled
                  ? 'border-amber-500/50 bg-amber-950/50 text-amber-200'
                  : 'border-cyan-500/50 bg-cyan-950/50 text-cyan-200'
              }`}
            >
              {cacheEnabled ? 'Cache: ON' : lang === 'fr' ? 'Sans Cache' : 'No-Cache'}
            </button>

            <button
              type="button"
              onClick={clearAllSiteData}
              className="px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 border border-rose-500/40 bg-rose-950/40 text-rose-200"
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

      {/* Modale Booster Hearthstone Flip 180° */}
      <BoosterModal
        packCards={boosterPackCards}
        lang={lang}
        onClose={() => setBoosterPackCards(null)}
        onOpenAnother={openBoosterPack}
      />

      {/* Modale Inspection Carte */}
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
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {t.modalBadge}
                </span>
                <h3 className="font-serif text-2xl font-bold text-white">{locInspected.name}</h3>
                <p className="text-slate-300">
                  <strong>{t.modalDiscipline}</strong> {locInspected.discipline} ({locInspected.years})
                </p>
                {locInspected.shortBio && (
                  <p className="text-slate-200 bg-slate-950/80 border border-slate-700/70 p-3 rounded-xl text-xs leading-relaxed">
                    <strong className="text-amber-300">
                      {inspectedCard.cardType === 'scientist' && inspectedCard.faction !== 'destroyers'
                        ? t.cardLabelBio
                        : t.cardLabelProblem}
                    </strong>{' '}
                    {locInspected.shortBio}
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

      {/* ONGLET 1 : COLLECTION */}
      {activeTab === 'collection' && (
        <main className="no-print max-w-7xl mx-auto px-4 py-6">
          <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-r from-slate-900/90 via-slate-900 to-emerald-950/30 p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-amber-200 mb-1">
                {t.manifestoTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{t.manifestoBody}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={exportDeckJson}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" /> {t.exportJson}
              </button>
              <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-300" /> {t.importJson}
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
                <Plus className="w-4 h-4" /> {t.newCard}
              </button>
            </div>
          </div>

          {/* Factions + Bouton Booster Hearthstone */}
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
              {lang === 'fr' ? 'Ouvrir un Booster (5 Cartes à retourner)' : 'Open Booster Pack (5 Flip Cards)'}
            </button>
          </div>

          {/* Filtres de lignes & types */}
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
              <select
                value={cardTypeFilter}
                onChange={(e) => setCardTypeFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-200 font-semibold"
              >
                <option value="all">{lang === 'fr' ? 'Tous types' : 'All Types'}</option>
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
                  className="bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg pl-8 pr-6 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 w-52 sm:w-60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    title={lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold px-0.5 cursor-pointer"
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

          {/* Grille fixe 290x430 + État vide si aucun résultat */}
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
                  <div key={`${card.id}-${idx}`} className="flex flex-col items-center gap-2 w-[290px]">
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
        </main>
      )}

      {/* ONGLET 2 : DUEL ANIMÉ */}
      {activeTab === 'duel' && (
        <DuelArena
          gameState={gameState}
          lang={lang}
          aiThinking={aiThinking}
          onStartNewGame={startNewGame}
          onPlayCard={handlePlayerPlayCard}
          onPassRound={handlePlayerPass}
          onInspectCard={setInspectedCard}
        />
      )}

      {/* ONGLET 3 : DÉMO ROUNDS & SIMULATEUR DE BALANCE */}
      {activeTab === 'demo' && (
        <BalanceDemoLab cards={cards} lang={lang} onInspectCard={setInspectedCard} />
      )}

      {/* ONGLET 4 : FORGE */}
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
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.disciplineLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.discipline}
                    onChange={(e) => setForgeForm({ ...forgeForm, discipline: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Camp / Faction</label>
                  <select
                    value={forgeForm.faction || 'regenerators'}
                    onChange={(e) => setForgeForm({ ...forgeForm, faction: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="regenerators">🌱 Régénérateurs</option>
                    <option value="destroyers">🔥 Destructeurs</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.distinctionLabel}</label>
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
                    <option value="Extractivisme">Extractivisme</option>
                    <option value="Mythe">Mythe</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.rowLabel}</label>
                  <select
                    value={forgeForm.row}
                    onChange={(e) => setForgeForm({ ...forgeForm, row: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="biosphere">🌍 Biosphère</option>
                    <option value="matter_energy">⚛️ Matière & Énergie</option>
                    <option value="pure_theory">📐 Théorie Pure</option>
                    <option value="economy_philosophy">⚖️ Économie & Philosophie</option>
                    <option value="planetary_boundary">⚠️ Limite Planétaire (Sort)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.forge.powerLabel}{' '}
                    <strong className="text-amber-300">
                      {forgeForm.row === 'planetary_boundary' ? t.forge.specialZero : forgeForm.power}
                    </strong>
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.holoLabel}</label>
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
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.mechanicLabel}</label>
                  <select
                    value={forgeForm.mechanic}
                    onChange={(e) => setForgeForm({ ...forgeForm, mechanic: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  >
                    <option value="hero">🛡️ Héros</option>
                    <option value="purify_boost">✨ Héros + Lucidité (+2 Biosphère)</option>
                    <option value="row_morale">⚡ Synergie (+2 ligne)</option>
                    <option value="quantum_bond">🔗 Intrication (+5 si allié)</option>
                    <option value="draw_one">🔭 Découverte (+1 carte)</option>
                    <option value="shield_row">🧭 Bouclier de Ligne</option>
                    <option value="scorch_max">⚖️ Second Principe (Détruit ≥ 9)</option>
                    <option value="clear_weather">🌤️ Purification Crises</option>
                    <option value="crisis_biosphere">🌡️ Crise Biosphère</option>
                    <option value="crisis_matter">🛢️ Crise Matière & Énergie</option>
                    <option value="crisis_theory">🌫️ Crise Théorie Pure</option>
                    <option value="crisis_economy">📉 Crise Économie & Philosophie</option>
                    <option value="none">Aucune capacité spéciale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.abilityNameLabel}</label>
                  <input
                    type="text"
                    value={forgeForm.abilityName}
                    onChange={(e) => setForgeForm({ ...forgeForm, abilityName: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.abilityEffectLabel}</label>
                <input
                  type="text"
                  value={forgeForm.abilityEffect}
                  onChange={(e) => setForgeForm({ ...forgeForm, abilityEffect: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">{t.forge.shortBioLabel}</label>
                <textarea
                  rows={2}
                  value={forgeForm.shortBio || ''}
                  onChange={(e) => setForgeForm({ ...forgeForm, shortBio: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-amber-500/40 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-300 mb-1">{t.forge.warningLabel}</label>
                <textarea
                  rows={2}
                  value={forgeForm.planetaryWarning}
                  onChange={(e) => setForgeForm({ ...forgeForm, planetaryWarning: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-emerald-700/50 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t.forge.quoteLabel}</label>
                <input
                  type="text"
                  value={forgeForm.quote}
                  onChange={(e) => setForgeForm({ ...forgeForm, quote: e.target.value })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>

              {/* Emblèmes vectoriels ou Portrait personnalisé */}
              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    {t.forge.artworkTitle}
                  </span>
                  {forgeForm.customImage && (
                    <button
                      type="button"
                      onClick={() => setForgeForm({ ...forgeForm, customImage: '' })}
                      className="text-[11px] text-rose-400 hover:underline"
                    >
                      {t.forge.backToVector}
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
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {editingId ? t.forge.saveChanges : t.forge.forgeAdd}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCards(ALL_BASE_CARDS);
                    setEditingId(null);
                    notify(`Collection synchronisée avec les ${ALL_BASE_CARDS.length} cartes !`);
                  }}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> {t.forge.resetDefault}
                </button>
              </div>
            </form>

            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center">
              <span className="text-xs uppercase tracking-widest text-amber-300 font-bold mb-1">
                {t.forge.previewTitle} (290 × 430 px fixe)
              </span>
              <p className="text-xs text-slate-400 mb-3 text-center">{t.forge.previewDesc}</p>
              <HoloCard
                card={{
                  ...forgeForm,
                  power:
                    forgeForm.row === 'planetary_boundary'
                      ? 0
                      : Math.max(1, Math.min(15, Number(forgeForm.power) || 8))
                }}
                lang={lang}
              />

              {cards.some((c) => c.isCustom) && (
                <div className="w-full max-w-sm mt-6 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <h4 className="text-xs font-bold text-amber-200 mb-2">
                    {t.forge.customListTitle} ({cards.filter((c) => c.isCustom).length})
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

      {/* ONGLET 5 : IMPRIMERIE A4 */}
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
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
                  className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <Printer className="w-4 h-4" /> {t.print.printBtn}
                </button>
              </div>
            </div>

            {/* Sélecteur des 9 cartes à imprimer */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-400">
                  {t.print.selectCount} ({selectedPrintIds.length}/9) :
                </span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds(cards.slice(0, 9).map((c) => c.id))}
                    className="text-xs text-amber-300 hover:underline"
                  >
                    {t.print.first9}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds(cards.slice(9, 18).map((c) => c.id))}
                    className="text-xs text-emerald-300 hover:underline"
                  >
                    {t.print.next9}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrintIds([])}
                    className="text-xs text-slate-400 hover:underline"
                  >
                    {t.print.clearAll}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-950/70 border border-slate-800">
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
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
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

      {/* ONGLET 6 : RÈGLES COMPLÈTES & FORMALISME VÉRIFIÉ */}
      {activeTab === 'rules' && (
        <main className="no-print max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  {lang === 'fr'
                    ? 'Manuel Officiel • 340 Cartes (170 vs 170) • Équilibre Monte-Carlo 48.5% / 48.5%'
                    : 'Official Rulebook • 340 Cards (170 vs 170) • 48.5% / 48.5% Monte-Carlo Balance'}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                  {lang === 'fr' ? 'Règles Officielles de Noosphere Scientifique' : 'Scientific Gwent Official Rules'}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('demo')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-bold text-xs uppercase tracking-wider"
                >
                  {lang === 'fr' ? 'Banc Démo & Balance' : 'Demo & Balance Lab'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('duel')}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider"
                >
                  {lang === 'fr' ? 'Lancer un Duel →' : 'Start a Duel →'}
                </button>
              </div>
            </div>

            {/* 1. Les 2 Camps Asymétriques */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4">
                <h3 className="font-bold text-emerald-300 text-base mb-1.5">
                  {lang === 'fr' ? '🌱 Les Régénérateurs (170 cartes)' : '🌱 The Regenerators (170 cards)'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === 'fr'
                    ? 'Prix Nobel, médailles Fields, pionniers de l’écologie, sagesses ancestrales et traités contraignants. Ils excellent par leurs Héros inaltérables, leurs Boucliers de ligne, la pioche scientifique et la Lucidité (+2 à toute la Biosphère).'
                    : 'Nobel laureates, Fields medalists, ecology pioneers, ancestral wisdoms, and binding treaties. They excel through immune Heroes, Row Shields, scientific card draw, and Lucidity (+2 across Biosphere).'}
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4">
                <h3 className="font-bold text-rose-300 text-base mb-1.5">
                  {lang === 'fr' ? '🔥 Les Destructeurs (170 cartes — 0 individu ciblé)' : '🔥 The Destroyers (170 cards — 0 individuals targeted)'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lang === 'fr'
                    ? 'Infrastructures fossiles (Carbon Lock-In), monopoles, biais court-termistes et points de bascule. Ils externalisent leurs Crises (+1 Force sous Crise et +4 pts d’Empreinte Entropique Irréversible pour la manche).'
                    : 'Fossil lock-in infrastructures, monopolies, short-termist dogmas, and tipping points. They externalize Crises (+1 Power under Crisis and +4 Irreversible Entropy points for the round).'}
                </p>
              </div>
            </section>

            {/* 2. Structure Formelle d'un Duel */}
            <section className="space-y-2.5">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                {lang === 'fr'
                  ? '1. Structure du Duel, Sobriété & Résolution des Égalités'
                  : '1. Match Structure, Hand Sobriety & Tie Resolution'}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300 list-disc pl-5">
                <li>
                  <strong>{lang === 'fr' ? 'Sobriété (10 Cartes, Mulligan régulé) :' : 'Sobriety (10 Cards, Regulated Mulligan):'}</strong>{' '}
                  {lang === 'fr'
                    ? 'Chaque camp tire 10 cartes pour TOUTE la partie (garantissant au moins 8 unités et au maximum 2 Sorts de Limite Planétaire au départ). Aucune repioche automatique entre les manches.'
                    : 'Each side draws 10 cards for the ENTIRE match (guaranteed at least 8 units and at most 2 Planetary Boundary Spells initially). No automatic redraw between rounds.'}
                </li>
                <li>
                  <strong>{lang === 'fr' ? '4 Lignes de Combat :' : '4 Combat Rows:'}</strong>{' '}
                  {lang === 'fr'
                    ? 'Biosphère & Terrain 🌍, Matière & Énergie ⚛️, Théorie Pure 📐, et Économie & Philosophie ⚖️. À la fin d’une manche, toutes les unités et crises sont retirées du plateau.'
                    : 'Biosphere & Field 🌍, Matter & Energy ⚛️, Pure Theory 📐, and Economy & Philosophy ⚖️. At round end, all units and active crises clear from the board.'}
                </li>
                <li>
                  <strong>{lang === 'fr' ? '2 Gemmes de Vie & Parties Nulles :' : '2 Life Gems & Draws:'}</strong>{' '}
                  {lang === 'fr'
                    ? 'Chaque camp débute avec 2 gemmes. Le perdant d’une manche perd 1 gemme. En cas d’égalité exacte de points sur une manche, CHAQUE camp perd 1 gemme (un duel dure donc toujours 2 ou 3 manches, avec ~3 % de matchs nuls si les deux camps tombent à 0 gemme simultanément).'
                    : 'Each side starts with 2 life gems. Losing a round costs 1 gem. On an exact round tie, BOTH sides lose 1 gem (matches always terminate in 2 or 3 rounds, with ~3% draws when both hit 0 gems simultaneously).'}
                </li>
                <li>
                  <strong>{lang === 'fr' ? 'Asymétrie Thermodynamique des Crises :' : 'Thermodynamic Crisis Asymmetry:'}</strong>{' '}
                  {lang === 'fr'
                    ? 'Un Sort de Crise laisse +4 pts d’Empreinte Entropique Irréversible à son lanceur jusqu’à la fin de la manche (même si la crise est dissipée ensuite), réduit les unités Régénératrices non-Héros à 2 (sauf Bouclier actif), et octroie +1 de Spéculation aux unités Destructrices non-Héros sur la ligne touchée.'
                    : 'A Crisis Spell grants +4 Irreversible Entropy points to its caster for the round (even if cleared later), reduces unshielded non-Hero Regenerators to 2 Power, and grants +1 Crisis Speculation to non-Hero Destroyers on that row.'}
                </li>
              </ul>
            </section>

            {/* 3. Les 6 Mots-Clés */}
            <section className="space-y-3">
              <h3 className="font-serif text-xl font-bold text-amber-200">
                {lang === 'fr' ? '2. Référentiel des 6 Capacités Tactiques' : '2. Reference of the 6 Tactical Mechanics'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {[
                  {
                    title: lang === 'fr' ? '🛡️ Héros (Scientifique ou Systémique)' : '🛡️ Hero (Scientific or Systemic)',
                    desc: lang === 'fr'
                      ? 'Force fixe inaltérable : totalement immunisé aux Crises Planétaires, au Second Principe et aux bonus/malus externes.'
                      : 'Unalterable fixed Power: completely immune to Planetary Crises, Second Law removal, and external modifiers.'
                  },
                  {
                    title: lang === 'fr' ? '✨ Lucidité / Purification' : '✨ Lucidity / Purify',
                    desc: lang === 'fr'
                      ? 'Dissipe immédiatement toutes les Crises actives sur les 4 lignes et octroie +2 de Force aux alliés non-Héros sur Biosphère.'
                      : 'Immediately clears active Crises across all 4 rows and grants +2 Power to non-Hero Biosphere allies.'
                  },
                  {
                    title: lang === 'fr' ? '🧭 Bouclier de Ligne' : '🧭 Row Shield',
                    desc: lang === 'fr'
                      ? 'Protège l’intégralité de sa ligne alliée contre toute Crise Planétaire présente ou future durant la manche.'
                      : 'Protects its entire allied row against any current or incoming Planetary Crisis for the round.'
                  },
                  {
                    title: lang === 'fr' ? '🔗 Intrication / Effet Rebond (+5)' : '🔗 Entanglement / Rebound (+5)',
                    desc: lang === 'fr'
                      ? 'Gagne +5 de Force effective dès qu’au moins une autre unité alliée est présente sur la même ligne.'
                      : 'Gains +5 effective Power whenever at least one other allied unit shares the same row.'
                  },
                  {
                    title: lang === 'fr' ? '⚡ Synergie de Ligne (+2)' : '⚡ Row Synergy (+2)',
                    desc: lang === 'fr'
                      ? 'Octroie +2 de Force effective à chacune des autres unités alliées non-Héros présentes sur sa ligne (cumulatif).'
                      : 'Grants +2 effective Power to every other non-Hero allied unit on its row (stackable).'
                  },
                  {
                    title: lang === 'fr' ? '⚖️ Second Principe (Force eff. ≥ 9)' : '⚖️ Second Law (Eff. Power ≥ 9)',
                    desc: lang === 'fr'
                      ? 'Détruit l’unité adverse non-Héros ayant la plus haute Force effective actuelle (≥ 9). Départage aléatoire si ex-æquo.'
                      : 'Destroys the opponent non-Hero unit with highest current effective Power (≥ 9). Random tie-break on ties.'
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