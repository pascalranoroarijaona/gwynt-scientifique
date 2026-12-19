#!/usr/bin/env node
/**
 * Synchroniseur automatique des compteurs de cartes dans README.md et docs/
 * =========================================================================
 * Lit directement ALL_V2_CARDS via jiti et met à jour les balises HTML invisibles
 * dans README.md et docs/game_design_document_rules.md avant un commit Git.
 *
 * Usage :
 *   node scripts/sync_doc_counts.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function replaceBetweenMarkers(content, markerName, replacement) {
  const pattern = new RegExp(
    `(<!--\\s*${markerName}:START\\s*-->)[\\s\\S]*?(<!--\\s*${markerName}:END\\s*-->)`,
    'g'
  );
  return content.replace(pattern, `$1\n${replacement}\n$2`);
}

function replaceInlineToken(content, tokenName, value) {
  const pattern = new RegExp(
    `(<!--\\s*${tokenName}\\s*-->)[\\s\\S]*?(<!--\\s*\\/${tokenName}\\s*-->)`,
    'g'
  );
  return content.replace(pattern, `$1${value}$2`);
}

function main() {
  const require = createRequire(import.meta.url);
  const jitiPkg = require('jiti');
  const createJiti = jitiPkg.createJiti || jitiPkg.default || jitiPkg;
  const jiti = createJiti(import.meta.url, { interopDefault: true });

  const { ALL_V2_CARDS, getV2CatalogStats } = jiti('../src/data/v2CardAdapter.js');
  const stats = getV2CatalogStats(ALL_V2_CARDS);

  const everydayCount = ALL_V2_CARDS.filter((c) => c.expansion === 'v2_everyday_commons_380').length;
  const symmetricCount = ALL_V2_CARDS.filter((c) => c.expansion === 'v2_symmetric_pairs').length;
  const symmetricPairs = Math.floor(symmetricCount / 2);
  const legacyCount = stats.total - everydayCount - symmetricCount;

  const unitsLow = ALL_V2_CARDS.filter((c) => c.v2Type === 'unit' && (c.manaCost || 1) <= 3).length;
  const unitsMid = ALL_V2_CARDS.filter((c) => c.v2Type === 'unit' && (c.manaCost || 1) >= 4 && (c.manaCost || 1) <= 6).length;
  const unitsHigh = ALL_V2_CARDS.filter((c) => c.v2Type === 'unit' && (c.manaCost || 1) >= 7).length;

  // 1. Mise à jour de README.md
  const readmePath = path.join(ROOT_DIR, 'README.md');
  if (fs.existsSync(readmePath)) {
    let readme = fs.readFileSync(readmePath, 'utf-8');
    readme = replaceInlineToken(readme, 'AUTO-TOTAL', String(stats.total));

    const readmeStatsBlock = [
      `* **Catalogue actif certifié : ${stats.total} cartes uniques bilingues (FR / EN)** — **${stats.byFaction.regenerators} 🌱 Régénérateurs** vs **${stats.byFaction.destroyers} 🔥 Destroyeurs** :`,
      `  * **Répartition tactique :** **${stats.byType.unit} Unités** (Ligne de Front) • **${stats.byType.common} Communs & Anti-Communs** (2e ligne) • **${stats.byType.spell} Sorts** (**${stats.lowCostSharePct} %** entre 1 et 5 Mana).`,
      `  * **Sources du pool :** **${everydayCount}** cartes Quotidien & Communs (\`everyday_commons_380.js\`) + **${legacyCount}** cartes Scientifiques historiques & Boss (\`baseDeck.js\`, \`expansion_300_cards.js\`, \`destroyers_15_bosses.js\`) + **${symmetricCount}** cartes issues de l'Usine à Paires Symétriques (**${symmetricPairs} paires** dans \`symmetricPairs.js\`).`
    ].join('\n');

    readme = replaceBetweenMarkers(readme, 'AUTO-CATALOG-STATS', readmeStatsBlock);
    fs.writeFileSync(readmePath, readme, 'utf-8');
  }

  // 2. Mise à jour de docs/game_design_document_rules.md
  const gddPath = path.join(ROOT_DIR, 'docs', 'game_design_document_rules.md');
  if (fs.existsSync(gddPath)) {
    let gdd = fs.readFileSync(gddPath, 'utf-8');
    gdd = replaceInlineToken(gdd, 'AUTO-TOTAL', String(stats.total));

    const gddTableBlock = [
      `| Catégorie | Volume Exact | Coût Mana | Rôle & Identité Visuelle |`,
      `| :--- | :---: | :---: | :--- |`,
      `| **Citoyens & Gestes du Quotidien (Unités)** | **${unitsLow} cartes** | 1 – 3 Mana | Vie concrète, *Élan Quotidien*, *Initiative*, *Gardien* léger |`,
      `| **Communs & Anti-Communs (2e Ligne)** | **${stats.byType.common} cartes** | 1 – 5 Mana | Permanents à Durabilité : soins, pioche, réductions de coût, auras |`,
      `| **Sorts & Événements** | **${stats.byType.spell} cartes** | 1 – 6 Mana | Pioche, *Exil / Retrait du jeu*, soins, retournements de plateau |`,
      `| **Chercheurs, Ingénieurs & Machines (Unités)** | **${unitsMid} cartes** | 4 – 6 Mana | Cœur tactique du mid-game, synergies de limites planétaires |`,
      `| **Légendes Scientifiques, Mythiques (21) & Boss** | **${unitsHigh} cartes** | 7 – 10 Mana | Prix Nobel, Médailles Fields, Barrau, Connes, Rovelli, Nash (21), Moloch (21) |`,
      `| **TOTAL DYNAMIQUE (${stats.byFaction.regenerators} 🌱 / ${stats.byFaction.destroyers} 🔥)** | **${stats.total} cartes** | **1 – 10 Mana** | **Dont ${symmetricCount} cartes en Paires Symétriques (${symmetricPairs} paires) • ${stats.lowCostSharePct} % en 1–5M** |`
    ].join('\n');

    gdd = replaceBetweenMarkers(gdd, 'AUTO-GDD-CATALOG', gddTableBlock);
    fs.writeFileSync(gddPath, gdd, 'utf-8');
  }

  console.log(
    `[sync_doc_counts] Docs synchronisées : ${stats.total} cartes (${stats.byFaction.regenerators} 🌱 / ${stats.byFaction.destroyers} 🔥 | ${symmetricPairs} paires symétriques).`
  );
}

main();