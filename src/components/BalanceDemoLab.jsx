// src/components/BalanceDemoLab.jsx
import React, { useState, useMemo } from 'react';
import { Play, SkipForward, RotateCcw, BarChart3, Shield, Flame, Sparkles } from 'lucide-react';
import { DEMO_ROUNDS, buildScenarioStateAtStep, runBalanceSimulation } from '../engine/demoScenarios';
import { getEffectiveUnitAtk, MAX_HP_V2 } from '../engine/duelEngine';
import { V2_CARDS_BY_ID } from '../data/v2CardAdapter';
import HoloCard from './HoloCard';
import { LAST_1M_REPORT } from '../data/balanceOverrides';

export default function BalanceDemoLab({ cards, lang = 'fr', onInspectCard }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(DEMO_ROUNDS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [simResult, setSimResult] = useState(() => runBalanceSimulation(cards, 240));

  const scenario = useMemo(
    () => DEMO_ROUNDS.find((s) => s.id === selectedScenarioId) || DEMO_ROUNDS[0],
    [selectedScenarioId]
  );

  const demoState = useMemo(
    () => buildScenarioStateAtStep(cards, scenario, stepIdx),
    [cards, scenario, stepIdx]
  );

  const currentStepInfo = scenario.steps[stepIdx];
  const currentPlayedCard =
    V2_CARDS_BY_ID[currentStepInfo?.cardId] ||
    cards.find((c) => c.id === currentStepInfo?.cardId);

  const { player, ai } = demoState;
  const maxCostCount = Math.max(1, ...Object.values(simResult.catalogStats?.byCost || { 1: 1 }));

  return (
    <main className="no-print max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* SECTION 1 : REPLAYS INTERACTIFS V2.0 (FRONT + COMMUNS, MANA, INITIATIVE, EXIL) */}
      <section className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {lang === 'fr'
                ? 'Démonstrateur Tactique v2.0 • +2 Mana / Tour & Ligne des Communs'
                : 'Tactical Walkthrough v2.0 • +2 Mana / Turn & Commons Row'}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
              {lang === 'fr'
                ? 'Séquences Types : Élan Quotidien, Initiative, Exil & Choc Mythique (21)'
                : 'Sample Sequences: Daily Momentum, First Strike, Exile & Mythic Clash (21)'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEMO_ROUNDS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedScenarioId(sc.id);
                  setStepIdx(0);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  sc.id === selectedScenarioId
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'fr' ? `Scénario #${idx + 1}` : `Scenario #${idx + 1}`}
              </button>
            ))}
          </div>
        </div>

        {/* Résumé & Contrôles Pas-à-Pas */}
        <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <h3 className="font-serif font-bold text-base text-amber-200">
              {lang === 'fr' ? scenario.titleFr : scenario.titleEn}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'fr' ? scenario.summaryFr : scenario.summaryEn}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStepIdx(0)}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {lang === 'fr' ? 'Début' : 'Reset'}
            </button>
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
            >
              {lang === 'fr' ? '← Préc.' : '← Prev'}
            </button>
            <button
              type="button"
              disabled={stepIdx >= scenario.steps.length - 1}
              onClick={() => setStepIdx((s) => Math.min(scenario.steps.length - 1, s + 1))}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Étape suiv.' : 'Next Step'} ({stepIdx + 1}/{scenario.steps.length})
            </button>
          </div>
        </div>

        {/* Carte active + État du plateau à 2 lignes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 flex flex-col items-center gap-3 rounded-xl bg-slate-950/75 border border-amber-500/25 p-4">
            <div className="w-full flex items-center justify-between text-xs">
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  currentStepInfo?.actor === 'player'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {currentStepInfo?.actor === 'player' ? '🌱 Action Régénérateurs' : '🔥 Action Destroyeurs'}
              </span>
              <span className="text-slate-400 font-mono">
                {stepIdx + 1} / {scenario.steps.length}
              </span>
            </div>

            {currentPlayedCard && (
              <HoloCard
                card={currentPlayedCard}
                lang={lang}
                onClick={() => onInspectCard && onInspectCard(currentPlayedCard)}
              />
            )}

            <div className="w-full rounded-lg bg-amber-950/30 border border-amber-500/30 p-3 text-xs text-amber-100 leading-relaxed">
              <strong className="text-amber-300 block mb-0.5">
                {lang === 'fr' ? 'Analyse mécanique :' : 'Mechanical breakdown:'}
              </strong>
              {currentStepInfo?.commentFr}
            </div>
          </div>

          {/* Plateau de Démonstration v2.0 */}
          <div className="lg:col-span-8 space-y-3">
            {/* PV & Mana des deux Héros */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-200 block">🌱 Biosphère Alliée</span>
                  <span className="text-[11px] text-sky-300 font-mono">
                    💎 Mana {player.mana}/{player.maxMana}
                    {player.playedLowCostThisTurn ? ' • 🌱 Élan Actif' : ''}
                  </span>
                </div>
                <span className="text-2xl font-black text-emerald-300">
                  ❤️ {player.hp}<span className="text-xs text-emerald-400/70">/{MAX_HP_V2}</span>
                </span>
              </div>

              <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-rose-200 block">🔥 Coalition Extractiviste</span>
                  <span className="text-[11px] text-purple-300 font-mono">
                    💎 Mana {ai.mana}/{ai.maxMana} • 🌀 Exil : {ai.exile.length}
                  </span>
                </div>
                <span className="text-2xl font-black text-rose-300">
                  ❤️ {ai.hp}<span className="text-xs text-rose-400/70">/{MAX_HP_V2}</span>
                </span>
              </div>
            </div>

            {/* Camp Adverse : Anti-Communs + Front */}
            <div className="rounded-xl border border-rose-900/50 bg-slate-950/75 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10.5px] text-rose-300/85">
                <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Plateau Destroyeurs (Communs + Front)
                </span>
                <span>{ai.commonsRow.length} Anti-Commun(s) • {ai.frontRow.length} Unité(s)</span>
              </div>
              <div className="flex flex-wrap gap-2.5 min-h-[124px] items-center">
                {ai.commonsRow.map((com) => (
                  <HoloCard
                    key={com.uid}
                    card={com.card}
                    boardEntity={com}
                    lang={lang}
                    compact
                    onInspect={onInspectCard}
                    onClick={() => onInspectCard && onInspectCard(com.card)}
                  />
                ))}
                {ai.frontRow.map((u) => (
                  <HoloCard
                    key={u.uid}
                    card={u.card}
                    boardEntity={u}
                    effectiveAtk={getEffectiveUnitAtk(u, ai)}
                    lang={lang}
                    compact
                    onInspect={onInspectCard}
                    onClick={() => onInspectCard && onInspectCard(u.card)}
                  />
                ))}
                {ai.commonsRow.length === 0 && ai.frontRow.length === 0 && (
                  <span className="text-xs text-slate-600 italic">Plateau adverse vide</span>
                )}
              </div>
            </div>

            {/* Camp Joueur : Front + Communs */}
            <div className="rounded-xl border border-emerald-900/50 bg-slate-950/75 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10.5px] text-emerald-300/85">
                <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> Plateau Régénérateurs (Front + Communs)
                </span>
                <span>{player.frontRow.length} Unité(s) • {player.commonsRow.length} Commun(s)</span>
              </div>
              <div className="flex flex-wrap gap-2.5 min-h-[124px] items-center">
                {player.frontRow.map((u) => (
                  <HoloCard
                    key={u.uid}
                    card={u.card}
                    boardEntity={u}
                    effectiveAtk={getEffectiveUnitAtk(u, player)}
                    lang={lang}
                    compact
                    onInspect={onInspectCard}
                    onClick={() => onInspectCard && onInspectCard(u.card)}
                  />
                ))}
                {player.commonsRow.map((com) => (
                  <HoloCard
                    key={com.uid}
                    card={com.card}
                    boardEntity={com}
                    lang={lang}
                    compact
                    onInspect={onInspectCard}
                    onClick={() => onInspectCard && onInspectCard(com.card)}
                  />
                ))}
                {player.commonsRow.length === 0 && player.frontRow.length === 0 && (
                  <span className="text-xs text-slate-600 italic">Plateau allié vide</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 : BANC D'ESSAI MONTE CARLO V2.0 (DECKS 30 CARTES, 30 PV, +2 MANA/TOUR) */}
      <section className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              {lang === 'fr'
                ? 'Simulateur Monte-Carlo v2.0 • Decks de 30 Cartes • 30 PV • +2 Mana/Tour'
                : 'Monte-Carlo Simulator v2.0 • 30-Card Decks • 30 HP • +2 Mana/Turn'}
            </span>
            <h3 className="font-serif text-xl font-bold text-white mt-0.5 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              {lang === 'fr'
                ? `Équilibrage Empirique des 6 Archétypes (${simResult.iterations} duels complets)`
                : `Empirical Balance Across All 6 Archetypes (${simResult.iterations} full matches)`}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSimResult(runBalanceSimulation(cards, 360))}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> 360 Duels
            </button>
            <button
              type="button"
              onClick={() => setSimResult(runBalanceSimulation(cards, 1080))}
              className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Simuler 1 080 Duels' : 'Run 1,080 Matches'}
            </button>
          </div>
        </div>
        
        {LAST_1M_REPORT && (
          <div className="rounded-xl bg-gradient-to-r from-emerald-950/70 via-slate-950 to-cyan-950/70 border border-emerald-400/50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-extrabold text-emerald-300 uppercase tracking-wider">
                ✓ Certifié Hors-Ligne : {LAST_1M_REPORT.totalMatches?.toLocaleString('fr-FR')} Matchs Multi-Cœurs ({LAST_1M_REPORT.date})
              </span>
              <p className="text-slate-300 mt-0.5">
                Parité Factions : <strong className="text-emerald-300">{LAST_1M_REPORT.regWinRate}% 🌱</strong> /{' '}
                <strong className="text-rose-300">{LAST_1M_REPORT.desWinRate}% 🔥</strong> • Équité J1/J2 :{' '}
                <strong className="text-sky-300">{LAST_1M_REPORT.p1WinRate}%</strong> /{' '}
                <strong className="text-amber-300">{LAST_1M_REPORT.p2WinRate}%</strong> •{' '}
                <strong className="text-purple-300">{LAST_1M_REPORT.patchedCardsCount}</strong> cartes ajustées.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/40 font-mono text-[11px] text-cyan-200">
              {LAST_1M_REPORT.speedMatchesPerSec?.toLocaleString('fr-FR')} matchs/s
            </span>
          </div>
        )}
        
        {/* 4 KPIs globaux */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-slate-950 border border-emerald-500/30 p-4">
            <p className="text-xs text-slate-400">
              {lang === 'fr' ? 'Parité Factions (🌱 vs 🔥)' : 'Faction Parity (🌱 vs 🔥)'}
            </p>
            <p className="text-2xl font-black text-emerald-300 mt-1">
              {simResult.regWinRate}% <span className="text-sm text-slate-500">/</span>{' '}
              <span className="text-rose-300">{simResult.desWinRate}%</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Catalogue : {simResult.catalogStats?.total} cartes ({simResult.regTotalCards} 🌱 / {simResult.desTotalCards} 🔥)
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-sky-500/30 p-4">
            <p className="text-xs text-slate-400">
              {lang === 'fr' ? 'Équité Initiative (J1 vs J2 + Jeton)' : 'First-Turn Fairness (P1 vs P2 + Token)'}
            </p>
            <p className="text-2xl font-black text-sky-300 mt-1">
              {simResult.p1WinRate}% <span className="text-sm text-slate-500">/</span>{' '}
              <span className="text-amber-300">{simResult.p2WinRate}%</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              J2 démarre à 5 cartes + Jeton d’Équilibre (+1 Mana)
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-amber-500/30 p-4">
            <p className="text-xs text-slate-400">
              {lang === 'fr' ? 'Durée Moyenne & Flux Mana' : 'Average Match Length & Mana Flow'}
            </p>
            <p className="text-2xl font-black text-amber-300 mt-1">
              {simResult.avgRounds} {lang === 'fr' ? 'tours' : 'turns'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {simResult.manaEfficiencyPct}% du Mana converti en actions (Pioche 2/tour)
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-purple-500/30 p-4">
            <p className="text-xs text-slate-400">
              {lang === 'fr' ? 'Impact du Quotidien (1–5 Mana)' : 'Everyday Cards Impact (1–5 Mana)'}
            </p>
            <p className="text-2xl font-black text-purple-300 mt-1">
              {simResult.lowCostPlayedPct}%
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              des cartes jouées en match • {simResult.avgExilesPerGame} Exils / duel
            </p>
          </div>
        </div>

        {/* Matrice des Matchups 3x3 (Decks Officiels de 30 Cartes) */}
        {simResult.matchupMatrix && (
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-300 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-2.5">
                    {lang === 'fr'
                      ? 'Taux Victoire 🌱 (Deck 30) face à 🔥 →'
                      : '🌱 Winrate (30-Card Deck) vs 🔥 →'}
                  </th>
                  {simResult.desDecks.map((dd) => (
                    <th key={dd.id} className="px-4 py-2.5 text-rose-300">
                      {lang === 'en' ? dd.nameEn : dd.nameFr}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/60 text-slate-200">
                {simResult.regDecks.map((rd) => (
                  <tr key={rd.id}>
                    <td className="px-4 py-2.5 font-bold text-emerald-300">
                      {lang === 'en' ? rd.nameEn : rd.nameFr}
                    </td>
                    {simResult.desDecks.map((dd) => {
                      const pct = simResult.matchupMatrix[rd.id]?.[dd.id] ?? 50;
                      const badgeColor =
                        pct >= 55
                          ? 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40'
                          : pct <= 45
                          ? 'text-rose-300 bg-rose-950/60 border-rose-500/40'
                          : 'text-amber-200 bg-amber-950/50 border-amber-500/40';
                      return (
                        <td key={dd.id} className="px-4 py-2.5 font-mono">
                          <span className={`px-2.5 py-0.5 rounded-lg border font-bold ${badgeColor}`}>
                            {pct}%
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Distribution globale des 730+ cartes sur la courbe de Mana 1..10 */}
        {simResult.catalogStats && (
          <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-amber-200">
                {lang === 'fr'
                  ? `Architecture du Catalogue Complet (${simResult.catalogStats.total} Cartes Uniques)`
                  : `Full Catalog Architecture (${simResult.catalogStats.total} Unique Cards)`}
              </span>
              <span className="text-slate-400 font-mono">
                ⚔️ {simResult.catalogStats.byType.unit} Unités • 🏛️ {simResult.catalogStats.byType.common} Communs • ✨{' '}
                {simResult.catalogStats.byType.spell} Sorts • 1–5M : {simResult.catalogStats.lowCostSharePct}%
              </span>
            </div>

            <div className="grid grid-cols-10 gap-2 items-end h-24 pt-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => {
                const cnt = simResult.catalogStats.byCost[m] || 0;
                const h = Math.round((cnt / maxCostCount) * 100);
                return (
                  <div key={m} className="flex flex-col items-center justify-end h-full gap-1">
                    <span className="text-[10px] font-mono text-slate-300">{cnt}</span>
                    <div className="w-full h-14 bg-slate-900 rounded-t border border-slate-800 flex items-end overflow-hidden">
                      <div
                        style={{ height: `${h}%` }}
                        className={`w-full ${
                          m <= 5
                            ? 'bg-gradient-to-t from-emerald-600 to-cyan-400'
                            : 'bg-gradient-to-t from-amber-600 to-amber-300'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-extrabold text-sky-300">{m}M</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}