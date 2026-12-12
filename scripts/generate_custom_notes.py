#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/generate_custom_notes.py
Génère en amont `scripts/card_custom_notes.json` pour les 340 cartes via Gemini Texte (gemini-2.5-flash) :
- Pour les scientifiques : résume le combat de leur vie, leur passion, objet iconique, tic vestimentaire
  et décor intime réel (ex: broche araignée de Villani, appareil photo & chasse aux orages de Serge Zaka,
  pull rouge & verre d'eau de René Dumont, whisky glacé polaire de Lorius...).
- Pour les sorts, traditions et processus : compose une scénographie visuelle Magic: The Gathering unique
  sans aucun humain.
- Préserve toujours les notes déjà éditées ou validées manuellement !
"""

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

import json
import math
import time
import argparse
from pathlib import Path

from google import genai
from google.genai import types

# Réutilise le chargeur de cartes et de clé API de generate_card_mosaics.py
from generate_card_mosaics import (
    ROOT_DIR,
    load_gemini_api_key,
    load_all_cards_from_repo,
    is_real_human_card,
)

NOTES_JSON_PATH = ROOT_DIR / "scripts" / "card_custom_notes.json"
DEFAULT_TEXT_MODEL = "gemini-3.5-flash-lite"
BATCH_SIZE = 30

# Tes notes personnalisées déjà validées (pré-verrouillées par défaut)
SEED_MANUAL_NOTES = {
    "bios-reg-zaka": (
        "Chasing storms and measuring agroclimatic life in the South of France, "
        "dramatic lightning bolts across distant cumulonimbus clouds behind flourishing vineyards and orchards, "
        "camera strap around the neck, weather station sensor, warm natural passionate smile"
    ),
    "ranaora-pascal": (
        "Sunset over Maroubra coastal cliffs & Diego Suarez Nosy Lonjo (Pain de Sucre) turquoise bay with baobabs, "
        "golden solar thermodynamic astrolabe floating gently above palm, warm natural confident smile"
    ),
    "villani-cedric": (
        "Wearing his signature 19th-century romantic silk lavaliere cravat and an ornate golden spider brooch "
        "pinned on his velvet lapel, warm mischievous mathematician smile, chalk blackboard constellations "
        "and glowing kinetic gas wave curves in a grand Parisian library"
    ),
    "dumont-rene": (
        "Wearing his iconic bright red knit turtleneck sweater from his historic 1974 television alert, "
        "holding a simple clear glass of precious drinking water in one hand and a ripe red apple in the other, "
        "passionate earnest elder agronomist expression amidst lush tropical and temperate peasant gardens"
    ),
    "lorius-claude": (
        "In weathered Antarctic polar parka amidst towering blue Vostok ice cliffs, holding a crystal whisky glass "
        "where melting millennia-old polar ice cubes release tiny sparkling bubbles of ancient atmosphere, "
        "warm wise explorer eyes"
    ),
}


def build_notes_batch_prompt(batch_cards: list[dict]) -> str:
    items_payload = []
    for c in batch_cards:
        items_payload.append({
            "id": c["id"],
            "is_human_person": is_real_human_card(c),
            "name": c["name_en"] or c["name"],
            "years": c["years_en"] or c["years"],
            "faction": c["faction"],
            "cardType": c["cardType"],
            "row": c["row"],
            "discipline": c["discipline_en"] or c["discipline"],
            "ability": c["abilityName_en"] or c["abilityName"],
            "warning": c["planetaryWarning_en"] or c["planetaryWarning"],
            "quote": c["quote_en"] or c["quote"],
        })

    return f"""You are an elite Art Director for a prestigious scientific Magic: The Gathering card set ("Noosphere Scientifique").
For each of the {len(batch_cards)} cards below, write a vivid, historically & scientifically authentic English visual art-direction `custom_note` (30 to 50 words max per card) that captures the SOUL of that card.

STRICT RULES BY CATEGORY:
1. If `"is_human_person": true` (Real Scientist / Thinker):
   - Summarize their **life's struggle, personal passion, quirks, signature clothing/accessory, iconic real-world experiment, or famous field location**!
   - Examples of intimate biographical details we want: Cédric Villani's spider brooch & lavaliere cravat; Serge Zaka chasing storms with a camera around his neck in Southern France; Clair Patterson in an ultra-clean lead-free geochemistry lab fighting leaded-gasoline pollution; Rachel Carson with binoculars by Maine tidepools and songbirds; Ivan Illich with a simple bicycle in a convivial sunny plaza; Henry David Thoreau by his wooden cabin at misty Walden Pond; Wangari Maathai planting seedlings with Kenyan women in vibrant headscarves; Sabina Pasterski (pilot & quantum physicist) with subtle aviation/celestial motifs; Svante Arrhenius calculating by oil-lamp during a Swedish winter aurora.
   - Specify **natural expressive human eyes** and a flattering, authentic expression (NO laser eyes, NO animal heads, NO text/letters).

2. If `"is_human_person": false` (Spells, Planetary Crises, Industrial Processes, or Collective Ancestral Traditions):
   - Invent a **striking, unique environmental scenography / diorama** (STRICTLY NO HUMAN PORTRAITS OR FACES) directly staging the card's specific physical phenomenon, treaty, ecosystem, sacred landscape, or dark-industrial lock-in!
   - Make every single landscape/phenomenon visually distinct so no two cards look alike (no text, no banners, no numbers).

Return ONLY a valid JSON object mapping each exact card `"id"` to its `"custom_note"` string.

CARDS TO ANNOTATE:
{json.dumps(items_payload, ensure_ascii=False, indent=2)}
"""


def main():
    parser = argparse.ArgumentParser(description="Génère scripts/card_custom_notes.json pour les 340 cartes")
    parser.add_argument("--api-key", default="", help="Clé API Gemini (sinon lue depuis .env)")
    parser.add_argument("--model", default=DEFAULT_TEXT_MODEL, help="Modèle texte Gemini (défaut: gemini-2.5-flash)")
    parser.add_argument("--overwrite", action="store_true", help="Régénérer aussi les cartes déjà présentes (sauf SEED_MANUAL_NOTES)")
    parser.add_argument("--card-id", default="", help="Générer/mettre à jour la note uniquement pour cet ID (ou liste séparée par virgules)")
    args = parser.parse_args()

    cards = load_all_cards_from_repo()
    print(f"📚 {len(cards)} cartes chargées depuis le dépôt.")

    # Charge l'existant s'il y en a déjà un
    notes_map: dict[str, str] = {}
    if NOTES_JSON_PATH.exists():
        try:
            notes_map = json.loads(NOTES_JSON_PATH.read_text(encoding="utf-8"))
        except Exception:
            notes_map = {}

    # Injecte tes notes manuelles prioritaires si absentes
    for k, v in SEED_MANUAL_NOTES.items():
        if k not in notes_map:
            notes_map[k] = v

    if args.card_id:
        wanted = {x.strip() for x in args.card_id.split(",") if x.strip()}
        todo_cards = [c for c in cards if c["id"] in wanted]
    elif args.overwrite:
        todo_cards = [c for c in cards if c["id"] not in SEED_MANUAL_NOTES]
    else:
        todo_cards = [c for c in cards if not notes_map.get(c["id"])]

    if not todo_cards:
        NOTES_JSON_PATH.write_text(json.dumps(notes_map, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"✅ Toutes les {len(notes_map)} custom notes sont déjà présentes dans {NOTES_JSON_PATH.relative_to(ROOT_DIR)} !")
        return

    client = genai.Client(api_key=load_gemini_api_key(args.api_key))
    total_batches = math.ceil(len(todo_cards) / BATCH_SIZE)
    print(f"✍️  Génération de {len(todo_cards)} custom notes biographiques/scénographiques en {total_batches} lots ({args.model})...")

    for b_idx in range(total_batches):
        batch = todo_cards[b_idx * BATCH_SIZE : (b_idx + 1) * BATCH_SIZE]
        prompt = build_notes_batch_prompt(batch)
        print(f"   🧠 Lot {b_idx + 1}/{total_batches} ({batch[0]['id']} .. {batch[-1]['id']})...")

        for attempt in range(1, 4):
            try:
                resp = client.models.generate_content(
                    model=args.model,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.7,
                    ),
                )
                parsed = json.loads(resp.text)
                if isinstance(parsed, dict):
                    for c in batch:
                        cid = c["id"]
                        if cid in parsed and isinstance(parsed[cid], str) and parsed[cid].strip():
                            notes_map[cid] = parsed[cid].strip()
                break
            except Exception as exc:
                print(f"      ⚠️ Tentative {attempt}/3 : {exc}")
                if attempt == 3:
                    raise
                time.sleep(3 * attempt)

        # Sauvegarde incrémentale à chaque lot
        NOTES_JSON_PATH.write_text(json.dumps(notes_map, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\n🎉 Terminé ! {len(notes_map)} notes sauvegardées dans : {NOTES_JSON_PATH.relative_to(ROOT_DIR)}")
    print("👉 Tu peux relire/éditer ce JSON librement avant de lancer `python scripts/generate_card_mosaics.py` !")


if __name__ == "__main__":
    main()