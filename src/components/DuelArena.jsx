// src/components/DuelArena.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  RotateCcw,
  Swords,
  Shield,
  Sparkles,
  Layers,
  SkipForward,
  Eye,
  Flame
} from 'lucide-react';
import {
  MAX_HP_V2,
  MAX_MANA_V2,
  MAX_FRONT_UNITS_V2,
  MAX_COMMONS_V2,
  getEffectiveCardCost,
  getEffectiveUnitAtk,
  canPlayCardNow,
  getValidAttackTargets,
  playCardFromHand,
  executeUnitAttack,
  endActorTurn,
  useBalanceToken,
  mulliganOpeningHand
} from '../engine/duelEngine';
import { STARTER_DECKS_30 } from '../data/starterDecks30';
import { loadSavedCustomDecks } from './DeckBuilder30';
import HoloCard from './HoloCard';

/** Détermine les cibles ennemies éligibles pour un Sort ou effet d'Exil/Dégât ciblé */
function computePlayTargetUids(state, card) {
  if (!state || !card) return [];
  const eff = card.v2Effect || {};
  const enemy = state.ai;

  if (eff.singleTargetDmg) {
    return enemy.frontRow.map((u) => u.uid);
  }
  if (eff.exileMode === 'common_or_small') {
    return [
      ...enemy.commonsRow.map((c) => c.uid),
      ...enemy.frontRow.filter((u) => getEffectiveUnitAtk(u, enemy) <= 3).map((u) => u.uid)
    ];
  }
  if (eff.exileMode === 'gardien_or_common') {
    return [
      ...enemy.commonsRow.map((c) => c.uid),
      ...enemy.frontRow.filter((u) => u.keywords.includes('gardien')).map((u) => u.uid)
    ];
  }
  if (eff.exileMode === 'strongest') {
    return [...enemy.frontRow.map((u) => u.uid), ...enemy.commonsRow.map((c) => c.uid)];
  }
  return [];
}

export default function DuelArena({
  gameState,
  lang = 'fr',
  aiThinking = false,
  customDecks = null,
  selectedPlayerDeckId = '',
  selectedAiDeckId = '',
  onStartNewGame,
  onUpdateGameState = null,
  onPlayCard = null,
  onAttack = null,
  onEndTurn = null,
  onPassRound = null,
  onUseBalanceToken = null,
  onMulligan = null,
  onOpenDeckBuilder = null,
  onInspectCard
}) {
  const [selectedAttackerUid, setSelectedAttackerUid] = useState(null);
  const [pendingCardPlay, setPendingCardPlay] = useState(null); // { card, validUids }
  const [pileModal, setPileModal] = useState(null); // { title, cards }

  const availableDecks = useMemo(() => {
    const saved = Array.isArray(customDecks) ? customDecks : loadSavedCustomDecks();
    return [...saved, ...STARTER_DECKS_30];
  }, [customDecks]);

  const [pDeckChoice, setPDeckChoice] = useState(
    selectedPlayerDeckId || availableDecks.find((d) => d.faction === 'regenerators')?.id || STARTER_DECKS_30[0].id
  );
  const [aiDeckChoice, setAiDeckChoice] = useState(
    selectedAiDeckId || availableDecks.find((d) => d.faction === 'destroyers')?.id || STARTER_DECKS_30[3].id
  );

  // Réinitialise les sélections de ciblage à chaque changement de tour ou de partie
  useEffect(() => {
    setSelectedAttackerUid(null);
    setPendingCardPlay(null);
  }, [gameState?.turn, gameState?.round, gameState?.matchWinner]);

  // Garde de sécurité si l'état est en cours d'initialisation
  if (!gameState || !gameState.player || !gameState.ai) {
    return (
      <main className="no-print max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-slate-300 text-sm">
          {lang === 'en' ? 'Initializing Noosphere v2.0 Arena...' : 'Initialisation de l’Arène Noosphère v2.0...'}
        </p>
        {onStartNewGame && (
          <button
            type="button"
            onClick={() => onStartNewGame({ playerDeckId: pDeckChoice, aiDeckId: aiDeckChoice })}
            className="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer"
          >
            {lang === 'en' ? 'Start 30-Card Duel' : 'Lancer un Duel (30 Cartes)'}
          </button>
        )}
      </main>
    );
  }

  const { player, ai } = gameState;
  const isPlayerTurn = gameState.turn === 'player' && !aiThinking && !gameState.matchWinner;

  // Dispatchers compatibles avec App.jsx (handlers dédiés ou onUpdateGameState)
  const triggerPlayCard = (card, targetUid = null) => {
    setPendingCardPlay(null);
    setSelectedAttackerUid(null);
    if (onPlayCard) {
      onPlayCard(card, targetUid);
    } else if (onUpdateGameState) {
      onUpdateGameState(playCardFromHand(gameState, 'player', card.uid, targetUid));
    }
  };

  const triggerAttack = (attackerUid, targetType, targetUid = null) => {
    setSelectedAttackerUid(null);
    setPendingCardPlay(null);
    if (onAttack) {
      onAttack(attackerUid, targetType, targetUid);
    } else if (onUpdateGameState) {
      onUpdateGameState(executeUnitAttack(gameState, 'player', attackerUid, targetType, targetUid));
    }
  };

  const triggerEndTurn = () => {
    setSelectedAttackerUid(null);
    setPendingCardPlay(null);
    if (onEndTurn) {
      onEndTurn();
    } else if (onPassRound) {
      onPassRound();
    } else if (onUpdateGameState) {
      onUpdateGameState(endActorTurn(gameState, 'player'));
    }
  };

  const triggerBalanceToken = () => {
    if (onUseBalanceToken) onUseBalanceToken();
    else if (onUpdateGameState) onUpdateGameState(useBalanceToken(gameState, 'player'));
  };

  const triggerMulligan = () => {
    if (onMulligan) onMulligan();
    else if (onUpdateGameState) onUpdateGameState(mulliganOpeningHand(gameState));
  };

  // Cibles valides de l'attaquant actuellement sélectionné
  const validAttack = selectedAttackerUid
    ? getValidAttackTargets(gameState, 'player', selectedAttackerUid)
    : { canAttack: false, mustHitGuardian: false, unitUids: [], commonUids: [], canHitHero: false };

  // Unités alliées pouvant frapper directement le Héros adverse maintenant
  const readyFaceAttackers = isPlayerTurn
    ? player.frontRow.filter((u) => {
        const v = getValidAttackTargets(gameState, 'player', u.uid);
        return v.canAttack && v.canHitHero;
      })
    : [];

  const handleSwingAllHero = () => {
    if (readyFaceAttackers.length === 0) return;
    if (onUpdateGameState) {
      let next = gameState;
      readyFaceAttackers.forEach((u) => {
        if (!next.matchWinner) {
          next = executeUnitAttack(next, 'player', u.uid, 'hero');
        }
      });
      setSelectedAttackerUid(null);
      onUpdateGameState(next);
    } else {
      triggerAttack(readyFaceAttackers[0].uid, 'hero');
    }
  };

  const handleHandCardClick = (card) => {
    if (!isPlayerTurn) return;
    if (!canPlayCardNow(gameState, 'player', card)) return;
    setSelectedAttackerUid(null);

    const candidateTargets = computePlayTargetUids(gameState, card);
    if (candidateTargets.length >= 2) {
      setPendingCardPlay({ card, validUids: candidateTargets });
      return;
    }
    triggerPlayCard(card, candidateTargets[0] || null);
  };

  const handleEnemyEntityClick = (entity, entityKind) => {
    // 1) Résolution d'un Sort / Exil en attente de cible
    if (pendingCardPlay && pendingCardPlay.validUids.includes(entity.uid)) {
      triggerPlayCard(pendingCardPlay.card, entity.uid);
      return;
    }
    // 2) Résolution d'une attaque d'unité
    if (selectedAttackerUid) {
      if (entityKind === 'unit' && validAttack.unitUids.includes(entity.uid)) {
        triggerAttack(selectedAttackerUid, 'unit', entity.uid);
        return;
      }
      if (entityKind === 'common' && validAttack.commonUids.includes(entity.uid)) {
        triggerAttack(selectedAttackerUid, 'common', entity.uid);
        return;
      }
    }
    // 3) Sinon inspection pédagogique de la carte
    if (onInspectCard) onInspectCard(entity.card);
  };

  const handlePlayerUnitClick = (unit) => {
    if (!isPlayerTurn) {
      if (onInspectCard) onInspectCard(unit.card);
      return;
    }
    setPendingCardPlay(null);
    const check = getValidAttackTargets(gameState, 'player', unit.uid);
    if (!check.canAttack) {
      if (onInspectCard) onInspectCard(unit.card);
      return;
    }
    setSelectedAttackerUid((prev) => (prev === unit.uid ? null : unit.uid));
  };

  const isImpactShake =
    gameState.lastEvent &&
    ['attack_hero', 'exile', 'externality'].includes(gameState.lastEvent.type) &&
    Date.now() - gameState.lastEvent.timestamp < 650;

  return (
    <main className="no-print max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-3">
      {/* MODALE D'INSPECTION DES ARCHIVES (CIMETIÈRE) OU DE LA ZONE D'EXIL */}
      {pileModal && (
        <div
          onClick={() => setPileModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 max-w-4xl w-full max-h-[82vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-serif text-lg font-bold text-amber-200">
                {pileModal.title} ({pileModal.cards.length})
              </h3>
              <button
                type="button"
                onClick={() => setPileModal(null)}
                className="px-3 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer"
              >
                {lang === 'en' ? 'Close' : 'Fermer'}
              </button>
            </div>
            {pileModal.cards.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center italic">
                {lang === 'en' ? 'No cards in this zone yet.' : 'Aucune carte dans cette zone pour le moment.'}
              </p>
            ) : (
              <div className="flex flex-wrap gap-3 justify-center">
                {pileModal.cards.map((c, i) => (
                  <HoloCard
                    key={`${c.id}-${i}`}
                    card={c}
                    lang={lang}
                    compact
                    onClick={() => {
                      setPileModal(null);
                      if (onInspectCard) onInspectCard(c);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BARRE DE CONFIGURATION DU MATCH (CHOIX DES DECKS DE 30 CARTES) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-amber-300">
            {lang === 'en' ? 'Your Deck (30):' : 'Votre Deck (30) :'}
          </span>
          <select
            value={pDeckChoice}
            onChange={(e) => setPDeckChoice(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-emerald-200 font-semibold"
          >
            {availableDecks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name || (lang === 'en' ? d.nameEn : d.nameFr)}
              </option>
            ))}
          </select>

          <span className="font-bold text-rose-300 ml-1">VS</span>

          <select
            value={aiDeckChoice}
            onChange={(e) => setAiDeckChoice(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-rose-200 font-semibold"
          >
            {availableDecks.map((d) => (
              <option key={`ai-${d.id}`} value={d.id}>
                {d.name || (lang === 'en' ? d.nameEn : d.nameFr)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {onOpenDeckBuilder && (
            <button
              type="button"
              onClick={onOpenDeckBuilder}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Deck Builder (30)' : 'Bâtir un Deck (30)'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartNewGame && onStartNewGame({ playerDeckId: pDeckChoice, aiDeckId: aiDeckChoice })}
            className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'en' ? 'New Duel' : 'Nouveau Duel'}
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${isImpactShake ? 'animate-scorch-shake' : ''}`}>
        {/* COLONNE GAUCHE (3 COL) : PV 30, CRISTAUX DE MANA, JETON, ARCHIVES/EXIL & LOGS */}
        <aside className="lg:col-span-3 space-y-3">
          {/* HÉROS ADVERSE (30 PV — CLIQUABLE POUR ATTAQUER DIRECTEMENT) */}
          <div
            onClick={() => {
              if (selectedAttackerUid && validAttack.canHitHero) {
                triggerAttack(selectedAttackerUid, 'hero');
              }
            }}
            className={`rounded-2xl border p-3.5 space-y-2 transition-all ${
              selectedAttackerUid && validAttack.canHitHero
                ? 'bg-rose-950/80 border-rose-400 ring-2 ring-rose-400 cursor-crosshair animate-pulse'
                : 'bg-slate-900/95 border-rose-800/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-rose-300/80">
                  {ai.faction === 'destroyers'
                    ? lang === 'en' ? '🔥 Destroyers AI' : '🔥 Destroyeurs (IA)'
                    : lang === 'en' ? '🌱 Regenerators AI' : '🌱 Régénérateurs (IA)'}
                </span>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  {lang === 'en' ? 'Opponent Biosphere' : 'Héros Adverse'}
                  {aiThinking && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
                </p>
              </div>

              <div className="px-3 py-1 rounded-xl bg-rose-950 border border-rose-500/60 text-right">
                <span className="text-xl font-black text-rose-200">❤️ {Math.max(0, ai.hp)}</span>
                <span className="text-[10px] text-rose-300/75 block">/{MAX_HP_V2} PV</span>
              </div>
            </div>

            {/* Barre de PV Adverse */}
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                style={{ width: `${Math.max(0, Math.min(100, (ai.hp / MAX_HP_V2) * 100))}%` }}
                className="h-full bg-gradient-to-r from-rose-600 to-orange-400 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between text-[10.5px] text-slate-400 pt-1">
              <span className="text-sky-300 font-bold">💎 {ai.mana}/{ai.maxMana}</span>
              <span>✋ {ai.hand.length}</span>
              <span>📚 {ai.deck.length}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPileModal({ title: 'Archives Adverses', cards: ai.archives });
                }}
                className="hover:text-amber-300 underline cursor-pointer"
              >
                ♻️ {ai.archives.length}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPileModal({ title: 'Exil Adverse (Hors-Jeu)', cards: ai.exile });
                }}
                className="text-purple-300 hover:text-purple-200 underline cursor-pointer"
              >
                🌀 {ai.exile.length}
              </button>
            </div>

            {selectedAttackerUid && validAttack.canHitHero && (
              <div className="text-center py-1 rounded-lg bg-rose-500 text-slate-950 font-black text-[11px]">
                🎯 {lang === 'en' ? 'CLICK HERE TO HIT ENEMY HERO!' : 'CLIQUER ICI POUR FRAPPER LE HÉROS !'}
              </div>
            )}
          </div>

          {/* VOTRE HÉROS (30 PV, RAMPE +2 MANA & COMMANDES DE TOUR) */}
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-3.5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                  {lang === 'en' ? `Turn ${gameState.round}` : `Tour ${gameState.round}`} •{' '}
                  {isPlayerTurn
                    ? lang === 'en' ? 'Your Turn' : 'À Vous'
                    : lang === 'en' ? 'Opponent Turn' : 'Tour IA'}
                </span>
                <p className="text-xs font-bold text-emerald-200">
                  {player.faction === 'regenerators'
                    ? lang === 'en' ? '🌱 Your Biosphere' : '🌱 Votre Biosphère'
                    : lang === 'en' ? '🔥 Your Coalition' : '🔥 Votre Coalition'}
                </p>
              </div>

              <div className="px-3 py-1 rounded-xl bg-emerald-950 border border-emerald-500/60 text-right">
                <span className="text-xl font-black text-emerald-200">❤️ {Math.max(0, player.hp)}</span>
                <span className="text-[10px] text-emerald-300/75 block">/{MAX_HP_V2} PV</span>
              </div>
            </div>

            {/* Barre de PV Joueur */}
            <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                style={{ width: `${Math.max(0, Math.min(100, (player.hp / MAX_HP_V2) * 100))}%` }}
                className="h-full bg-gradient-to-r from-emerald-600 to-lime-400 transition-all"
              />
            </div>

            {/* Rampe visuelle des 10 Cristaux de Mana (+2 / tour) */}
            <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-sky-300">
                  💎 Mana : {player.mana} / {player.maxMana}
                </span>
                {player.playedLowCostThisTurn && (
                  <span className="px-2 py-0.2 rounded-full bg-teal-500/20 border border-teal-400 text-[10px] font-extrabold text-teal-200">
                    🌱 {lang === 'en' ? 'Momentum Active!' : 'Élan Quotidien Actif !'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: MAX_MANA_V2 }, (_, idx) => {
                  const active = idx < player.mana;
                  const unlocked = idx < player.maxMana;
                  return (
                    <span
                      key={idx}
                      className={`h-3 flex-1 rounded-sm border transition-all ${
                        active
                          ? 'bg-gradient-to-t from-blue-600 to-sky-300 border-sky-200 shadow shadow-sky-400/40'
                          : unlocked
                          ? 'bg-slate-800 border-sky-700/60'
                          : 'bg-slate-950 border-slate-800/80 opacity-45'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Compteurs Deck / Archives / Exil du Joueur */}
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-300">
              <span title="Cartes restantes dans le Deck">📚 Deck : <strong>{player.deck.length}</strong></span>
              <button
                type="button"
                onClick={() => setPileModal({ title: 'Vos Archives (Recyclables)', cards: player.archives })}
                className="hover:text-lime-300 underline cursor-pointer"
              >
                ♻️ Archives : <strong>{player.archives.length}</strong>
              </button>
              <button
                type="button"
                onClick={() => setPileModal({ title: 'Votre Zone d’Exil (Hors-Jeu)', cards: player.exile })}
                className="text-purple-300 hover:text-purple-200 underline cursor-pointer"
              >
                🌀 Exil : <strong>{player.exile.length}</strong>
              </button>
            </div>

            {/* Boutons tactiques : Mulligan, Jeton d'Équilibre, Tout Attaquer, Fin de Tour */}
            <div className="space-y-2 pt-1">
              {isPlayerTurn && player.canManualMulligan && gameState.round === 1 && (
                <button
                  type="button"
                  onClick={triggerMulligan}
                  className="w-full py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-bold text-xs cursor-pointer"
                >
                  🔄 {lang === 'en' ? 'Mulligan Opening Hand (1x)' : 'Relancer ma Main de Départ (Mulligan 1x)'}
                </button>
              )}

              {isPlayerTurn && player.hasBalanceToken && (
                <button
                  type="button"
                  onClick={triggerBalanceToken}
                  className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-500/30 to-yellow-500/20 hover:brightness-110 border border-amber-400 text-amber-200 font-extrabold text-xs cursor-pointer"
                >
                  🪙 {lang === 'en' ? 'Use Balance Token (+1 Mana)' : 'Activer le Jeton d’Équilibre (+1 Mana)'}
                </button>
              )}

              {readyFaceAttackers.length > 0 && (
                <button
                  type="button"
                  onClick={handleSwingAllHero}
                  className="w-full py-2 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400 text-rose-100 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5" />
                  {lang === 'en'
                    ? `Attack Enemy Hero with All (${readyFaceAttackers.length})`
                    : `Tout Attaquer sur le Héros (${readyFaceAttackers.length})`}
                </button>
              )}

              <button
                type="button"
                disabled={!isPlayerTurn}
                onClick={triggerEndTurn}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                {lang === 'en' ? 'End Turn (+2 Mana Next)' : 'Fin du Tour (+2 Mana au suivant)'}
              </button>
            </div>
          </div>

          {/* CHRONIQUE DU DUEL */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              {lang === 'en' ? 'Battle Chronicle' : 'Chronique du Duel'}
            </h3>
            <ul className="space-y-1.5 text-[11px] text-slate-300 max-h-48 overflow-y-auto pr-1">
              {gameState.logs.map((entry, idx) => (
                <li
                  key={idx}
                  className={`pb-1 border-b border-slate-800/70 ${
                    idx === 0 ? 'text-amber-200 font-semibold' : 'text-slate-400'
                  }`}
                >
                  • {entry}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* COLONNE CENTRALE (9 COL) : LES 4 LIGNES (COMMUNS + FRONT) & LA MAIN */}
        <section className="lg:col-span-9 space-y-2.5">
          {/* BANNIÈRE CONTEXTUELLE DE CIBLAGE OU DE VICTOIRE */}
          {gameState.matchWinner && (
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-slate-900 via-amber-950/50 to-emerald-950/60 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl animate-card-deploy">
              <div>
                <h2 className="font-serif text-2xl font-bold text-amber-200">
                  {gameState.matchWinner === 'player'
                    ? lang === 'en'
                      ? '🏆 Victory! The Commons Prevail!'
                      : '🏆 Victoire ! La Noosphère et les Communs triomphent !'
                    : gameState.matchWinner === 'ai'
                    ? lang === 'en'
                      ? '⚠️ Defeat: Your Biosphere Hit 0 HP...'
                      : '⚠️ Défaite : Votre Biosphère est tombée à 0 PV...'
                    : lang === 'en'
                    ? '⚖️ Simultaneous Thermodynamic Draw!'
                    : '⚖️ Match Nul Thermodynamique !'}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {lang === 'en'
                    ? `Match concluded on Turn ${gameState.round} (Your HP: ${player.hp} | Opponent HP: ${ai.hp}).`
                    : `Duel conclu au Tour ${gameState.round} (Vos PV : ${player.hp} | PV Adverses : ${ai.hp}).`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartNewGame && onStartNewGame({ playerDeckId: pDeckChoice, aiDeckId: aiDeckChoice })}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shrink-0 cursor-pointer"
              >
                {lang === 'en' ? 'Play Again' : 'Rejouer'}
              </button>
            </div>
          )}

          {pendingCardPlay && (
            <div className="rounded-xl bg-amber-950/90 border-2 border-amber-400 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs animate-card-deploy">
              <span className="font-bold text-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                {lang === 'en'
                  ? `Click an enemy target highlighted in red for "${pendingCardPlay.card.name}"`
                  : `Cliquez sur la cible adverse entourée en rouge pour « ${pendingCardPlay.card.name} »`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => triggerPlayCard(pendingCardPlay.card, null)}
                  className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold cursor-pointer"
                >
                  {lang === 'en' ? 'Auto-Target' : 'Cible Auto'}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingCardPlay(null)}
                  className="px-3 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Annuler'}
                </button>
              </div>
            </div>
          )}

          {selectedAttackerUid && (
            <div className="rounded-xl bg-emerald-950/90 border border-emerald-400 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-emerald-200">
                {validAttack.mustHitGuardian
                  ? lang === 'en'
                    ? '🛡️ Enemy GUARDIAN active! You must attack a highlighted Guardian unit.'
                    : '🛡️ GARDIEN adverse en ligne ! Vous devez attaquer un Gardien entouré en rouge.'
                  : lang === 'en'
                  ? '⚔️ Attacker ready: click an enemy Unit, an enemy Common, or the Enemy Hero!'
                  : '⚔️ Attaquant sélectionné : cliquez sur une Unité ennemie, un Commun ennemi ou le Héros adverse !'}
              </span>
              <div className="flex items-center gap-2">
                {validAttack.canHitHero && (
                  <button
                    type="button"
                    onClick={() => triggerAttack(selectedAttackerUid, 'hero')}
                    className="px-3 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-extrabold cursor-pointer"
                  >
                    🎯 {lang === 'en' ? 'Hit Enemy Hero' : 'Frapper le Héros Adverse'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedAttackerUid(null)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-semibold cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Annuler'}
                </button>
              </div>
            </div>
          )}

          {/* 1. LIGNE DES ANTI-COMMUNS / COMMUNS ADVERSES (MAX 3) */}
          <div className="rounded-2xl border border-rose-900/50 bg-slate-900/65 px-3 py-2">
            <div className="flex items-center justify-between text-[10.5px] text-rose-300/80 mb-1.5">
              <span className="font-bold uppercase tracking-wider">
                🏛️ {lang === 'en' ? 'Enemy Commons / Infrastructures' : 'Ligne des Communs Adverses'} ({ai.commonsRow.length}/{MAX_COMMONS_V2})
              </span>
              <span className="text-slate-500">
                {lang === 'en'
                  ? 'Attackable when no enemy Guardian blocks the Front Row'
                  : 'Attaquable tant qu’aucun Gardien adverse ne protège le Front'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5 min-h-[120px] items-center">
              {ai.commonsRow.length === 0 ? (
                <span className="text-xs text-slate-600 italic">
                  {lang === 'en' ? 'No active enemy Common' : 'Aucun Commun ou Anti-Commun adverse actif'}
                </span>
              ) : (
                ai.commonsRow.map((com) => {
                  const targetable =
                    (selectedAttackerUid && validAttack.commonUids.includes(com.uid)) ||
                    (pendingCardPlay && pendingCardPlay.validUids.includes(com.uid));
                  return (
                    <HoloCard
                      key={com.uid}
                      card={com.card}
                      boardEntity={com}
                      lang={lang}
                      compact
                      isValidTarget={Boolean(targetable)}
                      onInspect={onInspectCard}
                      onClick={() => handleEnemyEntityClick(com, 'common')}
                    />
                  );
                })
              )}
            </div>
          </div>

          {/* 2. LIGNE DE FRONT ADVERSE (MAX 6 UNITÉS) */}
          <div className="rounded-2xl border border-rose-700/50 bg-slate-950/85 px-3 py-2.5">
            <div className="flex items-center justify-between text-[10.5px] text-rose-200 mb-1.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                {lang === 'en' ? 'Enemy Front Row' : 'Ligne de Front Adverse'} ({ai.frontRow.length}/{MAX_FRONT_UNITS_V2})
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5 min-h-[140px] items-center">
              {ai.frontRow.length === 0 ? (
                <span className="text-xs text-slate-600 italic">
                  {lang === 'en' ? 'Enemy Front Row is clear — path to Enemy Hero is open!' : 'Ligne de Front adverse vide — la voie vers le Héros adverse est ouverte !'}
                </span>
              ) : (
                ai.frontRow.map((u) => {
                  const targetable =
                    (selectedAttackerUid && validAttack.unitUids.includes(u.uid)) ||
                    (pendingCardPlay && pendingCardPlay.validUids.includes(u.uid));
                  return (
                    <HoloCard
                      key={u.uid}
                      card={u.card}
                      boardEntity={u}
                      effectiveAtk={getEffectiveUnitAtk(u, ai)}
                      lang={lang}
                      compact
                      isValidTarget={Boolean(targetable)}
                      onInspect={onInspectCard}
                      onClick={() => handleEnemyEntityClick(u, 'unit')}
                    />
                  );
                })
              )}
            </div>
          </div>

          {/* 3. VOTRE LIGNE DE FRONT (MAX 6 UNITÉS — CITOYENS & SCIENTIFIQUES) */}
          <div className="rounded-2xl border border-emerald-600/50 bg-slate-950/85 px-3 py-2.5">
            <div className="flex items-center justify-between text-[10.5px] text-emerald-200 mb-1.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-emerald-400" />
                {lang === 'en' ? 'Your Front Row (Click 🟢 unit to attack)' : 'Votre Ligne de Front (Cliquez sur une unité 🟢 pour attaquer)'} ({player.frontRow.length}/{MAX_FRONT_UNITS_V2})
              </span>
              <span className="text-slate-400">
                🟢 = {lang === 'en' ? 'Ready' : 'Prête'} • 💤 = {lang === 'en' ? 'Preparing' : 'En préparation'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5 min-h-[140px] items-center">
              {player.frontRow.length === 0 ? (
                <span className="text-xs text-slate-500 italic">
                  {lang === 'en'
                    ? 'Play Units (1–10 Mana) from your hand to defend your Commons and attack!'
                    : 'Déployez vos Citoyens et Scientifiques ici pour protéger vos Communs et passer à l’attaque !'}
                </span>
              ) : (
                player.frontRow.map((u) => (
                  <HoloCard
                    key={u.uid}
                    card={u.card}
                    boardEntity={u}
                    effectiveAtk={getEffectiveUnitAtk(u, player)}
                    lang={lang}
                    compact
                    selected={selectedAttackerUid === u.uid}
                    onInspect={onInspectCard}
                    onClick={() => handlePlayerUnitClick(u)}
                  />
                ))
              )}
            </div>
          </div>

          {/* 4. VOTRE LIGNE DES COMMUNS (MAX 3 PERMANENTS COOPÉRATIFS) */}
          <div className="rounded-2xl border border-teal-700/50 bg-slate-900/75 px-3 py-2">
            <div className="flex items-center justify-between text-[10.5px] text-teal-200 mb-1.5">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-teal-400" />
                🏛️ {lang === 'en' ? 'Your Commons Row (Auras & Infrastructure)' : 'Votre Ligne des Communs (Infrastructures & Auras)'} ({player.commonsRow.length}/{MAX_COMMONS_V2})
              </span>
              <span className="text-teal-300/80">
                {lang === 'en' ? 'Protected by your Front Row Guardians' : 'Protégée par vos Gardiens de Ligne de Front'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5 min-h-[120px] items-center">
              {player.commonsRow.length === 0 ? (
                <span className="text-xs text-slate-500 italic">
                  {lang === 'en'
                    ? 'Deploy Commons (Repair Café, CSA, Open-Source Lab...) here for continuous bonuses!'
                    : 'Posez ici vos Communs (Repair Café, AMAP, Open-Source Lab...) pour générer soins, pioche et réductions de Mana !'}
                </span>
              ) : (
                player.commonsRow.map((com) => (
                  <HoloCard
                    key={com.uid}
                    card={com.card}
                    boardEntity={com}
                    lang={lang}
                    compact
                    onInspect={onInspectCard}
                    onClick={() => onInspectCard && onInspectCard(com.card)}
                  />
                ))
              )}
            </div>
          </div>

          {/* 5. VOTRE MAIN (MAX 9 CARTES — PIOCHE 2 / TOUR) */}
          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/95 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                {lang === 'en'
                  ? `Your Hand (${player.hand.length}/9) — Draw 2 cards/turn`
                  : `Votre Main (${player.hand.length}/9) — Pioche 2 cartes / tour`}
              </h3>
              <span className="text-[11px] text-slate-400">
                {aiThinking
                  ? lang === 'en' ? 'Opponent is playing...' : 'L’adversaire joue ses actions...'
                  : lang === 'en'
                  ? 'Blue-ringed cards can be played right now!'
                  : 'Les cartes entourées de bleu sont jouables avec votre Mana actuel !'}
              </span>
            </div>

            {player.hand.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center italic">
                {lang === 'en'
                  ? 'Hand empty — you will draw 2 fresh cards next turn!'
                  : 'Main vide — vous piocherez 2 nouvelles cartes au début de votre prochain tour !'}
              </p>
            ) : (
              <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1">
                {player.hand.map((card) => {
                  const effCost = getEffectiveCardCost(player, card);
                  const playable = isPlayerTurn && canPlayCardNow(gameState, 'player', card);
                  return (
                    <div
                      key={card.uid}
                      className={`shrink-0 transition-opacity ${
                        playable ? 'opacity-100' : 'opacity-60'
                      }`}
                    >
                      <HoloCard
                        card={card}
                        lang={lang}
                        compact
                        effectiveCost={effCost}
                        playable={playable}
                        selected={pendingCardPlay?.card?.uid === card.uid}
                        onInspect={onInspectCard}
                        onClick={() => (playable ? handleHandCardClick(card) : onInspectCard && onInspectCard(card))}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}