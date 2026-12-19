#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Générateur d'Illustrations Peintes (WebP + Base64) avec Cadrage Intelligent des Visages
=======================================================================================
Transforme les photos de `scripts/ref_photos_cache/<card_id>/` (et les scénographies
Destroyeurs) en illustrations panoramiques adaptées au ratio réel de HoloCard (528x244),
en préservant la tête entière et le regard entre les badges du haut et du bas.

Exemples :
  # Régénérer les 3 scientifiques (ou les 6 cartes avec --all) avec le nouveau cadrage
  python scripts/stylize_symmetric_cards.py --card-id barrau-aurelien --card-id connes-alain --card-id rovelli-carlo

  # Ajuster finement une carte précise avec recul supplémentaire et hauteur personnalisée
  python scripts/stylize_symmetric_cards.py --card-id barrau-aurelien --zoom-out 1.18 --focus-y 0.20
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_card_mosaics import (
    DEFAULT_MODEL,
    TARGET_W,
    TARGET_H,
    load_gemini_api_key,
    get_or_download_reference_images,
    build_single_card_prompt,
    generate_single_card_artwork,
    crop_to_card_aspect,
    export_base64_js_bundle,
)

# =============================================================================
# HARD Windows SSL / Certifi Bypass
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

ROOT = Path(__file__).resolve().parent.parent
DB_JSON = ROOT / "scripts" / "symmetric_pairs_db.json"
SYM_JS_FR = ROOT / "src" / "data" / "symmetricPairs.js"
GEN_IMAGES_JS = ROOT / "src" / "data" / "generatedCardImages.js"
PUBLIC_CARDS_DIR = ROOT / "public" / "cards"
REF_CACHE_DIR = ROOT / "scripts" / "ref_photos_cache"
NOTES_CACHE_JSON = ROOT / "scripts" / "card_custom_notes.json"


# ============================================================================
# 1. CLÉ API (.env / ENV) & LECTURE DES FICHIERS DU PROJET
# ============================================================================

def resolve_api_key() -> str:
    for var in ("GEMINI_API_KEY", "GOOGLE_API_KEY", "VITE_GEMINI_API_KEY"):
        val = os.environ.get(var, "").strip()
        if val:
            return val

    for env_name in (".env", ".env.local"):
        env_path = ROOT / env_name
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() in ("GEMINI_API_KEY", "GOOGLE_API_KEY", "VITE_GEMINI_API_KEY"):
                    cleaned = v.strip().strip('"').strip("'")
                    if cleaned:
                        return cleaned
    return ""


def load_symmetric_cards() -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    if DB_JSON.exists():
        data = json.loads(DB_JSON.read_text(encoding="utf-8"))
        return data.get("cards", []), data.get("translations_en", {})

    if SYM_JS_FR.exists():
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

    return [], {}


def save_symmetric_cards(cards: List[Dict[str, Any]], trans_en: Dict[str, Any]) -> None:
    DB_JSON.write_text(
        json.dumps({"cards": cards, "translations_en": trans_en}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    header_fr = (
        "// src/data/symmetricPairs.js\n"
        "// Auto-généré par scripts/add_symmetric_card.py — Parité stricte 1 Régénérateur <-> 1 Destroyeur\n\n"
        "export const SYMMETRIC_PAIRS_CARDS = "
    )
    SYM_JS_FR.write_text(
        header_fr + json.dumps(cards, ensure_ascii=False, indent=2) + ";\n\nexport default SYMMETRIC_PAIRS_CARDS;\n",
        encoding="utf-8",
    )


def load_custom_notes() -> Dict[str, str]:
    if NOTES_CACHE_JSON.exists():
        try:
            return json.loads(NOTES_CACHE_JSON.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_custom_notes(notes: Dict[str, str]) -> None:
    NOTES_CACHE_JSON.write_text(json.dumps(notes, ensure_ascii=False, indent=2), encoding="utf-8")


def load_generated_images_map() -> Dict[str, str]:
    if not GEN_IMAGES_JS.exists():
        return {}

    raw_text = GEN_IMAGES_JS.read_text(encoding="utf-8")
    brace_start = raw_text.find("{")
    brace_end = raw_text.rfind("}")
    if brace_start != -1 and brace_end > brace_start:
        try:
            parsed = json.loads(raw_text[brace_start : brace_end + 1])
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass

    pairs = re.findall(
        r'''['"]?([a-zA-Z0-9_.-]+)['"]?\s*:\s*['"](data:image/[^'"]+)['"]''',
        raw_text,
    )
    if GEN_IMAGES_JS.stat().st_size > 2048 and not pairs:
        raise RuntimeError(
            "Impossible de parser generatedCardImages.js en toute sécurité ; écriture annulée."
        )
    return dict(pairs)


def save_generated_images_map(img_map: Dict[str, str]) -> None:
    content = (
        "// src/data/generatedCardImages.js\n"
        "// Illustrations Base64 WebP compilées automatiquement\n"
        "export const GENERATED_CARD_IMAGES = "
        + json.dumps(img_map, ensure_ascii=False, indent=2)
        + ";\n\nexport default GENERATED_CARD_IMAGES;\n"
    )
    GEN_IMAGES_JS.write_text(content, encoding="utf-8")


# ============================================================================
# 2. ADAPTATEUR VERS LE PIPELINE EXACT DE generate_card_mosaics.py
# ============================================================================

AUTO_BOILERPLATE_PREFIXES = (
    "Painted scientific portrait of ",
    "Dark atmospheric systemic artwork representing ",
    "Dignified painted portrait of ",
    "Dark industrial systemic scenography symbolizing ",
)


def to_mosaic_card_dict(sc: Dict[str, Any], en_info: Dict[str, Any]) -> Dict[str, Any]:
    """Convertit une carte de symmetricPairs.js au schéma exact attendu par build_single_card_prompt()."""
    is_sci = sc.get("faction") != "destroyers" and sc.get("v2Type", "unit") == "unit"
    return {
        "id": sc["id"],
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
    }


def main() -> None:
    from google import genai

    parser = argparse.ArgumentParser(
        description="Stylisation des Paires Symétriques alignée à 100% sur generate_card_mosaics.py (384x232 MTG)"
    )
    parser.add_argument("--all", action="store_true", help="Régénère toutes les cartes de symmetricPairs.js")
    parser.add_argument("--only-missing", action="store_true", help="Ne génère que les cartes sans .webp dans public/cards/")
    parser.add_argument("--card-id", action="append", default=[], help="ID(s) précis à (re)générer (répétable ou séparés par virgule)")
    parser.add_argument("--custom-note", type=str, default="", help="Instruction artistique libre (identique à generate_card_mosaics.py)")
    parser.add_argument("--model", type=str, default=DEFAULT_MODEL, help=f"Modèle Gemini Image (défaut: {DEFAULT_MODEL})")
    parser.add_argument("--photos-per-card", type=int, default=3, help="Max photos de référence par scientifique")
    parser.add_argument("--refresh-refs", action="store_true", help="Forcer le retéléchargement des photos de référence")
    parser.add_argument("--dry-run", action="store_true", help="Affiche le prompt MTG exact sans appeler l'API")
    args = parser.parse_args()

    cards, trans_en = load_symmetric_cards()
    if not cards:
        print("[!] Aucune carte trouvée dans src/data/symmetricPairs.js.")
        return

    PUBLIC_CARDS_DIR.mkdir(parents=True, exist_ok=True)
    REF_CACHE_DIR.mkdir(parents=True, exist_ok=True)

    # Nettoyage des notes génériques auto-générées qui écrasaient MTG_GRAND_BACKGROUNDS & CUSTOM_CARD_ART_DIRECTION
    notes_map = load_custom_notes()
    cleaned_any = False
    for k in list(notes_map.keys()):
        if any(str(notes_map[k]).startswith(pref) for pref in AUTO_BOILERPLATE_PREFIXES):
            del notes_map[k]
            cleaned_any = True
    if cleaned_any:
        save_custom_notes(notes_map)

    target_ids: set[str] = set()
    for raw_id in args.card_id:
        for part in raw_id.split(","):
            if part.strip():
                target_ids.add(part.strip())

    if not args.all and not args.only_missing and not target_ids:
        args.all = True

    if args.custom_note and target_ids:
        for cid_item in target_ids:
            notes_map[cid_item] = args.custom_note.strip()
        save_custom_notes(notes_map)

    selected_cards = []
    for c in cards:
        cid = c["id"]
        if target_ids and cid not in target_ids:
            continue
        if args.only_missing and (PUBLIC_CARDS_DIR / f"{cid}.webp").exists():
            continue
        selected_cards.append(c)

    if not selected_cards:
        print("[i] Toutes les cartes ciblées possèdent déjà leur illustration WebP.")
        return

    if args.dry_run:
        sample = to_mosaic_card_dict(selected_cards[0], trans_en.get(selected_cards[0]["id"], {}))
        note = args.custom_note or notes_map.get(sample["id"], "")
        print(f"\n--- PROMPT MTG EXACT POUR [{sample['id']}] ---\n")
        print(build_single_card_prompt(sample, has_ref_photos=True, custom_note=note))
        return

    client = genai.Client(api_key=load_gemini_api_key())
    print(
        f"🎨 [Style Card Mosaics Classique] {len(selected_cards)} carte(s) | "
        f"Modèle : {args.model} | Format : {TARGET_W}x{TARGET_H}"
    )

    updated_count = 0
    for idx, raw_card in enumerate(selected_cards, start=1):
        cid = raw_card["id"]
        mosaic_card = to_mosaic_card_dict(raw_card, trans_en.get(cid, {}))
        out_webp = PUBLIC_CARDS_DIR / f"{cid}.webp"

        print(f"🎨 [{idx}/{len(selected_cards)}] Peinture MTG : {cid} ({mosaic_card['name']})...")
        ref_imgs = get_or_download_reference_images(
            mosaic_card, max_photos=args.photos_per_card, refresh_refs=args.refresh_refs
        )
        card_note = args.custom_note or notes_map.get(cid, "")
        prompt = build_single_card_prompt(mosaic_card, has_ref_photos=bool(ref_imgs), custom_note=card_note)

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
        raw_card["customImage"] = ""
        updated_count += 1
        print(f"   ✅ Sauvegardé : public/cards/{cid}.webp ({TARGET_W}x{TARGET_H})")

        if idx < len(selected_cards):
            time.sleep(1.0)

    if updated_count > 0:
        save_symmetric_cards(cards, trans_en)
        export_base64_js_bundle(PUBLIC_CARDS_DIR, GEN_IMAGES_JS)
        print(f"\n🎉 Terminé ! {updated_count} carte(s) symétrique(s) alignée(s) sur le style exact de generate_card_mosaics.py.")


if __name__ == "__main__":
    main()
