#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Générateur officiel de l'Extension v2.0 (380 nouvelles cartes FR + EN)
======================================================================
Produit :
  - src/data/everyday_commons_380.js
  - src/data/everyday_commons_380_en.js

Répartition exacte :
  - 60 Cartes Signatures Régénérateurs (Quotidien, Communs de quartier, Sorts civiques, 1-5 Mana)
  - 60 Cartes Signatures Destroyeurs (Satire consumériste, Anti-Communs, Sorts prédateurs, 1-5 Mana)
  - 260 Cartes Thématiques sur les 10 Domaines Planétaires & Noosphère (13 Rég + 13 Dest par domaine)
  Total = 380 cartes 100% uniques (340 cartes entre 1 et 5 Mana, soit 89.5%).
"""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
OUT_FR = ROOT / "src" / "data" / "everyday_commons_380.js"
OUT_EN = ROOT / "src" / "data" / "everyday_commons_380_en.js"


# ============================================================================
# 1. 60 CARTES SIGNATURES RÉGÉNÉRATEURS (1 À 5 MANA)
# Format : (id, name_fr, name_en, cost, atk, hp, card_type, domain, keywords, effect_dict, desc_fr, desc_en)
# ============================================================================

SIGNATURE_REG: List[Tuple] = [
    # --- 24 Unités du Quotidien (1-4 Mana) ---
    ("v2-reg-quot-01", "Planter un Pommier Franc", "Planting an Heirloom Apple Tree", 1, 1, 2, "unit", "biosphere", (),
     {"eotHealHero": 1}, "Fin de tour : restaure +1 PV à votre Biosphère.", "End of turn: restore +1 HP to your Biosphere."),
    ("v2-reg-quot-02", "Aider sa Voisine (Vélo)", "Fixing the Neighbor's Bike", 1, 1, 2, "unit", "noosphere", ("elan",),
     {"elanBuffAlly": [1, 1]}, "Élan Quotidien : donne +1/+1 à un autre allié.", "Daily Momentum: give another ally +1/+1."),
    ("v2-reg-quot-03", "Composteur de Pied d'Immeuble", "Courtyard Compost Bin", 1, 0, 4, "unit", "biogeochem", ("gardien",),
     {"eotHealHero": 1}, "Gardien. Fin de tour : restaure +1 PV.", "Guardian. End of turn: restore +1 HP."),
    ("v2-reg-quot-04", "Brigade des Berges Propres", "Clean Riverbank Brigade", 1, 2, 1, "unit", "water", ("initiative",),
     {}, "Initiative. Nettoie les petites nuisances sans subir de riposte.", "First Strike. Clears minor nuisances safely."),
    ("v2-reg-quot-05", "Mamie Passeuse de Semences", "Seed-Saving Grandma", 1, 1, 2, "unit", "biosphere", (),
     {"healHero": 2}, "Déploiement : restaure +2 PV à votre Biosphère.", "Deploy: restore +2 HP to your Biosphere."),
    ("v2-reg-quot-06", "Livreur en Vélo-Cargo", "Cargo-Bike Courier", 1, 2, 1, "unit", "climate", ("urgence",),
     {}, "Urgence. Peut engager une unité ou un Commun adverse immédiatement.", "Rush. Can attack an enemy unit or Common right away."),
    ("v2-reg-quot-07", "Gourde Inox Cabossée", "Dented Stainless Flask", 1, 1, 3, "unit", "novel_entities", ("bouclier",),
     {}, "Bouclier. Increvable face aux gobelets jetables.", "Shield. Outlasts any disposable cup."),
    ("v2-reg-quot-08", "Cueilleur d'Orties Sauvages", "Wild Nettle Forager", 1, 1, 2, "unit", "land", ("elan",),
     {"elanHealHero": 2}, "Élan Quotidien : restaure +2 PV supplémentaires.", "Daily Momentum: restore +2 extra HP."),
    ("v2-reg-quot-09", "Poulailler Partagé", "Shared Backyard Coop", 2, 1, 4, "unit", "biogeochem", ("gardien",),
     {"eotHealHero": 1}, "Gardien. Fin de tour : transforme les épluchures en +1 PV.", "Guardian. End of turn: turns scraps into +1 HP."),
    ("v2-reg-quot-10", "Bricoleuse Low-Tech", "Low-Tech Tinkerer", 2, 2, 3, "unit", "noosphere", ("initiative",),
     {}, "Initiative. Répare plus vite que l'obsolescence ne casse.", "First Strike. Fixes faster than obsolescence breaks."),
    ("v2-reg-quot-11", "Covoiturage du Lundi", "Monday Morning Carpool", 2, 2, 2, "unit", "climate", (),
     {"draw": 1}, "Déploiement : piochez 1 carte.", "Deploy: draw 1 card."),
    ("v2-reg-quot-12", "Apiculteur des Toits", "Rooftop Beekeeper", 2, 2, 3, "unit", "biosphere", (),
     {"healHero": 2}, "Déploiement : pollinise le quartier et restaure +2 PV.", "Deploy: pollinates the block and restores +2 HP."),
    ("v2-reg-quot-13", "Couturière Zéro-Chute", "Zero-Waste Seamstress", 2, 2, 2, "unit", "novel_entities", ("recyclage",),
     {"recycleMaxCost": 1}, "Déploiement : recyclez une carte à 1 Mana de vos Archives.", "Deploy: recycle a 1-Mana card from your Archives."),
    ("v2-reg-quot-14", "Voisin Prêteur de Perceuse", "Drill-Lending Neighbor", 2, 2, 3, "unit", "noosphere", ("elan",),
     {"elanBuffAlly": [1, 2]}, "Élan Quotidien : donne +1/+2 à un allié (12 minutes d'usage réel par vie !).", "Daily Momentum: give an ally +1/+2."),
    ("v2-reg-quot-15", "Pédibus de l'École", "Walking School Bus", 2, 1, 4, "unit", "aerosols", ("gardien", "bouclier"),
     {}, "Gardien, Bouclier. Protège la rue aux heures de pointe.", "Guardian, Shield. Protects the street at rush hour."),
    ("v2-reg-quot-16", "Glaneur de Fin de Marché", "Market-End Gleaner", 2, 2, 2, "unit", "land", (),
     {"healHero": 1, "draw": 1}, "Déploiement : restaure +1 PV et piochez 1 carte.", "Deploy: restore +1 HP and draw 1 card."),
    ("v2-reg-quot-17", "Atelier Vélo Solidaire", "Community Bike Workshop", 3, 3, 3, "unit", "climate", ("urgence",),
     {}, "Urgence. Remet toute la rue en selle dès ce tour.", "Rush. Gets the whole street rolling this turn."),
    ("v2-reg-quot-18", "Bibliothécaire d'Outils", "Tool-Library Keeper", 3, 2, 4, "unit", "noosphere", ("gardien", "recyclage"),
     {"recycleMaxCost": 2}, "Gardien. Déploiement : recyclez une carte ≤ 2 Mana.", "Guardian. Deploy: recycle a card costing ≤ 2 Mana."),
    ("v2-reg-quot-19", "Boulanger au Four Solaire", "Solar-Oven Sourdough Baker", 3, 3, 4, "unit", "climate", (),
     {"healHero": 2}, "Déploiement : pain chaud au levain, restaure +2 PV.", "Deploy: warm sourdough bread, restore +2 HP."),
    ("v2-reg-quot-20", "Incroyables Comestibles", "Incredible Edible Crew", 3, 2, 3, "unit", "land", (),
     {"summonToken": ["Bac Potager", 1, 2, ["gardien"]]}, "Déploiement : invoque un Bac Potager 1/2 avec Gardien.", "Deploy: summon a 1/2 Planter Box with Guardian."),
    ("v2-reg-quot-21", "Soudeur de Cartes Mères", "Motherboard Micro-Solderer", 3, 3, 3, "unit", "novel_entities", ("initiative", "elan"),
     {"elanDraw": 1}, "Initiative. Élan Quotidien : piochez 1 carte.", "First Strike. Daily Momentum: draw 1 card."),
    ("v2-reg-quot-22", "Berger d'Éco-Pâturage Urbain", "Urban Eco-Grazing Shepherd", 3, 2, 5, "unit", "biosphere", ("gardien",),
     {}, "Gardien. Remplace trois tondeuses thermiques par deux brebis.", "Guardian. Replaces noisy mowers with peaceful sheep."),
    ("v2-reg-quot-23", "Maraîchère sur Sol Vivant", "Living-Soil Market Gardener", 4, 3, 5, "unit", "land", (),
     {"eotHealHero": 2}, "Fin de tour : séquestre du carbone et restaure +2 PV.", "End of turn: sequesters carbon and restores +2 HP."),
    ("v2-reg-quot-24", "Artisan Chauffe-Eau Solaire", "Solar Thermal Plumber", 4, 4, 4, "unit", "climate", ("bouclier",),
     {"healHero": 2}, "Bouclier. Déploiement : restaure +2 PV.", "Shield. Deploy: restore +2 HP."),

    # --- 18 Communs Signatures (Ligne des Communs, 1-5 Mana) ---
    ("v2-reg-com-01", "Boîte à Livres du Square", "Park Little Free Library", 1, 0, 3, "common", "noosphere", (),
     {"draw": 1}, "Commun (Durabilité 3). Déploiement : piochez 1 carte.", "Common (Durability 3). Deploy: draw 1 card."),
    ("v2-reg-com-02", "Récupérateur d'Eau de Pluie", "Rainwater Barrel", 1, 0, 3, "common", "water", (),
     {"eotHealHero": 1}, "Commun (3). Fin de tour : restaure +1 PV.", "Common (3). End of turn: restore +1 HP."),
    ("v2-reg-com-03", "Repair Café de Quartier", "Neighborhood Repair Café", 2, 0, 4, "common", "novel_entities", (),
     {"eotHealUnits": 2, "eotHealHero": 1}, "Commun (4). Fin de tour : soigne +2 PV à vos unités et +1 PV au Héros.", "Common (4). End of turn: heal allies +2 HP and Hero +1 HP."),
    ("v2-reg-com-04", "Jardin Partagé des Lilas", "Lilac Community Garden", 2, 0, 4, "common", "biosphere", (),
     {"eotHealHero": 2}, "Commun (4). Fin de tour : restaure +2 PV à votre Biosphère.", "Common (4). End of turn: restore +2 HP to your Biosphere."),
    ("v2-reg-com-05", "Frigo Solidaire de Rue", "Community Street Fridge", 2, 0, 3, "common", "land", (),
     {"healHero": 2, "draw": 1}, "Commun (3). Déploiement : +2 PV et piochez 1 carte.", "Common (3). Deploy: +2 HP and draw 1 card."),
    ("v2-reg-com-06", "Grainothèque Municipale", "Public Seed Library", 2, 0, 4, "common", "biosphere", (),
     {"buffAlliesHp": 1, "eotHealHero": 1}, "Commun (4). Déploiement : +1 PV à vos unités. Fin de tour : +1 PV.", "Common (4). Deploy: +1 HP to allies. End of turn: +1 HP."),
    ("v2-reg-com-07", "AMAP Paysanne Solidaire", "Solidarity CSA Farm Share", 3, 0, 4, "common", "land", (),
     {"eotHealHero": 2, "buffAlliesHp": 1}, "Commun (4). Déploiement : +1 PV à vos unités. Fin de tour : +2 PV.", "Common (4). Deploy: +1 HP to allies. End of turn: +2 HP."),
    ("v2-reg-com-08", "Open-Source Hardware Lab", "Open-Source Hardware Lab", 3, 0, 4, "common", "noosphere", (),
     {"draw": 1, "auraDiscount5Plus": 1}, "Commun (4). Piochez 1 carte. Vos cartes coûtant ≥ 5 coûtent -1 Mana.", "Common (4). Draw 1. Your cards costing 5+ cost 1 less."),
    ("v2-reg-com-09", "Ressourcerie Associative", "Community Reuse Center", 3, 0, 4, "common", "novel_entities", ("recyclage",),
     {"recycleMaxCost": 2, "eotHealUnits": 1}, "Commun (4). Recyclez une carte ≤ 2 Mana. Fin de tour : +1 PV aux alliés.", "Common (4). Recycle a card ≤ 2 Mana. End of turn: heal allies +1."),
    ("v2-reg-com-10", "Cantine Bio à Prix Libre", "Pay-What-You-Can Organic Canteen", 3, 0, 4, "common", "biogeochem", (),
     {"healHero": 3, "buffAlliesAtk": 1}, "Commun (4). Déploiement : restaure +3 PV et donne +1 ATK à vos alliés.", "Common (4). Deploy: restore +3 HP and give allies +1 ATK."),
    ("v2-reg-com-11", "Observatoire Citoyen de l'Eau", "Citizen Water Observatory", 3, 0, 4, "common", "water", (),
     {"draw": 1, "eotHealHero": 1}, "Commun (4). Déploiement : piochez 1 carte. Fin de tour : +1 PV.", "Common (4). Deploy: draw 1 card. End of turn: +1 HP."),
    ("v2-reg-com-12", "Coopérative Solaire Citoyenne", "Citizen Solar Co-op", 4, 0, 4, "common", "climate", (),
     {"auraDiscount5Plus": 1, "eotHealHero": 2}, "Commun (4). Vos cartes ≥ 5 Mana coûtent -1. Fin de tour : +2 PV.", "Common (4). Cards costing 5+ cost 1 less. End of turn: +2 HP."),
    ("v2-reg-com-13", "Lagunage & Phyto-Épuration", "Constructed Wetland Filter", 4, 0, 5, "common", "water", (),
     {"eotHealHero": 2, "eotHealUnits": 1}, "Commun (5). Fin de tour : restaure +2 PV au Héros et +1 PV aux unités.", "Common (5). End of turn: restore +2 Hero HP and +1 unit HP."),
    ("v2-reg-com-14", "Tiers-Lieu de la Transition", "Transition Civic Hub", 4, 0, 4, "common", "noosphere", (),
     {"auraAllyAtk": 1, "draw": 1}, "Commun (4). Aura : +1 ATK à vos unités. Déploiement : piochez 1 carte.", "Common (4). Aura: allies have +1 ATK. Deploy: draw 1 card."),
    ("v2-reg-com-15", "Foncier Solidaire Terre Vivante", "Community Land Trust", 4, 0, 5, "common", "land", (),
     {"summonToken": ["Paysan Installé", 2, 3, ["gardien"]], "eotHealHero": 1}, "Commun (5). Invoque un Paysan 2/3 Gardien. Fin de tour : +1 PV.", "Common (5). Summon a 2/3 Peasant Guardian. End of turn: +1 HP."),
    ("v2-reg-com-16", "Chaufferie Cogénérative Locale", "Local Cogeneration Micro-Grid", 5, 0, 5, "common", "climate", (),
     {"auraAllyAtk": 1, "eotHealHero": 2, "draw": 1}, "Commun (5). Aura : +1 ATK aux alliés. Piochez 1. Fin de tour : +2 PV.", "Common (5). Aura: +1 ATK to allies. Draw 1. End of turn: +2 HP."),
    ("v2-reg-com-17", "Forêt-Jardin Comestible Mature", "Mature Edible Forest Garden", 5, 0, 5, "common", "biosphere", (),
     {"eotHealHero": 3, "eotHealUnits": 2}, "Commun (5). Fin de tour : +3 PV au Héros et +2 PV à vos unités.", "Common (5). End of turn: +3 Hero HP and +2 unit HP."),
    ("v2-reg-com-18", "Assemblée Permanente des Communs", "Permanent Commons Assembly", 5, 0, 5, "common", "noosphere", (),
     {"draw": 2, "auraDiscount5Plus": 1}, "Commun (5). Piochez 2 cartes. Vos cartes ≥ 5 Mana coûtent -1.", "Common (5). Draw 2 cards. Your 5+ Mana cards cost 1 less."),

    # --- 18 Sorts Signatures Régénérateurs (1-5 Mana) ---
    ("v2-reg-sort-01", "Courses au Marché Local", "Local Farmers' Market Run", 1, 0, 0, "spell", "land", (),
     {"healHero": 2, "draw": 1}, "Restaure +2 PV à votre Biosphère et piochez 1 carte.", "Restore +2 HP to your Biosphere and draw 1 card."),
    ("v2-reg-sort-02", "Éteindre la Box Wi-Fi la Nuit", "Unplugging Wi-Fi Overnight", 1, 0, 0, "spell", "climate", (),
     {"healHero": 2, "buffAlliesHp": 1}, "Restaure +2 PV et donne +1 PV à toutes vos unités.", "Restore +2 HP and give all friendly units +1 HP."),
    ("v2-reg-sort-03", "Tisane du Balcon & Sobriété", "Balcony Herbal Tea Break", 1, 0, 0, "spell", "biosphere", (),
     {"healHero": 3}, "Restaure +3 PV à votre Biosphère.", "Restore +3 HP to your Biosphere."),
    ("v2-reg-sort-04", "Dégivrage du Frigo (Enfin !)", "Finally Defrosting the Fridge", 1, 0, 0, "spell", "climate", (),
     {"draw": 1, "healHero": 1}, "+30 % d'efficacité thermique : restaure +1 PV et piochez 1 carte.", "+30% thermal efficiency: restore +1 HP and draw 1 card."),
    ("v2-reg-sort-05", "Troc de Graines Paysannes", "Heirloom Seed Swap", 2, 0, 0, "spell", "biosphere", ("elan",),
     {"draw": 1, "healHero": 2, "elanDraw": 1}, "Restaure +2 PV, piochez 1 carte. Élan Quotidien : piochez 1 carte de plus.", "Restore +2 HP, draw 1. Daily Momentum: draw 1 extra card."),
    ("v2-reg-sort-06", " Fresque Citoyenne du Soir", "Evening Climate Workshop", 2, 0, 0, "spell", "noosphere", (),
     {"draw": 2}, "L'intelligence collective s'éveille : piochez 2 cartes.", "Collective intelligence awakens: draw 2 cards."),
    ("v2-reg-sort-07", "Sauvetage au Fer à Souder", "Soldering-Iron Rescue", 2, 0, 0, "spell", "novel_entities", ("recyclage",),
     {"recycleMaxCost": 3, "healHero": 1}, "Recyclez une carte ≤ 3 Mana de vos Archives et restaure +1 PV.", "Recycle a card costing ≤ 3 Mana from Archives and restore +1 HP."),
    ("v2-reg-sort-08", "Fête des Voisins Zéro-Déchet", "Zero-Waste Block Party", 2, 0, 0, "spell", "noosphere", (),
     {"buffAlliesHp": 2, "healHero": 2}, "Donne +2 PV à vos unités et restaure +2 PV à votre Biosphère.", "Give friendly units +2 HP and restore +2 Hero HP."),
    ("v2-reg-sort-09", "Audit Citoyen & Transparence", "Citizen Transparency Audit", 3, 0, 0, "spell", "noosphere", ("exil",),
     {"exileMode": "common_or_small"}, "Exil (Retrait du jeu) : retire un Anti-Commun ou une unité adverse ≤ 3 ATK.", "Exile: remove from game an enemy Anti-Common or unit with ≤ 3 ATK."),
    ("v2-reg-sort-10", "Boycott Coordonné", "Coordinated Consumer Boycott", 3, 0, 0, "spell", "novel_entities", ("exil",),
     {"exileMode": "common_or_small", "healHero": 1}, "Exile un Commun ou une petite unité adverse (≤ 3 ATK) et restaure +1 PV.", "Exile an enemy Common or small unit (≤ 3 ATK) and restore +1 HP."),
    ("v2-reg-sort-11", "Vélorution Joyeuse du Vendredi", "Friday Critical Mass Ride", 3, 0, 0, "spell", "aerosols", (),
     {"buffAlliesAtk": 1, "draw": 1}, "Donne +1 ATK à toutes vos unités et piochez 1 carte.", "Give all friendly units +1 ATK and draw 1 card."),
    ("v2-reg-sort-12", "Droit Opposable à la Réparation", "Right-to-Repair Mandate", 3, 0, 0, "spell", "novel_entities", ("recyclage",),
     {"recycleMaxCost": 4, "draw": 1}, "Recyclez une carte ≤ 4 Mana de vos Archives et piochez 1 carte.", "Recycle a card ≤ 4 Mana from Archives and draw 1 card."),
    ("v2-reg-sort-13", "Assemblée Citoyenne du Samedi", "Saturday Citizens' Assembly", 4, 0, 0, "spell", "noosphere", (),
     {"buffAlliesAtk": 1, "buffAlliesHp": 2, "healHero": 2}, "Donne +1/+2 à toutes vos unités et restaure +2 PV.", "Give all friendly units +1/+2 and restore +2 HP."),
    ("v2-reg-sort-14", "Principe de Précaution Actif", "Active Precautionary Principle", 4, 0, 0, "spell", "novel_entities", (),
     {"aoeEnemyUnits": 2, "healHero": 2}, "Inflige 2 dégâts à toutes les unités adverses et restaure +2 PV.", "Deal 2 damage to all enemy units and restore +2 HP."),
    ("v2-reg-sort-15", "Mise sous Licence Libre", "Open-Source Public Release", 4, 0, 0, "spell", "noosphere", ("exil",),
     {"exileMode": "gardien_or_common", "draw": 1}, "Exile un Commun ou un Gardien adverse et piochez 1 carte.", "Exile an enemy Common or Guardian and draw 1 card."),
    ("v2-reg-sort-16", "Désimperméabilisation de la Cour", "Schoolyard De-Paving Day", 4, 0, 0, "spell", "water", (),
     {"summonToken": ["Oasis Fraîcheur", 2, 4, ["gardien"]], "healHero": 3}, "Invoque une Oasis 2/4 Gardien et restaure +3 PV.", "Summon a 2/4 Oasis Guardian and restore +3 HP."),
    ("v2-reg-sort-17", "Moratoire sur les Jets Privés", "Private-Jet Moratorium", 5, 0, 0, "spell", "climate", ("exil",),
     {"exileMode": "strongest", "healHero": 2}, "Exil : retire définitivement du jeu la plus forte menace adverse. +2 PV.", "Exile: permanently remove the strongest enemy threat. +2 HP."),
    ("v2-reg-sort-18", "Convention Citoyenne Souveraine", "Sovereign Climate Convention", 5, 0, 0, "spell", "climate", (),
     {"aoeEnemyUnits": 2, "draw": 2, "healHero": 2}, "Inflige 2 dégâts aux unités ennemies, restaure +2 PV et piochez 2 cartes.", "Deal 2 damage to enemy units, restore +2 HP, and draw 2 cards."),
]


# ============================================================================
# 2. 60 CARTES SIGNATURES DESTROYEURS (SATIRE DU QUOTIDIEN & ANTI-COMMUNS, 1-5M)
# ============================================================================

SIGNATURE_DEST: List[Tuple] = [
    # --- 24 Unités Satiriques du Quotidien (1-4 Mana) ---
    ("v2-dest-quot-01", "Livraison Drone pour un Stylo", "Drone Delivery for One Pen", 1, 2, 1, "unit", "climate", ("urgence", "externalite"),
     {"selfDmg": 1}, "Urgence. Externalité : inflige 1 dégât à votre propre Biosphère.", "Rush. Externality: deal 1 damage to your own Biosphere."),
    ("v2-dest-quot-02", "Influenceur Haul Fast-Fashion", "Ultra-Fast-Fashion Haul Influencer", 1, 2, 1, "unit", "novel_entities", ("initiative",),
     {}, "Initiative. Déballe 40 t-shirts acryliques avant même la riposte.", "First Strike. Unboxes 40 acrylic shirts before retaliation."),
    ("v2-dest-quot-03", "Gobelet Plastique Jetable", "Single-Use Plastic Cup", 1, 1, 2, "unit", "ocean", (),
     {"dmgEnemyHero": 1}, "Déploiement : finit dans l'estuaire et inflige 1 dégât au Héros adverse.", "Deploy: drifts to the estuary and deals 1 damage to enemy Hero."),
    ("v2-dest-quot-04", "Trottinette Jetée dans le Canal", "Canal-Dumped E-Scooter", 1, 2, 1, "unit", "water", (),
     {"dmgEnemyHero": 1, "selfDmg": 1}, "Déploiement : lithium dans l'eau, 1 dégât à chaque Héros.", "Deploy: lithium leak, deal 1 damage to both Heroes."),
    ("v2-dest-quot-05", "Prospectus sur Boîte « Stop Pub »", "Glossy Flyer Ignoring No-Junk-Mail", 1, 1, 2, "unit", "land", (),
     {"dmgEnemyHero": 1}, "Déploiement : inflige 1 dégât d'agacement entropique au Héros adverse.", "Deploy: deal 1 entropic annoyance damage to the enemy Hero."),
    ("v2-dest-quot-06", "Dosette Alu-Plastique Jetable", "Overpackaged Foil Coffee Pod", 1, 2, 1, "unit", "novel_entities", ("elan",),
     {"elanDmgHero": 1}, "Élan Quotidien : inflige 1 dégât direct supplémentaire au Héros adverse.", "Daily Momentum: deal 1 extra damage to the enemy Hero."),
    ("v2-dest-quot-07", " Bot Télémarketing à 12h30", "Noon Robocall Spammer", 1, 1, 2, "unit", "noosphere", ("initiative",),
     {}, "Initiative. Interrompt la concentration adverse au pire moment.", "First Strike. Breaks enemy focus right during lunch."),
    ("v2-dest-quot-08", "Gadget USB Clignotant Gratuit", "Free Blinking Trade-Show Gadget", 1, 2, 1, "unit", "novel_entities", (),
     {}, "Tombe en panne demain, mais tape à 2 ATK aujourd'hui.", "Breaks tomorrow, hits for 2 ATK today."),
    ("v2-dest-quot-09", "Tondeuse Thermique Dimanche 7h", "Sunday 7AM Gas Lawn Mower", 2, 3, 2, "unit", "biosphere", ("initiative",),
     {}, "Initiative. Rase les pissenlits et le sommeil de tout le pâté de maisons.", "First Strike. Razes dandelions and neighborhood sleep alike."),
    ("v2-dest-quot-10", "SUV 3 Tonnes sur Piste Cyclable", "3-Ton SUV Parked in Bike Lane", 2, 2, 3, "unit", "climate", ("gardien",),
     {}, "Gardien (« J'en ai pour deux minutes ! »). Bloque toute la rue.", "Guardian ('Just two minutes!'). Blocks the entire lane."),
    ("v2-dest-quot-11", "Souffleur de Feuilles à Essence", "Two-Stroke Leaf Blower", 2, 3, 2, "unit", "aerosols", (),
     {"dmgEnemyHero": 1}, "Déploiement : nuage de particules fines, 1 dégât au Héros adverse.", "Deploy: particulate cloud, deal 1 damage to enemy Hero."),
    ("v2-dest-quot-12", "Jet-Ski en Zone Natura 2000", "Jet-Ski in Marine Sanctuary", 2, 3, 2, "unit", "ocean", ("urgence", "externalite"),
     {"selfDmg": 1}, "Urgence. Externalité : vous subissez 1 dégât.", "Rush. Externality: take 1 damage."),
    ("v2-dest-quot-13", "Écran Pub LED Éblouissant à 2h", "Blinding 2AM Digital Billboard", 2, 2, 3, "unit", "biosphere", (),
     {"dmgEnemyHero": 1}, "Déploiement : désoriente les oiseaux nocturnes, 1 dégât adverse.", "Deploy: disorients night fauna, deal 1 damage to enemy Hero."),
    ("v2-dest-quot-14", "Vendeur d'Eau en Bouteille Luxe", "Luxury Bottled-Tap-Water Rep", 2, 2, 2, "unit", "water", (),
     {"draw": 1}, "Déploiement : vend du plastique à x1000 et pioche 1 carte.", "Deploy: sells plastic at 1000x markup and draws 1 card."),
    ("v2-dest-quot-15", "Brasero de Terrasse en Juillet", "Outdoor Patio Heater in July", 2, 3, 1, "unit", "climate", (),
     {"dmgEnemyHero": 2, "selfDmg": 1}, "Déploiement : inflige 2 dégâts au Héros adverse (Externalité : 1 à vous).", "Deploy: deal 2 damage to enemy Hero (Externality: 1 to you)."),
    ("v2-dest-quot-16", "Ferme de Shitcoins au Charbon", "Coal-Powered Scam-Coin Rig", 2, 3, 2, "unit", "climate", ("externalite",),
     {"draw": 1, "selfDmg": 2}, "Déploiement : piochez 1 carte. Externalité : subissez 2 dégâts.", "Deploy: draw 1 card. Externality: take 2 damage."),
    ("v2-dest-quot-17", "Lobbyiste en Trottinette", "Lobbyist on an E-Scooter", 3, 3, 3, "unit", "noosphere", ("urgence",),
     {}, "Urgence. Dépose trois amendements de dérégulation en cinq minutes.", "Rush. Files three deregulation amendments in five minutes."),
    ("v2-dest-quot-18", "Vigile de Méga-Mall Périurbain", "Suburban Mega-Mall Bouncer", 3, 2, 4, "unit", "land", ("gardien",),
     {}, "Gardien. Protège 14 hectares de bitume commercial.", "Guardian. Protects 35 acres of commercial asphalt."),
    ("v2-dest-quot-19", "Spin-Doctor en Greenwashing", "Greenwashing PR Spin-Doctor", 3, 3, 3, "unit", "noosphere", ("bouclier",),
     {}, "Bouclier. Repeint n'importe quelle cheminée en vert pastel.", "Shield. Repaints any smokestack in pastel green."),
    ("v2-dest-quot-20", "Camionnette Express à Demi-Vide", "Half-Empty Express Delivery Van", 3, 4, 2, "unit", "aerosols", ("urgence",),
     {}, "Urgence. Double file permanente, livraison en 15 minutes.", "Rush. Permanently double-parked."),
    ("v2-dest-quot-21", "Drop-Shipper de Gadgets Cassés", "Broken-Gadget Dropshipper", 3, 3, 3, "unit", "novel_entities", ("externalite",),
     {"draw": 1, "selfDmg": 1}, "Déploiement : piochez 1 carte, subissez 1 dégât d'Externalité.", "Deploy: draw 1 card, take 1 Externality damage."),
    ("v2-dest-quot-22", "Promoteur de Rond-Point Bétonné", "Concrete Roundabout Developer", 3, 2, 5, "unit", "land", ("gardien",),
     {}, "Gardien. Artificialise les terres arables avec enthousiasme.", "Guardian. Enthusiastically paves over topsoil."),
    ("v2-dest-quot-23", "Excavatrice de Lotissement", "Sprawl Bulldozer", 4, 4, 3, "unit", "land", ("urgence",),
     {}, "Urgence. Déracine une haie bocagère dès son arrivée.", "Rush. Uproots hedgerows immediately on arrival."),
    ("v2-dest-quot-24", "Quad Thermique en Sous-Bois", "Off-Road ATV in Protected Woods", 4, 4, 4, "unit", "biosphere", ("initiative",),
     {}, "Initiative. Fait fuir toute la faune sur trois kilomètres.", "First Strike. Scares off wildlife for two miles."),

    # --- 18 Anti-Communs Signatures (2e ligne Destroyeurs, 1-5 Mana) ---
    ("v2-dest-com-01", "Distributeur de Jouets Plastique", "Plastic Capsule Vending Machine", 1, 0, 3, "common", "novel_entities", (),
     {"eotDmgEnemyHero": 1}, "Anti-Commun (3). Fin de tour : inflige 1 dégât au Héros adverse.", "Anti-Common (3). End of turn: deal 1 damage to enemy Hero."),
    ("v2-dest-com-02", "Enseigne Néon Non Éteinte", "All-Night Neon Signfront", 1, 0, 3, "common", "climate", (),
     {"dmgEnemyHero": 1, "draw": 1, "selfDmg": 1}, "Anti-Commun (3). Piochez 1 carte, 1 dégât à chaque Héros.", "Anti-Common (3). Draw 1 card, deal 1 damage to both Heroes."),
    ("v2-dest-com-03", "Obsolescence Programmée", "Planned Printer Obsolescence", 2, 0, 4, "common", "novel_entities", (),
     {"eotDmgSmallEnemies": 1, "eotDmgEnemyHero": 1}, "Anti-Commun (4). Fin de tour : 1 dégât aux unités ennemies ≤ 2M et au Héros.", "Anti-Common (4). End of turn: 1 dmg to enemy ≤2M units & Hero."),
    ("v2-dest-com-04", "Lobby Extractiviste de Couloir", "Corridor Extraction Lobby", 2, 0, 3, "common", "climate", (),
     {"auraAllyAtk": 1}, "Anti-Commun (3). Aura : vos unités gagnent +1 ATK.", "Anti-Common (3). Aura: your units have +1 ATK."),
    ("v2-dest-com-05", "Abonnement Impossible à Résilier", "Uncancellable Dark-Pattern Plan", 2, 0, 4, "common", "noosphere", (),
     {"eotDmgEnemyHero": 1, "draw": 1, "selfDmg": 1}, "Anti-Commun (4). Piochez 1 (Externalité 1). Fin de tour : 1 dégât adverse.", "Anti-Common (4). Draw 1 (1 self-dmg). End of turn: 1 enemy dmg."),
    ("v2-dest-com-06", "Parking Bitumé Sans Un Arbre", "Treeless Asphalt Heat-Island Lot", 2, 0, 4, "common", "land", (),
     {"eotDmgEnemyHero": 2, "selfDmg": 1}, "Anti-Commun (4). Subissez 1 dégât. Fin de tour : +4°C locaux, 2 dégâts ennemis.", "Anti-Common (4). Take 1 dmg. End of turn: 2 dmg to enemy Hero."),
    ("v2-dest-com-07", "Ferme à Clics & Bots", "Click-Farm Botnet Rack", 3, 0, 3, "common", "noosphere", (),
     {"eotSummonBot": True}, "Anti-Commun (3). Fin de tour : invoque un Bot Viral 2/1.", "Anti-Common (3). End of turn: summon a 2/1 Viral Bot."),
    ("v2-dest-com-08", "Algorithme Dopaminergique", "Dopamine-Loop Feed Engine", 3, 0, 4, "common", "noosphere", (),
     {"eotDrawIfDeath": True, "eotDmgEnemyHero": 1}, "Anti-Commun (4). Fin de tour : 1 dégât ennemi ; piochez 1 si une unité est morte.", "Anti-Common (4). End of turn: 1 dmg; draw 1 if a unit died."),
    ("v2-dest-com-09", "Entrepôt Ultra-Fast-Fashion", "Ultra-Fast-Fashion Hub", 3, 0, 4, "common", "novel_entities", (),
     {"buffAlliesAtk": 1, "eotDmgEnemyHero": 1}, "Anti-Commun (4). Déploiement : +1 ATK aux alliés. Fin de tour : 1 dégât ennemi.", "Anti-Common (4). Deploy: +1 ATK to allies. End of turn: 1 dmg."),
    ("v2-dest-com-10", "Monopole de Semences Stériles", "Sterile Seed Patent Monopoly", 3, 0, 4, "common", "biosphere", (),
     {"eotDmgSmallEnemies": 1, "draw": 1}, "Anti-Commun (4). Piochez 1 carte. Fin de tour : 1 dégât aux ennemis ≤ 2M.", "Anti-Common (4). Draw 1. End of turn: 1 dmg to ≤2M enemies."),
    ("v2-dest-com-11", "Péage Privé Rente Perpétuelle", "Privatized Tollway Concession", 3, 0, 4, "common", "climate", (),
     {"auraDiscount5Plus": 1, "eotDmgEnemyHero": 1}, "Anti-Commun (4). Vos cartes ≥ 5M coûtent -1. Fin de tour : 1 dégât ennemi.", "Anti-Common (4). Your 5+ cost cards cost 1 less. EOT: 1 dmg."),
    ("v2-dest-com-12", "Paradis Fiscal Insulaire", "Offshore Tax-Haven Shell", 4, 0, 4, "common", "noosphere", (),
     {"auraDiscount5Plus": 1, "draw": 2, "selfDmg": 2}, "Anti-Commun (4). Piochez 2 cartes (Externalité 2). Cartes ≥ 5M coûtent -1.", "Anti-Common (4). Draw 2 (Externality 2). 5+ cards cost 1 less."),
    ("v2-dest-com-13", "Brevet Verrouillé sur le Vivant", "Biopiracy Gene Patent Lock", 4, 0, 4, "common", "biosphere", ("exil",),
     {"exileMode": "common_or_small"}, "Anti-Commun (4). Déploiement : exile un Commun ou unité adverse ≤ 3 ATK.", "Anti-Common (4). Deploy: exile an enemy Common or ≤3 ATK unit."),
    ("v2-dest-com-14", "Pompage Privé de Nappe", "Aquifer Bottling Plant", 4, 0, 5, "common", "water", (),
     {"eotDmgEnemyHero": 2}, "Anti-Commun (5). Fin de tour : assèche le bassin et inflige 2 dégâts ennemis.", "Anti-Common (5). End of turn: deal 2 damage to enemy Hero."),
    ("v2-dest-com-15", "Décharge Électronique Délocalisée", "Offshored E-Waste Dump", 4, 0, 4, "common", "novel_entities", (),
     {"auraAllyAtk": 1, "eotDmgBothHeroes": 1}, "Anti-Commun (4). Aura : +1 ATK aux alliés. Fin de tour : 1 dégât aux deux Héros.", "Anti-Common (4). Aura: +1 ally ATK. EOT: 1 dmg to both Heroes."),
    ("v2-dest-com-16", "Cartel d'Obsolescence Logicielle", "Software-Bloat Cartel", 5, 0, 5, "common", "novel_entities", (),
     {"eotDmgSmallEnemies": 2, "draw": 1}, "Anti-Commun (5). Piochez 1. Fin de tour : 2 dégâts aux unités ennemies ≤ 2M.", "Anti-Common (5). Draw 1. EOT: 2 dmg to enemy ≤2M units."),
    ("v2-dest-com-17", "Terminal Méthanier Subventionné", "Subsidized LNG Terminal", 5, 0, 5, "common", "climate", (),
     {"auraAllyAtk": 1, "auraDiscount5Plus": 1, "eotDmgBothHeroes": 1}, "Anti-Commun (5). +1 ATK alliés, -1 coût cartes ≥ 5M, 1 dégât global/tour.", "Anti-Common (5). +1 ATK, -1 cost on 5+ cards, 1 dmg to all/turn."),
    ("v2-dest-com-18", "Tribunal d'Arbitrage Privé", "Corporate Arbitration Court", 5, 0, 5, "common", "noosphere", ("exil",),
     {"exileMode": "gardien_or_common", "eotDmgEnemyHero": 1}, "Anti-Commun (5). Exile un Gardien/Commun adverse. Fin de tour : 1 dégât.", "Anti-Common (5). Exile enemy Guardian/Common. EOT: 1 dmg."),

    # --- 18 Sorts Signatures Destroyeurs (1-5 Mana) ---
    ("v2-dest-sort-01", "Clim à Fond Fenêtre Ouverte", "AC Full-Blast with Open Window", 1, 0, 0, "spell", "climate", ("externalite",),
     {"singleTargetDmg": 2, "dmgEnemyHero": 1, "selfDmg": 1}, "Inflige 2 dégâts à une unité ennemie et 1 à chaque Héros.", "Deal 2 damage to an enemy unit and 1 to each Hero."),
    ("v2-dest-sort-02", "Scrolling Infini à 3h du Matin", "3AM Doomscrolling Spiral", 1, 0, 0, "spell", "noosphere", (),
     {"singleTargetDmg": 1, "draw": 1}, "Inflige 1 dégât à une unité adverse et piochez 1 carte.", "Deal 1 damage to an enemy unit and draw 1 card."),
    ("v2-dest-sort-03", "Promo « 3 Achetés = 5 Jetés »", "'Buy 3 Throw 5 Away' Flash Sale", 1, 0, 0, "spell", "novel_entities", (),
     {"buffAlliesAtk": 1, "selfDmg": 1}, "Donne +1 ATK à vos unités (Externalité : subissez 1 dégât).", "Give your units +1 ATK (Externality: take 1 damage)."),
    ("v2-dest-sort-04", "Lavage de 4x4 en Alerte Sécheresse", "SUV Car-Wash During Drought Ban", 1, 0, 0, "spell", "water", (),
     {"dmgEnemyHero": 2, "selfDmg": 1}, "Inflige 2 dégâts au Héros adverse (Externalité : 1 dégât à vous).", "Deal 2 damage to enemy Hero (Externality: 1 damage to you)."),
    ("v2-dest-sort-05", "Séminaire Greenwashing à Dubaï", "Greenwashing Retreat in Dubai", 2, 0, 0, "spell", "climate", ("externalite",),
     {"draw": 2, "selfDmg": 2}, "Piochez 2 cartes. Externalité : inflige 2 dégâts à votre Biosphère.", "Draw 2 cards. Externality: deal 2 damage to your Biosphere."),
    ("v2-dest-sort-06", "Brevet Prédateur Express", "Predatory Patent Takedown", 2, 0, 0, "spell", "noosphere", ("exil",),
     {"exileMode": "common_or_small"}, "Exil : retire du jeu un Commun ou une petite unité adverse (≤ 3 ATK).", "Exile: remove an enemy Common or small unit (≤ 3 ATK) from game."),
    ("v2-dest-sort-07", "Mise à Jour Ralentisseuse", "Battery-Throttling OS Update", 2, 0, 0, "spell", "novel_entities", (),
     {"singleTargetDmg": 3}, "Inflige 3 dégâts à une unité adverse.", "Deal 3 damage to an enemy unit."),
    ("v2-dest-sort-08", "Suremballage Triple Plastique", "Triple-Shrink-Wrapped Banana", 2, 0, 0, "spell", "ocean", (),
     {"dmgEnemyHero": 2, "draw": 1, "selfDmg": 1}, "Inflige 2 dégâts au Héros ennemi, piochez 1 carte (Externalité : 1).", "Deal 2 dmg to enemy Hero, draw 1 card (Externality: 1)."),
    ("v2-dest-sort-09", "Black Friday Hystérique", "Hysterical Black Friday Stampede", 3, 0, 0, "spell", "novel_entities", ("externalite",),
     {"buffAlliesAtk": 1, "dmgEnemyHero": 2, "selfDmg": 1}, "Donne +1 ATK à vos unités et inflige 2 dégâts au Héros ennemi (Ext. 1).", "Give allies +1 ATK and deal 2 dmg to enemy Hero (Ext. 1)."),
    ("v2-dest-sort-10", "Procès-Bâillon contre Lanceur d'Alerte", "SLAPP Suit Against Whistleblower", 3, 0, 0, "spell", "noosphere", ("exil",),
     {"exileMode": "common_or_small", "dmgEnemyHero": 1}, "Exile un Commun ou une unité ennemie ≤ 3 ATK et inflige 1 dégât ennemi.", "Exile an enemy Common or ≤3 ATK unit and deal 1 Hero dmg."),
    ("v2-dest-sort-11", "Coupe Rase Forestière Nocturne", "Midnight Clear-Cut Logging", 3, 0, 0, "spell", "land", (),
     {"singleTargetDmg": 4, "draw": 1, "selfDmg": 1}, "Inflige 4 dégâts à une unité ennemie, piochez 1 (Externalité : 1).", "Deal 4 dmg to an enemy unit, draw 1 (Externality: 1)."),
    ("v2-dest-sort-12", "Pluie de Microplastiques", "Industrial Microplastic Fallout", 3, 0, 0, "spell", "ocean", (),
     {"aoeEnemyUnits": 1, "dmgEnemyHero": 2}, "Inflige 1 dégât à toutes les unités ennemies et 2 au Héros adverse.", "Deal 1 damage to all enemy units and 2 to enemy Hero."),
    ("v2-dest-sort-13", "Décharge Sauvage à Ciel Ouvert", "Illegal Open-Pit Dumping", 4, 0, 0, "spell", "land", ("exil", "externalite"),
     {"exileMode": "gardien_or_common", "selfDmg": 2}, "Exile un Gardien ou un Commun adverse (Externalité : 2 dégâts).", "Exile an enemy Guardian or Common (Externality: 2 damage)."),
    ("v2-dest-sort-14", "Marée Noire Côtière", "Coastal Tanker Oil Spill", 4, 0, 0, "spell", "ocean", (),
     {"aoeAllUnits": 2, "dmgEnemyHero": 1}, "Inflige 2 dégâts à TOUTES les unités et 1 dégât au Héros adverse.", "Deal 2 damage to ALL units and 1 damage to enemy Hero."),
    ("v2-dest-sort-15", "Rachat d'Actions & Délocalisation", "Stock Buyback & Offshoring", 4, 0, 0, "spell", "noosphere", (),
     {"draw": 3, "selfDmg": 3}, "Piochez 3 cartes immédiatement (Externalité : subissez 3 dégâts).", "Draw 3 cards immediately (Externality: take 3 damage)."),
    ("v2-dest-sort-16", "Bétonisation de Zone Humide", "Wetland Mall Paving Decree", 4, 0, 0, "spell", "water", ("exil",),
     {"exileMode": "gardien_or_common", "dmgEnemyHero": 1}, "Exile un Commun ou Gardien adverse et inflige 1 dégât au Héros ennemi.", "Exile an enemy Common or Guardian and deal 1 enemy Hero dmg."),
    ("v2-dest-sort-17", "Décret de Déréglementation Totale", "Emergency Deregulation Decree", 5, 0, 0, "spell", "climate", ("exil", "externalite"),
     {"exileMode": "strongest", "selfDmg": 2}, "Exile la plus forte unité ou Commun adverse (Externalité : 2 dégâts).", "Exile the strongest enemy unit or Common (Externality: 2)."),
    ("v2-dest-sort-18", "Krach Flash Haute-Fréquence", "High-Frequency Flash Crash", 5, 0, 0, "spell", "noosphere", (),
     {"aoeEnemyUnits": 3, "selfDmg": 2}, "Inflige 3 dégâts à toutes les unités ennemies (Externalité : 2 dégâts).", "Deal 3 damage to all enemy units (Externality: 2 damage)."),
]


# ============================================================================
# 3. 260 CARTES SUR LES 10 DOMAINES PLANÉTAIRES (13 RÉG + 13 DEST PAR DOMAINE)
# ============================================================================

# 13 profils calibrés par camp (11 entre 1 et 5 Mana, 2 entre 6 et 8 Mana)
SLOTS_REG = [
    # (cost, atk, hp, type, keywords, effect, desc_fr, desc_en)
    (1, 1, 2, "unit", ("initiative",), {}, "Initiative. Action citoyenne rapide sur le terrain.", "First Strike. Swift grassroots field action."),
    (1, 0, 0, "spell", (), {"healHero": 2, "draw": 1}, "Geste sobre : restaure +2 PV et piochez 1 carte.", "Frugal habit: restore +2 HP and draw 1 card."),
    (2, 2, 3, "unit", ("elan",), {"elanBuffAlly": [1, 1]}, "Élan Quotidien : donne +1/+1 à un allié.", "Daily Momentum: give an ally +1/+1."),
    (2, 1, 4, "unit", ("gardien",), {}, "Gardien. Protège les Communs du voisinage.", "Guardian. Shields neighborhood Commons."),
    (2, 0, 4, "common", (), {"eotHealHero": 1, "eotHealUnits": 1}, "Commun (4). Fin de tour : +1 PV au Héros et à vos unités.", "Common (4). End of turn: +1 HP to Hero and allies."),
    (3, 3, 3, "unit", ("urgence",), {}, "Urgence. Intervention coopérative immédiate.", "Rush. Immediate cooperative response."),
    (3, 0, 4, "common", (), {"draw": 1, "eotHealHero": 1}, "Commun (4). Piochez 1 carte. Fin de tour : restaure +1 PV.", "Common (4). Draw 1 card. End of turn: restore +1 HP."),
    (3, 0, 0, "spell", ("exil",), {"exileMode": "common_or_small"}, "Exil : retire du jeu un Anti-Commun ou ennemi ≤ 3 ATK.", "Exile: remove an enemy Anti-Common or ≤3 ATK unit."),
    (4, 3, 5, "unit", ("gardien", "recyclage"), {"recycleMaxCost": 2}, "Gardien. Déploiement : recyclez une carte ≤ 2 Mana.", "Guardian. Deploy: recycle a card costing ≤ 2 Mana."),
    (4, 0, 4, "common", (), {"auraAllyAtk": 1, "eotHealHero": 1}, "Commun (4). Aura : +1 ATK aux alliés. Fin de tour : +1 PV.", "Common (4). Aura: +1 ally ATK. End of turn: +1 HP."),
    (5, 0, 0, "spell", (), {"aoeEnemyUnits": 2, "draw": 1, "healHero": 2}, "Inflige 2 dégâts aux ennemis, +2 PV et piochez 1 carte.", "Deal 2 dmg to enemies, restore +2 HP, draw 1 card."),
    (6, 5, 6, "unit", ("initiative", "bouclier"), {"draw": 1}, "Initiative, Bouclier. Déploiement : piochez 1 carte.", "First Strike, Shield. Deploy: draw 1 card."),
    (8, 6, 8, "unit", ("gardien", "bouclier"), {"healHero": 4, "draw": 1}, "Gardien, Bouclier. Déploiement : restaure +4 PV et piochez 1.", "Guardian, Shield. Deploy: restore +4 HP and draw 1."),
]

SLOTS_DEST = [
    (1, 2, 1, "unit", ("urgence",), {}, "Urgence. Consommation impulsive immédiate.", "Rush. Immediate impulse consumption."),
    (1, 0, 0, "spell", (), {"singleTargetDmg": 2, "selfDmg": 1}, "Inflige 2 dégâts à une unité ennemie (Externalité : 1).", "Deal 2 damage to an enemy unit (Externality: 1)."),
    (2, 3, 2, "unit", ("initiative",), {}, "Initiative. Pression extractive brutale.", "First Strike. Aggressive extractive pressure."),
    (2, 2, 3, "unit", ("gardien",), {}, "Gardien. Verrouille l'espace public à son profit.", "Guardian. Monopolizes public space."),
    (2, 0, 4, "common", (), {"eotDmgEnemyHero": 1, "eotDmgSmallEnemies": 1}, "Anti-Commun (4). Fin de tour : 1 dégât au Héros et aux ennemis ≤ 2M.", "Anti-Common (4). EOT: 1 dmg to Hero and ≤2M enemies."),
    (3, 3, 3, "unit", ("urgence", "externalite"), {"selfDmg": 1, "dmgEnemyHero": 1}, "Urgence. Déploiement : 1 dégât à chaque Héros.", "Rush. Deploy: deal 1 damage to both Heroes."),
    (3, 0, 4, "common", (), {"auraAllyAtk": 1}, "Anti-Commun (4). Aura : donne +1 ATK à vos unités.", "Anti-Common (4). Aura: your units gain +1 ATK."),
    (3, 0, 0, "spell", ("exil",), {"exileMode": "common_or_small", "selfDmg": 1}, "Exile un Commun ou ennemi ≤ 3 ATK (Externalité : 1).", "Exile an enemy Common or ≤3 ATK unit (Externality: 1)."),
    (4, 4, 4, "unit", ("urgence",), {}, "Urgence. Machine lourde déployée sans étude d'impact.", "Rush. Heavy rig deployed without impact review."),
    (4, 0, 4, "common", (), {"draw": 2, "selfDmg": 2, "eotDmgEnemyHero": 1}, "Anti-Commun (4). Piochez 2 (Ext. 2). Fin de tour : 1 dégât ennemi.", "Anti-Common (4). Draw 2 (Ext. 2). EOT: 1 enemy dmg."),
    (5, 0, 0, "spell", (), {"aoeEnemyUnits": 3, "selfDmg": 2}, "Inflige 3 dégâts aux unités ennemies (Externalité : 2).", "Deal 3 damage to all enemy units (Externality: 2)."),
    (6, 6, 5, "unit", ("initiative", "urgence"), {"selfDmg": 2}, "Initiative, Urgence. Externalité : subissez 2 dégâts.", "First Strike, Rush. Externality: take 2 damage."),
    (8, 8, 7, "unit", ("gardien",), {"aoeEnemyUnits": 2, "dmgEnemyHero": 2}, "Gardien. Déploiement : 2 dégâts aux ennemis et au Héros adverse.", "Guardian. Deploy: deal 2 dmg to enemy units and Hero."),
]

DOMAIN_PACKS: Dict[str, Dict[str, List[Tuple[str, str]]]] = {
    "climate": {
        "reg": [
            ("Cycliste du Quotidien sous la Pluie", "Rain-or-Shine Daily Cyclist"),
            ("Baisser le Thermostat à 19°C", "Turning Thermostat Down to 19C"),
            ("Installatrice de Pompe à Chaleur", "Heat-Pump Technician"),
            ("Isolateur en Paille Compressée", "Compressed-Straw Insulator"),
            ("Coopérative de Train de Nuit", "Night-Train Rail Cooperative"),
            ("Équipe de Rénovation Thermique", "Deep-Retrofit Crew"),
            ("Cadastre Solaire Municipal", "Municipal Solar Roof Cadastre"),
            ("Désinvestissement Charbon & Pétrole", "Fossil-Fuel Divestment Vote"),
            ("Ingénieur Réseau de Chaleur Urbain", "District-Heating Engineer"),
            ("Centrale Villageoise Photovoltaïque", "Village Photovoltaic Microgrid"),
            ("Taxe Carbone Redistributive", "Redistributive Carbon Dividend"),
            ("Modélisatrice du Bilan Radiatif", "Radiative-Balance Climate Modeler"),
            ("Chaire Mondiale de Décarbonation", "Global Decarbonization Institute"),
        ],
        "dest": [
            ("Vol Court-Courrier de 35 Minutes", "35-Minute Domestic Hop Flight"),
            ("Chauffage à Fond Fenêtre Entrouverte", "Radiator Maxed Under Open Window"),
            ("Vendeur de Vols Low-Cost Week-End", "Weekend Flash-Flight Marketer"),
            ("Berline V8 en Centre-Ville Historique", "V8 Sedan Idling Downtown"),
            ("Subvention Cachée au Kérosène", "Tax-Exempt Aviation Fuel Loop"),
            ("Influenceur Jet Privé & Champagne", "Private-Jet Lifestyle Vlogger"),
            ("Centrale à Charbon Rallumée", "Recommissioned Coal Peaker Plant"),
            ("Veto Climatique au Sommet Mondial", " Petro-State Summit Veto"),
            ("Torchère Gazière Sans Capture", "Unflared Methane Wellhead Rig"),
            ("Pipeline Transcontinental Forcé", "Fast-Tracked Tar-Sands Pipeline"),
            ("Canicule Dôme Thermique Urbain", "Urban Heat-Dome Megawave"),
            ("Super-Tanker Fossile Brise-Glace", "Icebreaking LNG Supertanker"),
            ("Consortium Géant du Carbone Fossile", "Global Fossil Carbon Syndicate"),
        ],
    },
    "biosphere": {
        "reg": [
            ("Nichoir à Mésanges sur le Balcon", "Balcony Chickadee Nesting Box"),
            ("Fauchage Tardif du Jardin", "Late-Mowing Wildflower Lawn"),
            ("planteuse de Haies Bocagères", "Native Hedgerow Planter"),
            ("Gardien de Mare aux Amphibiens", "Amphibian Pond Steward"),
            ("Corridor Écologique Trame Verte", "Greenbelt Wildlife Corridor"),
            ("Brigade Anti-Braconnage Citoyenne", "Community Wildlife Patrol"),
            ("Herbier Participatif Open-Data", "Citizen-Science Flora Atlas"),
            ("Classement en Réserve Biologique", "Strict Biological Reserve Decree"),
            ("Mycologue des Réseaux Forestiers", "Mycorrhizal Network Ecologist"),
            ("Sanctuaire Pollinisateurs Sauvages", "Wild Pollinator Sanctuary"),
            ("Réensauvagement de Vallée Fluviale", "River-Valley Rewilding Pact"),
            ("Généticienne de la Conservation", "Conservation Genomics Fellow"),
            ("Arche Mondiale des Écosystèmes Vivants", "Planetary Biodiversity Ark"),
        ],
        "dest": [
            ("Gazon Anglais Arrosé aux Pesticides", "Pesticide-Soaked Monoculture Lawn"),
            ("Piège à Glu & Répulsif Chimique", "Chemical Insecticide Fogger"),
            ("Collectionneur d'Espèces Exotiques", "Exotic Pet Smuggling Broker"),
            ("Clôture Électrifiée Coupe-Corridor", "Wildlife-Blocking Razor Fence"),
            ("Monoculture Intensive Sans Haies", "Hedgeless Industrial Monocrop"),
            ("Braconnier aux Projecteurs Nocturnes", "Night-Spotlight Poaching Crew"),
            (" Plantation d'Eucalyptus Clones", "Clonal Timber Desert Plantation"),
            ("Déclassement de Parc Naturel", "Protected-Park Delisting Order"),
            ("Abatteuse Forestière Haute-Cadence", "High-Speed Feller-Buncher Harvester"),
            ("Marché Spéculatif de Compensation", "Sham Biodiversity-Offset Exchange"),
            ("Effondrement des Pollinisateurs", "Colony-Collapse Cascade"),
            ("Barge de Déforestation Industrielle", "Industrial Timber-Barge Convoy"),
            ("Méga-Holding Agro-Extractiviste", "Global Agro-Deforestation Conglomerate"),
        ],
    },
    "water": {
        "reg": [
            ("Mousseur Économe sur le Robinet", "Tap Aerator Water-Saver"),
            ("Eau de Cuisson pour les Plantes", "Cooled Pasta-Water Plant Care"),
            ("Sourcier Hydrologue de Village", "Village Watershed Technician"),
            ("Gardienne des Zones Humides", "Peat-Bog & Marshland Guardian"),
            ("Fontaine Publique d'Eau Potable", "Municipal Drinking-Water Fountain"),
            ("Réparateur de Fuites du Réseau", "Acoustic Pipe-Leak Responder"),
            ("Régie Publique Municipale de l'Eau", "Public Municipal Water Utility"),
            ("Interdiction des Méga-Bassines Privées", "Aquifer Hoarding Injunction"),
            ("Ingénieure en Réutilisation Grise", "Greywater Recycling Engineer"),
            ("Noue Végétalisée d'Infiltration", "Bioswale Rain-Infiltration Park"),
            ("Restauration des Méandres Naturels", "River Re-Meandering Project"),
            ("Hydrogéologue des Nappes Profondes", "Deep-Aquifer Hydrogeologist"),
            ("Conseil Mondial du Cycle de l'Eau Douce", "Global Freshwater Cycle Council"),
        ],
        "dest": [
            ("Robinet Ouvert Pendant le Brossage", "Running Tap While Brushing"),
            ("Remplissage Piscine en Alerte Rouge", "Filling Pool Under Red Drought Alert"),
            ("Arroseur de Golf à Midi en Août", "Midday Desert Golf-Course Sprinkler"),
            ("Forage Illégal de Nappe Phréatique", "Unlicensed Deep-Well Borehole"),
            ("Concession Privée d'Eau Surfacturée", "Predatory Water Concession"),
            ("Camion-Citerne d'Accaparement", "Private Water-Hoarding Tanker"),
            ("Usine à Neige Artificielle à 1100m", "Low-Altitude Snow-Cannon Array"),
            ("Détournement de Fleuve Transfrontalier", "Upstream River-Diversion Dam Decree"),
            ("Pompe Industrielle Haute-Pression", "High-Volume Aquifer Extraction Pump"),
            (" Culture Intensive de Maïs Irrigué Été", "Summer Flood-Irrigated Feedlot Corn"),
            ("Assèchement Complet de Nappe Fossile", "Fossil-Aquifer Depletion Shock"),
            ("Complexe Minier Lixiviation Hydrique", "Water-Intensive Heap-Leach Mine"),
            ("Cartel Mondial de l'Or Bleu Privatisé", "Privatized Blue-Gold Water Cartel"),
        ],
    },
    "land": {
        "reg": [
            ("Carré Potager de Cour Intérieure", "Courtyard Raised Veggie Bed"),
            ("Paillage Feuilles Mortes d'Automne", "Autumn Leaf-Mulch Blanket"),
            ("Paysan en Semis Direct sous Couvert", "No-Till Cover-Crop Farmer"),
            ("Bergère de Prairies Permanentes", "Permanent-Pasture Grazer"),
            ("Coopérative de Meunerie Locale", "Local Stone-Mill Grain Co-op"),
            ("planteurs d'Agroforesterie Paysanne", "Alley-Cropping Agroforestry Team"),
            ("Ceinture Maraîchère Périurbaine", "Peri-Urban Green Food Belt"),
            ("Loi Zéro Artificialisation Nette", "Zero Net Land-Take Statute"),
            ("Pédologue de la Vie Lombricienne", "Earthworm & Humus Soil Scientist"),
            ("Ferme-École en Permaculture", "Permaculture Teaching Homestead"),
            ("Régénération des Terres Dégradées", "Loess-Plateau Style Soil Revival"),
            ("Chaire d'Agronomie Régénérative", "Regenerative Agronomy Professor"),
            ("Pacte Planétaire pour l'Humus Vivant", "Global Living-Topsoil Covenant"),
        ],
        "dest": [
            ("Terrasse Coulée en Béton Gris", "Backyard Poured-Concrete Slab"),
            ("Désherbant Total sur Allée Graviers", "Driveway Blanket Herbicide Spray"),
            ("Spéculateur de Friches Périurbaines", "Suburban Farmland Flipper"),
            ("Mur Anti-Vue de Lotissement Fermé", "Gated-Sprawl Perimeter Wall"),
            ("Zone Commerciale de Boîtes à Chaussures", "Big-Box Retail Strip Sprawl"),
            ("Engin de Labour Profond Érosif", "Deep-Plow Topsoil Eroder"),
            ("Entrepôt Géant sur Terres Arables", "Mega-Fulfillment Center on Prime Soil"),
            ("Permis Express sur Terre Agricole", "Fast-Track Farmland Rezoning"),
            ("Bulldozer de Défrichement Tropical", "Tropical Savanna Clearing Dozer"),
            ("Feedlot Industriel Sans Pâturage", "Zero-Grazing Concrete Feedlot"),
            ("Tempête de Poussière & Érosion Aride", "Dust-Bowl Topsoil Collapse"),
            ("Mine à Ciel Ouvert de Lignite", "Open-Cast Strip-Mining Bagger"),
            ("Empire Foncier d'Artificialisation", "Planetary Concrete-Sprawl Titan"),
        ],
    },
    "ocean": {
        "reg": [
            ("Ramasseur de Filets Fantômes", "Ghost-Net Beach Diver"),
            ("Crème Solaire Minérale Sans Oxybenzone", "Reef-Safe Mineral Sunscreen Choice"),
            ("Ostréiculteur Sentinelle des Côtes", "Coastal Sentinel Oyster Grower"),
            ("Gardien d'Herbier de Posidonies", "Posidonia Seagrass Ranger"),
            ("Aire Marine Protégée Intégrale", "No-Take Marine Sanctuary"),
            ("Voilier-Cargo Transatlantique", "Wind-Powered Sail-Freight Crew"),
            ("Coopérative de Pêche Artisanale", "Small-Scale Line-Fishing Co-op"),
            ("Moratoire sur le Minage des Abysses", "Deep-Sea Mining Moratorium"),
            ("Biologiste de la Restauration Corallienne", "Coral-Reef Restoration Biologist"),
            ("Ferme Régénérative d'Algues Kelp", "Regenerative Kelp Carbon Farm"),
            ("Traité International de la Haute Mer", "High-Seas Biodiversity Treaty"),
            ("Océanographe de la Pompe Carbone", "Biological-Carbon-Pump Oceanographer"),
            ("Sanctuaire Mondial des Grands Cétacés", "Global Cetacean Ocean Commons"),
        ],
        "dest": [
            ("Mégot Jeté dans la Bouche d'Égout", "Cigarette Butt Flicked in Storm Drain"),
            ("Ballons Lâchés sur la Plage", "Beach Helium-Balloon Release"),
            ("Braconnier de Coraux & Coquillages", "Reef-Dynamite & Shell Poacher"),
            ("Digue Privée sur Littoral Public", "Illegal Private Beach Seawall"),
            ("Ferme intensive de Saumons sous Antibios", "Antibiotic Sea-Cage Salmon Pen"),
            ("Paquebot Géant Fioul Lourd à Quai", "Bunker-Fuel Mega-Cruise Liner"),
            ("Port Franc de Pêche Non Déclarée", "Unregulated Flag-of-Convenience Port"),
            ("Licence d'Extraction des Nodules", "Abyssal Nodule Dredging Permit"),
            ("Chalutier de Fond Racleur de Corail", "Bottom-Trawling Reef Scraper"),
            ("Continent Plastique du Gyre Pacifique", "Pacific Garbage-Patch Vortex"),
            ("Blanchissement Massif & Acidification", "Mass Coral-Bleaching Acid Shock"),
            ("Usine Flottante de Farine de Poisson", "Pelagic Factory Super-Trawler"),
            ("Léviathan de l'Exploitation Abyssale", "Abyssal Seabed Mining Leviathan"),
        ],
    },
    "biogeochem": {
        "reg": [
            ("Toilettes Sèches de Cabane Jardin", "Garden Cabin Composting Toilet"),
            ("Rotation Haricots-Trèfle Fixatrice d'Azote", "Clover & Bean Nitrogen Rotation"),
            ("Agronome en Légumineuses Associées", "Intercropping Legume Advisor"),
            ("Gardien des Bandes Enherbées Tampons", "Riparian Buffer-Strip Keeper"),
            ("Compostière Collective de Quartier", "Community Thermophilic Composter"),
            ("Collecteur Urbain de Biodéchets", "Curbside Bio-Waste Cyclist"),
            ("Filière Locale Chanvre & Luzerne", "Local Hemp & Alfalfa Cooperative"),
            ("Plafond Strict sur les Nitrates", "Watershed Nitrate Cap Enforcement"),
            ("Chercheur en Mycorhizes du Phosphore", "Phosphorus-Cycling Soil Chemist"),
            ("Unité Paysanne de Méthanisation Douce", "Farm-Scale Biogas Digester"),
            ("Bouclage Régional Azote-Phosphore", "Regional Nutrient-Loop Accord"),
            ("Écologue des Cycles Biogéochimiques", "Biogeochemical Cycles Chair"),
            ("Équilibre Planétaire Azote-Phosphore", "Global Nutrient-Cycle Stewardship"),
        ],
        "dest": [
            ("Engrais Chimique Surdosé sur Rosiers", "Overdosed Synthetic Rose Fertilizer"),
            ("Sac de Biodéchets Jeté à l'Incinérateur", "Food Scraps Sent to Incinerator"),
            ("Représentant en Ammonitrate à Crédit", "Synthetic-Nitrate Salesman"),
            ("Fosse à Lisier Fissurée Sans Bâche", "Uncovered Leaking Slurry Lagoon"),
            ("Usine d'Ammoniac au Gaz Fossile", "Fossil-Gas Haber-Bosch Complex"),
            ("Épandeur Géant par Vent Fort", "High-Wind Chemical Slurry Sprayer"),
            ("Mine de Phosphate Radioactif à Ciel Ouvert", "Open-Pit Phosphogypsum Stack"),
            ("Dérogation Épandage en Zone Vulnérable", "Nitrate-Zone Dumping Waiver"),
            ("Cargo d'Importation de Soja Déforesté", "Deforested Feed-Soy Bulk Carrier"),
            ("Marée Verte d'Algues Toxiques H2S", "Toxic Green-Algae Coastal Bloom"),
            ("Zone Morte Anoxique d'Estuaire", "Anoxic Estuarine Dead-Zone Surge"),
            ("Méga-Complexe Agrochimique Azoté", "Petro-Fertilizer Mega-Refinery"),
            ("Seigneur de l'Eutrophisation Globale", "Planetary Eutrophication Overlord"),
        ],
    },
    "aerosols": {
        "reg": [
            ("Séchage du Linge au Soleil et au Vent", "Clothesline Sun-and-Breeze Drying"),
            ("Vélo Pliant dans le Train Régional", "Folding Bike on Regional Rail"),
            ("Contrôleur Citoyen de Qualité de l'Air", "Street-Level Air-Sensor Volunteer"),
            ("Arbre-Éponge Platanes d'Avenue", "Urban Canopy Particulate Filter"),
            ("Zone à Faibles Émissions Solidaire", "Clean-Air Transit Zone"),
            ("Tramway Électrique sur Gazon", "Grass-Track Electric Streetcar"),
            ("Réseau Express Vélo Sécurisé", "Protected Metro Cycle-Superhighway"),
            ("Interdiction du Brûlage à l'Air Libre", "Open-Trash-Burning Ban"),
            ("Physicienne des Nuages & Aérosols", "Cloud-Microphysics Aerosol Researcher"),
            ("Filtre Industriel Électrostatique Propre", "Zero-Soot Scrubbing Cooperative"),
            ("Plan Air Pur pour Toutes les Écoles", "Clean-Air School-Street Mandate"),
            ("Directeur du Réseau Lidar Atmosphérique", "Atmospheric Lidar Observatory Lead"),
            ("Dôme Mondial de Clarté Atmosphérique", "Global Clean-Troposphere Accord"),
        ],
        "dest": [
            ("Feu de Déchets Verts Humides au Fond du Jardin", "Damp Backyard Plastic-and-Brush Fire"),
            ("Moteur Diesel Tournant 20 Min Devant la Boulangerie", "Idling Diesel Outside Bakery"),
            ("Trafiquant de Filtres à Particules Retirés", "DPF-Delete Muffler Mechanic"),
            ("Embouteillage Périphérique Huit Voies", "Eight-Lane Ring-Road Gridlock"),
            ("Cimenterie Vétuste Sans Filtres", "Unfiltered Clinker Cement Kiln"),
            ("Camion Benne Sans Bâche Poussières", "Uncovered Coal-Dust Dump Truck"),
            ("Incinérateur Tout-Venant Basse Température", "Low-Temp Mixed-Waste Incinerator"),
            ("Report des Normes Particules Fines PM2.5", "PM2.5 Air-Standard Rollback"),
            ("Brûlis Industriel d'Huile de Palme", "Peatland Haze Slash-and-Burn Crew"),
            ("Smog Photochimique Permanent", "Chronic Photochemical Smog Alert"),
            ("Brouillard Toxique Transfrontalier", "Transboundary Soot-Haze Blanket"),
            ("Super-Porte-Conteneurs au Fioul Lourd", "Unscrubbed Heavy-Bunker Megaship"),
            ("Titan des Cieux De Suie & Particules", "Planetary Soot-Cloud Behemoth"),
        ],
    },
    "ozone": {
        "reg": [
            ("Frigoriste Récupérateur de Fluides", "Certified Refrigerant-Recovery Tech"),
            ("Chapeau Large & Ombre Naturelle", "Wide-Brimmed Hat & Shade Pergola"),
            ("Inspecteur des Circuits Froid Hermétiques", "Cold-Chain Leak Inspector"),
            ("Garde des Glaciers Haute-Altitude UV", "High-Alpine UV Monitoring Station"),
            ("Centre de Déconstruction Propre Frigos", "Sealed Appliance Recycling Plant"),
            ("Équipe de Froid Naturel au CO2/Propane", "Natural-Refrigerant Retrofit Team"),
            ("Protocole de Montréal & Kigali Actif", "Montreal-Kigali Enforcement Hub"),
            ("Saisie Douanière des Gaz CFC Illégaux", "Illegal CFC Cylinder Customs Seizure"),
            ("Chimiste de la Stratosphère Polaire", "Polar Stratospheric Ozone Chemist"),
            ("Réseau Mondial de Sondes Ballons-Ozone", "Global Ozonesonde Balloon Network"),
            ("Guérison Coopérative de la Couche d'Ozone", "Stratospheric Shield Recovery"),
            ("Lauréate de Photochimie Stratosphérique", "Stratospheric Photochemistry Fellow"),
            ("Bouclier Planétaire d'Ozone Régénéré", "Healed Planetary Ozone Canopy"),
        ],
        "dest": [
            ("Vieux Frigo Percé Abandonné au Terrain Vague", "Punctured Fridge Dumped in Alley"),
            ("Aérosol Solvant Interdit de Contrebande", "Black-Market Halocarbon Spray"),
            ("Ferrailleur Dégazant des Clims à l'Air Libre", "Open-Air AC Venting Scrapper"),
            ("Entrepôt Frigorifique Fuyard Non Maintenu", "Leaking Industrial Cold-Storage Warehouse"),
            ("Usine Clandestine de Gaz CFC-11", "Rogue CFC-11 Foam Factory"),
            ("Contrebandier de Cylindres Fréon", "Smuggled Freon Cylinder Broker"),
            ("Fumigation Agricole au Bromure de Méthyle", "Methyl-Bromide Soil Fumigation Rig"),
            ("Exemption Industrielle sur les Halons", "Halon Phase-Out Loophole"),
            ("Lancements Spatiaux Privés Quotidien Suie", "Unregulated Daily Rocket-Soot Plume"),
            ("Poche d'Appauvrissement UV Extrême", "Polar Vortex Ozone-Depletion Pocket"),
            ("Bombardement UV-B Mutagène", "Mutagenic UV-B Radiation Spike"),
            ("Complexe Chimique Fluorocarbones", "Fluorocarbon Mega-Synthesis Plant"),
            ("Déchireur Stratosphérique d'Ozone", "Stratospheric Shield Shredder"),
        ],
    },
    "novel_entities": {
        "reg": [
            ("Poêle en Fonte Sans PFAS Inusable", "Lifetime Cast-Iron Skillet"),
            ("Savon de Marseille Brut Sans Microbilles", "Bar Soap Without Microbeads"),
            ("Chimiste Verte en Biosolvants", "Plant-Based Green-Solvent Chemist"),
            ("Sentinelle Anti-PFAS d'Eau Potable", "Forever-Chemical Water Watchdog"),
            ("Consigne Municipale des Bouteilles Verre", "Municipal Glass-Bottle Deposit Loop"),
            ("Brigade de Dépollution par Champignons", "Myco-Remediation Field Crew"),
            ("Laboratoire Indépendant de Toxicologie", "Independent Toxicology Testing Lab"),
            ("Interdiction Totale des PFAS Non Essentiels", "Forever-Chemicals Universal Ban"),
            ("Conceptrice d'Emballages Mycélium", "Mycelium Packaging Bio-Engineer"),
            ("Station d'Adsorption Charbon Actif", "Activated-Carbon PFAS Filter Plant"),
            ("Traité Mondial Plastique Zéro-Vierge", "Global Virgin-Plastic Cap Treaty"),
            ("Professeure d'Écotoxicologie Moléculaire", "Molecular Ecotoxicology Chair"),
            ("Noosphère de la Chimie Biocompatible", "Biocompatible Materials Institute"),
        ],
        "dest": [
            ("Poêle Antiadhésive Rayée Relarguant du Téflon", "Scratched Flaking PFAS Frying Pan"),
            ("Sachet Thé Nylon Infusant 11 Milliards Nanoplastiques", "Boiling Nylon Microplastic Tea Bag"),
            ("Commercial en Mousses Fluorées Éternelles", "PFAS Firefighting-Foam Rep"),
            ("Rideau de Boues Chimiques Non Confinées", "Unlined Chemical Tailings Berm"),
            ("Craqueur Pétrochimique de Plastique Vierge", "Virgin-Plastic Ethane Cracker"),
            ("Camion d'Épandage de Boues Contaminées", "Contaminated Sludge Spreader"),
            ("Lobby du Recyclage Chimique Fantôme", "Phantom Plastic-Recycling PR Front"),
            ("Secret Industriel sur Molécule Toxique", "Trade-Secret Toxicity Gag Rule"),
            ("Réacteur de Synthèse Organochlorée", "Organochlorine Synthesis Reactor"),
            ("Contamination Universelle aux Polluants Éternels", "Global Forever-Chemical Bioaccumulation"),
            ("Cocktail Perturbateur Endocrinien Massif", "Endocrine-Disruptor Fallout Wave"),
            ("Méga-Raffinerie Polymères Synthétiques", "Synthetic Polymer Mega-Refinery"),
            ("Architecte de la Soupe Chimique Globale", "Planetary Novel-Entities Leviathan"),
        ],
    },
    "noosphere": {
        "reg": [
            ("Contributeur Wikipédia de Minuit", "Midnight Wikipedia Fact-Checker"),
            ("Installer Linux sur un PC de 12 Ans", "Installing Linux on a 12-Year-Old PC"),
            ("Médiatrice Scientifique en Lycée", "High-School Science Outreach Mentor"),
            ("Gardien de Nœud Pair-à-Pair Décentralisé", "Decentralized Peer-to-Peer Node Host"),
            ("Serveur Coopératif Auto-Hébergé CHATONS", "Self-Hosted Libre Cloud Co-op"),
            ("Journaliste d'Investigation Indépendant", "Independent Investigative Reporter"),
            ("Archive Ouverte Preprints Sans Paywall", "Diamond Open-Access Preprint Archive"),
            ("Audit Algorithmique & Preuve Formelle", "Formal-Verification Algorithm Audit"),
            (" Mathématicienne en Vérification Lean 4", "Lean 4 Formal-Proof Mathematician"),
            ("Université Populaire Gratuite du Soir", "Free Evening Folk University"),
            ("Pacte Mondial de la Science Ouverte", "Global Open-Science Commons Pact"),
            ("Épistémologue de la Coopération", "Game-Theory Cooperation Theorist"),
            ("Conscience Planétaire de la Noosphère", "Planetary Noosphere Synthesis"),
        ],
        "dest": [
            ("Partage de Fake News Sans Lire l'Article", "Sharing Ragebait Without Reading"),
            ("Notification Push Casino à Chaque Minute", "Slot-Machine Push-Notification Ping"),
            ("Générateur Automatique de Deepfakes", "Automated Deepfake Content Mill"),
            ("Mur de Péage Scientifique à 45$ l'Article", "$45-Per-PDF Academic Paywall"),
            ("Usine à Trolls de Polarisation Sociale", "Outrage-Polarization Troll Farm"),
            ("Courtier en Données Biométriques Privées", "Private Biometric Data Broker"),
            ("Monopole Fermé d'IA Boîte Noire", "Closed Black-Box AI Monopoly"),
            ("Censure Privée & Verrouillage DRM", "DRM Lock-In Takedown Notice"),
            ("Cluster GPU Spéculatif Non Refroidi", "Wasteful Ad-Targeting Compute Cluster"),
            ("Bulle de Filtre & Post-Vérité", "Algorithmic Echo-Chamber Spiral"),
            ("Effondrement Épistémique Informationnel", "Epistemic Pollution Collapse"),
            ("Méga-Plateforme Captation Cognitive", "Cognitive-Capture Mega-Platform"),
            ("Souverain de la Matrice Extractiviste", "Extractivist Attention-Matrix Overlord"),
        ],
    },
}


# ============================================================================
# 4. ASSEMBLAGE, VÉRIFICATION STRICTE & EXPORT JS BILINGUE
# ============================================================================

def rarity_from_cost(cost: int) -> str:
    if cost <= 2:
        return "common"
    if cost <= 4:
        return "uncommon"
    if cost <= 6:
        return "rare"
    return "legendary"


def holo_from_faction_and_cost(faction: str, cost: int, card_type: str) -> str:
    if cost >= 7:
        return "cosmos" if faction == "regenerator" else "crimson"
    if card_type == "common":
        return "emerald" if faction == "regenerator" else "amber"
    if card_type == "spell":
        return "aurora" if faction == "regenerator" else "plasma"
    return "solar" if faction == "regenerator" else "obsidian"


def build_all_380() -> Tuple[List[Dict], Dict[str, Dict]]:
    cards_fr: List[Dict] = []
    trans_en: Dict[str, Dict] = {}

    def register(
        cid: str,
        name_fr: str,
        name_en: str,
        faction: str,
        cost: int,
        atk: int,
        hp: int,
        card_type: str,
        domain: str,
        keywords: Tuple[str, ...],
        effect: Dict,
        desc_fr: str,
        desc_en: str,
        sub_fr: str,
        sub_en: str,
    ) -> None:
        rarity = rarity_from_cost(cost)
        row = "commons" if card_type == "common" else ("spell" if card_type == "spell" else "front")
        power_legacy = max(1, atk + hp) if card_type != "spell" else cost * 2
        card_obj = {
            "id": cid,
            "name": name_fr,
            "title": sub_fr,
            "faction": faction,
            "side": "regenerators" if faction == "regenerator" else "destroyers",
            "isDestroyer": faction == "destroyer",
            "cardType": card_type,
            "row": row,
            "domain": domain,
            "boundary": domain,
            "manaCost": cost,
            "atk": atk,
            "hp": hp,
            "power": power_legacy,
            "rarity": rarity,
            "holoStyle": holo_from_faction_and_cost(faction, cost, card_type),
            "keywords": list(keywords),
            "v2Effect": effect,
            "abilityName": sub_fr,
            "abilityEffect": desc_fr,
            "quote": desc_fr,
            "expansion": "v2_everyday_commons_380",
        }
        cards_fr.append(card_obj)
        trans_en[cid] = {
            "name": name_en,
            "title": sub_en,
            "abilityName": sub_en,
            "abilityEffect": desc_en,
            "quote": desc_en,
        }

    # 1. Signatures Régénérateurs (60)
    for item in SIGNATURE_REG:
        cid, n_fr, n_en, cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en = item
        sub_fr = "Commun Coopératif" if ctype == "common" else ("Initiative Civique" if ctype == "spell" else "Quotidien Régénératif")
        sub_en = "Cooperative Common" if ctype == "common" else ("Civic Action" if ctype == "spell" else "Everyday Regeneration")
        register(cid, n_fr, n_en, "regenerator", cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en, sub_fr, sub_en)

    # 2. Signatures Destroyeurs (60)
    for item in SIGNATURE_DEST:
        cid, n_fr, n_en, cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en = item
        sub_fr = "Anti-Commun Prédateur" if ctype == "common" else ("Dérive Extractiviste" if ctype == "spell" else "Absurdité du Quotidien")
        sub_en = "Predatory Anti-Common" if ctype == "common" else ("Extractive Drift" if ctype == "spell" else "Everyday Absurdity")
        register(cid, n_fr, n_en, "destroyer", cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en, sub_fr, sub_en)

    # 3. 10 Domaines x (13 Rég + 13 Dest) = 260
    for dom, sides in DOMAIN_PACKS.items():
        assert len(sides["reg"]) == 13, f"{dom} reg != 13"
        assert len(sides["dest"]) == 13, f"{dom} dest != 13"

        for idx, (n_fr, n_en) in enumerate(sides["reg"]):
            cost, atk, hp, ctype, kws, eff, d_fr, d_en = SLOTS_REG[idx]
            cid = f"v2-{dom}-reg-{idx + 1:02d}"
            sub_fr = f"Commun ({dom.capitalize()})" if ctype == "common" else (f"Action ({dom.capitalize()})" if ctype == "spell" else f"Terrain ({dom.capitalize()})")
            sub_en = f"Common ({dom.capitalize()})" if ctype == "common" else (f"Action ({dom.capitalize()})" if ctype == "spell" else f"Field ({dom.capitalize()})")
            register(cid, n_fr, n_en, "regenerator", cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en, sub_fr, sub_en)

        for idx, (n_fr, n_en) in enumerate(sides["dest"]):
            cost, atk, hp, ctype, kws, eff, d_fr, d_en = SLOTS_DEST[idx]
            cid = f"v2-{dom}-dest-{idx + 1:02d}"
            sub_fr = f"Anti-Commun ({dom.capitalize()})" if ctype == "common" else (f"Choc ({dom.capitalize()})" if ctype == "spell" else f"Pression ({dom.capitalize()})")
            sub_en = f"Anti-Common ({dom.capitalize()})" if ctype == "common" else (f"Shock ({dom.capitalize()})" if ctype == "spell" else f"Pressure ({dom.capitalize()})")
            register(cid, n_fr, n_en, "destroyer", cost, atk, hp, ctype, dom, kws, eff, d_fr, d_en, sub_fr, sub_en)

    # Vérifications d'intégrité mathématique
    assert len(cards_fr) == 380, f"Attendu 380 cartes, obtenu {len(cards_fr)}"
    ids = [c["id"] for c in cards_fr]
    names_fr = [c["name"] for c in cards_fr]
    assert len(set(ids)) == 380, "Doublon d'ID détecté !"
    assert len(set(names_fr)) == 380, f"Doublon de nom détecté ! Uniques={len(set(names_fr))}"

    return cards_fr, trans_en


def main() -> None:
    cards_fr, trans_en = build_all_380()
    OUT_FR.parent.mkdir(parents=True, exist_ok=True)

    header = "// Auto-généré par scripts/generate_v2_expansion_380.py — Noosphère Scientifique v2.0 (380 cartes)\n"
    OUT_FR.write_text(
        header + "export const EVERYDAY_COMMONS_380 = " + json.dumps(cards_fr, ensure_ascii=False, indent=2) + ";\nexport default EVERYDAY_COMMONS_380;\n",
        encoding="utf-8",
    )
    OUT_EN.write_text(
        header + "export const EVERYDAY_COMMONS_380_EN = " + json.dumps(trans_en, ensure_ascii=False, indent=2) + ";\nexport default EVERYDAY_COMMONS_380_EN;\n",
        encoding="utf-8",
    )

    by_cost = Counter(c["manaCost"] for c in cards_fr)
    by_type = Counter(c["cardType"] for c in cards_fr)
    low_share = 100.0 * sum(v for k, v in by_cost.items() if k <= 5) / len(cards_fr)

    print(f"[OK] {len(cards_fr)} nouvelles cartes générées -> {OUT_FR.name} & {OUT_EN.name}")
    print(f"     Types : Unités={by_type['unit']} | Communs={by_type['common']} | Sorts={by_type['spell']}")
    print(f"     Part 1-5 Mana : {low_share:.1f}% | Courbe : " + " | ".join(f"{m}M:{by_cost[m]}" for m in sorted(by_cost)))


if __name__ == "__main__":
    main()