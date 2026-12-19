// src/components/DeckBuilder30.jsx
import React, { useState, useMemo, useEffect } from 'react';
import {
  Layers,
  Sparkles,
  Plus,
  Trash2,
  Download,
  Upload,
  Search,
  Swords,
  CheckCircle2,
  AlertTriangle,
  Eye,
  BarChart3,
  RotateCcw
} from 'lucide-react';
import { ALL_V2_CARDS, V2_CARDS_BY_ID, V2_KEYWORDS_META, adaptCardToV2 } from '../data/v2CardAdapter';
import {
  DECK_SIZE_V2,
  TARGET_MANA_CURVE_30,
  STARTER_DECKS_30,
  getMaxCopiesForCard,
  autoCompleteDeck30,
  validateDeck30
} from '../data/starterDecks30';
import { localizeCard } from '../i18n';
import HoloCard from './HoloCard';

export const CUSTOM_DECKS_STORAGE_KEY = 'noosphere_custom_decks_30_v2';

export function loadSavedCustomDecks() {
  try {
    const raw = localStorage.getItem(CUSTOM_DECKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DeckBuilder30({
  cards = ALL_V2_CARDS,
  lang = 'fr',
  customDecks: externalCustomDecks = null,
  onSaveCustomDecks = null,
  onLaunchDuelWithDeck = null,
  onInspectCard = null,
  onNotify = null
}) {
  const catalog = useMemo(
    () =>
      (Array.isArray(cards) && cards.length > 0 ? cards : ALL_V2_CARDS).map((c) =>
        typeof c.manaCost === 'number' && c.v2Type ? c : adaptCardToV2(c)
      ),
    [cards]
  );

  const catalogById = useMemo(
    () => ({
      ...V2_CARDS_BY_ID,
      ...Object.fromEntries(catalog.map((c) => [c.id, c]))
    }),
    [catalog]
  );

  const [internalDecks, setInternalDecks] = useState(() => loadSavedCustomDecks());
  const savedDecks = externalCustomDecks !== null ? externalCustomDecks : internalDecks;

  const updateSavedDecks = (nextList) => {
    setInternalDecks(nextList);
    try {
      localStorage.setItem(CUSTOM_DECKS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // ignore storage errors
    }
    if (onSaveCustomDecks) onSaveCustomDecks(nextList);
  };

  // État du deck en cours d'édition (démarre sur le Starter Régénérateurs #1)
  const defaultStarter = STARTER_DECKS_30[0];
  const [faction, setFaction] = useState(defaultStarter.faction);
  const [deckName, setDeckName] = useState(
    lang === 'en' ? 'My Commons Deck (30)' : 'Mon Deck des Communs (30)'
  );
  const [editingDeckId, setEditingDeckId] = useState(null);
  const [deckCardIds, setDeckCardIds] = useState(() => [...defaultStarter.cardIds]);

  // Filtres du navigateur de catalogue
  const [manaFilter, setManaFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [keywordFilter, setKeywordFilter] = useState('all');
  const [setFilter, setSetFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [compactGrid, setCompactGrid] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = compactGrid ? 36 : 18;

  useEffect(() => {
    setPage(1);
  }, [faction, manaFilter, typeFilter, keywordFilter, setFilter, searchQuery, compactGrid]);

  const toast = (msg, type = 'success') => {
    if (onNotify) onNotify(msg, type);
  };

  // Comptage des exemplaires dans le deck courant
  const copyCounts = useMemo(() => {
    const map = {};
    deckCardIds.forEach((id) => {
      map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [deckCardIds]);

  const deckValidation = useMemo(
    () => validateDeck30(deckCardIds, faction, catalogById),
    [deckCardIds, faction, catalogById]
  );

  // Liste groupée triée par coût en Mana puis par nom
  const groupedDeckEntries = useMemo(() => {
    const entries = Object.entries(copyCounts)
      .map(([cid, qty]) => ({ card: catalogById[cid], qty }))
      .filter((item) => Boolean(item.card));
    entries.sort(
      (a, b) =>
        (a.card.manaCost || 1) - (b.card.manaCost || 1) ||
        String(a.card.name).localeCompare(String(b.card.name))
    );
    return entries;
  }, [copyCounts, catalogById]);

  const switchFaction = (nextFac) => {
    if (nextFac === faction) return;
    setFaction(nextFac);
    const starter = STARTER_DECKS_30.find((d) => d.faction === nextFac);
    setDeckCardIds(starter ? [...starter.cardIds] : []);
    setEditingDeckId(null);
    setDeckName(
      nextFac === 'regenerators'
        ? lang === 'en' ? 'Custom Regenerators (30)' : 'Régénérateurs Sur-Mesure (30)'
        : lang === 'en' ? 'Custom Destroyers (30)' : 'Destroyeurs Sur-Mesure (30)'
    );
  };

  const addCardToDeck = (card) => {
    if (!card || card.faction !== faction) return;
    if (deckCardIds.length >= DECK_SIZE_V2) {
      toast(
        lang === 'en'
          ? 'Deck already has 30/30 cards. Remove a card first!'
          : 'Le deck contient déjà 30/30 cartes. Retirez-en une d’abord !',
        'error'
      );
      return;
    }
    const maxCopies = getMaxCopiesForCard(card);
    const current = copyCounts[card.id] || 0;
    if (current >= maxCopies) {
      toast(
        lang === 'en'
          ? `Maximum ${maxCopies} copy/copies for "${card.name}".`
          : `Maximum ${maxCopies} exemplaire(s) pour « ${card.name} ».`,
        'error'
      );
      return;
    }
    setDeckCardIds((prev) => [...prev, card.id]);
  };

  const removeOneCopy = (cardId) => {
    setDeckCardIds((prev) => {
      const idx = prev.lastIndexOf(cardId);
      if (idx === -1) return prev;
      const copy = [...prev];
      copy.splice(idx, 1);
      return copy;
    });
  };

  const handleAutoComplete = () => {
    const completed = autoCompleteDeck30(deckCardIds, faction, catalog);
    setDeckCardIds(completed);
    toast(
      lang === 'en'
        ? 'Deck auto-completed to 30 cards following the +2 Mana/turn curve!'
        : 'Deck complété à 30 cartes selon la courbe optimale (+2 Mana/tour) !'
    );
  };

  const handleLoadStarter = (starter) => {
    setFaction(starter.faction);
    setDeckCardIds([...starter.cardIds]);
    setEditingDeckId(null);
    setDeckName(lang === 'en' ? starter.nameEn : starter.nameFr);
    toast(
      lang === 'en'
        ? `Loaded starter deck: ${starter.nameEn}`
        : `Deck préconstruit chargé : ${starter.nameFr}`
    );
  };

  const handleLoadCustom = (custom) => {
    setFaction(custom.faction || 'regenerators');
    setDeckCardIds([...(custom.cardIds || [])]);
    setEditingDeckId(custom.id);
    setDeckName(custom.name || 'Deck 30');
    toast(lang === 'en' ? `Loaded "${custom.name}"` : `Deck « ${custom.name} » chargé !`);
  };

  const handleSaveCustomDeck = () => {
    const cleanName = deckName.trim() || 'Deck Noosphère 30';
    if (!deckValidation.isValid) {
      toast(deckValidation.errors[0] || 'Deck incomplet (30 cartes requises).', 'error');
      return;
    }
    const id = editingDeckId || `custom-deck-${Date.now()}`;
    const entry = {
      id,
      name: cleanName,
      nameFr: cleanName,
      nameEn: cleanName,
      faction,
      isCustom: true,
      updatedAt: new Date().toISOString(),
      cardIds: [...deckCardIds],
      stats: deckValidation
    };
    const exists = savedDecks.some((d) => d.id === id);
    const next = exists
      ? savedDecks.map((d) => (d.id === id ? entry : d))
      : [entry, ...savedDecks];
    updateSavedDecks(next);
    setEditingDeckId(id);
    toast(
      lang === 'en'
        ? `Deck "${cleanName}" saved (30 cards)!`
        : `Deck « ${cleanName} » sauvegardé (30 cartes) !`
    );
  };

  const handleDeleteCustomDeck = (id) => {
    const next = savedDecks.filter((d) => d.id !== id);
    updateSavedDecks(next);
    if (editingDeckId === id) setEditingDeckId(null);
    toast(lang === 'en' ? 'Custom deck deleted.' : 'Deck personnalisé supprimé.');
  };

  const handleExportDeckJson = () => {
    const payload = {
      name: deckName,
      faction,
      version: '2.0',
      size: deckCardIds.length,
      cardIds: deckCardIds
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deckName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'deck-30'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportDeckJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.cardIds)) {
          const validIds = parsed.cardIds.filter((cid) => Boolean(catalogById[cid])).slice(0, DECK_SIZE_V2);
          if (parsed.faction) setFaction(parsed.faction);
          if (parsed.name) setDeckName(parsed.name);
          setDeckCardIds(validIds);
          toast(
            lang === 'en'
              ? `Imported ${validIds.length}/30 cards!`
              : `${validIds.length}/30 cartes importées !`
          );
        }
      } catch {
        toast(lang === 'en' ? 'Invalid Deck JSON file.' : 'Fichier JSON de deck invalide.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Filtrage du catalogue pour la faction active
  const filteredCatalog = useMemo(() => {
    const norm = (s) =>
      String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const q = norm(searchQuery.trim());

    return catalog
      .filter((c) => {
        if (c.faction !== faction) return false;
        const m = c.manaCost || 1;
        if (manaFilter !== 'all') {
          if (manaFilter === '7+') {
            if (m < 7) return false;
          } else if (m !== Number(manaFilter)) {
            return false;
          }
        }
        if (typeFilter !== 'all' && c.v2Type !== typeFilter) return false;
        if (keywordFilter !== 'all' && !(c.keywords || []).includes(keywordFilter)) return false;
        if (setFilter === 'everyday' && c.expansion !== 'v2_everyday_commons_380') return false;
        if (setFilter === 'symmetric' && c.expansion !== 'v2_symmetric_pairs') return false;
        if (setFilter === 'legacy' && (c.expansion === 'v2_everyday_commons_380' || c.expansion === 'v2_symmetric_pairs')) return false;

        if (q) {
          const loc = localizeCard(c, lang);
          const hay = norm(
            `${c.id} ${c.name} ${loc.name} ${c.discipline} ${c.abilityName} ${c.abilityEffect} ${(c.keywords || []).join(' ')}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.manaCost || 1) - (b.manaCost || 1) || a.name.localeCompare(b.name));
  }, [catalog, faction, manaFilter, typeFilter, keywordFilter, setFilter, searchQuery, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / PER_PAGE));
  const visibleCards = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filteredCatalog.slice(start, start + PER_PAGE);
  }, [filteredCatalog, page, PER_PAGE]);

  const maxCurveBar = Math.max(8, ...Object.values(deckValidation.manaCurve));

  return (
    <main className="no-print max-w-7xl mx-auto px-3 sm:px-4 py-6 space-y-5">
      {/* BANNIÈRE SUPÉRIEURE : CHOIX DU CAMP & MODÈLES PRÉCONSTRUITS (30 CARTES) */}
      <section className="rounded-2xl border border-amber-500/30 bg-slate-900/95 p-4 sm:p-5 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {lang === 'en'
                ? 'TCG Deckbuilding Workshop • 30 Cards • +2 Mana / Turn'
                : 'Atelier Deckbuilding TCG • 30 Cartes • +2 Mana / Tour'}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5 flex items-center gap-2">
              <Layers className="w-6 h-6 text-amber-400" />
              {lang === 'en'
                ? 'Build Your 30-Card Noosphere Deck'
                : 'Construire votre Deck de 30 Cartes'}
            </h2>
          </div>

          {/* Bascule Camp Régénérateurs / Destroyeurs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => switchFaction('regenerators')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                faction === 'regenerators'
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              🌱 {lang === 'en' ? 'Regenerators Camp' : 'Camp Régénérateurs'}
            </button>
            <button
              type="button"
              onClick={() => switchFaction('destroyers')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                faction === 'destroyers'
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200 shadow'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              🔥 {lang === 'en' ? 'Destroyers Camp' : 'Camp Destroyeurs'}
            </button>
          </div>
        </div>

        {/* Sélecteur rapide des 6 Decks Officiels + Decks Sauvegardés */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400">
            {lang === 'en'
              ? 'Load an Official 30-Card Archetype or Saved Deck:'
              : 'Charger un Archétype Officiel (30 cartes) ou un Deck sauvegardé :'}
          </p>
          <div className="flex flex-wrap gap-2">
            {STARTER_DECKS_30.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleLoadStarter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  st.faction === 'regenerators'
                    ? 'bg-emerald-950/50 border-emerald-600/50 text-emerald-200 hover:border-emerald-400'
                    : 'bg-rose-950/50 border-rose-600/50 text-rose-200 hover:border-rose-400'
                }`}
              >
                {lang === 'en' ? st.nameEn : st.nameFr}
              </button>
            ))}

            {savedDecks.map((cd) => (
              <div
                key={cd.id}
                className="inline-flex items-center rounded-xl border border-amber-400/50 bg-amber-950/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => handleLoadCustom(cd)}
                  className="px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                >
                  ★ {cd.name}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomDeck(cd.id)}
                  title={lang === 'en' ? 'Delete saved deck' : 'Supprimer ce deck'}
                  className="px-2 py-1.5 text-rose-300 hover:bg-rose-500/30 border-l border-amber-500/30 cursor-pointer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* COLONNE GAUCHE / CENTRE (8 COL) : FILTRES & CATALOGUE DES 730+ CARTES */}
        <section className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            {/* Ligne 1 : Filtres de Coût en Mana */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] font-bold text-sky-300 mr-1">💎 Mana :</span>
                {['all', '1', '2', '3', '4', '5', '6', '7+'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setManaFilter(m)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                      manaFilter === m
                        ? 'bg-sky-500 text-slate-950 border-sky-300'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-sky-500/50'
                    }`}
                  >
                    {m === 'all' ? (lang === 'en' ? 'All' : 'Tous') : m}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCompactGrid((v) => !v)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-950 text-slate-300 hover:text-white cursor-pointer"
              >
                {compactGrid
                  ? lang === 'en' ? '🔍 Large Cards' : '🔍 Grandes Cartes'
                  : lang === 'en' ? '⚡ Compact Grid' : '⚡ Vue Compacte'}
              </button>
            </div>

            {/* Ligne 2 : Type, Mot-Clé, Extension & Recherche */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: lang === 'en' ? 'All Types' : 'Tous Types' },
                { id: 'unit', label: lang === 'en' ? '⚔️ Units' : '⚔️ Unités' },
                { id: 'common', label: lang === 'en' ? '🏛️ Commons' : '🏛️ Communs (2e ligne)' },
                { id: 'spell', label: lang === 'en' ? '✨ Spells' : '✨ Sorts' }
              ].map((tp) => (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => setTypeFilter(tp.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    typeFilter === tp.id
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tp.label}
                </button>
              ))}

              <select
                value={keywordFilter}
                onChange={(e) => setKeywordFilter(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-amber-200 font-semibold"
              >
                <option value="all">{lang === 'en' ? 'All Keywords' : 'Tous Mots-Clés'}</option>
                {Object.entries(V2_KEYWORDS_META).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.icon} {lang === 'en' ? meta.en : meta.fr}
                  </option>
                ))}
              </select>

              <select
                value={setFilter}
                onChange={(e) => setSetFilter(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-emerald-200 font-semibold"
              >
                <option value="all">
                  {lang === 'en' ? `All Sets (${catalog.length})` : `Tout le Catalogue (${catalog.length})`}
                </option>
                <option value="symmetric">
                  {lang === 'en'
                    ? `Symmetric Pairs (${catalog.filter((c) => c.expansion === 'v2_symmetric_pairs').length})`
                    : `Paires Symétriques (${catalog.filter((c) => c.expansion === 'v2_symmetric_pairs').length})`}
                </option>
                <option value="everyday">
                  {lang === 'en'
                    ? `Everyday & Commons (${catalog.filter((c) => c.expansion === 'v2_everyday_commons_380').length})`
                    : `Quotidien & Communs (${catalog.filter((c) => c.expansion === 'v2_everyday_commons_380').length})`}
                </option>
                <option value="legacy">
                  {lang === 'en'
                    ? `Scientists & Bosses (${catalog.filter((c) => c.expansion !== 'v2_everyday_commons_380' && c.expansion !== 'v2_symmetric_pairs').length})`
                    : `Scientifiques & Boss (${catalog.filter((c) => c.expansion !== 'v2_everyday_commons_380' && c.expansion !== 'v2_symmetric_pairs').length})`}
                </option>
              </select>

              <div className="relative flex-1 min-w-[170px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Search tree, bike, Repair Café, Curie...'
                      : 'Chercher arbre, vélo, Repair Café, Curie...'
                  }
                  className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg pl-8 pr-6 py-1 text-xs text-slate-100"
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
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {filteredCatalog.length}{' '}
                {lang === 'en' ? 'cards available in this camp' : 'cartes disponibles dans ce camp'}
              </span>
              <span>
                {lang === 'en'
                  ? 'Click + or a card to add it (max 2 copies, 1 for Legendaries/Mythics)'
                  : 'Cliquez sur + pour ajouter au deck (max 2 ex., 1 seul par Légendaire/Mythique)'}
              </span>
            </div>
          </div>

          {/* Grille des cartes filtrées */}
          <div
            className={
              compactGrid
                ? 'grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 justify-items-center'
                : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 justify-items-center'
            }
          >
            {visibleCards.map((card) => {
              const qty = copyCounts[card.id] || 0;
              const limit = getMaxCopiesForCard(card);
              const isMaxed = qty >= limit;

              return (
                <div key={card.id} className="flex flex-col items-center gap-1.5">
                  <HoloCard
                    card={card}
                    lang={lang}
                    compact={compactGrid}
                    selected={qty > 0}
                    onClick={() => addCardToDeck(card)}
                    onInspect={onInspectCard}
                  />
                  <div className="flex items-center gap-1.5 w-full justify-between px-1">
                    {qty > 0 ? (
                      <button
                        type="button"
                        onClick={() => removeOneCopy(card.id)}
                        className="px-2 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-800 border border-rose-500/50 text-rose-200 text-[11px] font-bold cursor-pointer"
                      >
                        −
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      disabled={isMaxed || deckCardIds.length >= DECK_SIZE_V2}
                      onClick={() => addCardToDeck(card)}
                      className={`flex-1 py-1 px-2.5 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${
                        isMaxed
                          ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 opacity-80 cursor-default'
                          : 'bg-amber-400 hover:bg-amber-300 border-amber-300 text-slate-950'
                      }`}
                    >
                      {isMaxed
                        ? `✓ ${qty}/${limit}`
                        : `+ ${lang === 'en' ? 'Add' : 'Ajouter'} (${qty}/${limit})`}
                    </button>

                    {!compactGrid && onInspectCard && (
                      <button
                        type="button"
                        onClick={() => onInspectCard(card)}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                        title={lang === 'en' ? 'Inspect details' : 'Fiche détaillée'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                ←
              </button>
              <span className="text-xs font-mono text-slate-300">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                →
              </button>
            </div>
          )}
        </section>

        {/* COLONNE DROITE STICKY (4 COL) : COURBE DE MANA & DECKLIST 30 CARTES */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/95 p-4 space-y-4 shadow-2xl">
            {/* Nom du deck + Compteur 30/30 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  {faction === 'regenerators' ? '🌱 Deck Régénérateur' : '🔥 Deck Destroyeur'}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                    deckValidation.size === DECK_SIZE_V2 && deckValidation.isValid
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-amber-500/20 border-amber-400 text-amber-200'
                  }`}
                >
                  {deckValidation.size} / {DECK_SIZE_V2}
                </span>
              </div>

              <input
                type="text"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none px-3 py-2 text-sm font-bold text-white"
              />
            </div>

            {/* HISTOGRAMME DE COURBE DE MANA (1 À 10) */}
            <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-sky-300 flex items-center gap-1">
                  <BarChart3 className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Mana Curve (1–10)' : 'Courbe de Mana (1–10)'}
                </span>
                <span className="text-slate-400 font-mono">
                  Moy. <strong className="text-amber-300">{deckValidation.avgMana}M</strong> • 1–5M :{' '}
                  <strong className="text-emerald-300">{deckValidation.lowCostSharePct}%</strong>
                </span>
              </div>

              <div className="grid grid-cols-10 gap-1 items-end h-20 pt-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((cost) => {
                  const count = deckValidation.manaCurve[cost] || 0;
                  const target = TARGET_MANA_CURVE_30[cost] || 0;
                  const heightPct = Math.round((count / maxCurveBar) * 100);
                  const targetPct = Math.round((target / maxCurveBar) * 100);
                  return (
                    <div key={cost} className="flex flex-col items-center gap-0.5 h-full justify-end">
                      <span className="text-[9px] font-mono text-slate-300">{count}</span>
                      <div className="w-full h-12 bg-slate-900 rounded-t relative overflow-hidden border border-slate-800 flex items-end">
                        {target > 0 && (
                          <div
                            style={{ bottom: `${targetPct}%` }}
                            title={`Cible recommandée : ${target}`}
                            className="absolute left-0 right-0 border-t border-dashed border-amber-400/60 z-10"
                          />
                        )}
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full transition-all ${
                            cost <= 5
                              ? 'bg-gradient-to-t from-sky-600 to-cyan-400'
                              : 'bg-gradient-to-t from-amber-600 to-amber-300'
                          }`}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-sky-300">{cost}</span>
                    </div>
                  );
                })}
              </div>

              {/* Répartition Unités / Communs / Sorts */}
              <div className="flex items-center justify-between text-[10.5px] text-slate-300 pt-1 border-t border-slate-800">
                <span>⚔️ {deckValidation.typeCounts.unit} {lang === 'en' ? 'Units' : 'Unités'}</span>
                <span>🏛️ {deckValidation.typeCounts.common} {lang === 'en' ? 'Commons' : 'Communs'}</span>
                <span>✨ {deckValidation.typeCounts.spell} {lang === 'en' ? 'Spells' : 'Sorts'}</span>
              </div>
            </div>

            {/* Boutons d'action Deck */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleAutoComplete}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Auto-Fill (30)' : 'Auto-Compléter'}
              </button>

              <button
                type="button"
                onClick={handleSaveCustomDeck}
                className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Save Deck' : 'Sauvegarder'}
              </button>
            </div>

            {onLaunchDuelWithDeck && (
              <button
                type="button"
                disabled={!deckValidation.isValid}
                onClick={() =>
                  onLaunchDuelWithDeck({
                    id: editingDeckId || `live-${Date.now()}`,
                    name: deckName,
                    faction,
                    cardIds: [...deckCardIds]
                  })
                }
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-400 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                {lang === 'en' ? 'Play This 30-Card Deck in Duel!' : 'Jouer ce Deck (30) en Duel !'}
              </button>
            )}

            {/* Statut de validation */}
            {!deckValidation.isValid && (
              <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>{deckValidation.errors[0]}</div>
              </div>
            )}

            {/* Liste compacte des cartes dans le deck */}
            <div className="space-y-1 max-h-[340px] overflow-y-auto pr-1">
              {groupedDeckEntries.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6 italic">
                  {lang === 'en'
                    ? 'Empty deck. Click cards on the left or click Auto-Fill!'
                    : 'Deck vide. Cliquez sur des cartes à gauche ou sur Auto-Compléter !'}
                </p>
              ) : (
                groupedDeckEntries.map(({ card, qty }) => {
                  const loc = localizeCard(card, lang);
                  const limit = getMaxCopiesForCard(card);
                  const typeIcon =
                    card.v2Type === 'common' ? '🏛️' : card.v2Type === 'spell' ? '✨' : '⚔️';
                  return (
                    <div
                      key={card.id}
                      className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <span className="w-5 h-5 rounded-full bg-sky-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                          {card.manaCost}
                        </span>
                        <span className="text-[10px] shrink-0">{typeIcon}</span>
                        <button
                          type="button"
                          onClick={() => onInspectCard && onInspectCard(card)}
                          className="truncate text-left font-semibold text-slate-200 hover:text-amber-300 cursor-pointer"
                        >
                          {loc.name}
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="font-mono font-bold text-amber-300 text-[11px] px-1">
                          ×{qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeOneCopy(card.id)}
                          className="w-5 h-5 rounded bg-slate-800 hover:bg-rose-600 text-slate-200 font-bold flex items-center justify-center cursor-pointer"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          disabled={qty >= limit || deckCardIds.length >= DECK_SIZE_V2}
                          onClick={() => addCardToDeck(card)}
                          className="w-5 h-5 rounded bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 disabled:opacity-30 text-slate-200 font-bold flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Export / Import / Vider */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[11px]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportDeckJson}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3 text-amber-300" /> JSON
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3 h-3 text-emerald-300" /> Import
                  <input type="file" accept=".json" onChange={handleImportDeckJson} className="hidden" />
                </label>
              </div>

              <button
                type="button"
                onClick={() => setDeckCardIds([])}
                className="px-2.5 py-1 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> {lang === 'en' ? 'Clear' : 'Vider'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}