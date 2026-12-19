#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/generate_card_mosaics.py
Générateur INDIVIDUEL (1 carte = 1 peinture 16:9 dédiée, zéro grille, zéro contamination) :
- Cache photo persistant (scripts/ref_photos_cache/<id>/) : ne retélécharge JAMAIS si déjà présent !
- Regard humain naturel & expressif (fini les barres laser X-Men et les têtes d'animaux-totems).
- Arrière-plans monumentaux style Magic: The Gathering (John Avon / Magali Villeneuve / Seb McKinnon)
  construits sur mesure depuis tous les attributs de la carte.
- Feature unitaire : `--card-id dumont-rene` (+ `--custom-note "..."`) pour refaire UNE seule carte en 4s !
- `--rollback` conservé pour tout purger et réinitialiser generatedCardImages.js à {}.
"""

# =============================================================================
# HARD Windows SSL / Certifi Bypass (Must be at the absolute top)
# =============================================================================
import os
import ssl
import certifi

os.environ["SSL_CERT_FILE"] = certifi.where()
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

import re
import sys
import html
import json
import time
import shutil
import base64
import hashlib
import argparse
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image
from google import genai
from google.genai import types

# ============================================================================
# 1. CONFIGURATION & CHEMINS
# ============================================================================

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT_DIR / "src"
SRC_DATA_DIR = SRC_DIR / "data"
OUTPUT_CARDS_DIR = ROOT_DIR / "public" / "cards"
RAW_MOSAICS_DIR = ROOT_DIR / "scripts" / "mosaics_raw"
# Cache PERSISTANT des photos Web : jamais retéléchargé si déjà présent sur le disque !
PERSISTENT_REFS_DIR = ROOT_DIR / "scripts" / "ref_photos_cache"
LEGACY_TEMP_REFS_DIR = ROOT_DIR / "scripts" / "ref_photos_tmp"
CUSTOM_NOTES_JSON = ROOT_DIR / "scripts" / "card_custom_notes.json"
BASE64_JS_OUTPUT = SRC_DATA_DIR / "generatedCardImages.js"

HTTP_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,fr;q=0.8",
}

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

DEFAULT_MODEL = "gemini-3.1-flash-image"

# Ratio exact du cadre illustration de HoloCard (240:145 -> 384x232 px)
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
# 3. LECTURE COMPLÈTE DES ATTRIBUTS FR + EN DE CHAQUE CARTE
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
    en_map: dict[str, dict] = {}
    pattern = re.compile(r"""['"]([a-z0-9-]+)['"]\s*:\s*\{([^{}]*?)\}""", re.DOTALL)

    for filepath in JS_EN_TRANSLATION_SOURCES:
        if not filepath.exists():
            continue
        content = filepath.read_text(encoding="utf-8")
        for m in pattern.finditer(content):
            cid, body = m.group(1), m.group(2)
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
            content,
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

    sym_db = ROOT_DIR / "scripts" / "symmetric_pairs_db.json"
    if sym_db.exists():
        try:
            sym_data = json.loads(sym_db.read_text(encoding="utf-8"))
            sym_en = sym_data.get("translations_en", {})
            for sc in sym_data.get("cards", []):
                cid = sc.get("id", "")
                if not cid or cid in seen_ids:
                    continue
                en_info = sym_en.get(cid, {})
                is_sci = sc.get("faction") != "destroyers" and sc.get("v2Type", "unit") == "unit"
                seen_ids.add(cid)
                cards.append({
                    "id": cid,
                    "name": sc.get("name", ""),
                    "name_en": en_info.get("name") or sc.get("name", ""),
                    "years": sc.get("years", ""),
                    "years_en": en_info.get("years") or sc.get("years", ""),
                    "discipline": sc.get("discipline", ""),
                    "discipline_en": en_info.get("discipline") or sc.get("discipline", ""),
                    "distinction": sc.get("distinction", ""),
                    "rarity": sc.get("rarity", "legendary"),
                    "faction": sc.get("faction", "regenerators"),
                    "cardType": sc.get("cardType") or ("scientist" if is_sci else "process"),
                    "row": sc.get("row") or "biosphere",
                    "power": int(sc.get("atk", 0)) + int(sc.get("hp", 0)),
                    "mechanic": sc.get("mechanic", "none"),
                    "abilityName": sc.get("abilityName", ""),
                    "abilityName_en": en_info.get("abilityName") or sc.get("abilityName", ""),
                    "abilityEffect": sc.get("abilityEffect", ""),
                    "abilityEffect_en": en_info.get("abilityEffect") or sc.get("v2AbilityEn") or sc.get("abilityEffect", ""),
                    "planetaryWarning": sc.get("planetaryWarning", ""),
                    "planetaryWarning_en": en_info.get("planetaryWarning") or sc.get("planetaryWarning", ""),
                    "quote": sc.get("quote", ""),
                    "quote_en": en_info.get("quote") or sc.get("quote", ""),
                    "holoStyle": sc.get("holoStyle") or "emerald-earth",
                    "emblem": sc.get("emblem") or "biosphere",
                })
        except Exception as exc:
            print(f"⚠️ Lecture symmetric_pairs_db.json ignorée : {exc}")

    return cards


# ============================================================================
# 4. CLASSIFICATION HUMAIN vs SCÉNOGRAPHIE & CACHE PHOTO PERSISTANT
# ============================================================================

NON_PERSON_NAME_KEYWORDS = (
    "Tradition ",
    "Sagesse ",
    "Wisdom",
    "Principe de la Septième",
    "Seventh Generation",
    "Sort :",
    "Spell:",
)

NON_PERSON_IDS = {
    "crisis-climate",
    "crisis-entropy",
    "crisis-fog",
    "awakening-sobriety",
}

DUO_PHOTO_QUERIES = {
    "masson-delmotte-jouzel": [
        "Valérie Masson-Delmotte climatologue portrait photo",
        "Jean Jouzel climatologue portrait photo",
    ],
    "reg-041": [
        "Fritz Haber chemist portrait photo",
        "Carl Bosch chemist portrait photo",
    ],
    "reg-061": [
        "Roger Revelle oceanographer portrait photo",
        "Hans Suess physicist portrait photo",
    ],
}


def is_real_human_card(card: dict) -> bool:
    cid = card["id"]
    if cid in NON_PERSON_IDS or card["faction"] == "destroyers":
        return False
    if card["row"] == "planetary_boundary" or card["cardType"] in ("spell", "process", "boundary"):
        return False

    name_fr, name_en = card.get("name", ""), card.get("name_en", "")
    if name_fr.startswith("Sort") or name_en.startswith("Spell"):
        return False
    if "Pierre Rabhi" in name_fr or "Lao Tseu" in name_fr:
        return True
    if any(kw in name_fr or kw in name_en for kw in NON_PERSON_NAME_KEYWORDS):
        return False

    return card["cardType"] == "scientist"


def _http_get_bytes(url: str, timeout: float = 6.5) -> bytes:
    req = urllib.request.Request(url, headers=HTTP_HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def search_web_portrait_urls(query: str, max_urls: int = 10) -> list[str]:
    urls: list[str] = []
    seen: set[str] = set()

    def _add(u: str):
        u = html.unescape(u).strip()
        if not u.startswith("http"):
            return
        low = u.lower()
        if any(bad in low for bad in ("gstatic.com/images", "favicon", ".svg", "1x1", "pixel", "logo")):
            return
        if u not in seen:
            seen.add(u)
            urls.append(u)

    # 1. Google Images
    try:
        q_enc = urllib.parse.quote_plus(query)
        g_html = _http_get_bytes(f"https://www.google.com/search?q={q_enc}&tbm=isch&hl=en").decode("utf-8", errors="ignore")
        for m in re.finditer(r'\["(https?://[^"]+\.(?:jpg|jpeg|png|webp))",\d+,\d+\]', g_html, re.IGNORECASE):
            _add(m.group(1))
            if len(urls) >= max_urls:
                return urls
    except Exception:
        pass

    # 2. Bing Images
    try:
        q_enc = urllib.parse.quote_plus(query)
        b_html = _http_get_bytes(f"https://www.bing.com/images/search?q={q_enc}&form=HDRSC2&first=1").decode("utf-8", errors="ignore")
        for m in re.finditer(r"murl&quot;:&quot;(https?://[^&]+?)&quot;", b_html):
            _add(m.group(1))
            if len(urls) >= max_urls:
                return urls
    except Exception:
        pass

    # 3. Wikimedia Commons
    try:
        q_enc = urllib.parse.quote_plus(query.replace("scientist portrait photo", "").strip())
        w_url = (
            f"https://commons.wikimedia.org/w/api.php?action=query&generator=search"
            f"&gsrsearch={q_enc}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=512&format=json"
        )
        w_data = json.loads(_http_get_bytes(w_url).decode("utf-8", errors="ignore"))
        for p in w_data.get("query", {}).get("pages", {}).values():
            for ii in p.get("imageinfo", []):
                thumb = ii.get("thumburl") or ii.get("url") or ""
                if thumb:
                    _add(thumb)
    except Exception:
        pass

    return urls[:max_urls]


def get_or_download_reference_images(
    card: dict, max_photos: int = 4, refresh_refs: bool = False
) -> list[Image.Image]:
    """
    Charge les photos de référence depuis le CACHE DISQUE PERSISTANT (`scripts/ref_photos_cache/<id>/`).
    - S'il y a déjà >= 1 image dans ce dossier (ou dans l'ancien dossier ref_photos_tmp), ZÉRO téléchargement Web !
    - Tu peux aussi déposer ta propre photo dans `scripts/ref_photos_cache/<card-id>/` et le script l'utilisera directement.
    """
    if not is_real_human_card(card):
        return []

    cid = card["id"]
    card_cache_dir = PERSISTENT_REFS_DIR / cid
    card_cache_dir.mkdir(parents=True, exist_ok=True)

    # Migration automatique si des photos existaient déjà dans l'ancien dossier ref_photos_tmp
    legacy_dir = LEGACY_TEMP_REFS_DIR / cid
    if legacy_dir.exists() and not any(card_cache_dir.iterdir()):
        for old_img in legacy_dir.glob("*.*"):
            shutil.copy2(old_img, card_cache_dir / old_img.name)

    if refresh_refs:
        for f in card_cache_dir.glob("ref_*.*"):
            f.unlink()

    cached_files = sorted(
        [f for f in card_cache_dir.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")]
    )

    # Si on a déjà des photos sur le disque -> ZÉRO requête Web !
    if cached_files:
        loaded = []
        for f in cached_files[:max_photos]:
            try:
                loaded.append(Image.open(f).convert("RGB"))
            except Exception:
                pass
        if loaded:
            print(f"   📁 [{cid}] {len(loaded)} photo(s) chargée(s) depuis le cache local (0 téléchargement)")
            return loaded

    # Sinon seulement, on télécharge 3 à 4 portraits une seule fois et on les garde en cache
    raw_name = card["name"].replace("Sort : ", "").replace("Spell: ", "")
    clean_person = re.sub(r"\s*\([^)]*\)", "", raw_name).split("—")[0].split("•")[0].strip()

    if cid in DUO_PHOTO_QUERIES:
        q1, q2 = DUO_PHOTO_QUERIES[cid]
        u1 = search_web_portrait_urls(q1, max_urls=6)
        u2 = search_web_portrait_urls(q2, max_urls=6)
        candidate_urls = [u for pair in zip(u1, u2) for u in pair] + u1[len(u2):] + u2[len(u1):]
    elif cid == "ranaora-pascal":
        # Pas de scraping aléatoire si aucune photo perso n'est mise dans ref_photos_cache/ranaora-pascal/
        return []
    else:
        candidate_urls = search_web_portrait_urls(f"{clean_person} scientist portrait photo", max_urls=12)

    loaded_imgs: list[Image.Image] = []
    idx = 1
    for url in candidate_urls:
        if len(loaded_imgs) >= max_photos:
            break
        try:
            raw = _http_get_bytes(url, timeout=5.5)
            im = Image.open(BytesIO(raw)).convert("RGB")
            if im.width < 110 or im.height < 110:
                continue
            im.thumbnail((512, 512), Image.Resampling.LANCZOS)
            out_f = card_cache_dir / f"ref_{idx:02d}.jpg"
            im.save(out_f, format="JPEG", quality=86)
            loaded_imgs.append(im)
            idx += 1
        except Exception:
            continue

    print(f"   🌐 [{cid}] {len(loaded_imgs)} photo(s) téléchargée(s) et mises en cache permanent")
    return loaded_imgs


# ============================================================================
# 5. DIRECTION ARTISTIQUE "MAGIC: THE GATHERING" (YEUX NATURELS & GRANDS DÉCORS)
# ============================================================================

# 12 styles de tenues variés (fini le même plastron métallique cloné sur tout le monde !)
NOBLE_ATTIRE_STYLES = [
    "flowing deep-indigo astronomical velvet robes embroidered with fine gold constellation threads",
    "tailored emerald-and-linen Lothlórien scholar tunic with delicate botanical silver filigree",
    "regal burgundy-and-bronze Renaissance-futuristic longcoat with high collar and intricate astrolabe clasp",
    "ivory-and-sapphire silk celestial vestments with subtle woven geometric light-patterns",
    "weathered expedition cloak of warm russet wool and subtle mithril trim over finely tailored field attire",
    "opulent forest-green and amber velvet mantle with carved wooden-and-gold botanical brooches",
    "sleek midnight-teal solarpunk scholar coat accented with warm copper and luminous crystal inlays",
    "saffron-gold and deep-ocean-blue ceremonial silk robes with flowing sleeves",
    "charcoal-velvet and silver-thread academic high-mage cape with a subtle luminous prism medallion",
    "warm ochre and olive-green master-artisan cloak with finely crafted brass instruments at the belt",
]

# Grands arrière-plans panoramiques style John Avon / Magali Villeneuve (MTG Lands)
MTG_GRAND_BACKGROUNDS = {
    "biosphere": [
        "vast sun-drenched valley of giant ancient trees, cascading turquoise waterfalls, and distant misty peaks",
        "luminous coastal sanctuary where wildflower cliffs overlook crystal coral reefs and golden sunrise waves",
        "majestic terraced botanical gardens bathed in golden-hour sunbeams with birds soaring in the distance",
        "emerald rainforest canopy pierced by cathedral shafts of warm morning light and rising river mist",
        "serene alpine meadow and glacial mirror-lake framed by blooming forests and towering snow-capped mountains",
        "ancient sacred mangrove lagoon glowing with soft turquoise bioluminescence at twilight",
    ],
    "matter_energy": [
        "grand sunlit marble observatory-atrium with towering stained-glass windows, brass astrolabes, and warm sunbeams",
        "majestic cliffside solar sanctuary above a sea of golden clouds with crystalline light-collectors",
        "cathedral-like hall of warm copper coils, suspended glass prisms, and gentle arcs of golden starlight",
        "high mountain astronomical terrace at sunset overlooking dramatic thunderheads and golden horizon light",
        "grand vaulted alchemical library lit by warm amber lanterns and floating spheres of gentle golden light",
        "crystalline geothermal sanctuary where warm mineral springs meet sleek golden solarpunk arches",
    ],
    "pure_theory": [
        "open-air marble balcony suspended before a breathtaking starry nebula and golden celestial armillary spheres",
        "vast luminous library of soaring stone arches, floating geometric polyhedra of soft starlight, and twilight sky",
        "still twilight mirror-water sanctuary reflecting constellations, aurora ribbons, and delicate geometric light-lines",
        "high Rivendell-inspired colonnade overlooking infinite starry cosmos and shimmering harmonic wave-patterns",
        "serene observatory dome open to the Milky Way with subtle translucent mathematical constellations in the air",
    ],
    "economy_philosophy": [
        "sunlit classical marble amphitheater harmoniously intertwined with ancient olive trees and flowing water channels",
        "peaceful solarpunk hillside town of warm stone, lush rooftop gardens, windmills, and golden afternoon light",
        "majestic open rotunda overlooking fertile terraced valleys, winding rivers, and balanced golden light",
        "timeless courtyard sanctuary with a giant ancient banyan/oak tree, warm lantern light, and distant mountains",
        "harmonious harbor plaza at golden sunrise where sailboats, gardens, and graceful arches meet the sea",
    ],
    "planetary_boundary": [
        "breathtaking orbital vista of planet Earth shining in deep space with delicate atmospheric aurora light",
        "sweeping high-altitude panorama where Earth's curved blue-and-green horizon meets the starry cosmos",
    ],
}

MTG_DESTROYER_BACKGROUNDS = [
    "vast volcanic industrial basin of towering dark smokestacks, glowing magma fissures, and ash-laden storm clouds",
    "colossal rust-and-obsidian strip-mine canyon under a dramatic blood-orange eclipse sky",
    "endless brutalist labyrinth of dark cooling towers and red warning lights beneath turbulent lightning clouds",
    "scorched cracked-earth wasteland stretching toward a horizon of roaring oil-fire plumes",
    "storm-battered iron offshore mega-rig surrounded by churning ink-black ocean swells",
]

HOLO_COLOR_HARMONY = {
    "gold-nobel": "warm golden-hour sunlight, rich amber highlights, and deep ultramarine sky contrast",
    "prism-fields": "ethereal twilight sapphire, soft cyan starlight, and delicate violet atmospheric haze",
    "emerald-earth": "lush emerald foliage tones, warm sunlit gold, and crisp turquoise water reflections",
    "crimson-crisis": "dramatic chiaroscuro of smoldering ember-crimson, slate grey smoke, and stormy ochre",
}

# Détails biographiques subtils, naturels et élégants (SANS yeux lasers ni têtes d'animaux !)
CUSTOM_CARD_ART_DIRECTION = {
    "curie-marie": (
        "authentic, dignified portrait of Marie Curie with natural expressive eyes and warm intelligent gaze, "
        "dressed in dark-sapphire and silver-embroidered velvet scholar robes, holding a delicate glass flask "
        "emitting a soft, enchanting Cherenkov emerald-turquoise glow that illuminates her hands and face, "
        "set before a grand vaulted Parisian-meets-Rivendell sunlit stone laboratory with brass electrometer instruments"
    ),
    "grothendieck-alexandre": (
        "authentic, deeply expressive portrait of elder Alexandre Grothendieck (shaved head, gentle piercing natural eyes, ascetic wisdom) "
        "in a humble yet noble olive-and-linen sage cloak, standing in a sunlit southern-French wild olive grove overlooking misty mountains, "
        "with a subtle translucent golden geometric topos polyhedron floating softly above his open palm"
    ),
    "carnot-sadi": (
        "authentic portrait of young Sadi Carnot with natural thoughtful eyes, wearing an elegant 19th-century dark-navy and gold-braided "
        "scholar-officer coat, standing in a grand sunlit hall of gleaming brass thermodynamic cylinders where a gentle swirl of warm golden flame "
        "and cool blue mist dances in perfect equilibrium"
    ),
    "lorius-claude": (
        "authentic portrait of Claude Lorius with natural warm weathered eyes in a noble fur-trimmed polar expedition coat, "
        "standing before breathtaking towering sapphire Antarctic glaciers under a soft green-and-violet aurora australis, "
        "examining a translucent cylinder of ancient Vostok ice sparkling with tiny trapped golden air bubbles"
    ),
    "de-gennes-pg": (
        "authentic portrait of Pierre-Gilles de Gennes (tall lean French physicist, silver-grey hair, clean-shaven—no mustache, warm natural eyes), "
        "in a refined slate-blue velvet scholar coat, observing shimmering iridescent soap-film and liquid-crystal ribbons floating in sunbeams "
        "before an open marble archway overlooking the sea"
    ),
    "duminil-copin-hugo": (
        "authentic portrait of curly-haired mathematician Hugo Duminil-Copin wearing his glasses with natural bright friendly eyes, "
        "in a tailored midnight-blue scholar coat on a Rivendell-like stone terrace, with a delicate glowing 3D honeycomb percolation crystal lattice "
        "suspended gently in the air beside him against misty mountains"
    ),
    "aspect-alain": (
        "authentic portrait of Alain Aspect with his iconic mustache, glasses, and natural warm intelligent eyes, "
        "wearing a deep-burgundy and gold-trimmed velvet scholar coat in a grand astronomical optics gallery, "
        "as two delicate entangled threads of cyan and rose starlight curve gracefully between crystal prisms behind him"
    ),
    "lhuillier-anne": (
        "authentic portrait of Anne L'Huillier wearing her glasses with natural warm radiant eyes, dressed in elegant royal-crimson and gold-embroidered "
        "velvet robes, standing in a luminous vaulted gallery where a crystal prism splits a sunbeam into delicate ultra-fine golden harmonic light-waves"
    ),
    "masson-delmotte-jouzel": (
        "double portrait of two real French climatologists side-by-side with natural warm expressive eyes—curly-haired Valérie Masson-Delmotte on the left "
        "and silver-haired Jean Jouzel on the right—in noble emerald-and-silver cloaks atop a sunlit alpine ridge where dark storm clouds part "
        "to reveal a brilliant blue sky over glaciers and forests"
    ),
    "villani-cedric": (
        "authentic portrait of Cédric Villani with natural expressive eyes, wearing his signature silk lavaliere cravat, small golden spider brooch, "
        "and a rich plum-velvet Romantic-futuristic coat, standing under a starry astronomical dome where delicate golden kinetic-wave curves shimmer softly"
    ),
    "duflo-esther": (
        "authentic portrait of Esther Duflo with natural warm compassionate eyes, in an emerald-and-gold embroidered cloak, "
        "standing before a magnificent sunlit golden banyan tree and flourishing terraced village gardens with a subtle golden balance-scale emblem"
    ),
    "dumont-rene": (
        "authentic human portrait of elder French agronomist René Dumont (100% real human face with white hair, wrinkles, and natural passionate eyes—NO animal head!) "
        "wearing his iconic red knit sweater beneath an open forest-green cloak, holding a simple clear glass of pure water in one hand and a ripe red apple in the other, "
        "standing before a sweeping sunlit panorama of lush agroforestry orchards and clear flowing streams"
    ),
    "ranaora-pascal": (
        "flattering, majestic Magic: The Gathering portrait of a charismatic 38-year-old Malagasy-French polymath (Ranaora Pascal) with natural warm confident eyes, "
        "wearing an elegant emerald-and-solar-gold linen-and-leather coastal archmage coat, standing on a panoramic cliff overlooking turquoise tropical ocean waves, "
        "Nosy Lonjo sugarloaf island, and ancient baobabs at golden sunrise, with a subtle glowing golden thermodynamic sun-astrolabe floating above his palm"
    ),
    "barrau-aurelien": (
        "authentic, dignified waist-up environmental portrait of French astrophysicist Aurélien Barrau (long wavy dark-brown hair, gentle poetic expression, natural warm human eyes) "
        "wearing a weathered forest-green and deep-indigo astronomical velvet cloak with bronze astrolabe clasps, standing in a sunlit alpine wildflower meadow at the edge of an ancient forest "
        "opening onto a sweeping twilight sky where a distant golden-ringed relativistic black hole nebula shimmers softly above snow-capped peaks"
    ),
    "connes-alain": (
        "authentic, dignified waist-up environmental portrait of French mathematician Alain Connes (glasses, warm intelligent smile, natural expressive human eyes) "
        "wearing tailored sapphire-and-silver Rivendell-like scholar robes, standing on an open marble astronomical colonnade overlooking a serene twilight mirror-lake and starry Milky Way, "
        "with subtle translucent golden noncommutative spectral polyhedra and harmonic wave-lines floating gently beside him"
    ),
    "rovelli-carlo": (
        "authentic, dignified waist-up environmental portrait of theoretical physicist Carlo Rovelli (curly silver-grey hair, rimless glasses, warm thoughtful gaze, natural human eyes) "
        "wearing an ochre-and-midnight-blue Renaissance-solarpunk scholar coat, standing on a sunlit Mediterranean stone terrace overlooking turquoise sea waves and golden horizon clouds, "
        "observing a delicate luminous woven network of golden quantum spin-loops suspended above an antique brass hourglass"
    ),
}


def strip_card_jargon(text: str) -> str:
    cleaned = re.sub(r"^[A-ZÀ-ÖØ-Þ\s\+\-]+:\s*", "", text or "")
    cleaned = re.sub(
        r"\b(Draw \d+[^.]*\.?|Piochez \d+[^.]*\.?|Grants \+\d+[^.]*\.?|Octroie \+\d+[^.]*\.?|Power|Force|non-Hero|non-Héros|row|ligne|card|carte|unit|unité|spell|sort)\b",
        "",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(r"\(\d{4}\)", "", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip(" .,;:-")[:160]


def extract_concrete_props(card: dict) -> str:
    corpus = " ".join([
        card.get("discipline_en", ""),
        card.get("abilityName_en", ""),
        card.get("planetaryWarning_en", ""),
        card.get("quote_en", ""),
    ])
    low = corpus.lower()

    props = []
    keyword_visuals = [
        (("ozone", "cfc", "dobson", "uv-b"), "shimmering high-altitude ozone aurora filtering harsh sunlight above stratospheric clouds"),
        (("coral", "reef", "aragonite", "pteropod"), "sunlit underwater coral reef gardens and delicate translucent sea-butterflies"),
        (("peatland", "mangrove", "kelp", "seagrass"), "misty emerald mangrove roots, clear coastal lagoons, and swaying underwater kelp"),
        (("amazon", "flying river", "rainforest", "deforest"), "vast emerald Amazonian rainforest canopy with golden mist rising like flying rivers"),
        (("bee", "pollinat", "insect", "butterfly"), "wildflowers visited by golden honeybees and butterflies in warm sunlight"),
        (("seed", "svalbard", "legume", "soil", "humus", "mycorrhiz"), "rich living soil, golden seeds, and softly glowing root networks"),
        (("aquifer", "river", "water", "hydrolog", "irrigation", "subak", "aral"), "crystal-clear terraced water channels, winding river deltas, and lush riverbanks"),
        (("glacier", "ice", "antarctic", "arctic", "albedo", "permafrost", "amoc"), "majestic blue-white glaciers, polar sea ice, and deep ocean currents"),
        (("nitrogen", "phosphor", "ammonia", "eutrophic"), "fertile green watersheds, crystalline minerals, and clear mountain lakes"),
        (("plastic", "pfas", "chemical", "ddt", "lead", "toxic"), "contrast between dark industrial residue and crystal-clear purified nature"),
        (("coal", "oil", "tar sand", "methane", "gas", "diesel"), "towering dark iron refineries, glowing furnace smoke, and scorched earth"),
        (("solar", "photovolt", "wind", "rail", "cogeneration", "cookstove"), "graceful solarpunk architecture, gleaming solar glass panels, and clean electric rail arches"),
        (("satellite", "orbit", "sputnik", "rocket", "kessler"), "Earth's glowing blue curved horizon seen from orbit with golden brass-and-glass satellites"),
    ]
    for keys, visual in keyword_visuals:
        if any(k in low for k in keys):
            props.append(visual)
        if len(props) >= 2:
            break

    ab_concept = strip_card_jargon(card.get("abilityName_en", ""))
    warn_concept = strip_card_jargon(card.get("planetaryWarning_en", ""))
    detail = f"{ab_concept} — {warn_concept}".strip(" —")
    return f"{', '.join(props)}; illustrating {detail}" if props else f"illustrating {detail}"


def build_single_card_prompt(card: dict, has_ref_photos: bool, custom_note: str = "") -> str:
    """
    Construit un prompt plein-cadre 16:9 digne d'une illustration Magic: The Gathering :
    - Vraies personnes : portrait fidèle aux yeux naturels + vêtements nobles variés + paysage/arrière-plan grandiose lié à leur œuvre.
    - Sorts / Processus / Traditions : pure scénographie grandiose sans aucun visage humain.
    """
    cid = card["id"]
    faction = card["faction"]
    c_type = card["cardType"]
    row = card.get("row") or "biosphere"
    holo = card.get("holoStyle") or "emerald-earth"

    h_val = int(hashlib.md5(cid.encode("utf-8")).hexdigest(), 16)
    color_harmony = HOLO_COLOR_HARMONY.get(holo, HOLO_COLOR_HARMONY["emerald-earth"])
    props = extract_concrete_props(card)

    bg_pool = MTG_GRAND_BACKGROUNDS.get(row, MTG_GRAND_BACKGROUNDS["biosphere"])
    grand_bg = bg_pool[h_val % len(bg_pool)]
    des_bg = MTG_DESTROYER_BACKGROUNDS[h_val % len(MTG_DESTROYER_BACKGROUNDS)]
    attire = NOBLE_ATTIRE_STYLES[h_val % len(NOBLE_ATTIRE_STYLES)]

    extra_directive = f"\nSPECIAL ART DIRECTION NOTE FOR THIS CARD: {custom_note}\n" if custom_note else ""

    # CAS A : VRAIE PERSONNE PHYSIQUE
    if is_real_human_card(card):
        framer_list = [
            "off-center rule-of-thirds medium portrait opening onto a vast sweeping background vista",
            "cinematic environmental portrait (waist-up) showcasing a breathtaking deep landscape behind them",
            "majestic three-quarter portrait framed by grand architecture opening onto a panoramic horizon",
            "narrative medium shot in action amidst a richly detailed natural and scientific sanctuary",
        ]
        framing = framer_list[h_val % len(framer_list)]
        clean_name = card["name_en"].replace("Spell: ", "").replace("Sort : ", "")

        ref_instruction = (
            "- ATTACHED REFERENCE PHOTOS: Use the attached real photographs to preserve **100% of this person's true, unmistakable human facial likeness** "
            "(exact facial bone structure, hairstyle, glasses if worn, mustache/beard, age, and warm intelligent human expression). Combine into ONE seamless painting."
            if has_ref_photos
            else f"- Depict the recognizable historical likeness of {clean_name} ({card['years_en']})."
        )

        if custom_note:
            subject_desc = (
                f"{framing} of {clean_name} ({card['years_en']}, {card['discipline_en']}): "
                f"{custom_note}. Clothed with noble Magic: The Gathering / solarpunk elegance ({attire} adapted to their real signature look), "
                f"with **natural, expressive, lifelike human eyes** and authentic facial likeness"
            )
        elif cid in CUSTOM_CARD_ART_DIRECTION:
            subject_desc = CUSTOM_CARD_ART_DIRECTION[cid]
        else:
            subject_desc = (
                f"{framing} of {clean_name} ({card['years_en']}, {card['discipline_en']}), wearing {attire}, "
                f"with **natural, expressive, lifelike human eyes** catching warm ambient light, "
                f"interacting with subtle refined scientific instruments or natural elements ({props}) "
                f"set against a breathtaking background of a {grand_bg}"
            )

        return f"""Create a single, full-bleed 16:9 masterwork digital oil painting in the prestigious artistic tradition of **Magic: The Gathering** (by Magali Villeneuve, John Avon, and Donato Giancola) and **The Lord of the Rings** fine art.

SUBJECT & SCENOGRAPHY:
{subject_desc}
Color & Lighting Harmony: {color_harmony}.{extra_directive}

CRITICAL PORTRAIT & QUALITY RULES:
{ref_instruction}
- NATURAL EYES & REAL HUMAN ANATOMY: Paint **natural, expressive human eyes** (NO glowing X-Men laser beams shooting across the face! At most a gentle natural catchlight). NEVER replace a human head with an animal head!
- BREATHTAKING BACKGROUND: Make the background environment expansive, luminous, deeply detailed, and uniquely tailored to their scientific domain—like a flagship Magic: The Gathering legendary card!
- NO TEXT OR BORDERS: Edge-to-edge full-bleed painting filling 100% of the 16:9 frame. Strictly ZERO text, ZERO letters, ZERO names, ZERO card frames or watermarks!
"""

    # CAS B : SORTS, PROCESSUS, CRISES & TRADITIONS COLLECTIVES (0 HUMAIN)
    disc = card.get("discipline_en") or card.get("discipline", "")
    warning = strip_card_jargon(card.get("planetaryWarning_en") or card.get("planetaryWarning", ""))

    if faction == "regenerators":
        scene_core = (
            f"Sweeping, awe-inspiring wide-angle environmental & architectural painting illustrating '{disc}': "
            f"{props}, set within a {grand_bg}. Conveys the ecological truth: '{warning}'."
        )
    else:
        scene_core = (
            f"Dramatic, monumental wide-angle dark-industrial / climatic phenomenon painting illustrating '{disc}': "
            f"{props}, unfolding across a {des_bg}. Conveys the physical warning: '{warning}'."
        )

    return f"""Create a single, full-bleed 16:9 masterwork environmental painting in the prestigious landscape tradition of **Magic: The Gathering** (like John Avon, Noah Bradley, and Seb McKinnon Lands & Spells).

SCENOGRAPHY & ATMOSPHERE:
{scene_core}
Color & Lighting Harmony: {color_harmony}.{extra_directive}

CRITICAL RULES:
- STRICTLY NO HUMAN PORTRAITS OR FACES: Focus 100% on the breathtaking landscape, architecture, natural phenomenon, or industrial machinery at a grand epic scale!
- Edge-to-edge full-bleed painting filling 100% of the 16:9 canvas. Strictly ZERO text, ZERO letters, ZERO numbers, ZERO borders, ZERO card frames!
"""


# ============================================================================
# 6. GÉNÉRATION UNITAIRE 16:9 & MISE À JOUR BASE64 INCRÉMENTALE
# ============================================================================

def crop_to_card_aspect(img: Image.Image, target_w: int = TARGET_W, target_h: int = TARGET_H) -> Image.Image:
    """Ajuste l'image 16:9 plein cadre au ratio exact 240:145 (384x232) de HoloCard."""
    img = img.convert("RGB")
    w, h = img.size
    target_ratio = target_w / target_h
    current_ratio = w / h

    if current_ratio > target_ratio:
        new_w = int(round(h * target_ratio))
        x0 = (w - new_w) // 2
        img = img.crop((x0, 0, x0 + new_w, h))
    elif current_ratio < target_ratio:
        new_h = int(round(w / target_ratio))
        y0 = int((h - new_h) * 0.20)  # Garde le haut pour ne jamais couper le sommet d'un crâne
        img = img.crop((0, y0, w, y0 + new_h))

    return img.resize((target_w, target_h), Image.Resampling.LANCZOS)


def generate_single_card_artwork(
    client: genai.Client,
    model_name: str,
    prompt: str,
    ref_images: list[Image.Image],
) -> Image.Image:
    contents = [*ref_images, prompt] if ref_images else prompt
    response = client.models.generate_content(
        model=model_name,
        contents=contents,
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


def export_base64_js_bundle(cards_dir: Path, js_out_path: Path) -> int:
    webp_files = sorted(cards_dir.glob("*.webp"))
    entries = {
        f.stem: f"data:image/webp;base64,{base64.b64encode(f.read_bytes()).decode('ascii')}"
        for f in webp_files
    }
    js_content = (
        "// AUTO-GENERATED BY scripts/generate_card_mosaics.py — DO NOT EDIT MANUALLY\n"
        f"// Contains {len(entries)} personalized Magic-style Base64 WebP illustrations (384x232)\n"
        "export const GENERATED_CARD_IMAGES = "
        + json.dumps(entries, indent=2)
        + ";\n"
    )
    js_out_path.write_text(js_content, encoding="utf-8")
    size_mb = js_out_path.stat().st_size / (1024 * 1024)
    print(f"📦 Bundle Base64 à jour : {js_out_path.relative_to(ROOT_DIR)} ({len(entries)} cartes, {size_mb:.2f} Mo)")
    return len(entries)


def rollback_all_generated_assets(purge_photo_cache: bool = False) -> None:
    removed_cards = 0
    if OUTPUT_CARDS_DIR.exists():
        for f in OUTPUT_CARDS_DIR.glob("*.webp"):
            f.unlink()
            removed_cards += 1

    if RAW_MOSAICS_DIR.exists():
        for f in RAW_MOSAICS_DIR.glob("*"):
            if f.is_file():
                f.unlink()

    if LEGACY_TEMP_REFS_DIR.exists():
        shutil.rmtree(LEGACY_TEMP_REFS_DIR, ignore_errors=True)

    if purge_photo_cache and PERSISTENT_REFS_DIR.exists():
        shutil.rmtree(PERSISTENT_REFS_DIR, ignore_errors=True)

    BASE64_JS_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    BASE64_JS_OUTPUT.write_text(
        "// AUTO-GENERATED BY scripts/generate_card_mosaics.py — RESET VIA --rollback\n"
        "export const GENERATED_CARD_IMAGES = {};\n",
        encoding="utf-8",
    )
    print(f"⏪ ROLLBACK EFFECTUÉ ({removed_cards} cartes supprimées, generatedCardImages.js remis à {{}}).")
    if not purge_photo_cache:
        print("   💡 (Le cache photo scripts/ref_photos_cache/ a été conservé pour t'éviter tout retéléchargement !)")


# ============================================================================
# 7. CLI PRINCIPALE (MODE UNITAIRE --card-id, PLAGE --limit, OU COMPLET)
# ============================================================================

def main():
    parser = argparse.ArgumentParser(description="Générateur Individuel (1 par 1) Style Magic: The Gathering")
    parser.add_argument("--api-key", default="", help="Clé API Gemini (sinon lue depuis .env)")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="gemini-2.5-flash-image ou gemini-3-pro-image-preview")
    parser.add_argument(
        "--card-id",
        default="",
        help="Régénérer UNIQUEMENT une ou plusieurs cartes précises séparées par des virgules (ex: dumont-rene,curie-marie)",
    )
    parser.add_argument(
        "--custom-note",
        default="",
        help="Instruction artistique libre ajoutée au prompt (super utile avec --card-id pour peaufiner UNE carte !)",
    )
    parser.add_argument("--limit", type=int, default=0, help="Limiter le nombre de nouvelles cartes générées dans ce run (ex: --limit 15)")
    parser.add_argument("--photos-per-card", type=int, default=3, help="Max photos de référence par scientifique (défaut: 3)")
    parser.add_argument("--refresh-refs", action="store_true", help="Forcer le retéléchargement Web des photos de référence")
    parser.add_argument("--no-web-refs", action="store_true", help="Ne pas utiliser de photos de référence")
    parser.add_argument("--force", action="store_true", help="Écraser l'image .webp même si elle existe déjà")
    parser.add_argument("--bundle-only", action="store_true", help="Recompiler uniquement generatedCardImages.js")
    parser.add_argument("--rollback", action="store_true", help="Supprimer toutes les cartes générées + reset Base64 (garde le cache photo)")
    parser.add_argument("--purge-photo-cache", action="store_true", help="Avec --rollback, supprime aussi scripts/ref_photos_cache/")
    parser.add_argument("--dry-run", action="store_true", help="Afficher le prompt exact sans appeler l'API")
    args = parser.parse_args()

    if args.rollback:
        rollback_all_generated_assets(purge_photo_cache=args.purge_photo_cache)
        return

    OUTPUT_CARDS_DIR.mkdir(parents=True, exist_ok=True)
    PERSISTENT_REFS_DIR.mkdir(parents=True, exist_ok=True)

    if args.bundle_only:
        export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)
        return

    all_cards = load_all_cards_from_repo()

    # Chargement automatique du dictionnaire biographique & scénographique `scripts/card_custom_notes.json`
    saved_custom_notes: dict[str, str] = {}
    if CUSTOM_NOTES_JSON.exists():
        try:
            saved_custom_notes = json.loads(CUSTOM_NOTES_JSON.read_text(encoding="utf-8"))
            print(f"📖 {len(saved_custom_notes)} custom notes chargées depuis {CUSTOM_NOTES_JSON.name}")
        except Exception as exc:
            print(f"⚠️ Lecture impossible de {CUSTOM_NOTES_JSON.name} : {exc}")

    # Si l'utilisateur passe --card-id XXX --custom-note "...", on l'enregistre aussi dans le JSON !
    if args.card_id and args.custom_note:
        for cid_item in [x.strip() for x in args.card_id.split(",") if x.strip()]:
            saved_custom_notes[cid_item] = args.custom_note.strip()
        CUSTOM_NOTES_JSON.write_text(
            json.dumps(saved_custom_notes, indent=2, ensure_ascii=False), encoding="utf-8"
        )
        print(f"💾 Custom note enregistrée dans {CUSTOM_NOTES_JSON.name} pour : {args.card_id}")

    # Mode chirurgical : filtrer sur une seule carte (ou liste d'IDs séparés par virgule)
    if args.card_id:
        wanted = [x.strip() for x in args.card_id.split(",") if x.strip()]
        card_map = {c["id"]: c for c in all_cards}
        missing = [cid for cid in wanted if cid not in card_map]
        if missing:
            print(f"❌ ID(s) introuvable(s) : {', '.join(missing)}", file=sys.stderr)
            sys.exit(1)
        target_cards = [card_map[cid] for cid in wanted]
        # Quand on cible explicitement --card-id, on force automatiquement le remplacement de cette carte !
        force_overwrite = True
    else:
        target_cards = all_cards
        force_overwrite = args.force

    if args.dry_run:
        sample = target_cards[0]
        resolved_note = args.custom_note or saved_custom_notes.get(sample["id"], "")
        print(f"\n--- APERÇU DU PROMPT INDIVIDUEL MTG POUR [{sample['id']} — {sample['name']}] ---\n")
        print(build_single_card_prompt(sample, has_ref_photos=is_real_human_card(sample), custom_note=resolved_note))
        return

    client = genai.Client(api_key=load_gemini_api_key(args.api_key))

    generated_count = 0
    total_targets = len(target_cards)

    for idx, card in enumerate(target_cards, start=1):
        cid = card["id"]
        out_webp = OUTPUT_CARDS_DIR / f"{cid}.webp"

        if out_webp.exists() and not force_overwrite:
            continue

        print(f"🎨 [{idx}/{total_targets}] Peinture individuelle : {cid} ({card['name']})...")

        ref_imgs = []
        if not args.no_web_refs:
            ref_imgs = get_or_download_reference_images(
                card, max_photos=args.photos_per_card, refresh_refs=args.refresh_refs
            )

        card_note = args.custom_note or saved_custom_notes.get(cid, "")
        if card_note:
            print(f"   📝 Note : {card_note[:95]}{'...' if len(card_note) > 95 else ''}")
        prompt = build_single_card_prompt(card, has_ref_photos=bool(ref_imgs), custom_note=card_note)

        art_img = None
        for attempt in range(1, 4):
            try:
                art_img = generate_single_card_artwork(client, args.model, prompt, ref_imgs)
                break
            except Exception as exc:
                print(f"   ⚠️ Tentative {attempt}/3 échouée : {exc}")
                if attempt == 3:
                    raise
                time.sleep(3 * attempt)

        final_card_art = crop_to_card_aspect(art_img, TARGET_W, TARGET_H)
        final_card_art.save(out_webp, format="WEBP", quality=85, method=6)
        generated_count += 1
        print(f"   ✅ Sauvegardé : public/cards/{cid}.webp")

        # Synchronise le bundle Base64 immédiatement si on retouche 1 à 5 cartes, sinon tous les 10 pour aller vite
        if total_targets <= 5 or generated_count % 10 == 0:
            export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)

        if args.limit and generated_count >= args.limit:
            print(f"⏹️ Limite atteinte (--limit {args.limit}). Relance la commande pour continuer la suite !")
            break

        if idx < total_targets:
            time.sleep(1.0)

    export_base64_js_bundle(OUTPUT_CARDS_DIR, BASE64_JS_OUTPUT)
    print(f"\n🎉 Terminé ! {generated_count} nouvelle(s) illustration(s) générée(s) et synchronisée(s) dans le deck.")


if __name__ == "__main__":
    main()