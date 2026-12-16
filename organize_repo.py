#!/usr/bin/env python3
"""
organize_repo.py
Nettoie, structure et documente automatiquement le dépôt Noosphere Scientifique.
"""

import os
import re
import shutil
from pathlib import Path

ROOT = Path(".").resolve()

def ensure_dir(path: Path):
    path.mkdir(parents=True, exist_ok=True)

def remove_ds_store():
    removed = 0
    for p in ROOT.rglob(".DS_Store"):
        if "node_modules" in p.parts or ".git" in p.parts:
            continue
        p.unlink()
        removed += 1
    print(f"🧹 {removed} fichier(s) .DS_Store supprimé(s).")

def update_gitignore():
    gitignore = ROOT / ".gitignore"
    entries = [
        ".DS_Store",
        "**/.DS_Store",
        "*.docx",
        "dist/",
        "node_modules/"
    ]
    existing = gitignore.read_text(encoding="utf-8").splitlines() if gitignore.exists() else []
    updated = list(existing)
    for item in entries:
        if item not in updated:
            updated.append(item)
    gitignore.write_text("\n".join(updated).strip() + "\n", encoding="utf-8")
    print("✅ .gitignore mis à jour.")

def organize_folders_and_assets():
    scripts_dir = ROOT / "scripts"
    docs_dir = ROOT / "docs"
    public_dir = ROOT / "public"
    ensure_dir(scripts_dir)
    ensure_dir(docs_dir)
    ensure_dir(public_dir)

    # 1. Déplacer les scripts de génération dans scripts/
    for script_name in ["generate-cards.mjs", "generate_extension.py"]:
        src = ROOT / script_name
        dst = scripts_dir / script_name
        if src.exists():
            shutil.move(str(src), str(dst))
            print(f"📦 Déplacé : {script_name} -> scripts/{script_name}")

    # 2. Déplacer la documentation dans docs/
    for doc_name in ["game_design_document_rules.md", "Planetary TCG Refactoring.docx"]:
        src = ROOT / doc_name
        dst = docs_dir / doc_name
        if src.exists():
            shutil.move(str(src), str(dst))
            print(f"📚 Déplacé : {doc_name} -> docs/{doc_name}")

    # 3. Gérer l'image principale NoosphereScientifique.jpeg
    cover_img = ROOT / "NoosphereScientifique.jpeg"
    old_webp = ROOT / "noosphere-scientifique-cover.webp"
    if cover_img.exists():
        shutil.copy2(str(cover_img), str(public_dir / "NoosphereScientifique.jpeg"))
        print("🖼️  Copié : NoosphereScientifique.jpeg -> public/NoosphereScientifique.jpeg")
        if old_webp.exists():
            old_webp.unlink()
            print("🗑️  Ancien visuel noosphere-scientifique-cover.webp remplacé et supprimé.")

def create_mit_license():
    license_path = ROOT / "LICENSE"
    license_text = """MIT License

Copyright (c) 2026 Noosphere Scientifique — Les Boss de la Terre

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
"""
    license_path.write_text(license_text, encoding="utf-8")
    print("📜 Fichier LICENSE (MIT) généré.")

def write_clean_readme():
    readme_path = ROOT / "README.md"
    readme_content = """# 🌍🃏 Noosphere Scientifique : Les Boss de la Terre (The Bosses of Earth)

> **Bêta Open-Source • Jeu de cartes stratégique et éducatif bilingue (FR / EN) • +320 Cartes**  
> *Un jeu pour rappeler à Geralt et aux Pokémon qui sont les vrais boss sur cette Terre.*

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=flat-square)](./LICENSE)
[![React](https://img.shields.io/badge/React-18+-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5+-646cff?style=flat-square&logo=vite)](https://vite.dev/)
[![Bilingue](https://img.shields.io/badge/Langues-FR%20%2F%20EN-amber?style=flat-square)](#)

---

![Noosphere Scientifique — Les Boss de la Terre](./NoosphereScientifique.jpeg)

---

## 🎯 Vision & Concept

Pourquoi connaissons-nous par cœur les statistiques d’un Dracaufeu ou les signes d’un Sorceleur, mais beaucoup moins les lois de la thermodynamique, les cycles biogéochimiques ou les **9 limites planétaires** qui maintiennent la Terre habitable ?

**Noosphere Scientifique** transforme la science du Système Terre, l'économie écologique et les sagesses ancestrales en un jeu de cartes stratégique et collectionnable :
* **La tension tactique du Gwent** : déploiement par lignes, gestion sobre d'une main unique de 10 cartes sur 3 manches, bluff et passage stratégique.
* **Les sorts et synergies de Hearthstone** : sorts instantanés de régulation, percées scientifiques et points de bascule climatiques.
* **Le plaisir de collection de Pokémon TCG** : ouverture de boosters de 5 cartes, reflets holographiques 3D interactifs et planches A4 imprimables pour la cour d'école.

> ⏳ **Pourquoi maintenant ?** Nous traversons potentiellement **la dernière fenêtre offerte à l’humanité pour bien se redresser** et bifurquer à temps.  
> 🎄 **Objectif Noël 2029 :** Une version numérique libre et un kit A4 imprimable disponibles dès aujourd’hui… en route vers une véritable boîte physique sous le sapin pour Noël 2029 si la communauté embarque dans l'aventure !

---

## ⚔️ Les 2 Camps : Une Lutte Asymétrique sur une Terre Finie

### 🌱 Les Régénérateurs (*The Regenerators*)
Les scientifiques, penseurs, traités internationaux et sagesses ancestrales qui décryptent les lois physiques du vivant et renforcent la résilience planétaire :
* **Sciences du Système Terre, Physique & Climat :** Marie Curie, Albert Einstein, Vladimir Vernadsky, Svante Arrhenius, Dmitri Mendeleïev, Alexandre Grothendieck, Claude Shannon, Terence Tao, Donella Meadows, Jean-Marc Jancovici, Serge Zaka, Claude Lorius, Alain Aspect, Rachel Carson…
* **Économie Écologique & Philosophie :** Timothée Parrique, Karl Polanyi, Hans Jonas, Ivan Illich, André Gorz, Elinor Ostrom, Herman Daly, Nicholas Georgescu-Roegen, Simone Weil…
* **Traditions Ancestrales & Sagesses du Vivant :** *Wu Wei* (Taoïsme), *Laudato Si'* (Tradition Catholique), *Al-Mizan & Khalifa* (Tradition Musulmane), *Sobornost* (Tradition Orthodoxe), *Bal Tashchit & Shmita* (Tradition Juive), *Pratītyasamutpāda* (Bouddhisme), *Vasudhaiva Kutumbakam* (Hindouisme), *Fihavanana* (Madagascar), *Ayni & Sumak Kawsay* (Andes), *Kut & Tengri* (Steppes), *Ubuntu* (Afrique), *Septième Génération* (Haudenosaunee), *Caring for Country* (Peuples Aborigènes), *Chinju-no-Mori* (Shinto), *Rahui* (Polynésie).

### 🔥 Les Pratiques « Destroyers » (*The Destroyers*)
**Aucune personne physique n’est visée** — ce camp représente exclusivement les mécanismes extractifs, dogmes économiques et boucles de rétroaction qui épuisent la biosphère :
* Extraction fossile intensive, paradoxe de Jevons (effet rebond), court-termisme financier, artificialisation des sols, déforestation, polluants éternels (PFAS), surcharge énergétique numérique, déni climatique et points de bascule (*effondrement de l'AMOC, dégel du pergélisol*).

---

## 📜 Règles du Jeu & Logique de Duel

### 1. Le Plateau en 4 Lignes Biophysiques & Sociétales
Chaque camp déploie ses cartes sur quatre lignes représentant les systèmes couplés de la Terre :
1. **🌍 Biosphère & Terrain (`biosphere`)** : Biodiversité, forêts, océans, sols vivants, eau douce et agroclimatologie.
2. **⚛️ Matière & Énergie (`matter_energy`)** : Thermodynamique, physique, chimie, énergies renouvelables, cogénération et extraction fossile.
3. **📐 Théorie Pure & Information (`pure_theory`)** : Mathématiques, modélisation climatique, théorie de l'information de Shannon et épistémologie.
4. **⚖️ Économie & Philosophie (`economy_philosophy`)** : Économie écologique, gouvernance des communs, éthique et sagesses ancestrales.

### 2. Déroulement d'un Duel (2 Manches Gagnantes)
* **Sobriété de main :** Chaque joueur pioche **10 cartes pour toute la partie** (aucun repiochage automatique entre les manches).
* **Tour par tour :** À chaque tour, jouez **1 carte** ou **Passez** la manche.
* **Passage stratégique :** Concéder une manche où l'adversaire sur-investit ses ressources permet de garder l'avantage pour la manche décisive.
* **Décompte des scores :** Lorsque les deux camps ont passé, celui qui totalise le plus grand score de **Rigueur / Impact** sur l'ensemble des 4 lignes remporte la manche (l'adversaire perd 1 Gemme de Vitalité).

### 3. Mots-Clés & Mécaniques (`mechanic`)

| Mécanique | Effet en jeu | Principe scientifique représenté |
| :--- | :--- | :--- |
| **`hero`** | Immunisé aux Crises Planétaires et destructions adverses. | Les lois fondamentales de la physique ne se négocient pas. |
| **`purify_boost`** | Dissipe toutes les crises actives et octroie `+2` aux alliés de la Biosphère. | Restauration systémique et gouvernance écologique globale. |
| **`clear_weather`** | Dissipe immédiatement toutes les Crises Planétaires sur le plateau. | Traités scientifiques contraignants (ex. Protocole de Montréal). |
| **`row_morale`** | Octroie `+2` de Force à toutes les autres unités alliées de la même ligne. | Synergie interdisciplinaire et coopération scientifique. |
| **`quantum_bond`** | Gagne `+5` de Force si au moins une autre unité est sur la même ligne. | Intrication quantique / couplage systémique ou effet rebond. |
| **`draw_one`** | Pioche immédiatement `1` carte supplémentaire dans la réserve. | Découverte empirique majeure ou nouvelle donnée de terrain. |
| **`shield_row`** | Protège toute sa ligne contre les crises et la désinformation. | Rigueur de l'évaluation par les pairs et résilience systémique. |
| **`scorch_max`** | Élimine l'unité non-Héros la plus gourmande (`Force >= 9`). | Deuxième principe de la thermodynamique (entropie de l'excès). |
| **`crisis_*`** | Réduit à `2` la Force de base des unités non-Héros sur la ligne ciblée. | Franchissement d'une Limite Planétaire ou point de bascule. |

*(Consulter [`docs/game_design_document_rules.md`](./docs/game_design_document_rules.md) pour le Game Design Document détaillé.)*

---

## 📂 Structure du Dépôt

```text
.
├── index.html                        # Point d'entrée HTML
├── package.json                      # Dépendances (React, Vite, Tailwind CSS, Lucide Icons)
├── vite.config.js                    # Configuration Vite & GitHub Pages
├── LICENSE                           # Licence MIT Open-Source
├── README.md                         # Documentation principale
├── NoosphereScientifique.jpeg            # Illustration officielle du jeu
├── cards-master.csv                  # Base source CSV éditable pour générer les cartes en lot
├── docs/
│   └── game_design_document_rules.md # Game Design Document complet & règles détaillées
├── scripts/
│   ├── generate-cards.mjs            # Script Node.js : compile cards-master.csv -> JS
│   └── generate_extension.py         # Script Python : génération d'extensions thématiques
├── public/
│   ├── NoosphereScientifique.jpeg        # Copie statique accessible dans l'app
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx                      # Montage de l'application React
    ├── App.jsx                       # Application principale (Grimoire, Boosters, Forge, Duel, Impression A4, Règles)
    ├── App.css                       # Styles complémentaires
    ├── index.css                     # Configuration Tailwind CSS
    ├── i18n.js                       # Dictionnaire bilingue FR / EN et localiseur de cartes
    ├── assets/                       # Ressources graphiques
    └── data/
        ├── cards.js                  # Fusion des decks, factions, types et raretés
        ├── generatedCards.js         # 200 cartes de base (FR)
        ├── generatedTranslationsEn.js# Traductions anglaises des 200 cartes de base
        ├── expansion_300_cards.js    # Extension +100 cartes (Physique, Économie, Philosophie, Sagesses)
        └── expansion_300_en.js       # Traductions anglaises de l'extension

--- 

## 🛠️ Installation & Développement Local

```bash
# 1. Cloner le dépôt
git clone [https://github.com/VOTRE-PSEUDO/noosphere-scientifique.git](https://github.com/VOTRE-PSEUDO/noosphere-scientifique.git)
cd noosphere-scientifique

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement (http://localhost:5173)
npm run dev
```

### Générer de nouvelles cartes depuis le CSV

```bash
node scripts/generate-cards.mjs
```

---

## 📜 Licence

Ce projet est distribué sous licence **[MIT](./LICENSE)** — libre d'utilisation, de modification, d'impression et de partage à des fins éducatives, scientifiques ou ludiques.
"""

    readme_path.write_text(readme_content, encoding="utf-8")
    print("📝 README.md mis à jour avec la nouvelle structure et NoosphereScientifique.jpeg.")

def clean_app_jsx():
    app_path = ROOT / "src" / "App.jsx"
    if not app_path.exists():
        print("⚠️ src/App.jsx introuvable, étape ignorée.")
        return

    code = app_path.read_text(encoding="utf-8")
    original = code

    # 1. Nettoyer les anciennes lignes commentées // const shuffledAi = ...
    code = re.sub(
        r"\s*// const shuffledAi = \[\.\.\.AI_OPPONENT_DECK\]\n\s*//\s*\.sort\(\(\) => Math\.random\(\) - 0\.5\)\n\s*//\s*\.map\(\(c, idx\) => \(\{ \.\.\.c, uid: `ai-\$\{idx\}-\$\{c\.id\}` \}\)\);",
        "",
        code,
    )

    # 2. S'assurer que Scale est bien importé depuis lucide-react
    if "from 'lucide-react'" in code and "Scale" not in code.split("from 'lucide-react'")[0]:
        code = code.replace(
            "  Search\n} from 'lucide-react';",
            "  Search,\n  Scale\n} from 'lucide-react';",
        )

    if code != original:
        app_path.write_text(code, encoding="utf-8")
        print("✨ src/App.jsx nettoyé (commentaires morts retirés & imports vérifiés).")
    else:
        print("✨ src/App.jsx déjà propre.")


if __name__ == "__main__":
    print("🚀 Organisation et nettoyage du dépôt Noosphere Scientifique...\n")
    remove_ds_store()
    update_gitignore()
    organize_folders_and_assets()
    create_mit_license()
    write_clean_readme()
    clean_app_jsx()
    print("\n🎉 Terminé ! Ton dépôt est propre, structuré et prêt à être commité sur GitHub.")