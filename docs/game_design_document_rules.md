# Noosphere Scientifique : Les Boss de la Terre
## Game Design Document (GDD), Rules & Technical Architecture

---

## 1. High-Level Concept & Vision
**Noosphere Scientifique** is a strategic, educational Trading Card Game (TCG) blending the **resource-management tension of Gwent**, the **spell & energy curve of Hearthstone**, and the **collectible booster excitement of Pokémon TCG**—grounded entirely in peer-reviewed Earth System Science, Thermodynamics, and the **9 Planetary Boundaries** (Stockholm Resilience Centre).

Players command one of two asymmetric philosophies across a finite planet:
1. **The Regenerators (*Les Régénérateurs*)**: Peer-reviewed scientists, climate pioneers, ecological treaties, post-growth economists, and ancestral wisdom traditions (*Wu Wei, Laudato Si', Al-Mizan, Bal Tashchit, Pratītyasamutpāda, Vasudhaiva Kutumbakam, Fihavanana, Ayni, Kut, Ubuntu*) that stabilize planetary boundaries and build long-term systemic resilience.
2. **The Destroyers (*Les Destructeurs*)**: Strictly impersonal extractive practices, industrial lobbies, economic dogmas (infinite growth, market-only valuation, planned obsolescence), and runaway positive feedback loops—never targeting real individuals—that generate explosive short-term power at the cost of breaching planetary thresholds.

---

## 2. Core Gameplay Mechanics (Gwent × Hearthstone × Pokémon)

### A. The Four-Row Biophysical & Societal Board (Gwent Core)   
Each player deploys unit cards onto four distinct horizontal rows representing Earth's coupled biophysical and human systems:
1. **Biosphere & Living Terrain (*Biosphère & Terrain*)** — Ecology, agronomy, biodiversity, oceans, and forests.
2. **Matter & Energy (*Matière & Énergie*)** — Thermodynamics, physics, chemistry, renewables, thermal cogeneration, and fossil extraction.
3. **Pure Theory & Information (*Théorie Pure & Information*)** — Mathematics, climate modeling, Shannon information theory, and epistemology.
4. **Economy & Philosophy (*Économie & Philosophie*)** — Ecological economics, ethics of responsibility, and ancestral/spiritual stewardship traditions.

### B. Best-of-Three Rounds, Finite Hand Sobriety & Formal Termination
* **Regulated 10-Card Draw**: Each player begins the match with **2 Vitality Gems** and draws **10 cards** for the **entire match** (regulated mulligan guaranteeing $\ge 8$ units and $\le 2$ `planetary_boundary` spells in the opening hand; no automatic hand refill between rounds).
* **Turn Loop & Auto-Pass**: Players alternate playing **1 card per turn** or **Passing** the round. Any side reaching `0` cards in hand automatically passes (including at the start of a subsequent round).
* **Scoring, Ties & Draw Termination**: When both players pass, the player with the highest total **Rigor / Impact Power** across all **four** rows (plus round `entropyScore`) wins the round; the loser loses 1 Vitality Gem. On an **exact score tie**, **both sides lose 1 Vitality Gem**—guaranteeing strict termination in **2 or 3 rounds maximum** (yielding a Match Draw ~3% of the time when both reach `0` gems simultaneously).
* **Strategic Sobriety**: Overcommitting all high-power cards in Round 1 leaves you defenseless in Rounds 2 and 3. Passing strategically to bait opponent resources is the hallmark of mastery.

### C. Card Categories, Adaptive 3-Block Card Layout & Asymmetric Crisis Resolution
Every card in the **342+ card database** belongs to one of three functional categories and renders in `HoloCard.jsx` (`290×430 px` on screen / `63×88 mm` poker size for A4 school print sheets) with a **DOM-measured adaptive 3-block body** (zero dead black space, zero text truncation):
1. **Scientist (`scientist`)**: Real historical or contemporary researchers (Nobel Laureates, Fields Medalists, IPCC authors, game theorists such as John Nash, and Earth system pioneers) alongside ancestral stewardship traditions. Displays a dedicated **Bio & Key Achievement (`shortBio`)** panel between the tactical ability and the planetary lesson.
2. **Process / System (`process`)**: Concrete physical, industrial, institutional, or ecological infrastructures (e.g., *Carbon Lock-In*, *Petrodollar Architecture*, *Agroforestry*, *Tar Sands*). Displays an **Issue → Resolution / Systemic Lock-In (`shortBio`)** panel.
3. **Spell / Planetary Boundary (`spell` / `planetary_boundary`)**: Instant treaties, breakthroughs, or planetary tipping points.
   * **Thermodynamic Irreversibility & Externalization**: Casting a Crisis Spell immediately grants **`+4` Irreversible Entropy points (`entropyScore`)** to its caster for the remainder of the round (persisting even if the crisis is later purified, modeling irreversible cumulative emissions). While active on an unshielded row, non-Hero **Regenerator** units drop to a base cap of `2` Power, whereas non-Hero **Destroyer** units externalize the shock (`+1` Crisis Speculation Power).

### D. Active Keywords & Mechanics
| Keyword ID | In-Game Effect | Scientific Principle Represented |
| :--- | :--- | :--- |
| `hero` | Immune to all Planetary Crises and opponent removal spells. | Fundamental physical laws & verified empirical consensus cannot be repealed. |
| `purify_boost` | Clears all active Planetary Crises and grants `+2` Power to Biosphere allies. | Systemic ecological restoration & holistic Earth-system governance. |
| `clear_weather` | Immediately removes all active Planetary Boundary crises on the board. | Binding international scientific treaties (e.g., ozone recovery). |
| `row_morale` | Grants `+2` Power to all other allied units on the same row. | Interdisciplinary scientific collaboration & phase-transition synergy. |
| `quantum_bond` | Gains `+5` Power if at least one other unit is present on the same row. | Quantum entanglement / Jevons rebound coupling depending on faction. |
| `draw_one` | Immediately draw `1` extra card from your reserve deck. | Empirical breakthroughs & ice-core/field data discovery. |
| `shield_row` | Immunizes all allied units on its row (any of the 4 rows) against Planetary Crises. | Peer-review rigor, agroclimatic resilience, or corporate/legal shielding. |
| `scorch_max` | Destroys the opponent non-Hero unit with highest **effective** Power (`>= 9`, random tie-break). | Second Law of Thermodynamics (entropy penalizes unsustainable excess). |
| `crisis_biosphere` | `+4` round entropy to caster; unshielded non-Hero Regenerators -> `2`, Destroyers -> `+1` on Biosphere. | Biodiversity collapse, ocean acidification & climate extremes. |
| `crisis_matter` | `+4` round entropy to caster; unshielded non-Hero Regenerators -> `2`, Destroyers -> `+1` on Matter & Energy. | Fossil depletion, thermal shocks & resource scarcity. |
| `crisis_theory` | `+4` round entropy to caster; unshielded non-Hero Regenerators -> `2`, Destroyers -> `+1` on Pure Theory. | Manufactured doubt, deepfakes & algorithmic disinformation fog. |
| `crisis_economy` | `+4` round entropy to caster; unshielded non-Hero Regenerators -> `2`, Destroyers -> `+1` on Economy & Philosophy. | Deregulation shocks, debt austerity & market externalization. |

---

## 3. Booster Pack & Procedural Audio System (Pokémon × Hearthstone Layer)
Players expand their collection by opening **5-Card Planetary Booster Packs** featuring face-down rarity hover auras, a **950 ms 3D 180° card-flip reveal**, and a **zero-dependency procedural WebAudio synthesizer** (`soundEngine.js`):
* **Slots 1 & 2**: Common (`common`) — Foundational processes, field instruments, and everyday industrial/ecological forces.
* **Slots 3 & 4**: Rare (`rare`) — Specialized researchers, regional ecosystems, and targeted policy/extractive spells.
* **Slot 5**: Epic (`epic`) or Nobel/Systemic Legendary (`legendary`) — Paradigm-shifting scientists (Curie, Grothendieck, Rockström, Arrhenius, Meadows) or systemic lock-in bosses.

---

## 4. The 340-Card Symmetric Set Architecture (170 vs. 170 • Verified Monte-Carlo Balance)
The card database (`baseDeck.js` + `generatedCards.js` + `expansion_300_cards.js` + `destroyers_15_bosses.js`) contains **340 complete bilingual cards (170 Regenerators vs. 170 Destroyers, mean unit Power 9.39 vs. 9.36)** calibrated via an in-app **1,000-match Monte-Carlo simulator** (**~48.5% Regenerators / ~48.5% Destroyers / ~3.0% Draw**), structured across thematic sets including 15 impersonal Systemic Lock-In Bosses:
1. **Set 01**: *Climate Change & Radiative Forcing*
2. **Set 02**: *Biosphere Integrity & Sixth Extinction*
3. **Set 03**: *Biogeochemical Flows (Nitrogen & Phosphorus)*
4. **Set 04**: *Ocean Acidification & Marine Carbon Pump*
5. **Set 05**: *Land-System Change & Deforestation*
6. **Set 06**: *Freshwater Change & Global Hydrological Cycle*
7. **Set 07**: *Stratospheric Ozone Depletion*
8. **Set 08**: *Atmospheric Aerosol Loading*
9. **Set 09**: *Novel Entities (Plastics, PFAS & Synthetic Toxins)*
10. **Set 10**: *Thermodynamics, Energy Transition & Circular Low-Tech*
11. **Set 11**: *Fundamental Physics, Relativity & Information Theory* (Einstein, Vernadsky, Mendeleev, Shannon, Tao, Lobachevsky, Pasterski, Korolev, Klein, Vopson)
12. **Set 12**: *Ecological Economics, Philosophy & Thermodynamic Cogeneration* (Parrique, Marx, Polanyi, Jonas, Illich, Gorz, Thoreau, Weil, Keynes, Schumacher vs. impersonal market dogmas)
13. **Set 13**: *Ancestral & Spiritual Stewardship Traditions* (Taoism/Wu Wei, Catholic/Laudato Si', Islamic/Al-Mizan, Orthodox/Sobornost, Jewish/Bal Tashchit & Shmita, Buddhist/Interbeing, Hindu/Vasudhaiva Kutumbakam, Malagasy/Fihavanana, Andean/Ayni, Turko-Mongol/Kut, Bantu/Ubuntu, Haudenosaunee/7th Generation, Shinto, Aboriginal/Caring for Country, Polynesian/Rahui, Jain/Aparigraha)

---

## 5. Repository Architecture, Automated Pipelines & Scaling Roadmap
For contributors or a Full-Stack Game Developer taking **Noosphere Scientifique** to physical & digital production:
1. **CSV & Bilingual Bio Pipelines (`scripts/`)**:
   * Edit `cards-master.csv` and run `node scripts/generate-cards.mjs` to rebuild `src/data/generatedCards.js` and `src/data/generatedTranslationsEn.js`.
   * Run `python scripts/generate_card_bios.py` (using `GEMINI_API_KEY` from `.env`) to generate bilingual 130–165 character summaries (`Bio & Achievement` for scientists, `Issue → Resolution` for systems/spells) into `src/data/generatedCardBios.js`.
2. **Hybrid Artwork Pipeline (`public/cards/` + `scripts/ref_photos_cache/`)**:
   * Run `python scripts/generate_card_mosaics.py` to generate illustrated portraits grounded in `scripts/ref_photos_cache/{card_id}/`, automatically exporting files to `public/cards/` and updating `src/data/generatedCardImages.js` (with `ScientificArtwork.jsx` providing an automatic procedural SVG fallback).
3. **GitHub Pages CI/CD (`.github/workflows/`)**:
   * Automated Vite static build (`base: './'` in `vite.config.js`) deploying directly to GitHub Pages on push.
4. **Multiplayer & Physical Box Edition Roadmap**:
   * **Starter Duel Box (Classroom & Retail)**: Extract two balanced 30-to-55 card Starter Decks (`Regenerators` vs. `Destroyers`) aligned with High School science & economics curricula, playable in 15 minutes.
   * **Live Online Duels**: Port `src/engine/duelEngine.js` (`applyCardEffect`, `computeSideScores`) to a lightweight Supabase Realtime or Cloudflare Durable Objects room server for live inter-school tournaments.