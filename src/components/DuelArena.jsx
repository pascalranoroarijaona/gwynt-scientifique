// src/components/DuelArena.jsx
import React, { useMemo } from 'react';
import { RotateCcw, AlertTriangle, Layers, Shield, Sparkles } from 'lucide-react';
import { computeSideScores, COMBAT_ROWS } from '../engine/duelEngine';
import { ROW_META } from '../data/baseDeck';
import HoloCard from './HoloCard';

export default function DuelArena({
  gameState,
  lang = 'fr',
  aiThinking = false,
  onStartNewGame,
  onPlayCard,
  onPassRound,
  onInspectCard
}) {
  const playerScoreData = useMemo(() => {
    if (!gameState) return { rowTotals: {}, total: 0, unitEffectivePowers: {}, rowShielded: {} };
    return computeSideScores(gameState.playerRows, gameState.activeCrises, gameState.playerAuras);
  }, [gameState]);

  const aiScoreData = useMemo(() => {
    if (!gameState) return { rowTotals: {}, total: 0, unitEffectivePowers: {}, rowShielded: {} };
    return computeSideScores(gameState.aiRows, gameState.activeCrises, gameState.aiAuras);
  }, [gameState]);

  if (!gameState) return null;

  const isScorchFlash =
    gameState.lastEvent?.type === 'scorch' && Date.now() - gameState.lastEvent.timestamp < 1400;

  return (
    <main className="no-print max-w-7xl mx-auto px-3 sm:px-4 py-5">
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${isScorchFlash ? 'animate-scorch-shake' : ''}`}>
        {/* COLONNE GAUCHE : SCORE, GEMMES, ÉTAT BIOPHYSIQUE & JOURNAL */}
        <aside className="lg:col-span-3 space-y-3">
          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/95 p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold uppercase tracking-wider text-amber-300">
                Manche {gameState.round} / 3
              </span>
              <button
                type="button"
                onClick={onStartNewGame}
                className="text-xs text-amber-300 hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Rejouer
              </button>
            </div>

            {/* Camp Adverse */}
            <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-700/40 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                  Coalition Extractiviste
                  {aiThinking && (
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  )}
                </p>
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
              <div className="text-2xl font-black text-rose-300 transition-all">
                {aiScoreData.total}
              </div>
            </div>

            {/* Camp Joueur */}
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
              <div className="text-2xl font-black text-emerald-300 transition-all">
                {playerScoreData.total}
              </div>
            </div>

            <button
              type="button"
              disabled={gameState.playerPassed || Boolean(gameState.matchWinner) || aiThinking}
              onClick={onPassRound}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs uppercase tracking-wider shadow"
            >
              Passer cette Manche (Sobriété)
            </button>
          </div>

          {/* État Biophysique */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              État Biophysique du Plateau
            </h3>
            {[
              { key: 'biosphere', label: 'Chaos Climatique (Biosphère)' },
              { key: 'matter_energy', label: 'Entropie Fossile (Matière)' },
              { key: 'pure_theory', label: 'Brouillard (Théorie Pure)' },
              { key: 'economy_philosophy', label: 'Dérégulation (Éco & Philo)' }
            ].map((c) => {
              const active = gameState.activeCrises[c.key];
              return (
                <div
                  key={c.key}
                  className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between border transition-colors ${
                    active
                      ? 'bg-rose-950/70 border-rose-500/70 text-rose-200 animate-pulse'
                      : 'bg-slate-950/60 border-slate-800 text-emerald-300/80'
                  }`}
                >
                  <span>{c.label}</span>
                  <span className="font-bold text-[10px]">
                    {active ? 'DÉPASSÉE (=2)' : 'STABLE'}
                  </span>
                </div>
              );
            })}
            {((gameState.aiAuras?.entropyScore || 0) > 0 ||
              (gameState.playerAuras?.entropyScore || 0) > 0) && (
              <div className="pt-1 text-[10.5px] text-amber-300/90 flex items-center justify-between border-t border-slate-800">
                <span>Irréversibilité Entropique (Manche) :</span>
                <span className="font-mono font-bold">
                  🔥 +{gameState.aiAuras?.entropyScore || 0} | 🌱 +{gameState.playerAuras?.entropyScore || 0}
                </span>
              </div>
            )}
          </div>

          {/* Chronique du Duel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Chronique du Duel
            </h3>
            <ul className="space-y-1.5 text-[11px] text-slate-300 max-h-48 overflow-y-auto">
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

        {/* COLONNE CENTRALE : LES 8 LIGNES DE COMBAT + MAIN DU JOUEUR */}
        <section className="lg:col-span-9 space-y-3">
          {/* Bannière d'événement flash (Rupture / Purification / Crise) */}
          {gameState.lastEvent && Date.now() - gameState.lastEvent.timestamp < 2200 && (
            <div
              className={`rounded-xl px-4 py-2 border text-xs font-bold flex items-center justify-between animate-card-deploy ${
                gameState.lastEvent.type === 'scorch'
                  ? 'bg-amber-950/80 border-amber-400 text-amber-200'
                  : gameState.lastEvent.type === 'crisis'
                  ? 'bg-rose-950/80 border-rose-500 text-rose-200'
                  : gameState.lastEvent.type === 'purify'
                  ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                  : 'bg-slate-900/90 border-slate-700 text-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {gameState.logs[0]}
              </span>
            </div>
          )}

          {gameState.matchWinner && (
            <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-slate-900 via-amber-950/40 to-emerald-950/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl animate-card-deploy">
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
                    ? 'Tu as géré tes 10 cartes sur la durée comme un vrai stratège du climat et de la thermodynamique.'
                    : 'Astuce Noosphere : laisse filer une manche où l’adversaire sur-investit ses cartes fossiles pour dominer la manche décisive !'}
                </p>
              </div>
              <button
                type="button"
                onClick={onStartNewGame}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shrink-0"
              >
                Nouvelle Partie
              </button>
            </div>
          )}

          {/* LIGNES ADVERSES */}
          <div className="rounded-2xl border border-rose-900/50 bg-slate-900/70 p-2.5 space-y-2">
            {['economy_philosophy', 'pure_theory', 'matter_energy', 'biosphere'].map((rk) => {
              const meta = ROW_META[rk];
              const Icon = meta.icon;
              const rowCards = gameState.aiRows[rk];
              const shielded = aiScoreData.rowShielded[rk];
              const crisis = gameState.activeCrises[rk] && !shielded;
              return (
                <div
                  key={`ai-${rk}`}
                  className={`rounded-xl border px-3 py-2 flex items-center gap-3 min-h-[116px] transition-colors ${
                    crisis
                      ? 'bg-rose-950/45 border-rose-500/70'
                      : shielded
                      ? 'bg-cyan-950/25 border-cyan-500/40'
                      : 'bg-slate-950/75 border-slate-800'
                  }`}
                >
                  <div className="w-16 sm:w-28 shrink-0 flex flex-col items-center sm:items-start border-r border-slate-800 pr-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-8 h-8 rounded-lg bg-rose-950 border border-rose-700/60 flex items-center justify-center font-black text-rose-200 text-sm">
                        {aiScoreData.rowTotals[rk]}
                      </div>
                      {shielded && <Shield className="w-4 h-4 text-cyan-300" title="Bouclier Actif" />}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 hidden sm:flex items-center gap-1">
                      <Icon className="w-3 h-3" /> {meta.short}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    {rowCards.length === 0 ? (
                      <span className="text-[11px] text-slate-600 italic">Ligne adverse vide</span>
                    ) : (
                      rowCards.map((c, idx) => (
                        <HoloCard
                          key={c.uid}
                          card={c}
                          lang={lang}
                          compact
                          justDeployed={gameState.lastEvent?.cardUid === c.uid}
                          effectivePower={aiScoreData.unitEffectivePowers[`${c.uid}-${idx}`]}
                          onClick={() => onInspectCard(c)}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* LIGNES ALLIÉES */}
          <div className="rounded-2xl border border-emerald-800/50 bg-slate-900/80 p-2.5 space-y-2">
            {COMBAT_ROWS.map((rk) => {
              const meta = ROW_META[rk];
              const Icon = meta.icon;
              const rowCards = gameState.playerRows[rk];
              const shielded = playerScoreData.rowShielded[rk];
              const crisis = gameState.activeCrises[rk] && !shielded;
              return (
                <div
                  key={`player-${rk}`}
                  className={`rounded-xl border px-3 py-2 flex items-center gap-3 min-h-[116px] transition-colors ${
                    crisis
                      ? 'bg-rose-950/40 border-rose-500/70'
                      : shielded
                      ? 'bg-cyan-950/30 border-cyan-400/50'
                      : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="w-16 sm:w-28 shrink-0 flex flex-col items-center sm:items-start border-r border-slate-800 pr-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/60 flex items-center justify-center font-black text-emerald-200 text-sm">
                        {playerScoreData.rowTotals[rk]}
                      </div>
                      {shielded && <Shield className="w-4 h-4 text-cyan-300" title="Bouclier Actif" />}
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
                          lang={lang}
                          compact
                          justDeployed={gameState.lastEvent?.cardUid === c.uid}
                          effectivePower={playerScoreData.unitEffectivePowers[`${c.uid}-${idx}`]}
                          onClick={() => onInspectCard(c)}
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
                Ta Main Scientifique ({gameState.playerHand.length} cartes restantes)
              </h3>
              <span className="text-[11px] text-slate-400">
                {aiThinking ? 'La Coalition réfléchit...' : 'Clique sur une carte pour la jouer'}
              </span>
            </div>

            {gameState.playerHand.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Tu as joué toutes tes cartes pour cette partie.
              </p>
            ) : (
              <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1">
                {gameState.playerHand.map((card) => (
                  <div key={card.uid} className={`shrink-0 ${aiThinking ? 'opacity-60 pointer-events-none' : ''}`}>
                    <HoloCard
                      card={card}
                      lang={lang}
                      compact
                      onClick={() => onPlayCard(card)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}