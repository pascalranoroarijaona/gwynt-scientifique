// src/components/OfficialRulebook.jsx
import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Layers,
  Swords,
  Shield,
  Sparkles,
  Scale,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Search,
  Atom,
  Flame
} from 'lucide-react';
import { ALL_V2_CARDS, V2_KEYWORDS_META } from '../data/v2CardAdapter';
import { SYMMETRIC_PAIRS_CARDS } from '../data/symmetricPairs';
import { ENGINE_BALANCE_CONFIG, LAST_1M_REPORT } from '../data/balanceOverrides';

/**
 * Spécification formelle & exhaustive ("Comprehensive Rules") de Noosphère Scientifique v2.0.
 * Chaque règle correspond exactement à la machine à états déterministe de `src/engine/duelEngine.js`.
 */
function buildRuleSections(lang, cfg, cardsCount) {
  const isEn = lang === 'en';
  const p2Tokens = cfg.p2BalanceTokens ?? 2;
  const p2BonusHp = cfg.p2BonusHp ?? 0;
  const p1T1Draw = cfg.p1Round1Draw ?? 0;
  const p2T1Draw = cfg.p2Round1Draw ?? 1;
  const maxAuraAtk = cfg.maxAuraAtkBonus ?? 2;
  const maxDisc5 = cfg.maxDiscount5Plus ?? 2;

  if (isEn) {
    return [
      {
        id: 'sec-1',
        code: '§1',
        title: '1. Formal Axioms & Deck Construction (30 Cards)',
        icon: Layers,
        clauses: [
          {
            ref: '1.1',
            heading: 'Zero-Sum Duel on a Finite Biosphere',
            body: 'A match pits two players against each other in a 1v1 deterministic turn-based state machine. Each player embodies a camp — The Regenerators (living systems, mutual aid, open science) or The Destroyers (consumerist satire, extractive monopolies, mega-machines).'
          },
          {
            ref: '1.2',
            heading: 'Strict 30-Card Deck Invariant',
            body: `Before a match begins, each player selects a constructed deck containing exactly 30 cards from the ${cardsCount}-card catalog. A deck with fewer or more than 30 cards is rejected by the validator.`
          },
          {
            ref: '1.3',
            heading: 'Faction Homogeneity',
            body: 'All 30 cards in a constructed deck must belong to the same faction (either 100% Regenerators or 100% Destroyers).'
          },
          {
            ref: '1.4',
            heading: 'Copy Limits by Rarity Tier',
            body: 'A deck may include at most 2 copies (MAX_COPIES_STANDARD = 2) of any Common, Rare, or Epic card, and at most 1 single copy (MAX_COPIES_LEGENDARY = 1) of any Legendary or Mythic (21) card.'
          },
          {
            ref: '1.5',
            heading: 'Recommended Mana Curve for +2 Mana/Turn',
            body: 'Optimal 30-card distribution: 1M (6), 2M (7), 3M (6), 4M (4), 5M (3), 6M (1), 7M (1), 8M (1), 9M (0), 10M (1) — i.e. 86.7% of cards costing between 1 and 5 Mana to sustain multi-card Daily Momentum turns.'
          }
        ]
      },
      {
        id: 'sec-2',
        code: '§2',
        title: '2. Board Topology & The 6 Spatial Zones',
        icon: Atom,
        clauses: [
          {
            ref: '2.1',
            heading: 'Hero / Biosphere Integrity (30 HP Cap)',
            body: `Player 1 starts at 30 / 30 HP. Player 2 starts at ${30 + p2BonusHp} / ${30 + p2BonusHp} HP. Healing effects can never raise a Hero above their starting maxHp. Unit Shield keywords do not apply to the Hero.`
          },
          {
            ref: '2.2',
            heading: 'Front Row (Max 6 Units)',
            body: 'Holds Citizen, Scientist, Machine, Boss, and Token Units. Every Unit has Attack (ATK ≥ 0) and Health (HP ≥ 1). When a player already controls 6 Units on their Front Row: (a) Unit cards in hand cannot be played, and (b) token-summoning sub-effects fizzle without summoning the token while the rest of the card still resolves.'
          },
          {
            ref: '2.3',
            heading: 'Commons Row — 2nd Line (Max 3 Permanents)',
            body: 'Holds cooperative Commons (Repair Café, CSA, Open-Source Lab...) or predatory Anti-Commons (Planned Obsolescence, Click Farm, Tax Haven...). A Common has 0 ATK, Durability (structure points ≥ 1), cannot attack, is immune to Unit-only AoE spells, and projects continuous Auras or End-of-Turn triggers. If 3 Commons are present, no new Common can be played until one expires or is destroyed.'
          },
          {
            ref: '2.4',
            heading: 'Hand (Max 9 Cards) & Overdraw Burn Rule',
            body: 'A player can hold at most 9 cards in hand. If a player draws a card from a non-empty Deck while already holding 9 cards, the drawn card is immediately burned to their Archives without entering the hand or triggering effects.'
          },
          {
            ref: '2.5',
            heading: 'Deck (Library) & Archives (Recyclable Discard)',
            body: 'The Deck holds remaining undrawn cards in hidden shuffled order. Resolved Spells, destroyed Units (HP ≤ 0), dismantled/expired Commons (Durability ≤ 0), and overdrawn cards go to Archives, where Recycle effects can retrieve them.'
          },
          {
            ref: '2.6',
            heading: 'Exile Zone (Removed from Game)',
            body: 'Cards hit by Exile effects are placed directly into the Exile Zone. Exiling bypasses Shield, does not count as a unit death (unitDiedThisTurn remains unchanged), and permanently prevents any Recycle retrieval.'
          }
        ]
      },
      {
        id: 'sec-3',
        code: '§3',
        title: '3. Initialization Protocol, P1/P2 Fairness & Mulligan',
        icon: Scale,
        clauses: [
          {
            ref: '3.1',
            heading: 'Initiative Coin-Flip & Opening Hands',
            body: 'At match start, a fair 50/50 draw designates Player 1 (P1, First Actor) and Player 2 (P2, Second Actor). Both 30-card decks are shuffled independently. P1 draws 4 opening cards; P2 draws 5 opening cards.'
          },
          {
            ref: '3.2',
            heading: 'Anti-Brick Stabilization & Voluntary Mulligan',
            body: 'Any card costing ≥ 6 Mana in the initial draw is automatically shuffled back and redrawn once. Additionally, during Round 1 before taking any action (playing a card, attacking, using a Balance Token, or ending turn), the human player may trigger 1 full-hand Mulligan redraw.'
          },
          {
            ref: '3.3',
            heading: 'Calibrated P2 Compensation (Balance Tokens & Turn-1 Draw)',
            body: `Because +2 Mana/turn gives P1 a cumulative tempo lead (2, 4, 6, 8, 10 vs 2, 4, 6, 8), compensation is strictly calibrated: (1) P1 draws ${p1T1Draw} cards on Round 1; (2) P2 draws ${p2T1Draw} card on Round 1; (3) P2 receives ${p2Tokens} Balance Tokens (+1 temporary Mana for the current turn, strictly limited to at most 1 Token activated per turn).`
          }
        ]
      },
      {
        id: 'sec-4',
        code: '§4',
        title: '4. Turn State Machine (3 Deterministic Phases)',
        icon: Sparkles,
        clauses: [
          {
            ref: '4.1',
            heading: 'Phase 1 — Energy Ramp (+2 Mana), Awakening & Draw',
            body: `At the start of a player's turn: (1) maxMana increases by +2 up to the cap of 10 (Turn 1 = 2, Turn 2 = 4, Turn 3 = 6, Turn 4 = 8, Turn 5+ = 10) and mana refills to maxMana (unspent Mana never carries over); (2) turn flags reset (playedLowCostThisTurn = false, unitDiedThisTurn = false, usedTokenThisTurn = false); (3) all friendly Front Row units awaken (ready = true, canAttackHero = true, attacksLeft = 1); (4) active player draws (${p1T1Draw} for P1 on Round 1, ${p2T1Draw} for P2 on Round 1, and 2 cards per turn from Round 2 onward). State-based win/loss/draw check runs immediately.`
          },
          {
            ref: '4.2',
            heading: 'Thermodynamic Fatigue (Quadratic Empty-Deck Penalty)',
            body: 'Whenever a player must draw 1 card while their Deck has 0 cards, their personal Fatigue counter increments by +1 (1, 2, 3, 4...) and deals that exact damage directly to their Hero. Because players draw 2 cards/turn from Round 2, consecutive empty-deck turns deal 1+2 = 3, then 3+4 = 7, then 5+6 = 11 damage!'
          },
          {
            ref: '4.3',
            heading: 'Phase 2 — Main Action Loop (Free Interleaving)',
            body: 'While matchWinner is null, the active player may freely interleave in any order: activating at most one Balance Token (+1 Mana), playing playable Units/Commons/Spells from hand, and declaring attacks with ready Units (🟢).'
          },
          {
            ref: '4.4',
            heading: 'Phase 3 — End-of-Turn Triggers & Common Durability Decay (-1)',
            body: 'When the active player ends their turn, every friendly permanent resolves its End-of-Turn (eot*) effects in board order (Front Row left-to-right, then Commons Row left-to-right). Immediately AFTER resolving its End-of-Turn effect, each friendly Common loses -1 Durability (hp -= 1); if Durability hits 0, it moves to Archives. Thus a Durability-4 Common triggers 4 times unless sabotaged or exiled earlier. After state-based victory checks, if P2 just finished their turn, Round increments by +1.'
          }
        ]
      },
      {
        id: 'sec-5',
        code: '§5',
        title: '5. Exact Card Resolution Stack (14 Micro-Steps)',
        icon: BookOpen,
        clauses: [
          {
            ref: '5.1',
            heading: 'Effective Mana Cost Formula & Discount Cap',
            body: `Cards with base cost < 5 always cost their printed Mana. Cards with base cost ≥ 5 apply friendly Common discounts (auraDiscount5Plus), capped at -${maxDisc5} Mana total and floored at 1 Mana: Cost_eff = max(1, baseCost - min(${maxDisc5}, sum(auraDiscount5Plus))).`
          },
          {
            ref: '5.2',
            heading: 'Atomic 14-Step Execution Order of playCardFromHand()',
            body: 'When a card is played, its effects resolve atomically in this exact sequence before checking victory conditions:\n' +
              '1) Snapshot wasElanReady = playedLowCostThisTurn (a 1–2M card never self-triggers its own Momentum!).\n' +
              '2) Remove card from Hand, deduct Cost_eff Mana; if base manaCost ≤ 2, set playedLowCostThisTurn = true.\n' +
              '3) Place Entity: Unit → Front Row (ready only if Rush, canAttackHero = false); Common → Commons Row; Spell → Archives.\n' +
              '4) Externality (selfDmg): active Hero loses X HP.\n' +
              '5) Heal Hero (healHero): active Hero heals +X HP up to maxHp.\n' +
              '6) Direct Burn (dmgEnemyHero): enemy Hero loses X HP.\n' +
              '7) Card Draw (draw): draw X cards sequentially (with Overdraw/Fatigue checks).\n' +
              '8) Exile (exileMode): move matching enemy Unit/Common directly to enemy Exile Zone.\n' +
              '9) Direct Unit Damage: singleTargetDmg, aoeEnemyUnits, or aoeAllUnits (enemy Front Row first, then friendly Front Row; Commons unaffected).\n' +
              '10) Team Buffs (buffAlliesAtk / buffAlliesHp): all friendly Front Row units (including a newly played unit) gain +X/+Y.\n' +
              '11) Recycle (recycleMaxCost): return highest-cost card ≤ X Mana from Archives to Hand (if Hand < 9, excluding the resolving spell).\n' +
              '12) Summon Token (summonToken): if Front Row < 6, spawn the token unit.\n' +
              '13) Daily Momentum & Iconic Signatures: if wasElanReady is true, resolve elan* bonuses; then resolve special (Marie Curie, Anne L’Huillier, John Nash).\n' +
              '14) State-Based Victory/Defeat/Draw Check (checkWinnerMut).'
          }
        ]
      },
      {
        id: 'sec-6',
        code: '§6',
        title: '6. Direct Combat, Guardian Priority & Sabotage',
        icon: Swords,
        clauses: [
          {
            ref: '6.1',
            heading: 'Effective Attack Formula & Aura Cap',
            body: `A Unit's combat power is ATK_eff = max(0, unit.atk + min(${maxAuraAtk}, sum(friendly Commons' auraAllyAtk))). A Unit with ATK_eff = 0 (e.g., 0/4 Courtyard Compost Bin without an ATK aura) cannot declare an attack.`
          },
          {
            ref: '6.2',
            heading: 'Summoning Preparation vs Rush (Urgence)',
            body: 'Newly summoned Units enter in preparation (💤, ready = false, canAttackHero = false). A Unit with Rush (Urgence) enters with ready = true and canAttackHero = false: on its deployment turn it may attack enemy Units or sabotage enemy Commons, NEVER the Enemy Hero (unless no Guardian blocks it on a subsequent turn).'
          },
          {
            ref: '6.3',
            heading: 'Absolute Guardian Provocation Rule',
            body: 'If the opponent controls at least 1 Unit with Guardian (Gardien) on their Front Row, ALL attacks declared by your Units MUST target an enemy Guardian. Enemy non-Guardian Units, enemy Commons, and the Enemy Hero are legally untargetable until every enemy Guardian is removed or exiled.'
          },
          {
            ref: '6.4',
            heading: 'Unit-vs-Unit Combat & First Strike (Initiative) Asymmetry',
            body: 'Initiative applies ONLY to the attacking unit: (a) If the Attacker has Initiative, it deals ATK_eff damage to the Defender FIRST. If that breaks a Shield, the Defender survives at full HP and retaliates for its ATK_eff; if that reduces Defender HP to ≤ 0, the Defender is destroyed immediately and deals ZERO retaliation damage! (b) If the Attacker lacks Initiative, both units deal their ATK_eff damage simultaneously (a Defender with Initiative does NOT strike first on defense).'
          },
          {
            ref: '6.5',
            heading: 'Sabotaging the Enemy Commons Row',
            body: 'When the opponent controls 0 Guardians on their Front Row, any ready Unit may target an enemy Common on the 2nd row. The Common loses Durability equal to ATK_eff(attacker). Because Commons have 0 ATK, the attacking Unit takes 0 retaliation damage.'
          }
        ]
      },
      {
        id: 'sec-7',
        code: '§7',
        title: '7. Complete Catalog of Keywords & Abilities',
        icon: Shield,
        clauses: [
          {
            ref: '7.1',
            heading: 'The 8 Core Tactical Keywords',
            body: '• ⚡ First Strike (Initiative): Strikes before defender retaliation when attacking a Unit.\n' +
              '• 🏃 Rush (Urgence): Can attack an enemy Unit or Common on the turn it enters play (cannot hit Enemy Hero on turn 1).\n' +
              '• 🛡️ Guardian (Gardien): Forces all enemy attacks to target friendly Guardians first; shields Hero and Commons Row.\n' +
              '• 💠 Shield (Bouclier): Completely absorbs the next instance of positive damage (> 0) from combat or spells, then breaks. Bypassed by Exile.\n' +
              '• 🌀 Exile (Retrait du jeu): Permanently removes target from the match (3 targeting modes: common_or_small [Common or Unit with ATK_eff ≤ 3], gardien_or_common [Guardian or Common], strongest [any Unit or Common]).\n' +
              '• ♻️ Recycle (Recyclage ≤ X): Retrieves highest-cost card costing ≤ X Mana from your Archives back to your Hand (if Hand < 9).\n' +
              '• 🌱 Daily Momentum (Élan Quotidien): Bonus effect triggered if you already played another card with base cost 1 or 2 Mana earlier this turn.\n' +
              '• ☢️ Externality (Externalité X): Over-curve power paid via immediate collateral damage (-X HP) to your own Hero.'
          },
          {
            ref: '7.2',
            heading: 'Commons Row Auras & End-of-Turn Engines',
            body: `• auraAllyAtk (+X ATK): Passive aura to friendly Units (capped at +${maxAuraAtk} total).\n` +
              `• auraDiscount5Plus (-X Mana): Reduces cost of base 5+ Mana cards in hand (capped at -${maxDisc5} Mana, min 1M).\n` +
              '• eotHealHero / eotHealUnits: Restores Hero HP or injured Unit HP at the end of your turn.\n' +
              '• eotDmgEnemyHero / eotDmgBothHeroes: Deals periodic entropy burn to enemy Hero or both Heroes at end of turn.\n' +
              '• eotDmgSmallEnemies: Deals X damage at end of turn to all enemy Units with base cost ≤ 2 Mana (e.g. Planned Obsolescence).\n' +
              '• eotSummonBot: Summons a 2/1 Viral Bot token at end of turn if Front Row < 6 (Click Farm).\n' +
              '• eotDrawIfDeath: Draws 1 card at end of turn if at least 1 Unit (friendly or enemy) died from damage this turn (Dopamine Algorithm).'
          },
          {
            ref: '7.3',
            heading: 'Legendary & Mythic (21) Signature Powers',
            body: '• John Nash — Solar Equilibrium (10M, 10/11 = 21, Mythic): Guardian, Shield. Restores +5 Hero HP and permanently caps the base ATK of all currently deployed enemy Units to at most 3.\n' +
              '• Trap of Moloch — Multipolar Dilemma (10M, 11/10 = 21, Mythic): Guardian, Shield. Deals 3 damage to all enemy Units and 3 damage to the enemy Hero.\n' +
              '• Alexandre Grothendieck (9M, 7/9): Guardian. Exiles the strongest enemy threat (Unit or Common), restores +2 HP, and draws 1 card.\n' +
              '• Marie Curie (8M, 6/8): First Strike, Shield. Deals 4 damage to the 2 enemy Units with highest effective ATK.\n' +
              '• Anne L’Huillier (7M, 6/6): First Strike. Deals 3 damage to the 2 enemy Units with highest effective ATK and draws 1 card.\n' +
              '• Alain Aspect (7M, 5/6): Shield. Summons a 3/3 Entangled Photon token with Shield.\n' +
              '• Sadi Carnot (5M, 4/5): First Strike. Exiles an enemy Common or Unit with ATK_eff ≤ 3.'
          }
        ]
      },
      {
        id: 'sec-8',
        code: '§8',
        title: '8. Victory, Defeat, Draw Conditions & Halting Proof',
        icon: CheckCircle2,
        clauses: [
          {
            ref: '8.1',
            heading: 'The 4 Atomic State-Based Checkpoints',
            body: 'Hero HP ≤ 0 is checked at 4 exact atomic boundaries: (1) after Start-of-Turn Draw/Fatigue; (2) after all 14 micro-steps of a played card finish; (3) after a Combat Attack resolves; (4) after all End-of-Turn triggers complete.'
          },
          {
            ref: '8.2',
            heading: 'Victory & Defeat',
            body: '• VICTORY (matchWinner = "player"): Opponent Hero HP ≤ 0 while your Hero HP > 0 at a checkpoint.\n' +
              '• DEFEAT (matchWinner = "ai"): Your Hero HP ≤ 0 while Opponent Hero HP > 0 at a checkpoint.'
          },
          {
            ref: '8.3',
            heading: 'Exact Simultaneous Draw Conditions (Match Nul)',
            body: 'A match ends in an official DRAW (matchWinner = "draw") whenever BOTH Heroes have HP ≤ 0 at the exact same checkpoint:\n' +
              '• Case A (Mutual Externality Burn): Playing a card with both selfDmg and dmgEnemyHero (e.g., Canal-Dumped E-Scooter, Open-Window AC, Patio Heater in July, Permafrost Methane Bomb) that drops both Heroes to ≤ 0 HP in the same card resolution.\n' +
              '• Case B (Fatigue + Lethal Burn): Playing a card that deals lethal dmgEnemyHero while also drawing from an empty Deck for lethal Fatigue damage to yourself.\n' +
              '• Case C (Symmetrical End-of-Turn Collapse): An eotDmgBothHeroes trigger (e.g., Offshored E-Waste Dump, Subsidized LNG Terminal) reducing both Heroes to ≤ 0 HP during the same End-of-Turn batch.'
          },
          {
            ref: '8.4',
            heading: 'Formal Termination Guarantee (Turing-Halting Theorem)',
            body: 'Every match provably terminates in a finite number of turns: each deck has 30 finite cards, Recycle only moves cards from Archives without refilling the Deck, players draw 2 cards/turn from Round 2 (emptying the 30-card deck by Round ~13 at the latest), healing per turn is bounded by a constant, whereas empty-deck Fatigue grows unboundedly as F(k) = k(k+1)/2 (reaching 120 cumulative unavoidable damage within 8 empty-deck turns).'
          }
        ]
      },
      {
        id: 'sec-9',
        code: '§9',
        title: '9. Multi-Core 1,000,000+ Match Balancing Pipeline',
        icon: BarChart3,
        clauses: [
          {
            ref: '9.1',
            heading: 'Offline Empirical Bayes Architecture (rebalance_1m.mjs)',
            body: `To keep printed A4 sheets and all browsers synchronized on a single canonical ruleset, card balancing runs offline across all CPU cores via Node worker_threads: 500,000 Championship matches (3×3 archetype matrix × P1/P2) + 500,000 Open-Meta matches (stratified 30-card deck sampling across all ${cardsCount} cards).`
          },
          {
            ref: '9.3',
            heading: 'Symmetric Pair Expansion Invariant (1 Regenerator ↔ 1 Destroyer)',
            body: `Every catalog addition via scripts/add_symmetric_card.py enforces 1-to-1 faction parity at identical Mana cost and card type (currently ${SYMMETRIC_PAIRS_CARDS.length} symmetric-pair cards, i.e. ${Math.floor(SYMMETRIC_PAIRS_CARDS.length / 2)} pairs), keeping Regenerators and Destroyers structurally balanced while targeting systemic locks rather than individuals.`
          },
          {
            ref: '9.2',
            heading: 'Bayesian Shrinkage & Mythic-21 Sanctuary',
            body: 'Each card is scored via Empirical Bayes winrate EB = (Wins + α·0.5) / (Samples + α) combining deck-inclusion winrate (45%) and on-board played winrate (55%). Outliers outside [45.2%, 54.8%] receive bounded ±1 HP/ATK coordinate-descent adjustments in src/data/balanceOverrides.js, while John Nash (10/11 = 21) and Trap of Moloch (11/10 = 21) are strictly sanctuary-locked at 21.'
          }
        ]
      }
    ];
  }

  // VERSION FRANÇAISE EXHAUSTIVE
  return [
    {
      id: 'sec-1',
      code: '§1',
      title: '1. Axiomes Formels & Construction de Deck (30 Cartes)',
      icon: Layers,
      clauses: [
        {
          ref: '1.1',
          heading: 'Duel Thermodynamique sur Biosphère Finie',
          body: 'Une partie oppose deux joueurs (1v1) dans un automate à états finis strictement déterministe (hors mélange aléatoire initial de la pioche). Chaque joueur incarne un camp : Les Régénérateurs (entraide citoyenne, Communs coopératifs, science ouverte) ou Les Destroyeurs (satire consumériste, monopoles, méga-machines extractives).'
        },
        {
          ref: '1.2',
          heading: 'Invariant Strict de Taille du Deck (30 Cartes)',
          body: `Avant le duel, chaque joueur engage un Deck contenant exactement 30 cartes choisies parmi le catalogue unifié de ${cardsCount} cartes. Tout deck comportant moins ou plus de 30 cartes est rejeté par le validateur formel (validateDeck30).`
        },
        {
          ref: '1.3',
          heading: 'Homogénéité de Faction',
          body: 'Les 30 cartes d’un deck construit doivent appartenir intégralement au même camp (100 % Régénérateurs ou 100 % Destroyeurs).'
        },
        {
          ref: '1.4',
          heading: 'Limites d’Exemplaires par Rareté',
          body: 'Un deck peut contenir au maximum 2 exemplaires d’une même carte Commune, Rare ou Épique (MAX_COPIES_STANDARD = 2), et au maximum 1 seul exemplaire par carte Légendaire ou Super-Rare Mythique 21 (MAX_COPIES_LEGENDARY = 1).'
        },
        {
          ref: '1.5',
          heading: 'Courbe de Mana Canonique (+2 Mana / Tour)',
          body: 'Distribution cible recommandée sur 30 cartes : 1M (6), 2M (7), 3M (6), 4M (4), 5M (3), 6M (1), 7M (1), 8M (1), 9M (0), 10M (1) — soit 86,7 % de cartes entre 1 et 5 Mana afin d’enchaîner 2 à 3 actions par tour et d’activer l’Élan Quotidien.'
        }
      ]
    },
    {
      id: 'sec-2',
      code: '§2',
      title: '2. Topologie du Plateau & Capacités des 6 Zones',
      icon: Atom,
      clauses: [
        {
          ref: '2.1',
          heading: 'Héros / Intégrité Biosphérique (Plafond 30 PV)',
          body: `Le Joueur 1 débute à 30 / 30 PV. Le Joueur 2 débute à ${30 + p2BonusHp} / ${30 + p2BonusHp} PV. Aucun effet de soin ne peut faire dépasser à un Héros son maxHp initial. Le mot-clé Bouclier ne s’applique qu’aux Unités, jamais au Héros.`
        },
        {
          ref: '2.2',
          heading: 'Ligne de Front (Maximum 6 Unités)',
          body: 'Accueille les Citoyens, Scientifiques, Machines, Boss et Jetons invoqués. Chaque Unité possède une Attaque (ATK ≥ 0) et des Points de Vie (PV ≥ 1). Lorsqu’un joueur contrôle déjà 6 Unités sur sa Ligne de Front : (a) il lui est interdit de jouer une carte Unité depuis sa main, et (b) tout sous-effet d’invocation de jeton (summonToken, Bot Viral) échoue sans invoquer le jeton, tandis que le reste de la carte se résout normalement.'
        },
        {
          ref: '2.3',
          heading: 'Ligne des Communs — 2e Ligne (Maximum 3 Permanents)',
          body: 'Accueille les infrastructures coopératives (Repair Café, AMAP, Open-Source Lab...) ou les Anti-Communs prédateurs (Obsolescence Programmée, Ferme à Clics, Paradis Fiscal...). Un Commun possède 0 ATK, une Durabilité (points de structure ≥ 1), ne peut jamais attaquer, n’est pas affecté par les Sorts de dégâts de zone réservés aux Unités (aoeEnemyUnits / aoeAllUnits), et projette une Aura continue ou un effet de Fin de Tour. Si les 3 emplacements sont occupés, aucun nouveau Commun ne peut être joué.'
        },
        {
          ref: '2.4',
          heading: 'Main (Maximum 9 Cartes) & Règle de Brûlure (Overdraw)',
          body: 'Un joueur ne peut jamais détenir plus de 9 cartes en main. S’il doit piocher une carte dans un Deck non vide alors que sa main contient déjà 9 cartes, la carte piochée est immédiatement brûlée et envoyée directement dans ses Archives sans passer par la main ni déclencher d’effet.'
        },
        {
          ref: '2.5',
          heading: 'Deck (Pioche) & Archives (Défausse Recyclable)',
          body: 'Le Deck contient les cartes restantes face cachée. Les Sorts résolus, les Unités détruites (PV ≤ 0), les Communs démantelés ou arrivés en fin de Durabilité (≤ 0) ainsi que les cartes brûlées par main pleine rejoignent les Archives, où la mécanique de Recyclage peut les récupérer.'
        },
        {
          ref: '2.6',
          heading: 'Zone d’Exil (Retrait Définitif du Jeu)',
          body: 'Une carte frappée par Exil est transférée directement dans la Zone d’Exil de son propriétaire. L’Exil ignore le Bouclier, ne déclenche PAS les effets liés à la mort d’une unité (unitDiedThisTurn reste inchangé) et rend la carte définitivement inaccessible au Recyclage pour toute la partie.'
        }
      ]
    },
    {
      id: 'sec-3',
      code: '§3',
      title: '3. Protocole d’Initialisation, Équité J1/J2 & Mulligan',
      icon: Scale,
      clauses: [
        {
          ref: '3.1',
          heading: 'Tirage d’Initiative (50/50) & Mains de Départ',
          body: 'Au lancement du duel, un tirage équiprobable désigne le Joueur 1 (J1, premier à jouer) et le Joueur 2 (J2). Les deux decks de 30 cartes sont mélangés. J1 pioche 4 cartes initiales (26 restantes dans son Deck) ; J2 pioche 5 cartes initiales (25 restantes).'
        },
        {
          ref: '3.2',
          heading: 'Stabilisation Anti-Brique & Mulligan Manuel (Tour 1)',
          body: 'Lors de la distribution initiale, toute carte coûtant ≥ 6 Mana est automatiquement remélangée une fois dans le Deck et remplacée pour éviter les mains mortes. En outre, durant le Round 1 et tant qu’il n’a effectué aucune action irréversible (jouer une carte, attaquer, activer un Jeton d’Équilibre ou finir son tour), le joueur humain peut déclencher 1 Mulligan complet de sa main.'
        },
        {
          ref: '3.3',
          heading: 'Compensation Calibrée du Joueur 2 (Jetons d’Équilibre & Pioche T1)',
          body: `Avec une rampe à +2 Mana/tour, J1 cumule 30 Mana sur les 5 premiers tours (2+4+6+8+10) avant que J2 n’atteigne son Tour 5. Pour garantir une équité J1/J2 à ~50,0 % : (1) J1 pioche ${p1T1Draw} carte à son Tour 1 ; (2) J2 pioche ${p2T1Draw} carte dès son Tour 1 ; (3) J2 reçoit ${p2Tokens} Jetons d’Équilibre (+1 Mana temporaire ce tour-ci), avec une contrainte stricte de 1 seul Jeton activable maximum par tour (débloquant deux paliers impairs, ex. 3 Mana au T1 puis 5 Mana au T2).`
        }
      ]
    },
    {
      id: 'sec-4',
      code: '§4',
      title: '4. Automate d’un Tour (Machine à États en 3 Phases)',
      icon: Sparkles,
      clauses: [
        {
          ref: '4.1',
          heading: 'Phase 1 — Énergie (+2 Mana), Réveil & Pioche Séquentielle',
          body: `Au début du tour du joueur actif : (1) son maxMana augmente de +2 jusqu’au plafond de 10 Mana (T1=2, T2=4, T3=6, T4=8, T5+=10) et son Mana courant est rechargé à maxMana (le Mana non dépensé du tour précédent est dissipé) ; (2) les compteurs de tour sont remis à zéro (playedLowCostThisTurn = false, unitDiedThisTurn = false, usedTokenThisTurn = false) ; (3) toutes ses Unités déjà présentes sur la Ligne de Front se réveillent (ready = true, canAttackHero = true, attacksLeft = 1) ; (4) le joueur pioche (${p1T1Draw} carte pour J1 au Round 1, ${p2T1Draw} carte pour J2 au Round 1, puis exactement 2 cartes par tour à partir du Round 2). Un contrôle de victoire/défaite/nul est exécuté immédiatement.`
        },
        {
          ref: '4.2',
          heading: 'Fatigue Thermodynamique (Croissance Quadratique Deck Vide)',
          body: 'Chaque fois qu’un joueur doit piocher 1 carte alors que son Deck est vide (0 carte), son compteur personnel de Fatigue augmente de +1 (1, puis 2, puis 3, puis 4...) et lui inflige immédiatement ce montant de dégâts. Comme on pioche 2 cartes par tour dès le Round 2, deux tours consécutifs à Deck vide infligent 1+2 = 3 dégâts au premier tour, puis 3+4 = 7 dégâts au suivant, puis 5+6 = 11 dégâts !'
        },
        {
          ref: '4.3',
          heading: 'Phase 2 — Boucle Principale & Combats en Ordre Libre',
          body: 'Tant qu’aucun vainqueur n’est déclaré, le joueur actif effectue dans l’ordre de son choix autant d’actions légales qu’il le souhaite : activer un Jeton d’Équilibre (max 1/tour), jouer des Unités/Communs/Sorts depuis sa main, et attaquer avec ses Unités prêtes (🟢). Il est donc permis d’attaquer, puis de jouer un geste à 1 Mana, puis de poser une carte avec Élan Quotidien, puis d’attaquer avec une nouvelle unité ayant Urgence.'
        },
        {
          ref: '4.4',
          heading: 'Phase 3 — Effets de Fin de Tour & Usure des Communs (-1 Durabilité)',
          body: 'Lorsque le joueur clique sur « Fin du Tour », tous ses permanents résolvent leurs effets de Fin de Tour (eot*) dans l’ordre strict : Ligne de Front (de gauche à droite) puis Ligne des Communs (de gauche à droite). Immédiatement APRÈS avoir déclenché son effet de fin de tour, chaque Commun du joueur actif subit -1 Durabilité d’usure naturelle ; si sa Durabilité tombe à 0, il part aux Archives. Un Commun de Durabilité 4 produit donc exactement 4 cycles d’effet s’il n’est ni saboté ni exilé. Après contrôle de victoire, si J2 vient d’achever son tour, le compteur de Round passe à Round + 1.'
        }
      ]
    },
    {
      id: 'sec-5',
      code: '§5',
      title: '5. Pile Exacte de Résolution d’une Carte (14 Micro-Étapes)',
      icon: BookOpen,
      clauses: [
        {
          ref: '5.1',
          heading: 'Formule du Coût Effectif en Mana & Plafond de Réduction',
          body: `Toute carte dont le coût de base est < 5 coûte toujours son coût imprimé. Toute carte dont le coût de base est ≥ 5 bénéficie des réductions de vos Communs (auraDiscount5Plus, ex. Open-Source Lab, Coopérative Solaire, Péage Privé), plafonnées à -${maxDisc5} Mana au total et sans jamais descendre sous 1 Mana : Coût_eff = max(1, Coût_base - min(${maxDisc5}, somme(auraDiscount5Plus))).`
        },
        {
          ref: '5.2',
          heading: 'Séquence Atomique des 14 Micro-Étapes de playCardFromHand()',
          body: 'Lorsqu’une carte est jouée, le moteur exécute intégralement ces 14 étapes dans cet ordre invariable avant de vérifier la fin de partie :\n' +
            '1) Capture de wasElanReady = playedLowCostThisTurn AVANT mise à jour (une carte à 1 ou 2 Mana ne déclenche jamais son propre Élan toute seule !).\n' +
            '2) Retrait de la carte de la Main, paiement de Coût_eff Mana ; si le coût de base est ≤ 2 Mana, playedLowCostThisTurn passe à true pour la suite du tour.\n' +
            '3) Placement spatial : Unité → Ligne de Front (ready = true uniquement si Urgence, canAttackHero = false) ; Commun → Ligne des Communs (son aura devient active immédiatement) ; Sort → Archives.\n' +
            '4) Externalité (selfDmg) : votre propre Héros perd X PV.\n' +
            '5) Soin Biosphérique (healHero) : votre Héros récupère +X PV (plafonné à maxHp).\n' +
            '6) Dégâts Directs Héros (dmgEnemyHero) : le Héros adverse perd X PV.\n' +
            '7) Pioche (draw) : pioche séquentielle de X carte(s) (avec test de Brûlure > 9 cartes ou de Fatigue si Deck vide).\n' +
            '8) Exil (exileMode) : retire de la partie la cible ennemie choisie (ou auto-ciblée) vers la Zone d’Exil adverse.\n' +
            '9) Dégâts aux Unités : singleTargetDmg (cible unique), aoeEnemyUnits (Front ennemi) ou aoeAllUnits (Front ennemi puis Front allié ; les Communs en 2e ligne ne sont pas touchés).\n' +
            '10) Bonus d’Équipe (buffAlliesAtk / buffAlliesHp) : toutes vos Unités présentes sur le Front (y compris l’unité qui vient d’entrer) gagnent +X ATK et/ou +Y PV & PV max.\n' +
            '11) Recyclage (recycleMaxCost) : récupère dans vos Archives la carte de coût le plus élevé ≤ X Mana (hors le sort lui-même) et l’ajoute à votre Main si Main < 9.\n' +
            '12) Invocation de Jeton (summonToken) : si votre Ligne de Front compte < 6 unités, crée le jeton d’unité.\n' +
            '13) Élan Quotidien & Pouvoirs Signatures : si wasElanReady valait true à l’étape 1, applique les bonus elan* ; puis exécute le pouvoir special éventuel (Marie Curie, Anne L’Huillier, John Nash).\n' +
            '14) Contrôle Atomique de Fin de Partie (checkWinnerMut).'
        }
      ]
    },
    {
      id: 'sec-6',
      code: '§6',
      title: '6. Combat Direct, Priorité des Gardiens & Sabotage',
      icon: Swords,
      clauses: [
        {
          ref: '6.1',
          heading: 'Formule d’Attaque Effective & Plafond d’Aura (+2 ATK)',
          body: `La puissance de frappe d’une Unité vaut ATK_eff = max(0, unité.atk + min(${maxAuraAtk}, somme(auraAllyAtk de vos Communs))). Une Unité dont l’ATK_eff vaut 0 (ex. Composteur 0/4 sans aura offensive) ne peut pas déclarer d’attaque, mais inflige 0 en riposte lorsqu’elle défend.`
        },
        {
          ref: '6.2',
          heading: 'Préparation d’Invocation (💤) vs Urgence (🏃)',
          body: 'Toute Unité invoquée arrive en préparation (💤, ready = false, canAttackHero = false) jusqu’au début de votre prochain tour. Exception : une Unité dotée d’Urgence arrive avec ready = true mais conserve canAttackHero = false — dès son tour d’arrivée, elle peut attaquer une Unité adverse ou saboter un Commun adverse, mais JAMAIS frapper directement le Héros adverse.'
        },
        {
          ref: '6.3',
          heading: 'Loi de Provocation Absolue des Gardiens (🛡️)',
          body: 'Dès qu’au moins une Unité adverse sur la Ligne de Front possède le mot-clé Gardien, TOUTES vos attaques doivent obligatoirement cibler un Gardien adverse. Tant que ce verrou n’est pas détruit ou exilé, le Héros adverse, les Communs adverses et les autres Unités adverses non-Gardiens sont intouchables au combat.'
        },
        {
          ref: '6.4',
          heading: 'Résolution des Combats d’Unités & Asymétrie de l’Initiative (⚡)',
          body: 'Le mot-clé Initiative s’applique EXCLUSIVEMENT lorsque l’unité est ATTAQUANTE :\n' +
            '• Cas A — L’Attaquant possède Initiative : il inflige ses dégâts ATK_eff au Défenseur EN PREMIER. Si le Défenseur est détruit (PV ≤ 0), il va aux Archives et n’inflige AUCUNE riposte (0 dégât subi par l’Attaquant !). En revanche, si le Défenseur survit (PV > 0 ou absorption par un Bouclier), le Défenseur riposte ensuite avec son ATK_eff.\n' +
            '• Cas B — L’Attaquant ne possède pas Initiative : les deux unités s’infligent simultanément leurs ATK_eff respectives (une unité ayant Initiative qui subit une attaque ne frappe PAS en premier en défense).'
        },
        {
          ref: '6.5',
          heading: 'Sabotage Physique de la Ligne des Communs Adverse (🏛️)',
          body: 'Lorsqu’aucun Gardien ne protège la Ligne de Front adverse, n’importe laquelle de vos Unités prêtes (y compris avec Urgence dès son arrivée) peut attaquer directement un Commun adverse en 2e ligne. Le Commun perd autant de points de Durabilité que l’ATK_eff de l’attaquant, et l’attaquant ne subit aucune riposte (0 ATK).'
        }
      ]
    },
    {
      id: 'sec-7',
      code: '§7',
      title: '7. Référentiel Exhaustif des Mots-Clés & Capacités',
      icon: Shield,
      clauses: [
        {
          ref: '7.1',
          heading: 'Les 8 Mots-Clés Tactiques Officiels',
          body: '• ⚡ Initiative : Lorsqu’elle attaque une Unité, inflige ses dégâts avant la riposte ; si le défenseur meurt, aucune riposte n’est subie.\n' +
            '• 🏃 Urgence : Peut attaquer une Unité ou un Commun adverse dès le tour où elle est invoquée (ne peut pas cibler le Héros adverse à son 1er tour).\n' +
            '• 🛡️ Gardien : Bloque l’accès à votre Héros, à vos autres Unités et à votre Ligne des Communs en forçant les attaques ennemies sur lui.\n' +
            '• 💠 Bouclier : Annule intégralement la première source de dégâts strictement positifs (> 0) subie (combat, sort ciblé ou AoE), puis le Bouclier disparaît. Contourné par l’Exil.\n' +
            '• 🌀 Exil (Retrait du jeu) : Retire définitivement la cible de la partie sans déclencher de mort ni passer par les Archives. Trois modes précis : common_or_small (un Commun adverse OU une Unité adverse ayant ATK_eff ≤ 3), gardien_or_common (un Gardien adverse OU un Commun adverse), strongest (n’importe quelle Unité ou Commun adverse).\n' +
            '• ♻️ Recyclage (≤ X) : Renvoie de vos Archives vers votre Main (si Main < 9) la carte de coût le plus élevé coûtant au plus X Mana.\n' +
            '• 🌱 Élan Quotidien : Déclenche un effet bonus si vous avez déjà joué au moins une AUTRE carte de coût de base 1 ou 2 Mana plus tôt durant ce même tour.\n' +
            '• ☢️ Externalité (X) : Confère des statistiques ou une pioche au-dessus de la courbe en échange de X dégâts immédiats infligés à votre propre Héros.'
        },
        {
          ref: '7.2',
          heading: 'Catalogue Complet des Auras & Moteurs de Fin de Tour (Communs & Unités)',
          body: `• auraAllyAtk (+X ATK) : Aura passive augmentant l’ATK de vos Unités (cumul plafonné à +${maxAuraAtk} ATK).\n` +
            `• auraDiscount5Plus (-X Mana) : Aura réduisant le coût de vos cartes de coût de base ≥ 5 Mana en main (cumul plafonné à -${maxDisc5} Mana, minimum 1 Mana).\n` +
            '• eotHealHero (+X PV) / eotHealUnits (+X PV) : Soigne votre Héros ou toutes vos Unités blessées à la fin de votre tour.\n' +
            '• eotDmgEnemyHero (X) / eotDmgBothHeroes (X) : Inflige X dégât(s) au Héros ennemi (ou aux deux Héros simultanément) à la fin de votre tour.\n' +
            '• eotDmgSmallEnemies (X) : Inflige X dégât(s) en fin de tour à toutes les Unités ennemies dont le coût de base est ≤ 2 Mana (ex. Obsolescence Programmée, Cartel Logiciel).\n' +
            '• eotSummonBot : Invoque en fin de tour un Bot Viral 2/1 (1M) sur votre Ligne de Front s’il reste de la place (< 6).\n' +
            '• eotDrawIfDeath : Vous fait piocher 1 carte en fin de tour si au moins une Unité (alliée OU adverse) est morte de dégâts durant ce tour (un Exil ne compte pas comme une mort).'
        },
        {
          ref: '7.3',
          heading: 'Pouvoirs Signatures des Légendes & Cartes Mythiques (21)',
          body: '• John Nash — L’Équilibre Solaire (10 Mana, 10 ATK / 11 PV = 21, Mythique) : Gardien, Bouclier. Restaure +5 PV à votre Héros et plafonne définitivement à 3 l’ATK de base de toutes les Unités ennemies présentes sur le Front (les auras de Communs ennemis continuent de s’ajouter par-dessus).\n' +
            '• Piège de Moloch — Dilemme Multipolaire (10 Mana, 11 ATK / 10 PV = 21, Mythique) : Gardien, Bouclier. Inflige 3 dégâts à toutes les Unités adverses et 3 dégâts au Héros ennemi.\n' +
            '• Alexandre Grothendieck (9 Mana, 7/9) : Gardien. Exile n’importe quelle menace adverse (la plus forte en ciblage auto), restaure +2 PV et pioche 1 carte.\n' +
            '• Marie Curie (8 Mana, 6/8) : Initiative, Bouclier. Inflige 4 dégâts aux 2 Unités ennemies ayant la plus haute ATK effective.\n' +
            '• Anne L’Huillier (7 Mana, 6/6) : Initiative. Inflige 3 dégâts aux 2 Unités ennemies ayant la plus haute ATK effective et pioche 1 carte.\n' +
            '• Alain Aspect (7 Mana, 5/6) : Bouclier. Invoque un Photon Intriqué 3/3 avec Bouclier.\n' +
            '• Sadi Carnot & Jean-Marc Jancovici (5 Mana, 4/5) : Initiative. Exilent un Anti-Commun ou une Unité adverse ayant ATK_eff ≤ 3.'
        }
      ]
    },
    {
      id: 'sec-8',
      code: '§8',
      title: '8. Conditions de Victoire, Défaite, Match Nul & Terminaison',
      icon: CheckCircle2,
      clauses: [
        {
          ref: '8.1',
          heading: 'Les 4 Points de Contrôle d’État Atomiques (checkWinnerMut)',
          body: 'Le franchissement du seuil ≤ 0 PV n’est jamais évalué au milieu de la résolution d’une carte, mais exactement à 4 bornes atomiques : (1) juste après la Pioche / Fatigue de début de tour ; (2) après la 14e micro-étape d’une carte jouée ; (3) après la résolution complète d’une attaque de combat ; (4) après la résolution complète de tous les effets de Fin de Tour.'
        },
        {
          ref: '8.2',
          heading: 'Condition de Victoire & Condition de Défaite',
          body: '• VICTOIRE (matchWinner = "player") : À un point de contrôle, les PV du Héros adverse sont ≤ 0 tandis que vos PV sont strictement > 0.\n' +
            '• DÉFAITE (matchWinner = "ai") : À un point de contrôle, vos PV sont ≤ 0 tandis que les PV du Héros adverse sont strictement > 0.'
        },
        {
          ref: '8.3',
          heading: 'Conditions Exactes de Match Nul (Égalité Thermodynamique Simultanée)',
          body: 'Une partie se conclut par un MATCH NUL officiel (matchWinner = "draw") dès que les DEUX Héros présentent simultanément des PV ≤ 0 au même point de contrôle atomique. Trois situations concrètes produisent un Match Nul :\n' +
            '• Cas A — Choc d’Externalité Mutuel : Jouer une carte infligeant à la fois selfDmg (Externalité) et dmgEnemyHero (ex. Trottinette Jetée dans le Canal, Clim à Fond Fenêtre Ouverte, Brasero de Terrasse en Juillet, Bombe Méthane du Pergélisol) lorsque les deux joueurs sont à portée létale.\n' +
            '• Cas B — Létal Croisé par Fatigue : Jouer une carte infligeant des dégâts létaux au Héros ennemi (dmgEnemyHero) ET faisant piocher (draw) dans votre Deck vide, vous tuant par Fatigue durant la même résolution.\n' +
            '• Cas C — Effondrement Symétrique de Fin de Tour : Un effet périodique eotDmgBothHeroes (ex. Décharge Électronique Délocalisée, Terminal Méthanier Subventionné) faisant tomber les deux Héros à ≤ 0 PV lors de la même Phase 3. (Note : en simulation Monte-Carlo plafonnée à 22 rounds, une égalité exacte de PV restants au terme du Round 22 est également comptabilisée en Match Nul).'
        },
        {
          ref: '8.4',
          heading: 'Preuve Mathématique d’Arrêt (Propriété de Terminaison Finie)',
          body: 'Toute partie de Noosphère Scientifique v2.0 se termine en un nombre fini d’étapes (impossible de boucler à l’infini) : chaque Deck contient 30 cartes, le Recyclage puise dans les Archives sans jamais réalimenter le Deck, la pioche de 2 cartes/tour vide le Deck au plus tard au Round 13, le soin maximal par tour est borné par une constante finie, tandis que la Fatigue vide croît de façon quadratique F(k) = k(k+1)/2 (infligeant 120 dégâts cumulés inévitables en seulement 8 tours de pioche à vide).'
        }
      ]
    },
    {
      id: 'sec-9',
      code: '§9',
      title: '9. Protocole d’Équilibrage Multi-Cœurs (1 000 000+ Matchs)',
      icon: BarChart3,
      clauses: [
        {
          ref: '9.1',
          heading: 'Architecture Hors-Ligne Multi-Threads (scripts/rebalance_1m.mjs)',
          body: `Afin que tous les joueurs et toutes les planches A4 imprimées partagent exactement les mêmes statistiques canoniques, l’équilibrage est calculé hors-ligne sur l’ensemble des cœurs CPU via Node.js worker_threads : 500 000 duels Championnat (matrice 3×3 des 6 archétypes × J1/J2) + 500 000 duels Open-Meta (échantillonnage stratifié de decks de 30 cartes couvrant les ${cardsCount} cartes).`
        },
        {
          ref: '9.3',
          heading: 'Invariant d’Extension par Paires Symétriques (1 Régénérateur ↔ 1 Destroyeur)',
          body: `Toute extension du catalogue via scripts/add_symmetric_card.py génère simultanément une carte Régénérateur et son miroir systémique Destroyeur au même coût en Mana (actuellement ${SYMMETRIC_PAIRS_CARDS.length} cartes dans symmetricPairs.js, soit ${Math.floor(SYMMETRIC_PAIRS_CARDS.length / 2)} paires), puis synchronise automatiquement la documentation avant certification.`
        },
        {
          ref: '9.2',
          heading: 'Estimateur Bayésien Empirique & Sanctuarisation du 21',
          body: 'Chaque carte reçoit un score Bayésien empirique EB = (Victoires + α·0,5) / (Matchs + α) pondérant son taux de victoire en deck (45 %) et lorsqu’elle est effectivement jouée sur le plateau (55 %). Les cartes sortant du couloir [45,2 % ; 54,8 %] reçoivent un ajustement borné (±1 PV ou ATK) exporté dans src/data/balanceOverrides.js, tandis que John Nash (10/11 = 21) et Piège de Moloch (11/10 = 21) sont sanctuarisés à 21.'
        }
      ]
    }
  ];
}

export default function OfficialRulebook({
  cardsCount = ALL_V2_CARDS.length,
  lang = 'fr',
  onNavigateTab = null
}) {
  const isEn = lang === 'en';
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState('all');

  const sections = useMemo(
    () => buildRuleSections(lang, ENGINE_BALANCE_CONFIG, cardsCount),
    [lang, cardsCount]
  );

  const filteredSections = useMemo(() => {
    const norm = (s) =>
      String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const q = norm(searchQuery.trim());

    return sections
      .filter((sec) => activeSectionId === 'all' || sec.id === activeSectionId)
      .map((sec) => {
        if (!q) return sec;
        const matchingClauses = sec.clauses.filter((cl) =>
          norm(`${sec.title} ${cl.ref} ${cl.heading} ${cl.body}`).includes(q)
        );
        return { ...sec, clauses: matchingClauses };
      })
      .filter((sec) => sec.clauses.length > 0);
  }, [sections, activeSectionId, searchQuery]);

  const totalClausesCount = useMemo(
    () => sections.reduce((acc, s) => acc + s.clauses.length, 0),
    [sections]
  );

  return (
    <main className="no-print max-w-6xl mx-auto px-4 py-7 space-y-6">
      {/* EN-TÊTE DU CODEX FORMEL */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/35 p-6 sm:p-7 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              {isEn
                ? `Comprehensive Rules Specification v2.0 • ${totalClausesCount} Formal Clauses • ${cardsCount} Cards`
                : `Codex des Règles Intégrales v2.0 • ${totalClausesCount} Articles Formels • ${cardsCount} Cartes`}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
              {isEn
                ? 'Scientific Noosphere — Complete State-Machine Rulebook'
                : 'Noosphère Scientifique — Spécification Complète du Moteur'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {isEn
                ? 'End-to-end deterministic specification: 30-card deck invariants, turn automaton, 14-step resolution stack, combat & sabotage priorities, keywords, and exact Victory / Defeat / Draw conditions.'
                : 'Référentiel déterministe de bout en bout : invariants de deck (30 cartes), automate des tours, pile de résolution en 14 micro-étapes, priorités de combat, pouvoirs et conditions exactes de Victoire, Défaite et Match Nul.'}
            </p>
          </div>

          {onNavigateTab && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateTab('deckbuilder')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-400/50 text-emerald-200 font-bold text-xs uppercase cursor-pointer"
              >
                {isEn ? 'Deck Builder (30)' : 'Deck 30'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('demo')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-bold text-xs uppercase cursor-pointer"
              >
                {isEn ? 'Monte-Carlo Lab' : 'Labo Monte-Carlo'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('duel')}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs uppercase cursor-pointer"
              >
                {isEn ? 'Play Duel →' : 'Lancer un Duel →'}
              </button>
            </div>
          )}
        </div>

        {/* TABLEAU SYNTHÉTIQUE DES CONSTANTES DU MOTEUR ACTIF */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {[
            {
              k: isEn ? 'Deck / Hand Max' : 'Deck / Main Max',
              v: '30 / 9',
              sub: isEn ? 'Overdraw → Archives' : '10e carte → brûlée',
              c: 'text-amber-300 border-amber-500/30'
            },
            {
              k: isEn ? 'Hero Integrity' : 'Intégrité Héros',
              v: `30 PV${(ENGINE_BALANCE_CONFIG.p2BonusHp || 0) > 0 ? ` (+${ENGINE_BALANCE_CONFIG.p2BonusHp} J2)` : ''}`,
              sub: isEn ? 'Simultaneous ≤0 = Draw' : '≤0 simultané = Nul',
              c: 'text-emerald-300 border-emerald-500/30'
            },
            {
              k: isEn ? 'Mana Ramp' : 'Rampe de Mana',
              v: '+2 / tour',
              sub: '2 → 4 → 6 → 8 → 10',
              c: 'text-sky-300 border-sky-500/30'
            },
            {
              k: isEn ? 'Draw Flux' : 'Flux de Pioche',
              v: isEn ? '2 / turn (R2+)' : '2 / tour (T2+)',
              sub: `T1 : J1=${ENGINE_BALANCE_CONFIG.p1Round1Draw ?? 0} | J2=${ENGINE_BALANCE_CONFIG.p2Round1Draw ?? 1}`,
              c: 'text-cyan-300 border-cyan-500/30'
            },
            {
              k: isEn ? 'P2 Balance Tokens' : 'Jetons Équilibre J2',
              v: `${ENGINE_BALANCE_CONFIG.p2BalanceTokens ?? 2} × (+1M)`,
              sub: isEn ? 'Max 1 used / turn' : 'Max 1 activé / tour',
              c: 'text-purple-300 border-purple-500/30'
            },
            {
              k: isEn ? 'Board Capacity' : 'Capacité Plateau',
              v: '6 Front + 3 Com.',
              sub: `Caps: +${ENGINE_BALANCE_CONFIG.maxAuraAtkBonus ?? 2} ATK / -${ENGINE_BALANCE_CONFIG.maxDiscount5Plus ?? 2}M`,
              c: 'text-teal-300 border-teal-500/30'
            }
          ].map((item) => (
            <div key={item.k} className={`rounded-xl bg-slate-950/90 border ${item.c} p-2.5`}>
              <span className="text-[10px] text-slate-400 block">{item.k}</span>
              <strong className="text-sm font-black block mt-0.5">{item.v}</strong>
              <span className="text-[10px] text-slate-400 block mt-0.5">{item.sub}</span>
            </div>
          ))}
        </div>

        {LAST_1M_REPORT && (
          <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 px-3.5 py-2 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              ✓ {isEn ? 'Certified on' : 'Équilibre certifié sur'}{' '}
              <strong>{LAST_1M_REPORT.totalMatches?.toLocaleString('fr-FR')}</strong>{' '}
              {isEn ? 'simulated matches' : 'matchs simulés'} ({LAST_1M_REPORT.date}) — 🌱{' '}
              <strong>{LAST_1M_REPORT.regWinRate}%</strong> vs 🔥 <strong>{LAST_1M_REPORT.desWinRate}%</strong> | J1{' '}
              <strong>{LAST_1M_REPORT.p1WinRate}%</strong> vs J2 <strong>{LAST_1M_REPORT.p2WinRate}%</strong>
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              {LAST_1M_REPORT.avgRounds} {isEn ? 'turns avg.' : 'tours moy.'}
            </span>
          </div>
        )}

        {/* BARRE DE NAVIGATION PAR CHAPITRE (§1–§9) + RECHERCHE INSTANTANÉE */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSectionId('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                activeSectionId === 'all'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              {isEn ? 'All (§1–§9)' : 'Tout (§1–§9)'}
            </button>
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSectionId(sec.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  activeSectionId === sec.id
                    ? 'bg-amber-500/25 text-amber-200 border-amber-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {sec.code}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search Initiative, Exile, Draw, Nash, Fatigue...'
                  : 'Chercher Initiative, Exil, Match Nul, Fatigue, Nash...'
              }
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-xl pl-8 pr-7 py-1.5 text-xs text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CARTES MÉMO VISUELLES DES 8 MOTS-CLÉS */}
      {activeSectionId === 'all' && !searchQuery && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {Object.entries(V2_KEYWORDS_META).map(([kw, meta]) => (
            <div key={kw} className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1 shadow">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold border ${meta.color}`}>
                  {meta.icon} {isEn ? meta.en : meta.fr}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{kw}</span>
              </div>
              <p className="text-slate-300 leading-relaxed pt-1">
                {isEn ? meta.descEn : meta.descFr}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* CORPS DES ARTICLES NUMÉROTÉS (§1.1 À §9.2) */}
      {filteredSections.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center space-y-3">
          <AlertTriangle className="w-6 h-6 text-amber-400 mx-auto" />
          <p className="text-sm text-slate-300">
            {isEn ? 'No rule clause matches your search.' : 'Aucun article de règle ne correspond à cette recherche.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveSectionId('all');
            }}
            className="px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
          >
            {isEn ? 'Show all rules' : 'Réafficher tout le Codex'}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSections.map((sec) => {
            const SecIcon = sec.icon || BookOpen;
            return (
              <section
                key={sec.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                    <SecIcon className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-amber-200">
                    {sec.title}
                  </h3>
                </div>

                <div className="space-y-3">
                  {sec.clauses.map((cl) => (
                    <article
                      key={cl.ref}
                      className="rounded-xl bg-slate-950/85 border border-slate-800/90 p-3.5 sm:p-4 space-y-1.5"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 font-mono text-[11px] font-extrabold text-amber-300 shrink-0">
                          Art. {cl.ref}
                        </span>
                        <h4 className="font-bold text-sm text-white">{cl.heading}</h4>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed whitespace-pre-line pl-0.5">
                        {cl.body}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}