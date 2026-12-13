// src/data/balanceOverrides.js
// Mis à jour automatiquement par scripts/rebalance_1m.mjs (1 000 000 matchs)

export const ENGINE_BALANCE_CONFIG = {
  "p1Round1Draw": 0,
  "p2Round1Draw": 1,
  "p2BalanceTokens": 2,
  "p2BonusHp": 2,
  "maxAuraAtkBonus": 2,
  "maxDiscount5Plus": 2
};

export const CARD_BALANCE_OVERRIDES = {
  "v2-dest-com-04": {
    "manaCost": 3,
    "hp": 3,
    "v2Effect": {
      "auraAllyAtk": 1,
      "selfDmg": 1
    }
  },
  "v2-dest-com-11": {
    "manaCost": 3,
    "hp": 4,
    "v2Effect": {
      "auraDiscount5Plus": 1,
      "eotDmgEnemyHero": 1,
      "selfDmg": 1
    }
  },
  "v2-dest-com-08": {
    "manaCost": 3,
    "hp": 4,
    "v2Effect": {
      "eotDrawIfDeath": true,
      "eotDmgEnemyHero": 1,
      "eotDmgSmallEnemies": 1
    }
  },
  "v2-dest-com-12": {
    "manaCost": 4,
    "hp": 4,
    "v2Effect": {
      "auraDiscount5Plus": 1,
      "draw": 1,
      "selfDmg": 1,
      "summonToken": [
        "Vigile Offshore",
        2,
        3,
        [
          "gardien"
        ]
      ]
    }
  },
  "v2-dest-sort-15": {
    "manaCost": 4,
    "v2Effect": {
      "draw": 2,
      "dmgEnemyHero": 2,
      "selfDmg": 1
    }
  },
  "des-boss-04": {
    "atk": 9
  },
  "des-boss-10": {
    "atk": 9
  },
  "des-boss-09": {
    "atk": 9
  },
  "aspect-alain": {
    "hp": 4,
    "atk": 4
  },
  "lhuillier-anne": {
    "hp": 5,
    "atk": 5
  },
  "clim-reg-jancovici": {
    "hp": 3
  },
  "des-095": {
    "atk": 6
  },
  "phys-des-01": {
    "atk": 6
  },
  "des-055": {
    "atk": 6
  },
  "trad-des-13": {
    "atk": 6
  },
  "v2-reg-com-08": {
    "hp": 3
  },
  "v2-water-dest-13": {
    "atk": 6,
    "hp": 5
  },
  "econ-des-15": {
    "atk": 6
  },
  "des-boss-02": {
    "atk": 8
  },
  "v2-novel_entities-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "v2-noosphere-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "v2-dest-quot-23": {
    "hp": 4
  },
  "des-035": {
    "atk": 6
  },
  "v2-dest-quot-09": {
    "hp": 3
  },
  "v2-land-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "des-015": {
    "atk": 6
  },
  "des-boss-07": {
    "atk": 8
  },
  "v2-biogeochem-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "v2-climate-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "v2-ozone-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "des-155": {
    "atk": 7
  },
  "v2-aerosols-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "v2-biosphere-dest-13": {
    "atk": 6,
    "hp": 6
  },
  "des-195": {
    "atk": 7
  },
  "econ-des-06": {
    "atk": 5
  }
};

export const LAST_1M_REPORT = {
  "date": "2026-12-13",
  "totalMatches": 1000000,
  "speedMatchesPerSec": 209161,
  "regWinRate": 51.06,
  "desWinRate": 48.94,
  "p1WinRate": 52.89,
  "p2WinRate": 47.11,
  "avgRounds": 9.88,
  "manaEfficiencyPct": 92,
  "lowCostPlayedPct": 86.3,
  "patchedCardsCount": 35,
  "matchupMatrix": {
    "reg-everyday-commons": {
      "dest-consumer-blitz": 60.9,
      "dest-techno-monopoly": 63.8,
      "dest-petro-leviathan": 39.6
    },
    "reg-thermo-audit": {
      "dest-consumer-blitz": 89.4,
      "dest-techno-monopoly": 63.1,
      "dest-petro-leviathan": 63.5
    },
    "reg-agro-elan": {
      "dest-consumer-blitz": 63.3,
      "dest-techno-monopoly": 36.2,
      "dest-petro-leviathan": 34.4
    }
  }
};

/**
 * Applique un override sur les stats de base (`baseStats`) de manière idempotente
 */
export function applyCardBalanceOverride(card, overrideMap = CARD_BALANCE_OVERRIDES) {
  if (!card || !card.id) return card;
  const baseStats = card.baseStats || {
    manaCost: card.manaCost,
    atk: card.atk,
    hp: card.hp,
    v2Effect: { ...(card.v2Effect || {}) }
  };

  const ov = overrideMap?.[card.id];
  if (!ov) {
    return { ...card, baseStats };
  }

  const nextCost = typeof ov.manaCost === 'number' ? ov.manaCost : baseStats.manaCost;
  const nextAtk = typeof ov.atk === 'number' ? ov.atk : baseStats.atk;
  const nextHp = typeof ov.hp === 'number' ? ov.hp : baseStats.hp;
  const nextEffect = ov.v2Effect ? { ...baseStats.v2Effect, ...ov.v2Effect } : { ...baseStats.v2Effect };

  return {
    ...card,
    baseStats,
    manaCost: nextCost,
    atk: nextAtk,
    hp: nextHp,
    power: card.v2Type === 'spell' ? 0 : Math.max(1, nextAtk + nextHp),
    v2Effect: nextEffect
  };
}