// src/components/BalanceDemoLab.jsx
import React, { useState, useMemo } from 'react';
import { Play, SkipForward, RotateCcw, BarChart3, Shield, Flame, Sparkles } from 'lucide-react';
import { DEMO_ROUNDS, buildScenarioStateAtStep, runBalanceSimulation } from '../engine/demoScenarios';
import { computeSideScores, COMBAT_ROWS } from '../engine/duelEngine';
import { ROW_META } from '../data/baseDeck';
import HoloCard from './HoloCard';

export default function BalanceDemoLab({ cards, lang = 'fr', onInspectCard }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(DEMO_ROUNDS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [simResult, setSimResult] = useState(() => runBalanceSimulation(cards, 300));

  const scenario = useMemo(
    () => DEMO_ROUNDS.find((s) => s.id === selectedScenarioId) || DEMO_ROUNDS[0],
    [selectedScenarioId]
  );

  const demoState = useMemo(
    () => buildScenarioStateAtStep(cards, scenario, stepIdx),
    [cards, scenario, stepIdx]
  );

  const pScores = useMemo(
    () => computeSideScores(demoState.playerRows, demoState.activeCrises, demoState.playerAuras),
    [demoState]
  );
  const aScores = useMemo(
    () => computeSideScores(demoState.aiRows, demoState.activeCrises, demoState.aiAuras),
    [demoState]
  );

  const currentStepInfo = scenario.steps[stepIdx];
  const currentPlayedCard = cards.find((c) => c.id === currentStepInfo?.cardId);

  return (
    <main className="no-print max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* SECTION 1 : REPLAYS INTERACTIFS DE ROUNDS TYPES */}
      <section className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {lang === 'fr' ? 'Démonstrateur Tactique Pas-à-Pas' : 'Step-by-Step Tactical Walkthrough'}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
              {lang === 'fr'
                ? 'Exemples de Rounds & Vérification des Pouvoirs'
                : 'Sample Rounds & Power Logic Verification'}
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
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  sc.id === selectedScenarioId
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Exemple #{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Description du scénario & Contrôles Pas-à-Pas */}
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
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Début
            </button>
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-200"
            >
              ← Coup préc.
            </button>
            <button
              type="button"
              disabled={stepIdx >= scenario.steps.length - 1}
              onClick={() => setStepIdx((s) => Math.min(scenario.steps.length - 1, s + 1))}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Coup suivant ({stepIdx + 1}/{scenario.steps.length})
            </button>
          </div>
        </div>

        {/* Plateau de Démonstration + Carte jouée à cette étape */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Carte active & explication du coup */}
          <div className="lg:col-span-4 flex flex-col items-center gap-3 rounded-xl bg-slate-950/75 border border-amber-500/25 p-4">
            <div className="w-full flex items-center justify-between text-xs">
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  currentStepInfo?.actor === 'player'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {currentStepInfo?.actor === 'player' ? '🌱 Tour Régénérateurs' : '🔥 Tour Destructeurs'}
              </span>
              <span className="text-slate-400 font-mono">
                Étape {stepIdx + 1} / {scenario.steps.length}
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
              <strong className="text-amber-300 block mb-0.5">Analyse tactique du coup :</strong>
              {currentStepInfo?.commentFr}
            </div>
          </div>

          {/* État du plateau après ce coup */}
          <div className="lg:col-span-8 space-y-3">
            {/* Score comparatif */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-3 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-200">🌱 Alliance Scientifique</span>
                <span className="text-2xl font-black text-emerald-300">{pScores.total}</span>
              </div>
              <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-3 flex items-center justify-between">
                <span className="text-xs font-bold text-rose-200">🔥 Coalition Extractiviste</span>
                <span className="text-2xl font-black text-rose-300">{aScores.total}</span>
              </div>
            </div>

            {/* Lignes Destructeurs */}
            <div className="rounded-xl border border-rose-900/50 bg-slate-950/70 p-2.5 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300/80 px-1">
                Plateau Adverse (Destructeurs)
              </p>
              {COMBAT_ROWS.map((rk) => {
                const rowCards = demoState.aiRows[rk];
                const meta = ROW_META[rk];
                const isCrisis = demoState.activeCrises[rk] && !aScores.rowShielded[rk];
                return (
                  <div
                    key={`demo-ai-${rk}`}
                    className={`rounded-lg border px-2.5 py-1.5 flex items-center gap-2.5 min-h-[72px] ${
                      isCrisis ? 'bg-rose-950/45 border-rose-500/60' : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="w-24 shrink-0 border-r border-slate-800 pr-2">
                      <span className="text-sm font-black text-rose-300">{aScores.rowTotals[rk]}</span>
                      <p className="text-[10px] text-slate-400 truncate">{meta.short}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rowCards.map((c, idx) => (
                        <HoloCard
                          key={c.uid}
                          card={c}
                          lang={lang}
                          compact
                          effectivePower={aScores.unitEffectivePowers[`${c.uid}-${idx}`]}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Lignes Régénérateurs */}
            <div className="rounded-xl border border-emerald-900/50 bg-slate-950/70 p-2.5 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/80 px-1">
                Votre Plateau (Régénérateurs)
              </p>
              {COMBAT_ROWS.map((rk) => {
                const rowCards = demoState.playerRows[rk];
                const meta = ROW_META[rk];
                const shielded = pScores.rowShielded[rk];
                const isCrisis = demoState.activeCrises[rk] && !shielded;
                return (
                  <div
                    key={`demo-pl-${rk}`}
                    className={`rounded-lg border px-2.5 py-1.5 flex items-center gap-2.5 min-h-[72px] ${
                      isCrisis
                        ? 'bg-rose-950/45 border-rose-500/60'
                        : shielded
                        ? 'bg-cyan-950/30 border-cyan-400/50'
                        : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="w-24 shrink-0 border-r border-slate-800 pr-2">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-black text-emerald-300">{pScores.rowTotals[rk]}</span>
                        {shielded && <Shield className="w-3.5 h-3.5 text-cyan-300" title="Bouclier Actif" />}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">{meta.short}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rowCards.map((c, idx) => (
                        <HoloCard
                          key={c.uid}
                          card={c}
                          lang={lang}
                          compact
                          effectivePower={pScores.unitEffectivePowers[`${c.uid}-${idx}`]}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 : SIMULATEUR MONTE-CARLO D'ÉQUILIBRAGE & VARIANCE DES SORTS */}
      <section className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              Banc d’Essai Statistique & Monte-Carlo
            </span>
            <h3 className="font-serif text-xl font-bold text-white mt-0.5 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              Balance des Factions & Variance entre les Sorts ({simResult.iterations} duels simulés)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setSimResult(runBalanceSimulation(cards, 1000))}
            className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Lancer 1 000 Duels Monte-Carlo
          </button>
        </div>

        {/* KPIs Winrate & Pool Symmetry */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-slate-950 border border-emerald-500/30 p-4">
            <p className="text-xs text-slate-400">Taux de victoire Régénérateurs</p>
            <p className="text-2xl font-black text-emerald-300 mt-1">{simResult.regWinRate} %</p>
            <p className="text-[11px] text-slate-400 mt-1">
              {simResult.regTotalCards} cartes • Force moy. {simResult.regAvgUnitPower} • {simResult.regSpells} sorts
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-rose-500/30 p-4">
            <p className="text-xs text-slate-400">Taux de victoire Destructeurs</p>
            <p className="text-2xl font-black text-rose-300 mt-1">{simResult.desWinRate} %</p>
            <p className="text-[11px] text-slate-400 mt-1">
              {simResult.desTotalCards} cartes • Force moy. {simResult.desAvgUnitPower} • {simResult.desSpells} sorts
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-amber-500/30 p-4">
            <p className="text-xs text-slate-400">Impact moyen Sorts de Crise (Swing)</p>
            <p className="text-2xl font-black text-amber-300 mt-1">
              {simResult.swings.crisis.mean > 0 ? `+${simResult.swings.crisis.mean}` : simResult.swings.crisis.mean} pts
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Écart-type (σ) : ±{simResult.swings.crisis.stdDev} • Max : +{simResult.swings.crisis.max} pts
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 border border-purple-500/30 p-4">
            <p className="text-xs text-slate-400">Impact moyen Purification / Lucidité</p>
            <p className="text-2xl font-black text-purple-300 mt-1">
              {simResult.swings.purify.mean > 0 ? `+${simResult.swings.purify.mean}` : simResult.swings.purify.mean} pts
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Écart-type (σ) : ±{simResult.swings.purify.stdDev} • Second Principe : +{simResult.swings.scorch.mean} pts
            </p>
          </div>
        </div>

        {/* Tableau de variance comparée des Sorts & Pouvoirs */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-300 uppercase text-[10px]">
              <tr>
                <th className="px-4 py-2.5">Famille de Pouvoir / Sort</th>
                <th className="px-4 py-2.5">Gain Net Moyen (Swing)</th>
                <th className="px-4 py-2.5">Écart-Type (σ Variance)</th>
                <th className="px-4 py-2.5">Pic observé</th>
                <th className="px-4 py-2.5">Diagnostic d’Équilibrage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60 text-slate-200">
              <tr>
                <td className="px-4 py-2.5 font-bold text-rose-300 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" /> Sorts de Crise Planétaire
                </td>
                <td className="px-4 py-2.5 font-mono">
                  {simResult.swings.crisis.mean > 0 ? `+${simResult.swings.crisis.mean}` : simResult.swings.crisis.mean} pts
                </td>
                <td className="px-4 py-2.5 font-mono">±{simResult.swings.crisis.stdDev} pts</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.crisis.max} pts</td>
                <td className="px-4 py-2.5 text-slate-300">
                  Haute variance symétrique : dévastateur sur ligne non-protégée, neutralisé par <code>shield_row</code>.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Sorts & Héros de Lucidité / Purification
                </td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.purify.mean} pts</td>
                <td className="px-4 py-2.5 font-mono">±{simResult.swings.purify.stdDev} pts</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.purify.max} pts</td>
                <td className="px-4 py-2.5 text-slate-300">
                  Contre-sort de stabilisation : valeur plancher garantie grâce au bonus <strong>+2 Biosphère</strong>.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-amber-300">⚖️ Second Principe / Rupture (Scorch ≥ 9)</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.scorch.mean} pts</td>
                <td className="px-4 py-2.5 font-mono">±{simResult.swings.scorch.stdDev} pts</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.scorch.max} pts</td>
                <td className="px-4 py-2.5 text-slate-300">
                  Régulateur anti-snowball : punit directement les combos d’Intrication (+5) non-Héros.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold text-cyan-300">🔗 Intrication Quantique / Effet Rebond (+5)</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.quantum.mean} pts</td>
                <td className="px-4 py-2.5 font-mono">±{simResult.swings.quantum.stdDev} pts</td>
                <td className="px-4 py-2.5 font-mono">+{simResult.swings.quantum.max} pts</td>
                <td className="px-4 py-2.5 text-slate-300">
                  Moteur de tempo principal des deux camps (13 à 15 pts pour 1 carte si duo présent, mais expose à Carnot).
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* MATRICE D'ALIGNEMENT PAR LIGNE ET PAR TYPE DE POUVOIR */}
        {simResult.rowBreakdown && (
          <div className="overflow-x-auto rounded-xl border border-slate-800 mt-4">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-300 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-2.5">Ligne / Domaine</th>
                  <th className="px-4 py-2.5">Effectif (🌱 vs 🔥)</th>
                  <th className="px-4 py-2.5">Force Moy. (🌱 vs 🔥)</th>
                  <th className="px-4 py-2.5">Héros 🛡️ (🌱 vs 🔥)</th>
                  <th className="px-4 py-2.5">Boucliers 🧭 (🌱 vs 🔥)</th>
                  <th className="px-4 py-2.5">Pioche 🔭 (🌱 vs 🔥)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/60 text-slate-200 font-mono">
                {simResult.rowBreakdown.map((rb) => (
                  <tr key={rb.row}>
                    <td className="px-4 py-2 font-sans font-bold text-amber-200">
                      {ROW_META[rb.row]?.label || rb.row}
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-emerald-300">{rb.regCount}</span> vs{' '}
                      <span className="text-rose-300">{rb.desCount}</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-emerald-300">{rb.regAvg}</span> vs{' '}
                      <span className="text-rose-300">{rb.desAvg}</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-emerald-300">{rb.regHeroes}</span> vs{' '}
                      <span className="text-rose-300">{rb.desHeroes}</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-emerald-300">{rb.regShields}</span> vs{' '}
                      <span className="text-rose-300">{rb.desShields}</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-emerald-300">{rb.regDraws}</span> vs{' '}
                      <span className="text-rose-300">{rb.desDraws}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}