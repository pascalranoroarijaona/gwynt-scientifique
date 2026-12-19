# NOOSPHÈRE SCIENTIFIQUE — Game Design Document & Règles Officielles (v2.0)
* Sous-titre : **L'Âge des Communs — Du Geste Quotidien aux Limites Planétaires**
* Format : Jeu de Cartes Stratégique à Construire (TCG Duel 1v1)
* Inspiration mécanique : *Magic: The Gathering* & *Hearthstone*, accélérés par une rampe énergétique à **+2 Mana/tour** et une **Ligne des Communs**.

---

## 1. Philosophie de Design : Du Solennel au Quotidien Vivant

La version 2.0 transforme Noosphère Scientifique en un duel dynamique, lisible en 30 secondes mais riche en combos, où **les gestes concrets et ludiques du quotidien (1 à 5 Mana)** préparent le terrain aux **grands scientifiques, infrastructures et machines planétaires (6 à 10 Mana)**.

* **Camp des Régénérateurs (Noosphère & Vivant) :** Citoyens engagés, entraide de quartier (*planter un arbre fruitier, courses au marché local, aider sa voisine à réparer son vélo, poulailler partagé*), Communs coopératifs (*Repair Café, AMAP, Open-Source Lab, Serre Cogénérative*), et figures scientifiques historiques (*Marie Curie, Sadi Carnot, Alexandre Grothendieck, Cédric Villani, Valérie Masson-Delmotte, Esther Duflo, John Nash...*).
* **Camp des Destroyeurs (Extractivisme & Court-Termisme) :** Satire mordante de l'absurdité consumériste (*livraison express par drone pour un stylo, SUV de 3 tonnes garé sur la piste cyclable, tondeuse thermique le dimanche à 7h, clim fenêtre ouverte, scrolling infini à 3h du matin*), Anti-Communs prédateurs (*Obsolescence Programmée, Ferme à Clics, Paradis Fiscal, Lobby Fossile*) et méga-machines extractives.

---

## 2. Construction de Deck (30 Cartes) & Courbe de Mana

Chaque joueur construit un **Deck de 30 cartes** affilié à un camp (Régénérateurs ou Destroyeurs, plus les cartes Neutres/Communes) :
* **Limite d'exemplaires :** Maximum **2 exemplaires** d'une même carte Commune, Inhabituelle ou Rare ; maximum **1 exemplaire** par carte **Légendaire** (Scientifique historique nommé ou Boss Planétaire).
* **Courbe de Mana recommandée (pour 30 cartes) :**
  * **1 Mana (6 cartes)** — *Gestes réflexes & micro-sorts*
  * **2 Mana (7 cartes)** — *Entraide locale, outils & premiers Communs*
  * **3 Mana (6 cartes)** — *Collectifs de quartier, machines légères & audits*
  * **4 Mana (4 cartes)** — *Infrastructures, coopératives & cadres*
  * **5 Mana (3 cartes)** — *Chercheurs de terrain & unités lourdes*
  * **6–7 Mana (2 cartes)** — *Grands laboratoires & complexes industriels*
  * **8–10 Mana (2 cartes)** — *Prix Nobel, Médailles Fields & Léviathans planétaires*

> **85 % des cartes d'un deck équilibré coûtent entre 1 et 5 Mana**, garantissant plusieurs actions amusantes et combinables à chaque tour.

---

## 3. Anatomie du Plateau & des Zones de Jeu

Chaque joueur dispose de **30 Points de Vie (PV — Intégrité Biosphérique)** et de quatre zones :

1. **Ligne de Front (max 6 Unités) :** Accueille les Citoyens, Scientifiques, Machines et Boss. Chaque unité possède une **Attaque (`ATK`)** et des **Points de Vie (`PV`)**.
2. **Ligne des Communs (max 3 Permanents) :** Accueille les infrastructures sociales, écologiques ou industrielles. Un Commun possède `0 ATK`, une **Durabilité** (points de structure) et un **effet continu ou périodique**.
   * *Interaction spatiale clé :* Tant qu'un joueur ne contrôle aucun **Gardien** sur sa Ligne de Front, les unités adverses peuvent attaquer directement un Commun pour réduire sa Durabilité et le détruire !
3. **Deck (Pioche — 30 cartes) & Main (max 9 cartes) :** Si un joueur doit piocher alors qu'il a déjà 9 cartes en main, la carte piochée est perdue (dissipée).
4. **Archives (Défausse) vs Zone d'Exil (Retrait du jeu) :**
   * Les cartes détruites ou les sorts résolus vont aux **Archives** (où certaines cartes à **Recyclage** peuvent les récupérer).
   * Les cartes frappées par **Retrait du jeu (Exil)** sont définitivement retirées de la partie (dissipation entropique irréversible).

---

## 4. Déroulement d'une Partie & Économie (+2 Mana / tour)

### Mise en place & Mulligan
* **Joueur 1 (Initiative du duel) :** Pioche **4 cartes** (peut remplacer une fois tout ou partie de sa main). Au Tour 1 uniquement, il ne pioche qu'**1 carte**.
* **Joueur 2 (Réponse) :** Pioche **5 cartes** + reçoit le **Jeton d'Équilibre** (*Sort à 0 Mana : gagnez +1 Mana temporaire ce tour-ci, retiré du jeu après usage*).

### Structure d'un Tour
1. **Phase d'Énergie (+2 Mana) :** Votre maximum de Mana augmente de **+2** jusqu'au plafond de **10 Mana** (`Tour 1 = 2`, `Tour 2 = 4`, `Tour 3 = 6`, `Tour 4 = 8`, `Tour 5+ = 10`), puis tous vos cristaux de Mana se rechargent.
2. **Phase de Pioche (2 cartes) :** Piochez **2 cartes** (sauf au Tour 1 où l'on pioche 1 carte).
   * *Fatigue Thermodynamique :* Si votre Deck est vide, chaque tentative de pioche vous inflige `1, puis 2, puis 3...` dégâts croissants.
3. **Phase Principale & Combats (ordre libre) :** Tant que vous avez du Mana ou des unités prêtes, vous pouvez dans n'importe quel ordre :
   * **Invoquer une Unité** sur la Ligne de Front (elle arrive en *préparation* et ne pourra attaquer qu'au tour suivant, sauf si elle possède **Urgence**).
   * **Déployer un Commun** sur la Ligne des Communs (son aura s'active immédiatement).
   * **Lancer un Sort** (effet immédiat, puis envoyé aux Archives).
   * **Attaquer avec une Unité prête** (une attaque par tour et par unité) :
     * Cibles valides : une **Unité adverse**, un **Commun adverse**, ou le **Héros adverse (30 PV)**.
     * Si l'adversaire possède au moins une unité avec **Gardien** sur sa Ligne de Front, vous devez obligatoirement cibler un **Gardien**.
     * *Résolution du combat entre deux unités :* Elles s'infligent simultanément des dégâts égaux à leur `ATK` (sauf si l'attaquant possède **Initiative**, auquel cas il frappe en premier !). Contre un Héros ou un Commun (`0 ATK`), l'attaquant ne subit pas de riposte.
4. **Phase de Fin de Tour :** Déclenchez les effets de *Fin de tour* (soins des Communs, régénération, obsolescence ; les Communs temporaires perdent 1 Durabilité s'il y a lieu), puis passez la main.

### Condition de Victoire
Le premier joueur qui réduit les **30 PV** du Héros adverse à **0** remporte immédiatement la partie.

---

## 5. Lexique des 9 Mots-Clés Tactiques

1. **Initiative** : Lorsqu'elle attaque une unité, cette carte inflige ses dégâts **avant** la riposte adverse. Si le défenseur est détruit, l'unité avec *Initiative* ne subit aucun dégât !
2. **Urgence** : Peut attaquer une **Unité** ou un **Commun** adverse dès le tour où elle entre en jeu (ne peut pas cibler le Héros adverse à son premier tour).
3. **Gardien** : Protège votre Héros et votre Ligne des Communs. Les attaques ennemies doivent cibler vos *Gardiens* en priorité.
4. **Bouclier** : Ignore complètement la première source de dégâts (> 0) subie, puis le Bouclier se brise.
5. **Pioche (X)** : Vous fait piocher immédiatement `X` carte(s).
6. **Exil (Retrait du jeu)** : Retire définitivement la carte ciblée de la partie (contourne les effets de destruction et empêche tout *Recyclage*).
7. **Recyclage (≤ X)** : Récupère dans vos Archives une carte de coût inférieur ou égal à `X` Mana et la renvoie dans votre main.
8. **Élan Quotidien** : Effet bonus déclenché si vous avez déjà joué une carte de coût **1 ou 2 Mana** durant ce tour (récompense l'alliance entre petits gestes citoyens et recherche scientifique).
9. **Externalité (X)** *(Mécanique Destroyeur)* : Confère une puissance brute supérieure à la courbe normale au prix d'un coût collatéral immédiat (`X` dégâts infligés à votre propre biosphère ou `X` carte(s) de votre deck exilée(s)).

---

## 6. Architecture du Catalogue (<!-- AUTO-TOTAL -->738<!-- /AUTO-TOTAL --> Cartes — Synchronisé Dynamiquement)

<!-- AUTO-GDD-CATALOG:START -->
| Catégorie | Volume Exact | Coût Mana | Rôle & Identité Visuelle |
| :--- | :---: | :---: | :--- |
| **Citoyens & Gestes du Quotidien (Unités)** | **234 cartes** | 1 – 3 Mana | Vie concrète, *Élan Quotidien*, *Initiative*, *Gardien* léger |
| **Communs & Anti-Communs (2e Ligne)** | **149 cartes** | 1 – 5 Mana | Permanents à Durabilité : soins, pioche, réductions de coût, auras |
| **Sorts & Événements** | **146 cartes** | 1 – 6 Mana | Pioche, *Exil / Retrait du jeu*, soins, retournements de plateau |
| **Chercheurs, Ingénieurs & Machines (Unités)** | **142 cartes** | 4 – 6 Mana | Cœur tactique du mid-game, synergies de limites planétaires |
| **Légendes Scientifiques, Mythiques (21) & Boss** | **67 cartes** | 7 – 10 Mana | Prix Nobel, Médailles Fields, Barrau, Connes, Rovelli, Nash (21), Moloch (21) |
| **TOTAL DYNAMIQUE (364 🌱 / 374 🔥)** | **738 cartes** | **1 – 10 Mana** | **Dont 6 cartes en Paires Symétriques (3 paires) • 82.9 % en 1–5M** |
<!-- AUTO-GDD-CATALOG:END -->

---

## 7. Loi d'Extension par Paires Symétriques (`1 Régénérateur ↔ 1 Destroyeur`)

Afin de préserver l'équilibre structurel entre factions lors de l'évolution du jeu :
1. **Parité de Création (`scripts/add_symmetric_card.py`) :** Toute nouvelle carte ajoutée dans un camp génère simultanément sa carte miroir dans le camp opposé au **même coût en Mana** et au **même type** (`unit`, `common` ou `spell`), enregistrée dans `src/data/symmetricPairs.js` et `symmetricPairs_en.js`.
2. **Éthique Asymétrique :** Les nouvelles cartes Régénérateurs peuvent honorer des scientifiques réels documentés via Wikipédia et Wikimedia Commons (*Aurélien Barrau, Alain Connes, Carlo Rovelli...*), tandis que leurs miroirs Destroyeurs représentent exclusivement des **verrous systémiques, biais cognitifs, instruments financiers opaques ou infrastructures extractives** (aucun individu réel ciblé).
3. **Synchronisation & Certification :** Chaque ajout déclenche automatiquement `scripts/sync_doc_counts.mjs` pour mettre à jour les compteurs du `README.md` et du présent document, avant certification statistique sur 1 000 000+ de matchs via `scripts/rebalance_1m.mjs`.