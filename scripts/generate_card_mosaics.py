#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/generate_card_mosaics.py
Génère les 340 illustrations personnalisées de Gwynt Scientifique en grilles 3x3 (ratio 240:145) :
- Lit TOUS les attributs de chaque carte (FR + traductions EN : name, years, discipline, distinction,
  row, mechanic, abilityName, abilityEffect, planetaryWarning, quote, holoStyle, emblem).
- Personnalise chaque peinture : ressemblance authentique du scientifique, artefact exact tiré de
  sa découverte (abilityName/planetaryWarning/quote), posture liée à son pouvoir (mechanic),
  architecture liée à sa ligne (row) et palette liée à son holoStyle.
- Maintient l'ambiance épique "Magic: The Gathering x Majesté Seigneur des Anneaux Solaire Futuriste"
  tout en interdisant strictement tout texte/étiquette sur l'image.
- Découpe intelligente NumPy 3x3 (384x232 WebP) + injection directe en Base64 dans generatedCardImages.js.
"""

import os
import re
import sys
import json
import math
import time
import base64
import hashlib
import argparse
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from google import genai
from google.genai import types

# =============================================================================
# HARD Windows SSL / Certifi Bypass (Must be at the absolute top)
# =============================================================================
import ssl
import certifi

os.environ['SSL_CERT_FILE'] = certifi.where()

_orig_create_default_context = ssl.create_default_context

def _custom_create_default_context(purpose=ssl.Purpose.SERVER_AUTH, *, cafile=None, capath=None, cadata=None):
    if cafile is None:
        cafile = certifi.where()
    context = _orig_create_default_context(purpose=purpose, cafile=cafile, capath=capath, cadata=cadata)
    try:
        context.load_verify_locations(cafile=certifi.where())
    except Exception:
        pass
    return context

ssl.create_default_context = _custom_create_default_context

# ============================================================================
# 1. CONFIGURATION & CHEMINS
# ============================================================================

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT_DIR / "src"
SRC_DATA_DIR = SRC_DIR / "data"
OUTPUT_CARDS_DIR = ROOT_DIR / "public" / "cards"
RAW_MOSAICS_DIR = ROOT_DIR / "scripts" / "mosaics_raw"
BASE64_JS_OUTPUT = SRC_DATA_DIR / "generatedCardImages.js"

ENV_CANDIDATES = [ROOT_DIR / ".env.local", ROOT_DIR / ".env"]

JS_CARD_SOURCES = [
    SRC_DATA_DIR / "baseDeck.js",
    SRC_DIR / "App.jsx",
    SRC_DATA_DIR / "generatedCards.js",
    SRC_DATA_DIR / "expansion_300_cards.js",
    SRC_DATA_DIR / "cards.js",
    SRC_DATA_DIR / "destroyers_15_bosses.js",
]

JS_EN_TRANSLATION_SOURCES = [
    SRC_DIR / "i18n.js",
    SRC_DATA_DIR / "generatedTranslationsEn.js",
    SRC_DATA_DIR / "expansion_300_en.js",
    SRC_DATA_DIR / "destroyers_15_bosses.js",
]

DEFAULT_MODEL = "gemini-2.5-flash-image"

GRID_COLS = 3
GRID_ROWS = 3
BATCH_SIZE = GRID_COLS * GRID_ROWS  # 9 cartes par planche 3x3 -> 38 planches ultra-précises

TARGET_W = 384
TARGET_H = 232


# ============================================================================
# 2. CHARGEUR .ENV ROBUSTE
# ============================================================================

def load_gemini_api_key(cli_key: str = "") -> str:
    raw_key = cli_key.strip() if cli_key else ""
    if not raw_key:
        for env_path in ENV_CANDIDATES:
            if env_path.exists():
                for line in env_path.read_text(encoding="utf-8").splitlines():
                    stripped = line.strip()
                    if not stripped or stripped.startswith("#") or "=" not in stripped:
                        continue
                    k, v = stripped.split("=", 1)
                    k = k.strip().replace("export ", "").strip()
                    if k in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
                        raw_key = v.split("#", 1)[0].strip()
                        print(f"🔑 Clé API chargée depuis : {env_path.name}")
                        break
            if raw_key:
                break

    if not raw_key:
        raw_key = os.environ.get("GEMINI_API_KEY", "") or os.environ.get("GOOGLE_API_KEY", "")

    clean_key = raw_key.strip().strip('"').strip("'").strip()
    if not clean_key or clean_key in ("ta_cle_api_ici", "YOUR_API_KEY"):
        print("❌ Clé GEMINI_API_KEY manquante ou invalide dans .env !", file=sys.stderr)
        sys.exit(1)
    return clean_key


# ============================================================================
# 3. LECTURE COMPLÈTE DES ATTRIBUTS FR + TRADUCTIONS ANGLAISES DE CHAQUE CARTE
# ============================================================================

def extract_field(block: str, field: str) -> str:
    pattern = rf"""['"]?{field}['"]?\s*:\s*(['"])((?:\\.|(?!\1).)*)\1"""
    m = re.search(pattern, block, re.DOTALL)
    return m.group(2).replace("\\'", "'").replace('\\"', '"').strip() if m else ""


def extract_num_field(block: str, field: str, default: int = 0) -> int:
    pattern = rf"""['"]?{field}['"]?\s*:\s*['"]?(\d+)['"]?"""
    m = re.search(pattern, block)
    return int(m.group(1)) if m else default


def load_english_translations() -> dict[str, dict]:
    """Charge les textes anglais (discipline, abilityName, planetaryWarning, quote) par ID."""
    en_map: dict[str, dict] = {}
    pattern = re.compile(
        r"""['"]([a-z0-9-]+)['"]\s*:\s*\{([^{}]*?)\}""",
        re.DOTALL,
    )

    for filepath in JS_EN_TRANSLATION_SOURCES:
        if not filepath.exists():
            continue
        content = filepath.read_text(encoding="utf-8")
        for m in pattern.finditer(content):
            cid, body = m.group(1), m.group(2)
            # Vérifie que c'est bien une traduction de carte (contient discipline ou abilityName)
            disc = extract_field(body, "discipline")
            ab_name = extract_field(body, "abilityName")
            if not disc and not ab_name:
                continue
            en_map.setdefault(cid, {}).update({
                "name_en": extract_field(body, "name"),
                "years_en": extract_field(body, "years"),
                "discipline_en": disc,
                "abilityName_en": ab_name,
                "abilityEffect_en": extract_field(body, "abilityEffect"),
                "planetaryWarning_en": extract_field(body, "planetaryWarning"),
                "quote_en": extract_field(body, "quote"),
            })
    return en_map


def load_all_cards_from_repo() -> list[dict]:
    """Extrait l'intégralité des attributs de chacune des 340 cartes et fusionne leur version EN."""
    en_map = load_english_translations()
    seen_ids = set()
    cards = []

    for filepath in JS_CARD_SOURCES:
        if not filepath.exists():
            continue
        content = filepath.read_text(encoding="utf-8")

        if "AI_OPPONENT_DECK" in content:
            parts = content.split("AI_OPPONENT_DECK")
            after = parts[1]
            end_bracket = after.find("];")
            content = parts[0] + (after[end_bracket + 2:] if end_bracket != -1 else "")

        obj_matches = re.finditer(
            r"\{\s*(?:['\"]?id['\"]?\s*:\s*['\"][^'\"]+['\"])[\s\S]*?\}",
            content
        )

        for match in obj_matches:
            block = match.group(0)
            cid = extract_field(block, "id")
            name = extract_field(block, "name")
            if not cid or not name or cid.startswith("ai-") or cid in seen_ids:
                continue

            row = extract_field(block, "row")
            emblem = extract_field(block, "emblem")
            if not row and not emblem:
                continue

            mechanic = extract_field(block, "mechanic") or "none"
            faction = extract_field(block, "faction")
            if not faction:
                faction = (
                    "destroyers"
                    if (row == "planetary_boundary" and mechanic != "clear_weather") or cid.startswith("des-")
                    else "regenerators"
                )

            distinction = extract_field(block, "distinction")
            rarity = extract_field(block, "rarity") or (
                "legendary" if ("Nobel" in distinction or "Fields" in distinction) else "rare"
            )
            card_type = extract_field(block, "cardType") or (
                "spell" if row == "planetary_boundary" else "scientist"
            )

            en_info = en_map.get(cid, {})
            seen_ids.add(cid)
            cards.append({
                "id": cid,
                "name": name,
                "name_en": en_info.get("name_en") or name,
                "years": extract_field(block, "years"),
                "years_en": en_info.get("years_en") or extract_field(block, "years"),
                "discipline": extract_field(block, "discipline"),
                "discipline_en": en_info.get("discipline_en") or extract_field(block, "discipline"),
                "distinction": distinction,
                "rarity": rarity,
                "faction": faction,
                "cardType": card_type,
                "row": row or "biosphere",
                "power": extract_num_field(block, "power", 0),
                "mechanic": mechanic,
                "abilityName": extract_field(block, "abilityName"),
                "abilityName_en": en_info.get("abilityName_en") or extract_field(block, "abilityName"),
                "abilityEffect": extract_field(block, "abilityEffect"),
                "abilityEffect_en": en_info.get("abilityEffect_en") or extract_field(block, "abilityEffect"),
                "planetaryWarning": extract_field(block, "planetaryWarning"),
                "planetaryWarning_en": en_info.get("planetaryWarning_en") or extract_field(block, "planetaryWarning"),
                "quote": extract_field(block, "quote"),
                "quote_en": en_info.get("quote_en") or extract_field(block, "quote"),
                "holoStyle": extract_field(block, "holoStyle") or "emerald-earth",
                "emblem": emblem or "biosphere",
            })

    return cards


# ============================================================================
# 4. MOTEUR DE PERSONNALISATION VISUELLE PAR ATTRIBUTS DE CARTE
# ============================================================================

# 1. Architecture & royaume selon la LIGNE (row)
ROW_ARCHITECTURE = {
    "biosphere": {
        "regenerators": "Lothlórien-inspired futuristic biosphere sanctuary with living tree-bridges, waterfalls, coral pools, and bioluminescent flora",
        "destroyers": "scarred industrial wasteland encroaching upon a fragile dying forest edge under ash-filled skies",
    },
    "matter_energy": {
        "regenerators": "Minas Tirith solar-citadel laboratory with towering crystal condensers, brass-and-gold astrolabes, and clean fusion/solar arcs",
        "destroyers": "Isengard-like colossal dark-steel refinery cavern of roaring furnaces, slag rivers, and high-voltage smokestacks",
    },
    "pure_theory": {
        "regenerators": "Rivendell astral observatory suspended among starry nebulae, floating geometric holographic constellations, and marble arches",
        "destroyers": "labyrinthine obsidian data-monolith projecting chaotic red glitching fractals and fragmented optical illusions",
    },
    "economy_philosophy": {
        "regenerators": "Numenorean open-air marble council amphitheater harmoniously overgrown with olive trees, terraced gardens, and golden scales of balance",
        "destroyers": " monolithic gilded brutalist vault-fortress of cold black marble, ticker-light beams, and iron chains draining the earth below",
    },
    "planetary_boundary": {
        "regenerators": "planetary orbital vista of Earth wrapped in a healing emerald-and-gold aurora lattice against deep space",
        "destroyers": "planetary-scale cataclysm viewed from high altitude as crimson atmospheric shockwaves fracture the horizon",
    },
}

# 2. Palette lumineuse selon HOLO_STYLE
HOLO_LIGHTING = {
    "gold-nobel": "warm Valinor solar-gold god-rays, burnished bronze highlights, and deep sapphire shadows",
    "prism-fields": "iridescent celestial cyan, ultraviolet starlight, and prismatic diamond refractions",
    "emerald-earth": "vibrant emerald sunbeams, lush jade bioluminescence, and warm golden dawn mist",
    "crimson-crisis": "dramatic volcanic crimson rim-lighting, smoldering ember orange, and storm-cloud obsidian",
}

# 3. Action magique & mise en scène selon MECHANIC
MECHANIC_ACTION = {
    "hero": "standing with commanding mythic majesty, surrounded by an unbreakable golden-runic aura of physical law",
    "purify_boost": "raising a radiant crystalline staff that banishes dark storm clouds and sends a wave of blooming green life outward",
    "clear_weather": "parting dark tempest clouds overhead with a beam of pure clarifying starlight, revealing clear blue skies",
    "scorch_max": "channeling a focused lance of thermodynamic solar judgment that shatters an overheating dark machine in the background",
    "shield_row": "projecting a translucent hexagonal dome-shield of shimmering geometric runes protecting the realm behind",
    "quantum_bond": "weaving twin entangled ribbons of glowing quantum light spiraling in a double-helix across the scene",
    "row_morale": "inspiring luminous harmonic wave-rings that connect surrounding instruments and nature in golden resonance",
    "draw_one": "peering into a floating holographic orb / crystal lens revealing a hidden cosmic discovery",
    "crisis_biosphere": "unleashing a tidal shockwave of fire, drought cracks, and bleaching ocean turmoil across the biosphere",
    "crisis_matter": "erupting with superheated industrial steam, dark oil plumes, and entropic lightning",
    "crisis_theory": "engulfing the horizon in a blinding vortex of phantom mirrors and static storm clouds",
    "crisis_economy": "crushing a fragile landscape beneath giant spectral iron gears and collapsing gilded pillars",
    "none": "depicted in dramatic full-scale environmental action with rich narrative detail",
}

# 4. Caméras variées déterministes (évite l'effet "photo d'identité répétée")
CAMERA_COMPOSITIONS = [
    "dynamic three-quarter waist-up heroic angle looking slightly upward",
    "cinematic environmental medium shot from the side-front with rich depth of field",
    "dramatic low-angle mythic framing emphasizing grandeur against the sky",
    "expressive over-the-shoulder / angled action pose turning toward the viewer while casting",
    "wide majestic medium-long composition showcasing both the protagonist and vast elemental scenery",
]

# 5. Surcharges sur-mesure pour les cartes emblématiques (détails intimes de leurs textes !)
ICONIC_CUSTOM_DETAILS = {
    "curie-marie": "authentic likeness of Marie Curie in futuristic royal lab-mage vestments, glowing emerald eyes, holding a silver staff cradling two glowing green radium vials",
    "grothendieck-alexandre": "authentic likeness of Alexandre Grothendieck (shaved head / ascetic sage aura) in Lothlórien-futuristic robes, holding a wooden-and-crystal staff projecting floating algebraic-geometry topos polyhedra over wild olive trees",
    "carnot-sadi": "authentic likeness of young 19th-century physicist Sadi Carnot in regal gold-trimmed futuristic officer-archmage coat, wielding a staff with a miniature glowing Carnot heat-engine turbine of fire and frost",
    "lorius-claude": "authentic likeness of glaciologist Claude Lorius in polar fur-and-mithril archmage coat in Antarctica, holding a glowing translucent ice-core cylinder staff and a crystal tumbler with bubbling ancient polar ice cubes",
    "de-gennes-pg": "authentic likeness of Pierre-Gilles de Gennes, charismatic gaze, holding a staff swirling liquid-crystal droplets and polymer light-ribbons",
    "duminil-copin-hugo": "authentic likeness of mathematician Hugo Duminil-Copin, wielding a crystal staff lighting up a giant floating 3D percolation lattice threshold",
    "aspect-alain": "authentic likeness of physicist Alain Aspect (with iconic mustache), holding a twin-photon crystal staff shooting two entangled cyan-and-magenta laser beams across optical prisms",
    "lhuillier-anne": "authentic likeness of physicist Anne L'Huillier, radiant golden-ruby eyes, wielding a high-harmonic prism staff firing ultra-fast attosecond pulses illuminating orbiting electrons",
    "masson-delmotte-jouzel": "two allied climate archmages—one woman (Valérie Masson-Delmotte) and one silver-haired man (Jean Jouzel)—standing side-by-side raising ice-core and global-climate-globe staffs dispersing dark storm clouds",
    "villani-cedric": "authentic likeness of mathematician Cédric Villani wearing his iconic futuristic cravat and a glowing golden spider-brooch on a velvet Elven-archmage coat, conjuring smooth plasma kinetic waves",
    "duflo-esther": "authentic likeness of Esther Duflo as a compassionate solarpunk sage-mage amidst flourishing village gardens, holding a staff of balanced golden scales and blooming seedlings",
    "dumont-rene": "authentic likeness of agronomist René Dumont wearing his iconic red sweater beneath an emerald druid-archmage cloak, holding a simple glass of pure water in one hand and a glowing red apple atop his wooden staff",
    "ranaora-pascal": "charismatic Malagasy-French solar archmage in his late 30s (Ranaora Pascal), warm smile and glowing amber-emerald eyes, futuristic Gondor-meets-tropical-Madagascar robes, holding a crystalline thermodynamic staff and a fresh coconut under a radiant golden Sun above turquoise ocean waves and baobabs",
    "reg-rockstrom": "authentic likeness of Johan Rockström projecting a glowing circular hologram of the 9 Planetary Boundaries around Earth from his emerald archmage staff",
    "reg-meadows": "authentic likeness of biophysicist Donella Meadows weaving glowing feedback-loop light curves and resilient forest ecosystems with her crystal scepter",
    "clim-reg-jancovici": "authentic likeness of Jean-Marc Jancovici as a stern, sharp-eyed thermodynamic archmage in futuristic armor-coat, wielding a blazing physical-accounting staff shattering an illusory smoke-castle while Measuring real kilowatt-hour energy spheres",
    "bios-reg-zaka": "authentic likeness of agroclimatologist Serge Zaka with beard and warm heroic expression, raising a sun-and-rain shield staff protecting blossoming fruit orchards and vineyards from a heatwave",
    "phys-reg-01": "authentic likeness of Albert Einstein with iconic wild silver hair as a cosmic archmage bending a glowing spacetime grid and golden photons around his celestial staff",
    "phys-reg-02": "authentic likeness of bearded biogeochemist Vladimir Vernadsky conjuring a luminous living biosphere and golden noosphere halo around Earth",
    "phys-reg-03": "authentic likeness of bearded chemist Dmitri Mendeleev orchestrating floating glowing elemental crystals arranged in a celestial periodic constellation",
    "phys-reg-04": "authentic likeness of Claude Shannon filtering chaotic red static noise into a pure crystalline cyan beam of binary starlight",
    "reg-161": "authentic likeness of Rachel Carson by a rocky tidal coast, emerald archmage cloak, songbirds and bioluminescent sea life gathering around her protective crystal staff",
    "reg-022": "authentic likeness of Wangari Maathai in vibrant patterned royal green-and-gold robes, planting a monumental glowing staff that sprouts an entire belt of lush forest trees across Kenyan hills",
}


def strip_card_jargon(text: str) -> str:
    """Nettoie les termes de règles ('Piochez 1 carte', '+2', 'SORT :') pour ne garder que l'imagerie concrète."""
    cleaned = re.sub(r"^[A-ZÀ-ÖØ-Þ\s\+\-]+:\s*", "", text or "")
    cleaned = re.sub(
        r"\b(Draw \d+[^.]*\.?|Piochez \d+[^.]*\.?|Grants \+\d+[^.]*\.?|Octroie \+\d+[^.]*\.?|Power|Force|non-Hero|non-Héros|row|ligne|card|carte|unit|unité|spell|sort)\b",
        "",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(r"\(\d{4}\)", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" .,;:-")
    return cleaned[:150]


def extract_concrete_props(card: dict) -> str:
    """
    Lit discipline_en, abilityName_en, planetaryWarning_en et quote_en pour extraire
    les objets physiques, animaux, phénomènes ou instruments uniques de la carte !
    """
    corpus = " ".join([
        card.get("discipline_en", ""),
        card.get("abilityName_en", ""),
        card.get("planetaryWarning_en", ""),
        card.get("quote_en", ""),
    ])
    low = corpus.lower()

    props = []
    keyword_visuals = [
        (("ozone", "cfc", "dobson", "uv-b"), "a shimmering stratospheric ozone shield deflecting harsh ultraviolet rays"),
        (("coral", "reef", "aragonite", "pteropod"), "vibrant underwater coral reefs and delicate glowing sea-butterfly shells"),
        (("peatland", "tourbi", "mangrove", "kelp", "seagrass"), "misty ancient carbon-rich wetlands, mangrove roots, and underwater kelp forests"),
        (("amazon", "flying river", "rainforest", "deforest"), "towering Amazonian canopy releasing luminous 'flying rivers' of mist into the sky"),
        (("bee", "pollinat", "insect", "butterfly"), "swarms of glowing golden bees and butterflies pollinating blossoms"),
        (("seed", "svalbard", "legume", "soil", "humus", "mycorrhiz"), "glowing golden seeds, deep living root networks, and bioluminescent mycorrhizal fungi"),
        (("aquifer", "river", "water", "hydrolog", "irrigation", "subak", "aral"), "terraced water channels, underground crystal aquifers, and flowing river deltas"),
        (("glacier", "ice", "antarctic", "arctic", "albedo", "permafrost", "amoc"), "towering blue glaciers, polar sea-ice mirrors, and swirling ocean currents"),
        (("nitrogen", "phosphor", "ammonia", "eutrophic", "alga"), "swirling alchemical nutrient cycles and emerald coastal waters"),
        (("aerosol", "cloud", "monsoon", "smog", "pm2.5", "soot"), "dramatic atmospheric cloud formations and shafts of sunlight piercing mist"),
        (("plastic", "pfas", "chemical", "ddt", "lead", "toxic", "e-waste"), "dark toxic crystalline sludge vs. purifying enzymatic light"),
        (("coal", "oil", "petroleum", "tar sand", "methane", "gas", "bunker", "diesel"), "roaring hydrocarbon pipelines, black smoke plumes, and fiery industrial towers"),
        (("solar", "photovolt", "wind", "rail", "cogeneration", "cookstove"), "sleek golden solar crystal arrays, futuristic clean electric arches, and warm hearth light"),
        (("satellite", "orbit", "sputnik", "rocket", "kessler"), "orbital view above Earth's curved glowing horizon with sleek brass-and-crystal satellites"),
        (("entropy", "thermodynam", "heat", "eroi", "joule"), "swirling golden fire-and-frost energy vortexes and radiant thermodynamic dials"),
        (("bicycle", "convivial", "workweek", "commons", "cooperat", "jubilee"), "harmonious human-scale solarpunk village plaza with gardens, bicycles, and shared light"),
        (("whale", "wolf", "shark", "ape", "chimpanzee", "bird", "megafauna", "fish"), "majestic wild animals—birds, forest megafauna, or ocean life—thriving in the scene"),
    ]

    for keys, visual in keyword_visuals:
        if any(k in low for k in keys):
            props.append(visual)
        if len(props) >= 2:
            break

    # Ajoute le cœur narratif nettoyé de abilityName_en + planetaryWarning_en
    ab_concept = strip_card_jargon(card.get("abilityName_en", ""))
    warn_concept = strip_card_jargon(card.get("planetaryWarning_en", ""))
    narrative = f"visually depicting {ab_concept} ({warn_concept})" if ab_concept else f"visually depicting {warn_concept}"

    if props:
        return f"{', '.join(props)}; {narrative}"
    return narrative


def build_personalized_card_scene(card: dict) -> str:
    """
    Assemble une scène 100% unique pour CHAQUE carte à partir de tous ses attributs !
    """
    cid = card["id"]
    faction = card["faction"]
    c_type = card["cardType"]
    row = card.get("row") or "biosphere"
    holo = card.get("holoStyle") or "emerald-earth"
    mechanic = card.get("mechanic") or "none"

    # Choix déterministe d'une composition de caméra variée basée sur le hash de l'ID
    cam_idx = int(hashlib.md5(cid.encode("utf-8")).hexdigest(), 16) % len(CAMERA_COMPOSITIONS)
    camera = CAMERA_COMPOSITIONS[cam_idx]

    arch = ROW_ARCHITECTURE.get(row, ROW_ARCHITECTURE["biosphere"]).get(faction, "majestic landscape")
    lighting = HOLO_LIGHTING.get(holo, HOLO_LIGHTING["emerald-earth"])
    action = MECHANIC_ACTION.get(mechanic, MECHANIC_ACTION["none"])
    specific_props = extract_concrete_props(card)

    # 1. Si la carte a un descriptif iconique sur-mesure, on l'enrichit avec le décor et l'éclairage
    if cid in ICONIC_CUSTOM_DETAILS:
        return (
            f"{camera}: {ICONIC_CUSTOM_DETAILS[cid]}, {action}, set in a {arch}, "
            f"bathed in {lighting} (strictly pure painting, zero text)"
        )

    clean_name = card["name_en"].replace("Spell: ", "").replace("Sort : ", "")

    # 2. Cartes Régénérateurs
    if faction == "regenerators":
        is_tradition = any(
            kw in card["name"] or kw in card["name_en"]
            for kw in ("Tradition", "Sagesse", "Wisdom", "Principle", "Principe", "Laozi", "Lao Tseu", "Rabhi")
        )
        if is_tradition:
            return (
                f"{camera}: Majestic culturally-authentic sage guardian embodying the spirit of {clean_name} "
                f"({card['discipline_en']}), wearing ornate ancestral-meets-futuristic-Elven vestments, "
                f"glowing serene eyes, wielding a sacred ceremonial staff, {action}, surrounded by {specific_props} "
                f"in a {arch}, {lighting}"
            )
        elif c_type == "scientist":
            return (
                f"{camera}: Flattering heroic portrait with authentic recognizable facial likeness of scientist "
                f"{clean_name} ({card['years_en']}, {card['discipline_en']}) reimagined as a majestic "
                f"Lord-of-the-Rings-meets-futuristic-solarpunk Archmage, glowing elemental eyes, wielding a custom "
                f"crystalline wizard staff inspired by {card['abilityName_en']}, {action}, surrounded by "
                f"{specific_props} inside a {arch}, {lighting}"
            )
        elif c_type == "spell":
            return (
                f"Wide epic cinematic Magic: The Gathering spell illustration: a monumental burst of healing "
                f"planetary magic representing {card['discipline_en']} — {specific_props}, {action}, "
                f"across a {arch}, {lighting}"
            )
        else:
            return (
                f"Majestic wide architectural & ecological painting: futuristic solarpunk wonder showing "
                f"{specific_props} ({card['discipline_en']}), {action}, harmoniously integrated into a {arch}, "
                f"{lighting}"
            )

    # 3. Cartes Destructeurs (Zéro individu réel : Titans, Monolithes, Machines de Mordor futuriste ou Cataclysmes)
    if c_type == "spell":
        return (
            f"Epic apocalyptic Magic: The Gathering disaster-spell painting: {specific_props} "
            f"({card['discipline_en']}), {action}, tearing through a {arch}, {lighting}"
        )
    else:
        return (
            f"{camera}: Dark-majestic Mordor-meets-dystopian-sci-fi colossal construct or industrial scene "
            f"personifying {card['discipline_en']} — {specific_props}, {action}, looming inside a {arch}, "
            f"{lighting} (no real human portrait, pure impersonal machine/monolith/phenomenon)"
        )


def build_3x3_prompt(batch_cards: list[dict]) -> str:
    pos_names = [
        "Top-Left", "Top-Center", "Top-Right",
        "Middle-Left", "Middle-Center", "Middle-Right",
        "Bottom-Left", "Bottom-Center", "Bottom-Right",
    ]
    lines = []
    for idx in range(BATCH_SIZE):
        pos = pos_names[idx]
        if idx < len(batch_cards):
            scene = build_personalized_card_scene(batch_cards[idx])
        else:
            scene = (
                "Wide majestic painting of a golden futuristic Gondor-like solar astrolabe floating above "
                "Earth's green biosphere in warm Valinor starlight"
            )
        lines.append(f"- Panel {idx + 1} ({pos}): {scene}.")

    panels_text = "\n".join(lines)

    return f"""Paint 9 completely distinct, richly personalized masterwork illustrations inside the exact 3x3 grid of the attached reference template image.

UNIFIED ARTISTIC UNIVERSE (MAGIC: THE GATHERING x LORD OF THE RINGS FUTURISTIC MAJESTY):
- Masterpiece digital oil painting style combining the mythic majesty of The Lord of the Rings (Rivendell, Lothlórien, Minas Tirith, dramatic volumetric god-rays) with futuristic solarpunk / arcane-science elegance (like flagship Magic: The Gathering illustrations by Magali Villeneuve, Seb McKinnon, and John Avon).
- MAXIMUM VISUAL DIVERSITY ACROSS ALL 9 PANELS: Every panel MUST strictly depict its unique historical person's authentic facial likeness (age, hair, features), their specific scientific instruments/phenomena, unique camera angle, and distinct color lighting described below. Do NOT repeat generic identical faces!

STRICT ZERO-TEXT & EXACT 3x3 GRID RULES (CRITICAL):
- ABSOLUTELY NO TEXT: Never write any names, words, letters, titles, numbers, plaques, or captions anywhere inside any panel! Even when a historical person's likeness is requested, paint ONLY their visual portrait and scene—ZERO written text!
- Preserve the exact 3 columns x 3 rows geometry of the black reference template edge-to-edge (100% canvas coverage, thin 6px solid black #000000 dividers between panels, ZERO white outer border).
- Keep full heads and shoulders comfortably inside each panel with breathing room below the top edge.

9 UNIQUE PERSONALIZED PANELS TO PAINT (left-to-right, top-to-bottom):
{panels_text}
"""


# ============================================================================
# 5. GABARIT 3x3 & DÉCOUPE INTELLIGENTE ANTI-BORDURE (384x232 EXACT)
# ============================================================================

def make_3x3_guide_template(width: int = 1536, height: int = 864, border: int = 8) -> Image.Image:
    img = Image.new("RGB", (width, height), (18, 24, 38))
    draw = ImageDraw.Draw(img)
    cell_w = width / GRID_COLS
    cell_h = height / GRID_ROWS
    for c in range(1, GRID_COLS):
        x = int(round(c * cell_w))
        draw.line([(x, 0), (x, height)], fill=(0, 0, 0), width=border)
    for r in range(1, GRID_ROWS):
        y = int(round(r * cell_h))
        draw.line([(0, y), (width, y)], fill=(0, 0, 0), width=border)
    return img


def trim_outer_uniform_border(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    row_std, row_mean = arr.std(axis=(1, 2)), arr.mean(axis=(1, 2))
    col_std, col_mean = arr.std(axis=(0, 2)), arr.mean(axis=(0, 2))
    valid_rows = np.where((row_std > 14) & (row_mean < 240))[0]
    valid_cols = np.where((col_std > 14) & (col_mean < 240))[0]

    if len(valid_rows) > h * 0.6 and len(valid_cols) > w * 0.6:
        return img.crop((int(valid_cols[0]), int(valid_rows[0]), int(valid_cols[-1]) + 1, int(valid_rows[-1]) + 1))
    return img


def find_grid_cuts(arr_axis_std: np.ndarray, expected_splits: int) -> list[int]:
    length = len(arr_axis_std)
    cuts = [0]
    search_radius = int(length * 0.055)
    for k in range(1, expected_splits):
        ideal = int(round((k * length) / expected_splits))
        lo = max(1, ideal - search_radius)
        hi = min(length - 1, ideal + search_radius)
        cuts.append(lo + int(np.argmin(arr_axis_std[lo:hi])))
    cuts.append(length)
    return cuts


def clean_single_tile_edges(tile: Image.Image) -> Image.Image:
    arr = np.asarray(tile.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    max_tx, max_ty = int(w * 0.08), int(h * 0.08)

    def is_border(line_px: np.ndarray) -> bool:
        return line_px.std() < 18 or line_px.mean() > 232 or line_px.mean() < 20

    top = 0
    while top < max_ty and is_border(arr[top, :, :]):
        top += 1
    bottom = h - 1
    while (h - 1 - bottom) < max_ty and is_border(arr[bottom, :, :]):
        bottom -= 1
    left = 0
    while left < max_tx and is_border(arr[:, left, :]):
        left += 1
    right = w - 1
    while (w - 1 - right) < max_tx and is_border(arr[:, right, :]):
        right -= 1

    pad_x = max(2, int((right - left) * 0.02))
    pad_y = max(2, int((bottom - top) * 0.02))
    return tile.crop((left + pad_x, top + pad_y, right - pad_x, bottom - pad_y))


def crop_to_exact_aspect(tile: Image.Image, target_w: int = TARGET_W, target_h: int = TARGET_H) -> Image.Image:
    w, h = tile.size
    target_ratio = target_w / target_h
    current_ratio = w / h

    if current_ratio > target_ratio:
        new_w = int(round(h * target_ratio))
        x0 = (w - new_w) // 2
        tile = tile.crop((x0, 0, x0 + new_w, h))
    elif current_ratio < target_ratio:
        new_h = int(round(w / target_ratio))
        y0 = int((h - new_h) * 0.22)
        tile = tile.crop((0, y0, w, y0 + new_h))

    return tile.resize((target_w, target_h), Image.Resampling.LANCZOS)


def smart_slice_3x3(mosaic_img: Image.Image, batch_cards: list[dict], output_dir: Path) -> list[str]:
    trimmed = trim_outer_uniform_border(mosaic_img.convert("RGB"))
    arr = np.asarray(trimmed, dtype=np.float32)
    x_cuts = find_grid_cuts(arr.std(axis=(0, 2)), GRID_COLS)
    y_cuts = find_grid_cuts(arr.std(axis=(1, 2)), GRID_ROWS)

    saved_ids = []
    for idx, card in enumerate(batch_cards):
        r, c = idx // GRID_COLS, idx % GRID_COLS
        raw_tile = trimmed.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
        final_tile = crop_to_exact_aspect(clean_single_tile_edges(raw_tile), TARGET_W, TARGET_H)
        out_path = output_dir / f"{card['id']}.webp"
        final_tile.save(out_path, format="WEBP", quality=82, method=6)
        saved_ids.append(card["id"])

    return saved_ids


# ============================================================================
# 6. EXPORT BASE64 AUTOMATIQUE DANS src/data/generatedCardImages.js
# ============================================================================

def export_base64_js_bundle(cards_dir: Path, js_out_path: Path) -> int:
    webp_files = sorted(cards_dir.glob("*.webp"))
    entries = {
        f.stem: f"data:image/webp;base64,{base64.b64encode(f.read_bytes()).decode('ascii')}"
        for f in webp_files
    }
    js_content = (
        "// AUTO-GENERATED BY scripts/generate_card_mosaics.py — DO NOT EDIT MANUALLY\n"
        f"// Contains {len(entries)} personalized Base64 WebP illustrations (384x232)\n"
        "export const GENERATED_CARD_IMAGES = "
        + json.dumps(entries, indent=2)
        + ";\n"
    )
    js_out_path.write_text(js_content, encoding="utf-8")
    size_mb = js_out_path.stat().st_size / (1024 * 1024)
    print(f"📦 Bundle Base64 synchronisé : {js_out_path.relative_to(ROOT_DIR)} ({len(entries)} cartes, {size_mb:.2f} Mo)")
    return len(entries)


# ============================================================================
# 7. APPEL GEMINI & BOUCLE PRINCIPALE
# ============================================================================

def generate_3x3_with_template(
    client: genai.Client, model_name: str, prompt: str, guide_img: Image.Image
) -> Image.Image:
    response = client.models.generate_content(
        model=model_name,
        contents=[guide_img, prompt],
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio="16:9"),
        ),
    )
    for candidate in getattr(response, "candidates", []) or []:
        content = getattr(candidate, "content", None)
        for part in getattr(content, "parts", []) or []:
            inline = getattr(part, "inline_data", None)
            if inline and getattr(inline, "data", None):
                return Image.open(BytesIO(inline.data))
    raise RuntimeError("Aucune image retournée par Gemini.")


def main():
    parser = argparse.ArgumentParser(description="Générateur 3x3 Personnalisé par Attributs + Base64")
    parser.add_argument("--api-key", default="", help="Clé API Gemini (sinon lue depuis .env)")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="gemini-2.5-flash-image ou gemini-3-pro-image-preview")
    parser.add_argument("--batch", type=int, default=0, help="Générer uniquement le batch N (1 à 38). 0 = tous.")
    parser.add_argument("--card-id", default="", help="Régénérer le batch contenant un ID précis (ex: ranaora-pascal)")
    parser.add_argument("--force", action="store_true", help="Régénérer même si les fichiers .webp existent déjà")
    parser.add_argument("--reslice-only", action="store_true", help="Redécouper les PNG locaux + recompiler Base64")
    parser.add_argument("--bundle-only", action="store_true", help="Recompiler uniquement generatedCardImages.js")
    parser.add_argument("--clean-old", action="store_true", help="Purger toutes les anciennes images avant génération")
    parser.add_argument("--dry-run", action="store_true", help="Afficher les prompts personnalisés sans appeler l'API")
    args = parser.parse_args()

    OUTPUT_CARDS_DIR.mkdir(parents=True, exist_ok=True)
    RAW_MOSAICS_DIR.mkdir(parents=True, exist_ok=True)

    if args.clean_old:
        removed = 0
        for old_f in list(OUTPUT_CARDS_DIR.glob("*.webp")) + list(RAW_MOSAICS_DIR.glob("mosaic_*.png")):
            old_f.unlink()
            removed += 1
        print(f"🧹 {removed} anciennes images supprimées !")

    if args.bundle_only:
        export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)
        return

    cards = load_all_cards_from_repo()
    total_batches = math.ceil(len(cards) / BATCH_SIZE)
    print(f"🧙‍♂️ {len(cards)} cartes chargées avec tous leurs attributs FR+EN -> {total_batches} planches 3x3.")

    target_batch = args.batch
    if args.card_id:
        for idx, c in enumerate(cards):
            if c["id"] == args.card_id:
                target_batch = (idx // BATCH_SIZE) + 1
                print(f"🎯 Carte '{args.card_id}' trouvée dans le Batch {target_batch:02d} (case {(idx % BATCH_SIZE) + 1}/9).")
                break
        if not target_batch:
            print(f"❌ ID de carte introuvable : {args.card_id}", file=sys.stderr)
            sys.exit(1)

    if args.dry_run:
        b_idx = (target_batch - 1) if target_batch else 0
        sample = cards[b_idx * BATCH_SIZE : (b_idx + 1) * BATCH_SIZE]
        print(f"\n--- PROMPT PERSONNALISÉ (BATCH {b_idx + 1:02d}/{total_batches}) ---\n")
        print(build_3x3_prompt(sample))
        return

    guide_template = make_3x3_guide_template()
    client = None
    if not args.reslice_only:
        client = genai.Client(api_key=load_gemini_api_key(args.api_key))

    for b_idx in range(total_batches):
        batch_num = b_idx + 1
        if target_batch and target_batch != batch_num:
            continue

        batch_cards = cards[b_idx * BATCH_SIZE : (b_idx + 1) * BATCH_SIZE]
        raw_path = RAW_MOSAICS_DIR / f"mosaic_3x3_{batch_num:02d}.png"

        all_exist = all((OUTPUT_CARDS_DIR / f"{c['id']}.webp").exists() for c in batch_cards)
        if all_exist and not args.force and not args.reslice_only and not args.card_id:
            print(f"⏭️  Batch {batch_num:02d}/{total_batches} déjà présent, suivant.")
            continue

        if args.reslice_only:
            if raw_path.exists():
                smart_slice_3x3(Image.open(raw_path), batch_cards, OUTPUT_CARDS_DIR)
                print(f"✂️  Batch {batch_num:02d} redécoupé.")
            continue

        prompt = build_3x3_prompt(batch_cards)
        names_preview = ", ".join(c["name"] for c in batch_cards[:3])
        print(f"🎨 Batch {batch_num:02d}/{total_batches} [{names_preview}, ...]")

        mosaic_img = None
        for attempt in range(1, 4):
            try:
                mosaic_img = generate_3x3_with_template(client, args.model, prompt, guide_template)
                break
            except Exception as exc:
                print(f"   ⚠️ Tentative {attempt}/3 : {exc}")
                if attempt == 3:
                    raise
                time.sleep(4 * attempt)

        mosaic_img.save(raw_path, format="PNG")
        sliced = smart_slice_3x3(mosaic_img, batch_cards, OUTPUT_CARDS_DIR)
        print(f"   ✅ {len(sliced)} illustrations uniques découpées !")
        export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)

        if batch_num < total_batches and not target_batch:
            time.sleep(1.8)

    export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)
    print("\n🎉 Toutes les cartes personnalisées sont injectées dans src/data/generatedCardImages.js !")


if __name__ == "__main__":
    main()