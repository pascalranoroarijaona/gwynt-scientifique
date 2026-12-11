// generate-cards.mjs
import fs from 'fs';

const csvText = fs.readFileSync('./cards-master.csv', 'utf-8');

// Simple CSV parser supporting quoted strings with commas
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else current += char;
    }
    values.push(current.trim());
    return Object.fromEntries(headers.map((h, idx) => [h, values[idx] || '']));
  });
}

const rows = parseCSV(csvText);

const cardsArray = rows.map((r) => ({
  id: r.id,
  faction: r.faction || 'regenerators',
  cardType: r.cardType || 'scientist',
  rarity: r.rarity || 'common',
  manaCost: Number(r.manaCost) || 2,
  name: r.name_fr,
  years: r.years_fr,
  discipline: r.discipline_fr,
  distinction: r.distinction,
  row: r.row,
  power: r.row === 'planetary_boundary' ? 0 : Number(r.power) || 5,
  mechanic: r.mechanic || 'none',
  abilityName: r.abilityName_fr,
  abilityEffect: r.abilityEffect_fr,
  planetaryWarning: r.warning_fr,
  quote: r.quote_fr,
  holoStyle: r.holoStyle || 'emerald-earth',
  emblem: r.emblem || 'biosphere',
  isCustom: false
}));

const enTranslations = {};
rows.forEach((r) => {
  enTranslations[r.id] = {
    name: r.name_en,
    years: r.years_en,
    discipline: r.discipline_en,
    abilityName: r.abilityName_en,
    abilityEffect: r.abilityEffect_en,
    planetaryWarning: r.warning_en,
    quote: r.quote_en
  };
});

// 1. Write src/data/generatedCards.js
fs.writeFileSync(
  './src/data/generatedCards.js',
  `// AUTO-GENERATED FROM cards-master.csv — DO NOT EDIT MANUALLY\nexport const GENERATED_CARDS = ${JSON.stringify(cardsArray, null, 2)};\n`
);

// 2. Write src/data/generatedTranslationsEn.js
fs.writeFileSync(
  './src/data/generatedTranslationsEn.js',
  `// AUTO-GENERATED ENGLISH TRANSLATIONS\nexport const GENERATED_TRANSLATIONS_EN = ${JSON.stringify(enTranslations, null, 2)};\n`
);

console.log(`✅ Generated ${cardsArray.length} bilingual cards!`);