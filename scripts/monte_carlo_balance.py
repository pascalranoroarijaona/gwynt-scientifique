#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Simulateur Monte Carlo d'équilibrage — Noosphère Scientifique v2.0
==================================================================
Teste la dynamique complète :
- Decks construits de 30 cartes (courbe 1 à 10 Mana, 80-87% entre 1 et 5 Mana)
- 30 Points de Vie (PV) par joueur
- Progression +2 Mana / tour (T1=2, T2=4, T3=6, T4=8, T5+=10)
- Pioche de 2 cartes / tour dès T2 (1 carte T1, J2 commence à 5 cartes + Jeton +1 Mana)
- 2 lignes par camp : Ligne de Front (max 6 unités) + Ligne des Communs (max 3 permanents)
- Mots-clés : Initiative, Urgence, Gardien, Bouclier, Pioche, Exil, Recyclage,
  Élan Quotidien, Externalité, Fatigue thermodynamique.

Usage :
    python scripts/monte_carlo_balance.py
    python scripts/monte_carlo_balance.py --games 2000 --max-mana 10 --draw 2
    python scripts/monte_carlo_balance.py --json scripts/balance_report_v2.json
"""

from __future__ import annotations

import argparse
import copy
import json
import random
import statistics
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


# ============================================================================
# 1. MODÈLE DE DONNÉES DES CARTES & DE L'ÉTAT DU JEU
# ============================================================================

@dataclass(frozen=True)
class CardTemplate:
    id: str
    name: str
    faction: str          # "regenerator" | "destroyer"
    card_type: str        # "unit" | "common" | "spell"
    cost: int
    atk: int = 0
    hp: int = 0           # PV pour unit, Durabilité pour common
    keywords: Tuple[str, ...] = ()
    # Effets déclenchés ou passifs
    heal_hero: int = 0
    dmg_enemy_hero: int = 0
    self_dmg: int = 0             # Externalité
    draw_cards: int = 0
    exile_mode: str = ""          # "" | "common_or_small" | "strongest" | "gardien_or_common"
    aoe_enemy_units: int = 0
    aoe_all_units: int = 0
    single_target_dmg: int = 0
    buff_allies_atk: int = 0
    buff_allies_hp: int = 0
    recycle_max_cost: int = 0
    summon_tokens: Tuple[Tuple[str, int, int, Tuple[str, ...]], ...] = ()
    elan_bonus: str = ""          # "" | "buff_ally" | "exile_common" | "draw_if_common"
    # Effets de fin de tour / aura (pour les Communs et unités spéciales)
    eot_heal_hero: int = 0
    eot_heal_units: int = 0
    eot_dmg_enemy_hero: int = 0
    eot_dmg_both_heroes: int = 0
    eot_dmg_small_enemies: int = 0
    eot_summon_bot: bool = False
    eot_draw_if_death: bool = False
    aura_ally_atk: int = 0
    aura_discount_5plus: int = 0
    special: str = ""             # "nash_equilibrium" | "curie_double_4" | "lhuillier_double_3"


@dataclass
class BoardEntity:
    uid: int
    template: CardTemplate
    atk: int
    hp: int
    max_hp: int
    keywords: set
    shield_active: bool = False
    ready_to_attack: bool = False
    can_hit_hero_this_turn: bool = False
    attacks_left: int = 1


@dataclass
class PlayerState:
    name: str
    archetype: str
    hp: int = 30
    max_hp: int = 30
    mana: int = 0
    max_mana: int = 0
    has_balance_token: bool = False
    fatigue: int = 0
    deck: List[CardTemplate] = field(default_factory=list)
    hand: List[CardTemplate] = field(default_factory=list)
    front_row: List[BoardEntity] = field(default_factory=list)     # Max 6
    commons_row: List[BoardEntity] = field(default_factory=list)   # Max 3
    archives: List[CardTemplate] = field(default_factory=list)
    exile_zone: List[CardTemplate] = field(default_factory=list)
    # Télémétrie par tour / partie
    played_low_cost_this_turn: bool = False
    unit_died_this_turn: bool = False
    total_mana_available: int = 0
    total_mana_spent: int = 0
    low_cost_cards_played: int = 0
    high_cost_cards_played: int = 0
    exiles_performed: int = 0


# ============================================================================
# 2. CATALOGUE DE RÉFÉRENCE & 4 DECKS DE 30 CARTES
# ============================================================================

def build_archetype_decks() -> Dict[str, List[CardTemplate]]:
    """Construit 4 decks archétypaux de 30 cartes exactement."""

    # --- CARTES RÉGÉNÉRATEURS ---
    arbre = CardTemplate(
        "reg-quot-arbre", "Planter un Arbre Fruitier", "regenerator", "unit",
        cost=1, atk=1, hp=2, eot_heal_hero=1
    )
    courses_locales = CardTemplate(
        "reg-quot-courses", "Courses au Marché Local", "regenerator", "spell",
        cost=1, heal_hero=2, draw_cards=1
    )
    aider_voisine = CardTemplate(
        "reg-quot-voisine", "Aider sa Voisine (Vélo)", "regenerator", "unit",
        cost=1, atk=1, hp=2, elan_bonus="buff_ally"
    )
    eteindre_veille = CardTemplate(
        "reg-quot-veille", "Éteindre la Wi-Fi la Nuit", "regenerator", "spell",
        cost=1, heal_hero=2, draw_cards=1, buff_allies_hp=1
    )
    poulailler = CardTemplate(
        "reg-quot-poulailler", "Poulailler Partagé", "regenerator", "unit",
        cost=2, atk=1, hp=3, keywords=("gardien",), eot_heal_hero=1
    )
    repair_cafe = CardTemplate(
        "reg-com-repair", "Repair Café de Quartier", "regenerator", "common",
        cost=2, atk=0, hp=4, eot_heal_units=2, eot_heal_hero=1
    )
    bricoleuse = CardTemplate(
        "reg-quot-bricoleuse", "Bricoleuse Low-Tech", "regenerator", "unit",
        cost=2, atk=2, hp=3, keywords=("initiative",)
    )
    covoiturage = CardTemplate(
        "reg-quot-covoit", "Covoiturage du Lundi", "regenerator", "unit",
        cost=2, atk=2, hp=2, draw_cards=1
    )
    troc_graines = CardTemplate(
        "reg-sort-graines", "Troc de Graines Paysannes", "regenerator", "spell",
        cost=2, draw_cards=1, heal_hero=2, elan_bonus="draw_if_common"
    )
    amap = CardTemplate(
        "reg-com-amap", "AMAP Solidaire", "regenerator", "common",
        cost=3, atk=0, hp=4, eot_heal_hero=2, buff_allies_hp=1
    )
    atelier_velo = CardTemplate(
        "reg-quot-velo", "Atelier Vélo Solidaire", "regenerator", "unit",
        cost=3, atk=3, hp=3, keywords=("urgence",)
    )
    audit_citoyen = CardTemplate(
        "reg-sort-audit", "Audit Citoyen & Transparence", "regenerator", "spell",
        cost=3, exile_mode="common_or_small"
    )
    open_lab = CardTemplate(
        "reg-com-openlab", "Open-Source Lab", "regenerator", "common",
        cost=3, atk=0, hp=4, draw_cards=1, aura_discount_5plus=1
    )
    biblio_outils = CardTemplate(
        "reg-com-biblio", "Bibliothèque d'Outils", "regenerator", "unit",
        cost=3, atk=2, hp=4, keywords=("gardien",), recycle_max_cost=2
    )
    serre_pow = CardTemplate(
        "ranaora-pascal", "Serre Cogénérative PoW", "regenerator", "unit",
        cost=4, atk=3, hp=5, keywords=("gardien",), heal_hero=2, draw_cards=1
    )
    assemblee_samedi = CardTemplate(
        "reg-sort-assemblee", "Assemblée Citoyenne du Samedi", "regenerator", "spell",
        cost=4, buff_allies_atk=1, buff_allies_hp=1, heal_hero=2
    )
    precaution = CardTemplate(
        "reg-sort-precaution", "Principe de Précaution", "regenerator", "spell",
        cost=4, aoe_enemy_units=2, heal_hero=2
    )
    postdoc = CardTemplate(
        "reg-unit-postdoc", "Chercheuse Post-Doc Climat", "regenerator", "unit",
        cost=4, atk=3, hp=4, keywords=("initiative",), draw_cards=1
    )
    agroecologue = CardTemplate(
        "reg-unit-agro", "Doctorante en Agroécologie", "regenerator", "unit",
        cost=5, atk=4, hp=5, keywords=("initiative",), elan_bonus="exile_common"
    )
    dumont = CardTemplate(
        "dumont-rene", "René Dumont", "regenerator", "unit",
        cost=5, atk=3, hp=5, keywords=("gardien",),
        summon_tokens=(("Arbre Citoyen", 1, 2, ("gardien",)), ("Arbre Citoyen", 1, 2, ()))
    )
    carnot = CardTemplate(
        "carnot-sadi", "Sadi Carnot", "regenerator", "unit",
        cost=5, atk=4, hp=5, keywords=("initiative",), exile_mode="common_or_small"
    )
    lorius = CardTemplate(
        "lorius-claude", "Claude Lorius", "regenerator", "unit",
        cost=5, atk=3, hp=6, keywords=("gardien", "bouclier"), heal_hero=3
    )
    jouzel_md = CardTemplate(
        "masson-delmotte-jouzel", "Valérie Masson-Delmotte & J. Jouzel", "regenerator", "unit",
        cost=6, atk=5, hp=6, draw_cards=2, heal_hero=3
    )
    villani = CardTemplate(
        "villani-cedric", "Cédric Villani", "regenerator", "unit",
        cost=6, atk=5, hp=6, draw_cards=1, recycle_max_cost=3
    )
    duflo = CardTemplate(
        "duflo-esther", "Esther Duflo", "regenerator", "unit",
        cost=7, atk=5, hp=6, buff_allies_atk=1, buff_allies_hp=2, heal_hero=2
    )
    aspect = CardTemplate(
        "aspect-alain", "Alain Aspect", "regenerator", "unit",
        cost=7, atk=5, hp=6, keywords=("bouclier",),
        summon_tokens=(("Photon Intriqué", 3, 3, ("bouclier",)),)
    )
    lhuillier = CardTemplate(
        "lhuillier-anne", "Anne L'Huillier", "regenerator", "unit",
        cost=7, atk=6, hp=6, keywords=("initiative",), special="lhuillier_double_3"
    )
    curie = CardTemplate(
        "curie-marie", "Marie Curie", "regenerator", "unit",
        cost=8, atk=6, hp=8, keywords=("initiative", "bouclier"), special="curie_double_4"
    )
    grothendieck = CardTemplate(
        "grothendieck-alexandre", "Alexandre Grothendieck", "regenerator", "unit",
        cost=9, atk=7, hp=9, keywords=("gardien",), exile_mode="strongest"
    )
    nash = CardTemplate(
        "nash-ideal-21", "John Nash (Équilibre 21)", "regenerator", "unit",
        cost=10, atk=10, hp=11, keywords=("gardien", "bouclier"),
        heal_hero=4, special="nash_equilibrium"
    )

    # --- CARTES DESTROYEURS ---
    drone_stylo = CardTemplate(
        "dest-quot-drone", "Livraison Drone pour un Stylo", "destroyer", "unit",
        cost=1, atk=2, hp=1, keywords=("urgence",), self_dmg=1
    )
    fast_fashion = CardTemplate(
        "dest-quot-fashion", "Influenceur Fast-Fashion", "destroyer", "unit",
        cost=1, atk=2, hp=1, keywords=("initiative",)
    )
    gobelet = CardTemplate(
        "dest-quot-gobelet", "Gobelet Plastique Jetable", "destroyer", "unit",
        cost=1, atk=1, hp=2, dmg_enemy_hero=1
    )
    clim_ouverte = CardTemplate(
        "dest-quot-clim", "Clim Fenêtre Ouverte", "destroyer", "spell",
        cost=1, single_target_dmg=2, dmg_enemy_hero=1, self_dmg=1
    )
    scrolling_3h = CardTemplate(
        "dest-quot-scroll", "Scrolling Infini à 3h du Matin", "destroyer", "spell",
        cost=1, single_target_dmg=1, draw_cards=1
    )
    drone_surv = CardTemplate(
        "dest-unit-surv", "Micro-Drone Publicitaire", "destroyer", "unit",
        cost=1, atk=1, hp=2, keywords=("initiative",)
    )
    tondeuse_7h = CardTemplate(
        "dest-quot-tondeuse", "Tondeuse Thermique Dimanche 7h", "destroyer", "unit",
        cost=2, atk=3, hp=2, keywords=("initiative",)
    )
    suv_piste = CardTemplate(
        "dest-quot-suv", "SUV 3 Tonnes sur Piste Cyclable", "destroyer", "unit",
        cost=2, atk=2, hp=3, keywords=("gardien",)
    )
    obsolescence = CardTemplate(
        "dest-com-obso", "Obsolescence Programmée", "destroyer", "common",
        cost=2, atk=0, hp=4, eot_dmg_small_enemies=1, eot_dmg_enemy_hero=1
    )
    seminaire_dubai = CardTemplate(
        "dest-sort-dubai", "Séminaire Greenwashing à Dubaï", "destroyer", "spell",
        cost=2, draw_cards=2, self_dmg=2
    )
    brevet_predateur = CardTemplate(
        "dest-sort-brevet", "Brevet Prédateur", "destroyer", "spell",
        cost=2, exile_mode="common_or_small"
    )
    lobby_extract = CardTemplate(
        "dest-com-lobby", "Lobby Extractiviste", "destroyer", "common",
        cost=2, atk=0, hp=3, aura_ally_atk=1
    )
    black_friday = CardTemplate(
        "dest-sort-bfriday", "Black Friday Hystérique", "destroyer", "spell",
        cost=3, buff_allies_atk=1, dmg_enemy_hero=2, self_dmg=1
    )
    lobby_trott = CardTemplate(
        "dest-quot-trott", "Lobbyiste en Trottinette", "destroyer", "unit",
        cost=3, atk=3, hp=3, keywords=("urgence",)
    )
    ferme_clics = CardTemplate(
        "dest-com-clics", "Ferme à Clics & Bots", "destroyer", "common",
        cost=3, atk=0, hp=3, eot_summon_bot=True
    )
    algo_retention = CardTemplate(
        "dest-com-algo", "Algorithme Dopaminergique", "destroyer", "common",
        cost=3, atk=0, hp=4, eot_draw_if_death=True, eot_dmg_enemy_hero=1
    )
    vigile_corp = CardTemplate(
        "dest-unit-vigile", "Vigile de Multinationale", "destroyer", "unit",
        cost=3, atk=2, hp=4, keywords=("gardien",)
    )
    excavatrice = CardTemplate(
        "dest-unit-excav", "Excavatrice Minière Rapide", "destroyer", "unit",
        cost=4, atk=4, hp=3, keywords=("urgence",)
    )
    decharge_sauvage = CardTemplate(
        "dest-sort-decharge", "Décharge à Ciel Ouvert", "destroyer", "spell",
        cost=4, exile_mode="gardien_or_common", self_dmg=2
    )
    maree_noire = CardTemplate(
        "dest-sort-maree", "Marée Noire", "destroyer", "spell",
        cost=4, aoe_all_units=2, dmg_enemy_hero=1
    )
    foreuse = CardTemplate(
        "dest-unit-foreuse", "Foreuse Hydraulique", "destroyer", "unit",
        cost=4, atk=4, hp=4, keywords=("urgence",)
    )
    datacenter_brut = CardTemplate(
        "dest-unit-dc", "Data-Center Sans Cogénération", "destroyer", "unit",
        cost=5, atk=5, hp=5, eot_dmg_both_heroes=2
    )
    consultant_offshore = CardTemplate(
        "dest-unit-offshore", "Consultant en Paradis Fiscal", "destroyer", "unit",
        cost=5, atk=4, hp=4, exile_mode="common_or_small", draw_cards=1
    )
    chalutier = CardTemplate(
        "dest-boss-chalutier", "Méga-Chalutier Pélagique", "destroyer", "unit",
        cost=6, atk=5, hp=5, keywords=("urgence",), aoe_enemy_units=1
    )
    petrochimie = CardTemplate(
        "dest-boss-petro", "Complexe Pétrochimique", "destroyer", "unit",
        cost=7, atk=6, hp=7, keywords=("gardien",),
        summon_tokens=(("Baril Toxique", 2, 2, ()),)
    )
    magnat_fossile = CardTemplate(
        "dest-boss-magnat", "Magnat Pétro-Fossile", "destroyer", "unit",
        cost=8, atk=7, hp=7, keywords=("initiative",), dmg_enemy_hero=3
    )
    ia_hft = CardTemplate(
        "dest-boss-hft", "IA Spéculative Haute-Fréquence", "destroyer", "unit",
        cost=9, atk=7, hp=8, keywords=("bouclier", "urgence"), draw_cards=2
    )
    leviathan = CardTemplate(
        "dest-boss-leviathan", "Léviathan Extractiviste", "destroyer", "unit",
        cost=10, atk=9, hp=10, keywords=("gardien",), aoe_enemy_units=3
    )

    decks = {
        "REG_MIDRANGE": (
            [arbre] * 2 + [courses_locales] * 2 + [aider_voisine] * 2 +          # 1M (6)
            [poulailler] * 2 + [repair_cafe] * 2 + [bricoleuse] * 2 + [covoiturage] +  # 2M (7)
            [amap] * 2 + [atelier_velo] * 2 + [audit_citoyen] * 2 +              # 3M (6)
            [serre_pow] * 2 + [assemblee_samedi] * 2 +                           # 4M (4)
            [agroecologue] * 2 + [dumont] +                                      # 5M (3)
            [jouzel_md] + [duflo] +                                              # 6-7M (2)
            [curie] + [nash]                                                     # 8-10M (2)
        ),
        "DEST_AGGRO": (
            [drone_stylo] * 2 + [fast_fashion] * 2 + [gobelet] * 2 + [clim_ouverte] * 2 +  # 1M (8)
            [tondeuse_7h] * 2 + [suv_piste] * 2 + [obsolescence] * 2 + [seminaire_dubai] * 2 +  # 2M (8)
            [black_friday] * 2 + [lobby_trott] * 2 + [ferme_clics] * 2 +         # 3M (6)
            [excavatrice] * 2 + [decharge_sauvage] * 2 +                         # 4M (4)
            [datacenter_brut] * 2 +                                              # 5M (2)
            [chalutier] + [magnat_fossile]                                       # 6-8M (2)
        ),
        "REG_CONTROL": (
            [eteindre_veille] * 2 + [arbre] * 3 +                                # 1M (5)
            [troc_graines] * 2 + [poulailler] * 2 + [repair_cafe] * 2 +          # 2M (6)
            [open_lab] * 2 + [audit_citoyen] * 2 + [biblio_outils] * 2 +         # 3M (6)
            [precaution] * 2 + [postdoc] * 2 +                                   # 4M (4)
            [carnot] * 2 + [lorius] +                                            # 5M (3)
            [villani] + [aspect] + [lhuillier] +                                 # 6-7M (3)
            [curie] + [grothendieck] + [nash]                                    # 8-10M (3)
        ),
        "DEST_TECHNO": (
            [scrolling_3h] * 2 + [drone_surv] * 3 +                              # 1M (5)
            [suv_piste] * 2 + [brevet_predateur] * 2 + [lobby_extract] * 2 +     # 2M (6)
            [algo_retention] * 2 + [vigile_corp] * 3 +                           # 3M (5)
            [maree_noire] * 2 + [foreuse] * 3 +                                  # 4M (5)
            [consultant_offshore] * 2 + [datacenter_brut] +                      # 5M (3)
            [chalutier] * 2 + [petrochimie] +                                    # 6-7M (3)
            [magnat_fossile] + [ia_hft] + [leviathan]                            # 8-10M (3)
        ),
    }

    for name, d in decks.items():
        assert len(d) == 30, f"Le deck {name} contient {len(d)} cartes au lieu de 30 !"
    return decks


# ============================================================================
# 3. MOTEUR DE RÉSOLUTION TACTIQUE & SIMULATION D'UN DUEL
# ============================================================================

class DuelSimulator:
    def __init__(
        self,
        max_mana: int = 10,
        mana_step: int = 2,
        draw_per_turn: int = 2,
        max_hand: int = 9,
        seed: Optional[int] = None,
    ):
        self.max_mana = max_mana
        self.mana_step = mana_step
        self.draw_per_turn = draw_per_turn
        self.max_hand = max_hand
        self.rng = random.Random(seed)
        self._uid_counter = 1

    def _next_uid(self) -> int:
        uid = self._uid_counter
        self._uid_counter += 1
        return uid

    def _draw(self, player: PlayerState, count: int) -> None:
        for _ in range(count):
            if not player.deck:
                player.fatigue += 1
                player.hp -= player.fatigue
            else:
                card = player.deck.pop()
                if len(player.hand) < self.max_hand:
                    player.hand.append(card)
                else:
                    player.archives.append(card)

    def _effective_cost(self, player: PlayerState, card: CardTemplate) -> int:
        discount = 0
        if card.cost >= 5:
            for c in player.commons_row:
                discount += c.template.aura_discount_5plus
        return max(1, card.cost - discount)

    def _aura_atk_bonus(self, player: PlayerState) -> int:
        return sum(c.template.aura_ally_atk for c in player.commons_row)

    def _deal_damage_to_entity(
        self,
        entity: BoardEntity,
        dmg: int,
        owner: PlayerState,
        other: PlayerState,
    ) -> bool:
        """Inflige dmg à une entité. Retourne True si l'entité est détruite."""
        if dmg <= 0:
            return False
        if entity.shield_active:
            entity.shield_active = False
            return False
        entity.hp -= dmg
        if entity.hp <= 0:
            if entity in owner.front_row:
                owner.front_row.remove(entity)
                owner.unit_died_this_turn = True
                other.unit_died_this_turn = True
            elif entity in owner.commons_row:
                owner.commons_row.remove(entity)
            owner.archives.append(entity.template)
            return True
        return False

    def _exile_target(self, actor: PlayerState, enemy: PlayerState, mode: str) -> None:
        target: Optional[BoardEntity] = None
        if mode == "common_or_small":
            if enemy.commons_row:
                target = max(enemy.commons_row, key=lambda c: c.template.cost)
            else:
                smalls = [u for u in enemy.front_row if (u.atk + self._aura_atk_bonus(enemy)) <= 3]
                if smalls:
                    target = max(smalls, key=lambda u: u.template.cost)
        elif mode == "gardien_or_common":
            gardiens = [u for u in enemy.front_row if "gardien" in u.keywords]
            if gardiens:
                target = max(gardiens, key=lambda u: u.hp + u.atk)
            elif enemy.commons_row:
                target = max(enemy.commons_row, key=lambda c: c.template.cost)
        elif mode == "strongest":
            candidates = enemy.front_row + enemy.commons_row
            if candidates:
                target = max(candidates, key=lambda e: e.template.cost * 2 + e.atk + e.hp)

        if target is not None:
            if target in enemy.front_row:
                enemy.front_row.remove(target)
            elif target in enemy.commons_row:
                enemy.commons_row.remove(target)
            enemy.exile_zone.append(target.template)
            actor.exiles_performed += 1

    def _summon_unit(
        self,
        player: PlayerState,
        tmpl: CardTemplate,
    ) -> Optional[BoardEntity]:
        if len(player.front_row) >= 6:
            return None
        kws = set(tmpl.keywords)
        ent = BoardEntity(
            uid=self._next_uid(),
            template=tmpl,
            atk=tmpl.atk,
            hp=tmpl.hp,
            max_hp=tmpl.hp,
            keywords=kws,
            shield_active=("bouclier" in kws),
            ready_to_attack=("urgence" in kws),
            can_hit_hero_this_turn=False,
            attacks_left=1,
        )
        player.front_row.append(ent)
        return ent

    def _play_card(self, player: PlayerState, enemy: PlayerState, card: CardTemplate) -> bool:
        cost = self._effective_cost(player, card)
        if cost > player.mana:
            # Utiliser le Jeton d'Équilibre (+1 Mana) si cela débloque exactement une carte clé
            if player.has_balance_token and cost == player.mana + 1:
                player.has_balance_token = False
                player.mana += 1
                player.total_mana_available += 1
            else:
                return False

        if card.card_type == "unit" and len(player.front_row) >= 6:
            return False
        if card.card_type == "common" and len(player.commons_row) >= 3:
            return False

        was_elan_active = player.played_low_cost_this_turn

        player.hand.remove(card)
        player.mana -= cost
        player.total_mana_spent += cost
        if card.cost <= 2:
            player.played_low_cost_this_turn = True
        if card.cost <= 5:
            player.low_cost_cards_played += 1
        else:
            player.high_cost_cards_played += 1

        # Pose sur le plateau ou envoi aux archives (sort)
        if card.card_type == "unit":
            self._summon_unit(player, card)
        elif card.card_type == "common":
            ent = BoardEntity(
                uid=self._next_uid(),
                template=card,
                atk=0,
                hp=card.hp,
                max_hp=card.hp,
                keywords=set(card.keywords),
                ready_to_attack=False,
                attacks_left=0,
            )
            player.commons_row.append(ent)
        else:
            player.archives.append(card)

        # Résolution des effets immédiats
        if card.self_dmg:
            player.hp -= card.self_dmg
        if card.heal_hero:
            player.hp = min(player.max_hp, player.hp + card.heal_hero)
        if card.dmg_enemy_hero:
            enemy.hp -= card.dmg_enemy_hero
        if card.draw_cards:
            self._draw(player, card.draw_cards)

        if card.exile_mode:
            self._exile_target(player, enemy, card.exile_mode)

        if card.single_target_dmg and enemy.front_row:
            # Cible la menace la plus rentable à éliminer
            killable = [u for u in enemy.front_row if u.hp <= card.single_target_dmg and not u.shield_active]
            target = max(killable, key=lambda u: u.atk) if killable else max(enemy.front_row, key=lambda u: u.atk)
            self._deal_damage_to_entity(target, card.single_target_dmg, enemy, player)

        if card.aoe_enemy_units:
            for u in list(enemy.front_row):
                self._deal_damage_to_entity(u, card.aoe_enemy_units, enemy, player)

        if card.aoe_all_units:
            for u in list(enemy.front_row):
                self._deal_damage_to_entity(u, card.aoe_all_units, enemy, player)
            for u in list(player.front_row):
                self._deal_damage_to_entity(u, card.aoe_all_units, player, enemy)

        if card.buff_allies_atk or card.buff_allies_hp:
            for u in player.front_row:
                u.atk += card.buff_allies_atk
                u.hp += card.buff_allies_hp
                u.max_hp += card.buff_allies_hp

        if card.recycle_max_cost:
            recyclable = [c for c in player.archives if c.cost <= card.recycle_max_cost and c.id != card.id]
            if recyclable and len(player.hand) < self.max_hand:
                picked = max(recyclable, key=lambda c: c.cost)
                player.archives.remove(picked)
                player.hand.append(picked)

        for tok_name, t_atk, t_hp, t_kws in card.summon_tokens:
            if len(player.front_row) < 6:
                tok_tmpl = CardTemplate(f"tok-{tok_name}", tok_name, card.faction, "unit", 1, t_atk, t_hp, t_kws)
                self._summon_unit(player, tok_tmpl)

        # Bonus d'Élan Quotidien
        if card.elan_bonus == "buff_ally" and was_elan_active and len(player.front_row) >= 2:
            others = [u for u in player.front_row[:-1]]
            if others:
                ally = max(others, key=lambda u: u.atk)
                ally.atk += 1
                ally.hp += 1
                ally.max_hp += 1
        elif card.elan_bonus == "exile_common" and was_elan_active:
            self._exile_target(player, enemy, "common_or_small")
        elif card.elan_bonus == "draw_if_common" and player.commons_row:
            self._draw(player, 1)

        # Capacités spéciales des Légendaires
        if card.special == "curie_double_4":
            targets = sorted(enemy.front_row, key=lambda u: u.atk, reverse=True)[:2]
            for t in targets:
                self._deal_damage_to_entity(t, 4, enemy, player)
        elif card.special == "lhuillier_double_3":
            targets = sorted(enemy.front_row, key=lambda u: u.atk, reverse=True)[:2]
            for t in targets:
                self._deal_damage_to_entity(t, 3, enemy, player)
        elif card.special == "nash_equilibrium":
            for u in enemy.front_row:
                u.atk = min(u.atk, 3)

        return True

    def _choose_and_play_cards(self, player: PlayerState, enemy: PlayerState) -> None:
        """Heuristique IA : déclenche l'Élan Quotidien d'abord si utile, sinon maximise tempo/survie."""
        while player.hand:
            avail = player.mana + (1 if player.has_balance_token else 0)
            playable = [
                c for c in player.hand
                if self._effective_cost(player, c) <= avail
                and not (c.card_type == "unit" and len(player.front_row) >= 6)
                and not (c.card_type == "common" and len(player.commons_row) >= 3)
            ]
            if not playable:
                break

            has_elan_waiting = any(c.elan_bonus in ("buff_ally", "exile_common") and c.cost >= 3 for c in player.hand)

            def score_card(c: CardTemplate) -> float:
                s = float(c.cost) * 2.0
                # Si on a une carte Élan en main, jouer une carte 1-2M en premier !
                if has_elan_waiting and not player.played_low_cost_this_turn and c.cost <= 2:
                    if any(
                        other != c and other.elan_bonus and (self._effective_cost(player, c) + self._effective_cost(player, other) <= avail)
                        for other in player.hand
                    ):
                        s += 12.0
                # Valoriser les AOE et Exils uniquement s'il y a des cibles
                if c.aoe_enemy_units or c.aoe_all_units:
                    s += len(enemy.front_row) * 3.0 - (len(player.front_row) * 2.0 if c.aoe_all_units else 0.0)
                    if len(enemy.front_row) <= 1:
                        s -= 8.0
                if c.exile_mode:
                    if enemy.commons_row or enemy.front_row:
                        s += 4.5
                    else:
                        s -= 9.0
                # Urgence de soin sous 14 PV
                if player.hp <= 14 and (c.heal_hero or c.eot_heal_hero or "gardien" in c.keywords):
                    s += 5.0
                # Éviter de se suicider par Externalité
                if c.self_dmg >= player.hp:
                    s -= 100.0
                return s

            best = max(playable, key=score_card)
            if not self._play_card(player, enemy, best):
                break

    def _resolve_combat_phase(self, player: PlayerState, enemy: PlayerState) -> None:
        aura_p = self._aura_atk_bonus(player)
        aura_e = self._aura_atk_bonus(enemy)

        attackers = [u for u in list(player.front_row) if u.ready_to_attack and u.attacks_left > 0 and (u.atk + aura_p) > 0]
        # Ordre d'attaque : Initiative d'abord pour nettoyer proprement les Gardiens
        attackers.sort(key=lambda u: ("initiative" in u.keywords, u.atk), reverse=True)

        for att in attackers:
            if att not in player.front_row or enemy.hp <= 0:
                continue
            att_power = att.atk + aura_p
            if att_power <= 0:
                continue

            gardiens = [u for u in enemy.front_row if "gardien" in u.keywords]

            # 1) Obligation d'attaquer un Gardien s'il y en a
            if gardiens:
                # Chercher un Gardien tuable proprement (surtout avec Initiative)
                killable = [g for g in gardiens if g.hp <= att_power and not g.shield_active]
                target = max(killable, key=lambda g: g.atk) if killable else min(gardiens, key=lambda g: g.hp)
                self._fight_entities(att, target, player, enemy, aura_p, aura_e)
                continue

            # 2) Létal direct sur le Héros adverse disponible ?
            potential_hero_dmg = sum(
                (u.atk + aura_p) for u in player.front_row
                if u.ready_to_attack and u.attacks_left > 0 and u.can_hit_hero_this_turn
            )
            if att.can_hit_hero_this_turn and potential_hero_dmg >= enemy.hp:
                enemy.hp -= att_power
                att.attacks_left = 0
                continue

            # 3) Échange très favorable sur une unité ennemie (ex: Initiative sans perte, ou menace >= 4 ATK)
            favorable_targets = []
            for df in enemy.front_row:
                df_power = df.atk + aura_e
                kills_df = (df.hp <= att_power and not df.shield_active)
                survives = ("initiative" in att.keywords and kills_df) or att.shield_active or (att.hp > df_power)
                if (kills_df and survives) or (kills_df and df_power >= att_power + 1) or (not att.can_hit_hero_this_turn):
                    favorable_targets.append((kills_df and survives, df_power, df))

            if favorable_targets:
                favorable_targets.sort(key=lambda x: (x[0], x[1]), reverse=True)
                self._fight_entities(att, favorable_targets[0][2], player, enemy, aura_p, aura_e)
                continue

            # 4) Démanteler un Commun adverse dangereux si l'unité a Urgence (ne peut pas toucher le héros)
            #    ou si le Commun a <= att_power durabilité et génère une grosse valeur
            if enemy.commons_row and (not att.can_hit_hero_this_turn or player.archetype.endswith("CONTROL")):
                com_target = max(enemy.commons_row, key=lambda c: c.template.cost)
                self._deal_damage_to_entity(com_target, att_power, enemy, player)
                att.attacks_left = 0
                continue

            # 5) Sinon, pression directe sur les 30 PV du Héros adverse
            if att.can_hit_hero_this_turn:
                enemy.hp -= att_power
                att.attacks_left = 0

    def _fight_entities(
        self,
        att: BoardEntity,
        dfd: BoardEntity,
        p_att: PlayerState,
        p_dfd: PlayerState,
        aura_att: int,
        aura_dfd: int,
    ) -> None:
        att.attacks_left = 0
        att_dmg = att.atk + aura_att
        dfd_dmg = dfd.atk + aura_dfd

        if "initiative" in att.keywords:
            killed = self._deal_damage_to_entity(dfd, att_dmg, p_dfd, p_att)
            if not killed and dfd_dmg > 0:
                self._deal_damage_to_entity(att, dfd_dmg, p_att, p_dfd)
        else:
            self._deal_damage_to_entity(dfd, att_dmg, p_dfd, p_att)
            if dfd_dmg > 0:
                self._deal_damage_to_entity(att, dfd_dmg, p_att, p_dfd)

    def _end_of_turn(self, player: PlayerState, enemy: PlayerState) -> None:
        all_permanents = list(player.front_row) + list(player.commons_row)
        for ent in all_permanents:
            t = ent.template
            if t.eot_heal_hero:
                player.hp = min(player.max_hp, player.hp + t.eot_heal_hero)
            if t.eot_heal_units:
                for u in player.front_row:
                    u.hp = min(u.max_hp, u.hp + t.eot_heal_units)
            if t.eot_dmg_enemy_hero:
                enemy.hp -= t.eot_dmg_enemy_hero
            if t.eot_dmg_both_heroes:
                enemy.hp -= t.eot_dmg_both_heroes
                player.hp -= t.eot_dmg_both_heroes
            if t.eot_dmg_small_enemies:
                for u in list(enemy.front_row):
                    if u.template.cost <= 2:
                        self._deal_damage_to_entity(u, t.eot_dmg_small_enemies, enemy, player)
            if t.eot_summon_bot and len(player.front_row) < 6:
                bot = CardTemplate("tok-bot", "Bot Viral", "destroyer", "unit", 1, 2, 1, ())
                self._summon_unit(player, bot)
            if t.eot_draw_if_death and player.unit_died_this_turn:
                self._draw(player, 1)

            # Usure naturelle douce des Communs (1 point de durabilité perdu tous les tours,
            # soit 3 à 4 tours d'impact garanti sauf s'ils sont détruits avant au combat)
            if ent in player.commons_row:
                ent.hp -= 1
                if ent.hp <= 0:
                    player.commons_row.remove(ent)
                    player.archives.append(t)

    def play_game(
        self,
        arch1: str,
        deck1: List[CardTemplate],
        arch2: str,
        deck2: List[CardTemplate],
    ) -> Dict:
        d1 = list(deck1)
        d2 = list(deck2)
        self.rng.shuffle(d1)
        self.rng.shuffle(d2)

        p1 = PlayerState(name="J1", archetype=arch1, deck=d1)
        p2 = PlayerState(name="J2", archetype=arch2, has_balance_token=True, deck=d2)

        # Main initiale avec Mulligan simple (renvoie les cartes >= 6 Mana au départ)
        for p, start_n in ((p1, 4), (p2, 5)):
            self._draw(p, start_n)
            heavy = [c for c in p.hand if c.cost >= 6]
            if heavy:
                for c in heavy:
                    p.hand.remove(c)
                    p.deck.insert(0, c)
                self.rng.shuffle(p.deck)
                self._draw(p, len(heavy))

        round_num = 0
        max_rounds = 25

        while p1.hp > 0 and p2.hp > 0 and round_num < max_rounds:
            round_num += 1
            for active, passive in ((p1, p2), (p2, p1)):
                if p1.hp <= 0 or p2.hp <= 0:
                    break

                # 1. Gain de +2 Mana / tour jusqu'au plafond
                active.max_mana = min(self.max_mana, active.max_mana + self.mana_step)
                active.mana = active.max_mana
                active.total_mana_available += active.mana
                active.played_low_cost_this_turn = False
                active.unit_died_this_turn = False

                # Réveil des unités déjà en ligne
                for u in active.front_row:
                    u.ready_to_attack = True
                    u.can_hit_hero_this_turn = True
                    u.attacks_left = 1

                # 2. Pioche (1 carte au Tour 1, puis draw_per_turn dès le Tour 2)
                draws = 1 if round_num == 1 else self.draw_per_turn
                self._draw(active, draws)
                if active.hp <= 0:
                    break

                # 3. Phase Principale & Combat
                self._choose_and_play_cards(active, passive)
                if active.hp <= 0 or passive.hp <= 0:
                    break

                self._resolve_combat_phase(active, passive)
                if active.hp <= 0 or passive.hp <= 0:
                    break

                # Seconde passe main (ex: cartes piochées en cours de tour)
                self._choose_and_play_cards(active, passive)
                if active.hp <= 0 or passive.hp <= 0:
                    break

                # 4. Fin de tour
                self._end_of_turn(active, passive)

        winner = "J1" if p2.hp <= 0 < p1.hp else ("J2" if p1.hp <= 0 < p2.hp else ("J1" if p1.hp >= p2.hp else "J2"))
        return {
            "winner": winner,
            "winner_arch": arch1 if winner == "J1" else arch2,
            "rounds": round_num,
            "p1_hp": p1.hp,
            "p2_hp": p2.hp,
            "mana_eff_p1": p1.total_mana_spent / max(1, p1.total_mana_available),
            "mana_eff_p2": p2.total_mana_spent / max(1, p2.total_mana_available),
            "low_cost_share": (
                (p1.low_cost_cards_played + p2.low_cost_cards_played)
                / max(1, p1.low_cost_cards_played + p2.low_cost_cards_played + p1.high_cost_cards_played + p2.high_cost_cards_played)
            ),
            "exiles": p1.exiles_performed + p2.exiles_performed,
        }


# ============================================================================
# 4. CAMPAGNE MONTE CARLO ROUND-ROBIN & RAPPORT D'ÉQUILIBRAGE
# ============================================================================

def run_campaign(games_per_pair: int, max_mana: int, draw_per_turn: int, json_out: Optional[str]) -> None:
    t0 = time.perf_counter()
    decks = build_archetype_decks()
    archetypes = list(decks.keys())
    sim = DuelSimulator(max_mana=max_mana, mana_step=2, draw_per_turn=draw_per_turn, seed=20261213)

    matrix: Dict[str, Dict[str, float]] = {a: {} for a in archetypes}
    overall_wins = {a: 0 for a in archetypes}
    overall_games = {a: 0 for a in archetypes}
    p1_wins_total = 0
    total_duels = 0
    all_rounds: List[int] = []
    all_mana_eff: List[float] = []
    all_low_share: List[float] = []

    for a1 in archetypes:
        for a2 in archetypes:
            w1 = 0
            for _ in range(games_per_pair):
                res = sim.play_game(a1, decks[a1], a2, decks[a2])
                total_duels += 1
                all_rounds.append(res["rounds"])
                all_mana_eff.extend([res["mana_eff_p1"], res["mana_eff_p2"]])
                all_low_share.append(res["low_cost_share"])
                if res["winner"] == "J1":
                    w1 += 1
                    p1_wins_total += 1
                    overall_wins[a1] += 1
                else:
                    overall_wins[a2] += 1
                overall_games[a1] += 1
                overall_games[a2] += 1
            matrix[a1][a2] = round(100.0 * w1 / games_per_pair, 1)

    elapsed = time.perf_counter() - t0
    p1_rate = 100.0 * p1_wins_total / total_duels
    avg_rounds = statistics.mean(all_rounds)
    med_rounds = statistics.median(all_rounds)
    avg_mana_eff = 100.0 * statistics.mean(all_mana_eff)
    avg_low_share = 100.0 * statistics.mean(all_low_share)

    print("=" * 78)
    print("  NOOSPHÈRE SCIENTIFIQUE v2.0 — RAPPORT MONTE CARLO D'ÉQUILIBRAGE")
    print("=" * 78)
    print(f"Duels simulés         : {total_duels:,} ({games_per_pair} par couple J1/J2) en {elapsed:.2f}s")
    print(f"Paramètres moteur     : Deck=30 | PV=30 | +2 Mana/tour (Max {max_mana}) | Pioche={draw_per_turn}/tour")
    print(f"Durée moyenne partie  : {avg_rounds:.2f} tours (médiane : {med_rounds:.1f} tours)")
    print(f"Équité J1 vs J2       : J1 = {p1_rate:.1f}% | J2 (avec Jeton +1M) = {100.0 - p1_rate:.1f}%")
    print(f"Efficience du Mana    : {avg_mana_eff:.1f}% du Mana converti en actions")
    print(f"Poids cartes 1-5 Mana : {avg_low_share:.1f}% des cartes jouées en match")
    print("-" * 78)
    print("MATRICE DES TAUX DE VICTOIRE J1 (%) [Ligne = J1 vs Colonne = J2] :")
    header = f"{'J1 \\ J2':<16}" + "".join(f"{a:>15}" for a in archetypes) + f"{'WINRATE GLOBAL':>16}"
    print(header)
    for a1 in archetypes:
        glob = 100.0 * overall_wins[a1] / overall_games[a1]
        row_str = f"{a1:<16}" + "".join(f"{matrix[a1][a2]:>14.1f}%" for a2 in archetypes) + f"{glob:>15.1f}%"
        print(row_str)
    print("=" * 78)

    if json_out:
        report = {
            "total_duels": total_duels,
            "avg_rounds": round(avg_rounds, 2),
            "p1_winrate_pct": round(p1_rate, 2),
            "mana_efficiency_pct": round(avg_mana_eff, 2),
            "cards_1_to_5_mana_played_pct": round(avg_low_share, 2),
            "global_winrates_pct": {
                a: round(100.0 * overall_wins[a] / overall_games[a], 2) for a in archetypes
            },
            "matchup_matrix_p1_pct": matrix,
        }
        with open(json_out, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        print(f"Rapport JSON exporté dans : {json_out}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Monte Carlo Balance Simulator — Noosphère Scientifique v2.0")
    parser.add_argument("--games", type=int, default=700, help="Nombre de duels par paire ordonnée (16 paires -> 11 200 duels par défaut)")
    parser.add_argument("--max-mana", type=int, default=10, help="Plafond de Mana (défaut: 10)")
    parser.add_argument("--draw", type=int, default=2, help="Cartes piochées par tour à partir du Tour 2 (défaut: 2)")
    parser.add_argument("--json", type=str, default="", help="Chemin optionnel d'export JSON")
    args = parser.parse_args()
    run_campaign(args.games, args.max_mana, args.draw, args.json or None)