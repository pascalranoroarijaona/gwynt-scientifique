# 🌍 Noosphère Scientifique v2.0 — *L'Âge des Communs*

**Jeu de Cartes Stratégique à Construire (TCG Web React / Vite / Tailwind v4)** mêlant actions concrètes et ludiques du quotidien (1 à 5 Mana), infrastructures coopératives (**Ligne des Communs**), satire de l'absurdité consumériste et grandes figures scientifiques (Prix Nobel, Médailles Fields, Pionniers de l'écologie et des Limites Planétaires).

---

## ✨ Nouveautés Majeures de la v2.0

* **730+ Cartes Bilingues (FR / EN) :**
  * **380 nouvelles cartes** du quotidien, des Communs et Sorts (`everyday_commons_380.js`) : *Planter un Pommier Franc, Aider sa Voisine (Vélo), Poulailler Partagé, Repair Café, AMAP, Open-Source Lab* face à *Livraison Drone pour un Stylo, Tondeuse Thermique Dimanche 7h, SUV sur Piste Cyclable, Obsolescence Programmée, Ferme à Clics*...
  * **350 cartes historiques & systémiques** intégralement converties au format TCG v2.0 avec leurs illustrations Base64 et biographies (*Marie Curie, Sadi Carnot, Alexandre Grothendieck, Cédric Villani, Valérie Masson-Delmotte, Esther Duflo, John Nash 10/11 = 21, Piège de Moloch 11/10 = 21*).
* **Économie Énergétique Rapide (+2 Mana / tour & Pioche 2 / tour) :**
  * Progression `2 → 4 → 6 → 8 → 10 Mana` couplée à une pioche de **2 cartes par tour** dès le Tour 2 pour enchaîner combos citoyens et scientifiques sans temps mort.
  * **Jeton d'Équilibre (+1 Mana)** et 5e carte de départ pour le Joueur 2 (équité J1/J2 vérifiée à ~50/50 par simulation Monte Carlo).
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

# 2. Lancer le simulateur Monte Carlo Python (11 200 duels en ~1.5s)
python scripts/monte_carlo_balance.py

# 3. Lancer l'application Web en développement
npm install
npm run dev

# 4. Compiler pour la production / GitHub Pages
npm run build

```

---

## 📁 Architecture Clé (`src/` & `scripts/`)

```bash
* `src/data/everyday_commons_380.js` & `_en.js` — Les 380 nouvelles cartes (Quotidien 1–5M, Communs, Sorts).
* `src/data/v2CardAdapter.js` — Pont unifié (730+ cartes) préservant 100 % des portraits Base64 et biographies.
* `src/data/starterDecks30.js` — 6 Decks officiels de 30 cartes + validateur & auto-builder sur courbe de Mana.
* `src/engine/duelEngine.js` — Moteur TCG v2.0 pur (30 PV, +2 Mana/tour, Pioche 2, 2 lignes, ciblage, IA pas-à-pas).
* `src/components/DeckBuilder30.jsx` — Constructeur de Deck 30 cartes & histogramme de Mana.
* `src/components/DuelArena.jsx` — Arène interactive à 2 lignes, ciblage direct et visionneuse Archives / Exil.
* `src/components/BalanceDemoLab.jsx` — Replays tactiques v2.0 & Banc Monte Carlo navigateur.
* `scripts/monte_carlo_balance.py` — Banc d'équilibrage statistique autonome en Python.

```

---

## Check-list finale en 3 commandes sur ton PC

Dans ton terminal `(base)` à la racine de `C:\Users\Pascal\OneDrive\Desktop\Projects\gwynt-scientifique` :

1. `python scripts/generate_v2_expansion_380.py` *(vérifie que `src/data/everyday_commons_380.js` et `_en.js` sont bien générés)*
2. `python scripts/monte_carlo_balance.py` *(vérifie la matrice Monte Carlo sur 11 200 duels)*
3. `npm run dev` *(ouvre l'appli, teste l'onglet **Deck 30**, lance un **Duel (30 PV)** et un **Booster** !)*

```