#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Usine Automatisée de Paires de Cartes Symétriques (1 Régénérateur <-> 1 Destroyeur)
===================================================================================
Fonctionnalités :
  1. Recherche en ligne Wikipédia (FR & EN) : biographie, dates, concepts clés.
  2. Recherche Wikimedia Commons : télécharge jusqu'à 3 photos de référence dans
     `scripts/ref_photos_cache/<card_id>/ref_01.jpg..ref_03.jpg` (compatible generate_card_mosaics.py).
  3. Création bidirectionnelle :
     - Si vous ajoutez un Régénérateur (scientifique ou commun), génère automatiquement
       son miroir systémique Destroyeur au même coût en Mana (0 individu ciblé).
     - Si vous ajoutez un Destroyeur, génère automatiquement le Scientifique ou Commun
       Régénérateur opposé et va scraper Wikipédia/Commons pour illustrer ce dernier.
  4. Utilise `google-genai` (Gemini) si GEMINI_API_KEY est défini, avec fallback
     heuristique déterministe si hors-ligne ou sans clé API.
  5. Met à jour `src/data/symmetricPairs.js`, `src/data/symmetricPairs_en.js`,
     `scripts/card_bios_cache.json` et `scripts/card_custom_notes.json`.

Exemples :
  # Télécharger les photos Wikimedia & bios des 3 cartes initiales (Barrau, Connes, Rovelli)
  python scripts/add_symmetric_card.py --fetch-existing-refs

  # Ajouter un nouveau scientifique un par un (+ son Destroyeur auto-généré)
  python scripts/add_symmetric_card.py --name "Serge Haroche" --desc "Physicien quantique Prix Nobel cavités photoniques décohérence" --side regenerators --mana 7

  # Inverse : ajouter un Destroyeur (+ création auto d'une carte Régénératrice opposée)
  python scripts/add_symmetric_card.py --name "Batteries Collées Irréparables" --desc "Obsolescence matérielle des smartphones scellés à la colle" --side destroyers --mana 3
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import subprocess
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent.parent
DB_JSON = ROOT / "scripts" / "symmetric_pairs_db.json"
OUT_JS_FR = ROOT / "src" / "data" / "symmetricPairs.js"
OUT_JS_EN = ROOT / "src" / "data" / "symmetricPairs_en.js"
REF_CACHE_DIR = ROOT / "scripts" / "ref_photos_cache"
BIOS_CACHE_JSON = ROOT / "scripts" / "card_bios_cache.json"
NOTES_CACHE_JSON = ROOT / "scripts" / "card_custom_notes.json"

USER_AGENT = "NoosphereScientifiqueCardFactory/2.0 (https://github.com/pascalranoroarijaona/gwynt-scientifique; educational-open-source)"

VALID_KEYWORDS = {"initiative", "urgence", "gardien", "bouclier", "exil", "recyclage", "elan", "externalite"}
VALID_ROWS = {"biosphere", "matter_energy", "pure_theory", "economy_philosophy"}
VALID_EMBLEMS = {"radium", "topology", "thermo", "icecore", "biosphere", "photons", "laser", "lattice", "phase", "crisis"}


# ============================================================================
# 1. UTILITAIRES HTTP, WIKIPÉDIA (FR/EN) & WIKIMEDIA COMMONS
# ============================================================================

def slugify(text: str) -> str:
    norm = unicodedata.normalize("NFD", text.lower())
    ascii_str = "".join(ch for ch in norm if unicodedata.category(ch) != "Mn")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_str).strip("-")
    return slug[:36] or "custom-card"


def make_scientist_id(name: str) -> str:
    parts = [slugify(p) for p in name.strip().split() if slugify(p)]
    if len(parts) >= 2:
        return f"{parts[-1]}-{'-'.join(parts[:-1])}"[:36]
    return parts[0] if parts else "sci-custom"


def http_get_json(url: str, timeout: int = 12) -> Dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def http_download_bytes(url: str, timeout: int = 15) -> Optional[bytes]:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            ctype = resp.headers.get("Content-Type", "")
            if "image" not in ctype and not url.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                return None
            return resp.read()
    except Exception as exc:
        print(f"  [!] Téléchargement image ignoré ({url[:60]}...) : {exc}")
        return None


def fetch_wikipedia_summary(query: str, lang: str = "fr") -> Dict[str, str]:
    """Récupère titre, extrait biographique, dates détectées et URL miniature 800px sur Wikipédia."""
    base = f"https://{lang}.wikipedia.org/w/api.php"
    try:
        search_params = urllib.parse.urlencode({
            "action": "query",
            "list": "search",
            "srsearch": query,
            "srlimit": 1,
            "format": "json",
        })
        s_data = http_get_json(f"{base}?{search_params}")
        hits = s_data.get("query", {}).get("search", [])
        if not hits:
            return {}
        title = hits[0]["title"]

        page_params = urllib.parse.urlencode({
            "action": "query",
            "prop": "extracts|pageimages",
            "exintro": 1,
            "explaintext": 1,
            "piprop": "thumbnail|original",
            "pithumbsize": 800,
            "titles": title,
            "format": "json",
        })
        p_data = http_get_json(f"{base}?{page_params}")
        pages = p_data.get("query", {}).get("pages", {})
        page = next(iter(pages.values()), {})
        extract = re.sub(r"\s+", " ", page.get("extract", "")).strip()
        thumb = page.get("thumbnail", {}).get("source", "") or page.get("original", {}).get("source", "")

        # Extraction heuristique des années de naissance / décès
        years = ""
        m_range = re.search(r"\b(1[789]\d{2}|20[01]\d)\s*[–\-]\s*(1[89]\d{2}|20[012]\d)\b", extract[:260])
        m_born = re.search(r"(?:né|née|born)[^.()]{0,45}\b(1[789]\d{2}|200\d)\b", extract[:260], re.IGNORECASE)
        if m_range:
            years = f"{m_range.group(1)} – {m_range.group(2)}"
        elif m_born:
            years = f"Born {m_born.group(1)}" if lang == "en" else f"Né en {m_born.group(1)}"

        short_extract = ". ".join(extract.split(". ")[:2]).strip()
        if short_extract and not short_extract.endswith("."):
            short_extract += "."

        return {
            "title": title,
            "extract": short_extract[:340],
            "full_extract": extract[:1200],
            "years": years,
            "thumb_url": thumb,
        }
    except Exception as exc:
        print(f"  [!] Wikipédia ({lang}) indisponible pour '{query}' : {exc}")
        return {}


def fetch_and_cache_commons_photos(query: str, card_id: str, primary_thumb_url: str = "", max_photos: int = 3) -> List[Path]:
    """Télécharge jusqu'à 3 photos de référence dans scripts/ref_photos_cache/<card_id>/ref_0X.jpg."""
    target_dir = REF_CACHE_DIR / card_id
    target_dir.mkdir(parents=True, exist_ok=True)
    saved: List[Path] = []
    candidate_urls: List[str] = []

    if primary_thumb_url:
        candidate_urls.append(primary_thumb_url)

    try:
        commons_params = urllib.parse.urlencode({
            "action": "query",
            "generator": "search",
            "gsrsearch": f"{query} filetype:bitmap",
            "gsrnamespace": 6,
            "gsrlimit": 8,
            "prop": "imageinfo",
            "iiprop": "url|mime",
            "iiurlwidth": 800,
            "format": "json",
        })
        c_data = http_get_json(f"https://commons.wikimedia.org/w/api.php?{commons_params}")
        pages = c_data.get("query", {}).get("pages", {})
        for p in pages.values():
            infos = p.get("imageinfo", [])
            if not infos:
                continue
            info = infos[0]
            mime = info.get("mime", "")
            if mime in ("image/jpeg", "image/png", "image/webp"):
                u = info.get("thumburl") or info.get("url")
                if u and u not in candidate_urls:
                    candidate_urls.append(u)
    except Exception as exc:
        print(f"  [!] Wikimedia Commons indisponible pour '{query}' : {exc}")

    idx = 1
    for url in candidate_urls:
        if len(saved) >= max_photos:
            break
        raw_bytes = http_download_bytes(url)
        if raw_bytes and len(raw_bytes) > 2500:
            out_file = target_dir / f"ref_{idx:02d}.jpg"
            out_file.write_bytes(raw_bytes)
            saved.append(out_file)
            idx += 1

    return saved


# ============================================================================
# 2. SYNTHÈSE DE PAIRE SYMÉTRIQUE (GEMINI API OU FALLBACK HORS-LIGNE)
# ============================================================================

def try_gemini_pair_synthesis(
    name: str,
    desc: str,
    side: str,
    mana: int,
    card_type: str,
    wiki_fr: Dict[str, str],
    wiki_en: Dict[str, str],
) -> Optional[Dict[str, Any]]:
    """Utilise google-genai si GEMINI_API_KEY est présent pour concevoir la paire FR+EN."""
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        return None
    try:
        from google import genai
        from google.genai import types
    except ImportError:
        return None

    opposite = "destroyers" if side == "regenerators" else "regenerators"
    budget = mana * 2 + 1

    prompt = f"""Tu es le Game Designer principal de "Noosphère Scientifique v2.0", un TCG éducatif et stratégique (30 PV, +2 Mana/tour, Ligne de Front + Ligne des Communs).
Conçois UNE PAIRE SYMÉTRIQUE de 2 cartes au coût exact de {mana} Mana (v2Type="{card_type}") :
1) La carte demandée par l'utilisateur dans le camp "{side}" :
   - Nom : {name}
   - Description utilisateur : {desc}
   - Extrait Wikipédia FR : {wiki_fr.get('full_extract', 'N/A')}
   - Extrait Wikipédia EN : {wiki_en.get('full_extract', 'N/A')}
2) Sa carte MIROIR / NÉMÉSIS dans le camp opposé "{opposite}" au même coût ({mana} Mana) :
   - RÈGLE ÉTHIQUE STRICTE : Les cartes "destroyers" ne ciblent AUCUN individu réel (uniquement des verrous systémiques, machines, biais, monopoles ou absurdités consuméristes).
   - Si le camp opposé est "regenerators", choisis un vrai scientifique historique reconnu (ou un Commun coopératif si v2Type="common") qui résout ce problème.

Contraintes mécaniques strictes du moteur duelEngine.js :
- Pour v2Type="unit", atk + hp doit être proche de {budget} (Régénérateurs plus défensifs, Destroyeurs plus offensifs). Pour "common", atk=0 et hp entre 3 et 5. Pour "spell", atk=0 et hp=0.
- Mots-clés autorisés uniquement dans : ["initiative", "urgence", "gardien", "bouclier", "exil", "recyclage", "elan", "externalite"].
- Clés autorisées dans v2Effect uniquement parmi : healHero (1..4), dmgEnemyHero (1..3), selfDmg (1..2, requis si "externalite"), draw (1..2), exileMode ("common_or_small"|"gardien_or_common"|"strongest"), singleTargetDmg (1..4), aoeEnemyUnits (1..3), buffAlliesAtk (1), buffAlliesHp (1..2), recycleMaxCost (1..4), elanBuffAlly ([1,1] ou [1,2]), eotHealHero (1..2), eotHealUnits (1..2), eotDmgEnemyHero (1..2), auraAllyAtk (1), auraDiscount5Plus (1).
- row parmi : ["biosphere", "matter_energy", "pure_theory", "economy_philosophy"].
- emblem parmi : ["radium", "topology", "thermo", "icecore", "biosphere", "photons", "laser", "lattice", "phase", "crisis"].

Retourne UNIQUEMENT un objet JSON valide de la forme :
{{
  "regenerator": {{
    "name_fr": "...", "name_en": "...",
    "years_fr": "...", "years_en": "...",
    "discipline_fr": "...", "discipline_en": "...",
    "distinction": "Prix Nobel | Médaille Fields | Médaille d’Or CNRS | Pionnier / Fondateur | Commun Coopératif",
    "row": "...", "emblem": "...", "holoStyle": "gold-nobel | prism-fields | emerald-earth",
    "atk": 4, "hp": 5, "keywords": ["..."], "v2Effect": {{ ... }},
    "abilityName_fr": "...", "abilityName_en": "...",
    "abilityEffect_fr": "...", "abilityEffect_en": "...",
    "shortBio_fr": "...", "shortBio_en": "...",
    "planetaryWarning_fr": "...", "planetaryWarning_en": "...",
    "quote_fr": "...", "quote_en": "...",
    "mosaicPrompt": "Portrait peinture classique style Magic..."
  }},
  "destroyer": {{
    "name_fr": "...", "name_en": "...",
    "years_fr": "...", "years_en": "...",
    "discipline_fr": "...", "discipline_en": "...",
    "distinction": "Extractivisme | Lobby Fossile | Mythe | Limite Planétaire",
    "row": "...", "emblem": "...", "holoStyle": "crimson-crisis",
    "atk": 5, "hp": 4, "keywords": ["..."], "v2Effect": {{ ... }},
    "abilityName_fr": "...", "abilityName_en": "...",
    "abilityEffect_fr": "...", "abilityEffect_en": "...",
    "shortBio_fr": "...", "shortBio_en": "...",
    "planetaryWarning_fr": "...", "planetaryWarning_en": "...",
    "quote_fr": "...", "quote_en": "...",
    "mosaicPrompt": "Scénographie industrielle sombre style Magic, sans portrait individuel..."
  }}
}}"""

    try:
        client = genai.Client(api_key=api_key)
        resp = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        return json.loads(resp.text)
    except Exception as exc:
        print(f"  [!] Synthèse Gemini non utilisée ({exc}) -> bascule sur le générateur déterministe.")
        return None


def deterministic_pair_fallback(
    name: str,
    desc: str,
    side: str,
    mana: int,
    card_type: str,
    wiki_fr: Dict[str, str],
    wiki_en: Dict[str, str],
    counterpart_name: str = "",
) -> Dict[str, Any]:
    """Générateur déterministe hors-ligne si GEMINI_API_KEY n'est pas configuré."""
    budget = mana * 2 + 1
    reg_atk = 0 if card_type != "unit" else max(1, int(budget * 0.45))
    reg_hp = 0 if card_type == "spell" else (4 if card_type == "common" else max(2, budget - reg_atk))
    des_atk = 0 if card_type != "unit" else max(1, budget - reg_hp + 1)
    des_hp = 0 if card_type == "spell" else (4 if card_type == "common" else max(1, budget - des_atk))

    txt = f"{name} {desc}".lower()
    if any(k in txt for k in ("math", "fields", "géométr", "algèbr", "topolog", "probabil")):
        row, emblem, holo = "pure_theory", "topology", "prism-fields"
    elif any(k in txt for k in ("physiq", "quant", "therm", "énerg", "climat", "astrophys", "temps")):
        row, emblem, holo = "matter_energy", "thermo", "gold-nobel"
    elif any(k in txt for k in ("économ", "commun", "monnaie", "philosoph", "démocrat")):
        row, emblem, holo = "economy_philosophy", "lattice", "prism-fields"
    else:
        row, emblem, holo = "biosphere", "biosphere", "emerald-earth"

    distinction = "Médaille Fields" if "fields" in txt else ("Prix Nobel" if "nobel" in txt else "Pionnier / Fondateur")

    if side == "regenerators":
        r_name_fr = wiki_fr.get("title") or name
        r_name_en = wiki_en.get("title") or name
        d_name_fr = counterpart_name or f"Dérive Extractiviste face à {r_name_fr}"
        d_name_en = counterpart_name or f"Extractive Lock-In vs {r_name_en}"
        r_bio_fr = wiki_fr.get("extract") or desc
        r_bio_en = wiki_en.get("extract") or desc
    else:
        d_name_fr = name
        d_name_en = name
        r_name_fr = counterpart_name or f"Collectif Scientifique Anti-{name[:22]}"
        r_name_en = counterpart_name or f"Open-Science Response ({name[:22]})"
        r_bio_fr = wiki_fr.get("extract") or f"Réponse coopérative et scientifique documentée face au verrou : {desc}."
        r_bio_en = wiki_en.get("extract") or f"Documented cooperative and scientific response to: {desc}."

    reg_eff = {"healHero": min(3, max(1, mana // 2)), "draw": 1} if card_type != "common" else {"eotHealHero": 2, "eotHealUnits": 1}
    des_eff = {"dmgEnemyHero": min(3, max(1, mana // 2)), "draw": 1, "selfDmg": 1} if card_type != "common" else {"eotDmgEnemyHero": 2, "selfDmg": 1}

    return {
        "regenerator": {
            "name_fr": r_name_fr,
            "name_en": r_name_en,
            "years_fr": wiki_fr.get("years") or "Époque Contemporaine",
            "years_en": wiki_en.get("years") or "Contemporary Era",
            "discipline_fr": desc[:68],
            "discipline_en": desc[:68],
            "distinction": distinction,
            "row": row,
            "emblem": emblem,
            "holoStyle": holo,
            "atk": reg_atk,
            "hp": reg_hp,
            "keywords": ["gardien", "bouclier"] if mana >= 6 else ["initiative"],
            "v2Effect": reg_eff,
            "abilityName_fr": f"Rigueur & Transmission ({r_name_fr})",
            "abilityName_en": f"Scientific Rigor ({r_name_en})",
            "abilityEffect_fr": f"Déploiement : restaure +{reg_eff.get('healHero', 2)} PV et piochez 1 carte.",
            "abilityEffect_en": f"Deploy: restore +{reg_eff.get('healHero', 2)} HP and draw 1 card.",
            "shortBio_fr": r_bio_fr,
            "shortBio_en": r_bio_en,
            "planetaryWarning_fr": "La connaissance partagée éclaire les limites biophysiques avant le franchissement des seuils irréversibles.",
            "planetaryWarning_en": "Shared scientific knowledge illuminates biophysical boundaries before irreversible thresholds are crossed.",
            "quote_fr": "Comprendre le réel physique pour habiter dignement la Terre.",
            "quote_en": "Understanding physical reality to inhabit Earth responsibly.",
            "mosaicPrompt": f"Dignified painted portrait of {r_name_en}, warm scientific study atmosphere, Magic card fantasy-realism lighting, no laser eyes.",
        },
        "destroyer": {
            "name_fr": d_name_fr,
            "name_en": d_name_en,
            "years_fr": "Verrou Systémique",
            "years_en": "Systemic Lock-In",
            "discipline_fr": f"Externalisation & Court-Termisme ({row})",
            "discipline_en": f"Short-Term Externalization ({row})",
            "distinction": "Extractivisme",
            "row": row,
            "emblem": "crisis",
            "holoStyle": "crimson-crisis",
            "atk": des_atk,
            "hp": des_hp,
            "keywords": ["urgence", "externalite"] if card_type == "unit" else ["externalite"],
            "v2Effect": des_eff,
            "abilityName_fr": "Externalisation Entropique",
            "abilityName_en": "Entropic Externalization",
            "abilityEffect_fr": f"Déploiement : inflige {des_eff.get('dmgEnemyHero', 2)} dégâts au Héros ennemi, piochez 1 carte (Externalité : -1 PV).",
            "abilityEffect_en": f"Deploy: deal {des_eff.get('dmgEnemyHero', 2)} damage to enemy Hero, draw 1 card (Externality: -1 HP).",
            "shortBio_fr": desc if side == "destroyers" else f"Mécanisme extractif court-termiste s'opposant directement aux travaux de {r_name_fr}.",
            "shortBio_en": desc if side == "destroyers" else f"Short-term extractive lock-in directly opposing the findings of {r_name_en}.",
            "planetaryWarning_fr": "Privatiser le gain immédiat en reportant la dette entropique sur la biosphère commune.",
            "planetaryWarning_en": "Privatizing immediate gain while offloading entropic debt onto the shared biosphere.",
            "quote_fr": "Optimiser le trimestre, ignorer le siècle.",
            "quote_en": "Optimize the quarter, ignore the century.",
            "mosaicPrompt": f"Dark industrial systemic scenography symbolizing {d_name_en}, no individual human portrait, dramatic crimson-amber lighting.",
        },
    }


# ============================================================================
# 3. LECTURE / ÉCRITURE DU REGISTRE JS & DES CACHES (BIOS + NOTES MOSAÏQUES)
# ============================================================================

def rarity_for_mana(mana: int) -> str:
    if mana >= 7:
        return "legendary"
    if mana >= 5:
        return "epic"
    if mana >= 3:
        return "rare"
    return "common"


def load_existing_pairs() -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """Charge la base existante depuis symmetric_pairs_db.json ou initialise avec les 6 cartes de symmetricPairs.js."""
    if DB_JSON.exists():
        data = json.loads(DB_JSON.read_text(encoding="utf-8"))
        return data.get("cards", []), data.get("translations_en", {})

    # Amorçage initial : parse les 6 cartes initiales (Barrau, Connes, Rovelli + 3 Destroyers) si présentes via Node
    if OUT_JS_FR.exists():
        try:
            node_cmd = (
                "import('./src/data/symmetricPairs.js').then(async m => {"
                "const en = await import('./src/data/symmetricPairs_en.js');"
                "console.log(JSON.stringify({cards: m.SYMMETRIC_PAIRS_CARDS, translations_en: en.SYMMETRIC_PAIRS_EN}));"
                "});"
            )
            res = subprocess.run(
                ["node", "--input-type=module", "-e", node_cmd],
                cwd=str(ROOT),
                capture_output=True,
                text=True,
                encoding="utf-8",
                check=True,
            )
            parsed = json.loads(res.stdout.strip())
            return parsed.get("cards", []), parsed.get("translations_en", {})
        except Exception as exc:
            print(f"  [i] Initialisation d'une nouvelle base JSON ({exc})")
    return [], {}


def save_pairs_to_js_and_json(cards: List[Dict[str, Any]], trans_en: Dict[str, Any]) -> None:
    DB_JSON.write_text(
        json.dumps({"cards": cards, "translations_en": trans_en}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    header_fr = (
        "// src/data/symmetricPairs.js\n"
        "// Auto-généré par scripts/add_symmetric_card.py — Parité stricte 1 Régénérateur <-> 1 Destroyeur\n\n"
        "export const SYMMETRIC_PAIRS_CARDS = "
    )
    OUT_JS_FR.write_text(
        header_fr + json.dumps(cards, ensure_ascii=False, indent=2) + ";\n\nexport default SYMMETRIC_PAIRS_CARDS;\n",
        encoding="utf-8",
    )

    header_en = (
        "// src/data/symmetricPairs_en.js\n"
        "// Auto-généré par scripts/add_symmetric_card.py\n\n"
        "export const SYMMETRIC_PAIRS_EN = "
    )
    OUT_JS_EN.write_text(
        header_en + json.dumps(trans_en, ensure_ascii=False, indent=2) + ";\n\nexport default SYMMETRIC_PAIRS_EN;\n",
        encoding="utf-8",
    )
    sync_script = ROOT / "scripts" / "sync_doc_counts.mjs"
    if sync_script.exists():
        subprocess.run(["node", str(sync_script)], cwd=str(ROOT), check=False)


def update_json_cache(cache_path: Path, updates: Dict[str, Any]) -> None:
    current: Dict[str, Any] = {}
    if cache_path.exists():
        try:
            current = json.loads(cache_path.read_text(encoding="utf-8"))
        except Exception:
            current = {}
    current.update(updates)
    cache_path.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")


# ============================================================================
# 4. COMMANDES PRINCIPALES
# ============================================================================

def hydrate_existing_scientists_refs(embed_photo: bool = False) -> None:
    """Télécharge sur Wikipédia/Commons les photos de référence pour toutes les cartes Régénérateurs de symmetricPairs.js."""
    cards, trans_en = load_existing_pairs()
    if not cards:
        print("[!] Aucune carte trouvée dans symmetricPairs.js.")
        return

    bio_updates = {}
    note_updates = {}

    for c in cards:
        cid = c["id"]
        is_reg = c.get("faction") == "regenerators"
        query = c["name"]
        if is_reg:
            print(f"\n[Wikipédia & Commons] Recherche pour « {query} » ({cid})...")
            w_fr = fetch_wikipedia_summary(query, "fr")
            w_en = fetch_wikipedia_summary(query, "en")
            photos = fetch_and_cache_commons_photos(query, cid, w_fr.get("thumb_url") or w_en.get("thumb_url"))
            print(f"  -> {len(photos)} photo(s) enregistrée(s) dans scripts/ref_photos_cache/{cid}/")

            if embed_photo and photos:
                b64 = base64.b64encode(photos[0].read_bytes()).decode("ascii")
                c["customImage"] = f"data:image/jpeg;base64,{b64}"

            bio_updates[cid] = {
                "fr": c.get("shortBio") or w_fr.get("extract", ""),
                "en": trans_en.get(cid, {}).get("shortBio") or w_en.get("extract", ""),
            }
            note_updates[cid] = (
                f"Painted scientific portrait of {query} ({c.get('discipline', '')}), "
                "warm classic Magic: The Gathering scholarly lighting, subtle holographic scientific symbols in background."
            )
        else:
            note_updates[cid] = (
                f"Dark atmospheric systemic artwork representing {query} ({c.get('discipline', '')}), "
                "no individual human portrait, industrial/algorithmic contrast, Magic: The Gathering spell/artifact framing."
            )

    update_json_cache(BIOS_CACHE_JSON, bio_updates)
    update_json_cache(NOTES_CACHE_JSON, note_updates)
    save_pairs_to_js_and_json(cards, trans_en)
    print("\n[OK] Caches ref_photos_cache/, card_bios_cache.json et card_custom_notes.json synchronisés !")


def add_new_symmetric_pair(args: argparse.Namespace) -> None:
    cards, trans_en = load_existing_pairs()
    side = args.side
    mana = max(1, min(10, args.mana))
    ctype = args.type

    print(f"\n[1/4] Recherche Wikipédia & Wikimedia Commons pour « {args.name} » ({side}, {mana}M)...")
    wiki_fr = fetch_wikipedia_summary(args.name, "fr") if side == "regenerators" else {}
    wiki_en = fetch_wikipedia_summary(args.name, "en") if side == "regenerators" else {}

    print("[2/4] Conception de la carte et de son miroir symétrique du camp opposé...")
    pair_spec = try_gemini_pair_synthesis(args.name, args.desc, side, mana, ctype, wiki_fr, wiki_en)
    if not pair_spec:
        pair_spec = deterministic_pair_fallback(
            args.name, args.desc, side, mana, ctype, wiki_fr, wiki_en, args.counterpart
        )

    reg_spec = pair_spec["regenerator"]
    des_spec = pair_spec["destroyer"]

    # Si l'utilisateur avait entré un Destroyeur en premier, on va maintenant scraper Wikipédia/Commons pour le Régénérateur généré !
    if side == "destroyers":
        gen_sci_name = reg_spec["name_fr"]
        print(f"  -> Miroir Régénérateur identifié : « {gen_sci_name} ». Recherche Wikipédia/Commons...")
        wiki_fr = fetch_wikipedia_summary(gen_sci_name, "fr")
        wiki_en = fetch_wikipedia_summary(gen_sci_name, "en")
        if wiki_fr.get("extract") and len(reg_spec.get("shortBio_fr", "")) < 40:
            reg_spec["shortBio_fr"] = wiki_fr["extract"]
        if wiki_en.get("extract") and len(reg_spec.get("shortBio_en", "")) < 40:
            reg_spec["shortBio_en"] = wiki_en["extract"]

    reg_id = args.id if (args.id and side == "regenerators") else make_scientist_id(reg_spec["name_fr"])
    des_id = args.id if (args.id and side == "destroyers") else f"des-sym-{slugify(des_spec['name_en'] or des_spec['name_fr'])[:26]}"
    pair_uid = f"pair-{reg_id}"

    print(f"[3/4] Téléchargement des photos de référence dans scripts/ref_photos_cache/{reg_id}/...")
    photos = fetch_and_cache_commons_photos(
        reg_spec["name_fr"], reg_id, wiki_fr.get("thumb_url") or wiki_en.get("thumb_url")
    )
    print(f"  -> {len(photos)} photo(s) téléchargée(s).")

    reg_custom_img = ""
    if args.embed_photo and photos:
        reg_custom_img = "data:image/jpeg;base64," + base64.b64encode(photos[0].read_bytes()).decode("ascii")

    rarity = rarity_for_mana(mana)

    def build_card_obj(cid: str, fac: str, sp: Dict[str, Any], custom_img: str = "") -> Dict[str, Any]:
        kws = [k for k in sp.get("keywords", []) if k in VALID_KEYWORDS]
        row = sp.get("row") if sp.get("row") in VALID_ROWS else "biosphere"
        emblem = sp.get("emblem") if sp.get("emblem") in VALID_EMBLEMS else ("biosphere" if fac == "regenerators" else "crisis")
        return {
            "id": cid,
            "isNativeV2": True,
            "expansion": "v2_symmetric_pairs",
            "pairId": pair_uid,
            "faction": fac,
            "v2Type": ctype,
            "cardType": "scientist" if (fac == "regenerators" and ctype == "unit") else ("process" if ctype != "spell" else "spell"),
            "rarity": rarity,
            "manaCost": mana,
            "atk": 0 if ctype != "unit" else int(sp.get("atk", mana)),
            "hp": 0 if ctype == "spell" else int(sp.get("hp", mana + 1)),
            "row": row,
            "holoStyle": sp.get("holoStyle", "emerald-earth" if fac == "regenerators" else "crimson-crisis"),
            "emblem": emblem,
            "keywords": kws,
            "v2Effect": sp.get("v2Effect", {}),
            "name": sp["name_fr"],
            "years": sp.get("years_fr", ""),
            "discipline": sp.get("discipline_fr", ""),
            "distinction": sp.get("distinction", "Pionnier / Fondateur" if fac == "regenerators" else "Extractivisme"),
            "abilityName": sp.get("abilityName_fr", ""),
            "abilityEffect": sp.get("abilityEffect_fr", ""),
            "v2AbilityFr": sp.get("abilityEffect_fr", ""),
            "v2AbilityEn": sp.get("abilityEffect_en", ""),
            "shortBio": sp.get("shortBio_fr", ""),
            "planetaryWarning": sp.get("planetaryWarning_fr", ""),
            "quote": sp.get("quote_fr", ""),
            "customImage": custom_img,
        }

    reg_card = build_card_obj(reg_id, "regenerators", reg_spec, reg_custom_img)
    des_card = build_card_obj(des_id, "destroyers", des_spec, "")

    # Upsert idempotent dans la liste
    cards = [c for c in cards if c["id"] not in (reg_id, des_id)]
    cards.extend([reg_card, des_card])

    trans_en[reg_id] = {
        "name": reg_spec["name_en"],
        "years": reg_spec.get("years_en", ""),
        "discipline": reg_spec.get("discipline_en", ""),
        "abilityName": reg_spec.get("abilityName_en", ""),
        "abilityEffect": reg_spec.get("abilityEffect_en", ""),
        "shortBio": reg_spec.get("shortBio_en", ""),
        "planetaryWarning": reg_spec.get("planetaryWarning_en", ""),
        "quote": reg_spec.get("quote_en", ""),
    }
    trans_en[des_id] = {
        "name": des_spec["name_en"],
        "years": des_spec.get("years_en", ""),
        "discipline": des_spec.get("discipline_en", ""),
        "abilityName": des_spec.get("abilityName_en", ""),
        "abilityEffect": des_spec.get("abilityEffect_en", ""),
        "shortBio": des_spec.get("shortBio_en", ""),
        "planetaryWarning": des_spec.get("planetaryWarning_en", ""),
        "quote": des_spec.get("quote_en", ""),
    }

    print("[4/4] Écriture dans src/data/symmetricPairs.js, _en.js et les caches...")
    save_pairs_to_js_and_json(cards, trans_en)
    update_json_cache(BIOS_CACHE_JSON, {
        reg_id: {"fr": reg_card["shortBio"], "en": trans_en[reg_id]["shortBio"]},
        des_id: {"fr": des_card["shortBio"], "en": trans_en[des_id]["shortBio"]},
    })
    # N'écrit dans card_custom_notes.json que si Gemini a conçu une vraie note scénographique dédiée
    custom_notes_to_save = {}
    if reg_spec.get("mosaicPrompt") and not reg_spec["mosaicPrompt"].startswith("Dignified painted portrait"):
        custom_notes_to_save[reg_id] = reg_spec["mosaicPrompt"]
    if des_spec.get("mosaicPrompt") and not des_spec["mosaicPrompt"].startswith("Dark industrial systemic"):
        custom_notes_to_save[des_id] = des_spec["mosaicPrompt"]
    if custom_notes_to_save:
        update_json_cache(NOTES_CACHE_JSON, custom_notes_to_save)

    reg_total = sum(1 for c in cards if c["faction"] == "regenerators")
    des_total = sum(1 for c in cards if c["faction"] == "destroyers")
    print("=" * 78)
    print(f"  PAIRE SYMÉTRIQUE AJOUTÉE ({reg_total} 🌱 vs {des_total} 🔥 dans symmetricPairs.js)")
    print(f"  🌱 [{mana}M {reg_card['atk']}/{reg_card['hp']}] {reg_card['name']} ({reg_id})")
    print(f"  🔥 [{mana}M {des_card['atk']}/{des_card['hp']}] {des_card['name']} ({des_id})")
    print("=" * 78)

    if args.rebalance:
        print("\n[Re-certification Monte-Carlo] Lancement de scripts/rebalance_1m.mjs...")
        subprocess.run(
            ["node", "scripts/rebalance_1m.mjs", "--tune", "--matches", str(args.rebalance_matches), "--apply"],
            cwd=str(ROOT),
            check=False,
        )


def main() -> None:
    parser = argparse.ArgumentParser(description="Usine de Paires de Cartes Symétriques (Régénérateur <-> Destroyeur)")
    parser.add_argument("--fetch-existing-refs", action="store_true", help="Télécharge sur Wikipédia/Commons les photos pour les cartes déjà présentes dans symmetricPairs.js (Barrau, Connes, Rovelli)")
    parser.add_argument("--name", type=str, default="", help="Nom du scientifique (ou du verrou Destroyeur)")
    parser.add_argument("--desc", type=str, default="", help="Description courte (discipline, concept clé, idée mécanique)")
    parser.add_argument("--side", choices=["regenerators", "destroyers"], default="regenerators", help="Camp de la carte fournie (l'autre camp sera généré automatiquement)")
    parser.add_argument("--mana", type=int, default=6, help="Coût en Mana (1 à 10) partagé par la paire")
    parser.add_argument("--type", choices=["unit", "common", "spell"], default="unit", help="Type de carte v2.0")
    parser.add_argument("--id", type=str, default="", help="ID personnalisé optionnel pour la carte principale")
    parser.add_argument("--counterpart", type=str, default="", help="Nom optionnel imposé pour la carte miroir opposée")
    parser.add_argument("--embed-photo", action="store_true", help="Injecte directement la photo Wikipédia/Commons en Base64 dans customImage")
    parser.add_argument("--rebalance", action="store_true", help="Relance rebalance_1m.mjs --tune --apply après l'ajout")
    parser.add_argument("--rebalance-matches", type=int, default=250000, help="Nombre de matchs si --rebalance est activé")

    args = parser.parse_args()
    if args.fetch_existing_refs:
        hydrate_existing_scientists_refs(embed_photo=args.embed_photo)
    elif args.name:
        add_new_symmetric_pair(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()