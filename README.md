# 🌍 Noosphère Scientifique — *L'Âge des Communs*
![Noosphère Scientifique](NoosphereScientifique.jpeg)
**Jeu de Cartes Stratégique à Construire (TCG Web React / Vite / Tailwind v4)** mêlant actions concrètes et ludiques du quotidien (1 à 5 Mana), infrastructures coopératives (**Ligne des Communs**), satire de l'absurdité consumériste et grandes figures scientifiques (Prix Nobel, Médailles Fields, Pionniers de l'écologie et des Limites Planétaires).


---

## ✨ Nouveautés Majeures de la v0.2

<!-- AUTO-CATALOG-STATS:START -->
* **Catalogue actif certifié : 738 cartes uniques bilingues (FR / EN)** — **364 🌱 Régénérateurs** vs **374 🔥 Destroyeurs** :
  * **Répartition tactique :** **443 Unités** (Ligne de Front) • **149 Communs & Anti-Communs** (2e ligne) • **146 Sorts** (**82.9 %** entre 1 et 5 Mana).
  * **Sources du pool :** **380** cartes Quotidien & Communs (`everyday_commons_380.js`) + **352** cartes Scientifiques historiques & Boss (`baseDeck.js`, `expansion_300_cards.js`, `destroyers_15_bosses.js`) + **6** cartes issues de l'Usine à Paires Symétriques (**3 paires** dans `symmetricPairs.js`).
<!-- AUTO-CATALOG-STATS:END -->
* **Économie Énergétique Rapide (+2 Mana / tour & Pioche 2 / tour) :**
  * Progression `2 → 4 → 6 → 8 → 10 Mana` couplée à une pioche de **2 cartes par tour** dès le Tour 2 pour enchaîner combos citoyens et scientifiques sans temps mort.
  * **Compensation Asymétrique J1 / J2 calibrée pour +2 Mana/tour :** Le Joueur 1 (initiative) démarre à **4 cartes** sans piocher au Tour 1 ; le Joueur 2 démarre à **5 cartes**, pioche **1 carte dès son Tour 1** et reçoit **2 Jetons d'Équilibre** (*+1 Mana temporaire, max 1 utilisable par tour*) pour débloquer deux paliers impairs (`3M`, `5M`...).
  * **Garde-Fous Anti-Snowball :** Les auras cumulées de la Ligne des Communs sont plafonnées à **`+2 ATK`** maximum et **`-2 Mana`** maximum sur les cartes coûtant `5+ Mana` (plancher `1 Mana`).
* **Usine Automatisée de Paires Symétriques (`1 Régénérateur ↔ 1 Destroyeur`) :**
  * `scripts/add_symmetric_card.py` permet d'ajouter un scientifique (ex. *Aurélien Barrau, Alain Connes, Carlo Rovelli*) ou un verrou systémique Destroyeur en une commande : scraping **Wikipédia (FR/EN)** + téléchargement de portraits de référence **Wikimedia Commons** (`scripts/ref_photos_cache/`), génération automatique de la **carte miroir du camp opposé au même coût en Mana** (0 individu ciblé côté Destroyeurs), synthèse bilingue via `google-genai` (ou mode déterministe hors-ligne) et synchronisation automatique des compteurs de la documentation.
* **Pipeline d'Équilibrage Multi-Cœurs (1 000 000+ de Matchs & Bayes Empirique) :**
  * Le moteur Node.js `scripts/rebalance_1m.mjs` (`worker_threads`) simule **500 000 duels Championnat** (matrice 3×3 des 6 archétypes) + **500 000 duels Open-Meta** (échantillonnage stratifié des **732 cartes**), estime le taux de victoire Bayésien empirique de chaque carte, sanctuarise le total `21` des cartes Mythiques (*John Nash 10/11* et *Piège de Moloch 11/10*), et génère le patch certifié `src/data/balanceOverrides.js`.
* **Codex Formel des Règles Intégrales (`OfficialRulebook.jsx`) :**
  * Spécification déterministe complète (machine à états finis, 14 micro-étapes de résolution d'une carte, priorités de combat, théorème de terminaison par Fatigue quadratique, conditions exactes de Victoire, Défaite et Match Nul).
* **Decks Construits de 30 Cartes & Courbe de Mana Interactive :**
  * Atelier complet **Deck 30** avec histogramme 1–10 Mana en direct, auto-complétion sur courbe optimale, 6 archétypes préconstruits et sauvegarde locale / JSON.
* **Combat Direct (30 PV) sur 2 Lignes Spatiales par Camp :**
  * **Ligne de Front (max 6 Unités)** + **Ligne des Communs (max 3 Permanents à Durabilité)** protégée par vos **Gardiens**.
  * **8 Mots-clés tactiques :** *Initiative, Urgence, Gardien, Bouclier, Exil (Retrait du jeu), Recyclage, Élan Quotidien, Externalité*.

---

## 🚀 Démarrage Rapide & Simulation Monte Carlo

```bash
# 1. (Optionnel) Régénérer les 380 nouvelles cartes FR/EN
python scripts/generate_v2_expansion_380.py

# 2. Ajouter une nouvelle paire symétrique (Scientifique -> Destroyeur miroir auto + photos Commons + màj docs)
python scripts/add_symmetric_card.py --name "Serge Haroche" --desc "Physicien Nobel optique quantique cavités photoniques" --side regenerators --mana 7 --embed-photo

# (Sens inverse : Verrou Destroyeur -> Scientifique/Commun Régénérateur miroir auto)
python scripts/add_symmetric_card.py --name "Batteries Collées Irréparables" --desc "Obsolescence matérielle des smartphones scellés" --side destroyers --mana 3 --embed-photo

# (Hydrater les photos Wikimedia Commons des cartes déjà présentes dans symmetricPairs.js)
python scripts/add_symmetric_card.py --fetch-existing-refs --embed-photo

# 3. Synchroniser manuellement les compteurs dynamiques dans README.md et docs/
node scripts/sync_doc_counts.mjs

# 4. Auto-équilibrer le catalogue et certifier sur 1 000 000 de matchs (Node multi-cœurs)
node scripts/rebalance_1m.mjs --tune --matches 1000000 --apply

# 5. Lancer l'application Web en développement ou compiler pour GitHub Pages
npm install
npm run dev
npm run build
```

---

## 📁 Architecture Clé (`src/`, `docs/` & `scripts/`)

```markdown
* `src/data/v2CardAdapter.js` — Catalogue unifié (738 cartes) fusionnant cartes historiques, extension Quotidien et Paires Symétriques.
* `src/data/symmetricPairs.js & _en.js` — Registre bilingue des paires symétriques (1 🌱 ↔ 1 🔥).
* `src/data/everyday_commons_380.js & _en.js` — Les 380 cartes Quotidien (1–5M), Communs et Sorts.
* `src/data/balanceOverrides.js` — Paramètres moteur J1/J2, correctifs par carte & certificat 1M+ matchs.
* `src/data/starterDecks30.js` — 6 Decks officiels de 30 cartes + validateur & auto-builder sur courbe de Mana.
* `src/engine/duelEngine.js` — Automate déterministe TCG v2.0 (30 PV, +2 Mana/tour, Pioche 2, 2 lignes, IA pas-à-pas).
* `src/components/DeckBuilder30.jsx` — Constructeur de Deck 30 cartes & histogramme de Mana.
* `src/components/DuelArena.jsx` — Arène interactive à 2 lignes, ciblage direct et visionneuse Archives / Exil.
* `src/components/BalanceDemoLab.jsx` — Replays tactiques v2.0, certificat 1M+ matchs & Banc Monte Carlo navigateur.
* `src/components/OfficialRulebook.jsx` — Codex formel interactif et exhaustif des règles intégrales (FR / EN).
* `docs/game_design_document_rules.md` — Game Design Document officiel auto-synchronisé.
* `scripts/add_symmetric_card.py` — Usine CLI (Wikipédia + Wikimedia Commons + création miroir 1 ↔ 1).
* `scripts/sync_doc_counts.mjs` — Synchroniseur automatique des compteurs de cartes dans README.md et docs/.
* `scripts/rebalance_1m.mjs` — Simulateur & auto-équilibreur multi-cœurs Node.js (1 000 000+ de matchs).
```

---

## Check-list finale en 3 commandes sur ton PC

Dans ton terminal `(base)` à la racine de `C:\Users\Pascal\OneDrive\Desktop\Projects\noosphere-scientifique` :

1. `python scripts/generate_v2_expansion_380.py` *(vérifie que `src/data/everyday_commons_380.js` et `_en.js` sont bien générés)*
2. `python scripts/monte_carlo_balance.py` *(vérifie la matrice Monte Carlo sur 11 200 duels)*
3. `npm run dev` *(ouvre l'appli, teste l'onglet **Deck 30**, lance un **Duel (30 PV)** et un **Booster** !)*

```
