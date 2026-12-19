// src/components/ScientificArtwork.jsx
import React, { useId } from 'react';

function resolveEverydayScene(card) {
  if (!card || card.expansion !== 'v2_everyday_commons_380') return null;
  const txt = `${card.id || ''} ${card.name || ''} ${card.v2Domain || ''}`.toLowerCase();

  if (card.faction === 'destroyers') {
    if (/(drone|stylo|gadget|usb|fashion|dosette|jouet|gobelet|sachet)/.test(txt)) return 'drone_gadget';
    if (/(suv|tondeuse|souffleur|4x4|vol |avion|berline|moteur|embouteillage|camion|quad|jet-ski)/.test(txt)) return 'suv_traffic';
    if (/(scroll|clic|bot|algo|fake|deepfake|écran|néon|abonnement|paywall|gpu|plateforme|matrice)/.test(txt)) return 'clickfarm_screen';
    return 'factory_oil';
  }

  if (/(vélo|bricol|soudeur|fer à souder|repair|outil|coutur|frigo|linux|pompe à chaleur)/.test(txt)) return 'bike_repair';
  if (/(eau|pluie|berges|mare|fontaine|lagunage|océan|corail|algue|posidonie|ostréi|voilier)/.test(txt)) return 'water_ocean';
  if (card.v2Type === 'common' || /(boîte à livres|amap|coopérative|tiers-lieu|cantine|assemblée|bibliothèque|open-source|archive|université)/.test(txt)) {
    return 'coop_commons';
  }
  return 'tree_garden';
}

export default function ScientificArtwork({
  emblem = 'radium',
  holoStyle = 'gold-nobel',
  customImage = '',
  card = null
}) {
  const uid = useId();

  if (customImage) {
    const isPortraitUnit =
      card &&
      card.faction !== 'destroyers' &&
      (card.v2Type === 'unit' || card.cardType === 'scientist');
    const objPos = card?.imagePosition || (isPortraitUnit ? '50% 28%' : '50% 50%');

    return (
      <div className="w-full h-full relative overflow-hidden bg-slate-950 flex items-center justify-center">
        <img
          src={customImage}
          alt={card?.name || 'Illustration scientifique'}
          style={{ objectPosition: objPos }}
          className="w-full h-full object-cover opacity-92"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/20 pointer-events-none" />
      </div>
    );
  }

  const palette = {
    'gold-nobel': { primary: '#fbbf24', secondary: '#f59e0b', glow: 'rgba(251, 191, 36, 0.26)', bg1: '#1c1507', bg2: '#0f172a' },
    'prism-fields': { primary: '#38bdf8', secondary: '#c084fc', glow: 'rgba(56, 189, 248, 0.26)', bg1: '#0b1528', bg2: '#1e1030' },
    'emerald-earth': { primary: '#34d399', secondary: '#a3e635', glow: 'rgba(52, 211, 153, 0.26)', bg1: '#062019', bg2: '#0f172a' },
    'crimson-crisis': { primary: '#fb7185', secondary: '#f97316', glow: 'rgba(251, 113, 133, 0.28)', bg1: '#280911', bg2: '#170d0a' }
  }[holoStyle] || { primary: '#fbbf24', secondary: '#38bdf8', glow: 'rgba(251,191,36,0.2)', bg1: '#0f172a', bg2: '#020617' };

  const scene = resolveEverydayScene(card);
  const gradId = `grad-${scene || emblem}-${holoStyle}-${uid}`;

  return (
    <svg viewBox="0 0 240 145" className="w-full h-full select-none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor={palette.glow} />
          <stop offset="60%" stopColor={palette.bg1} />
          <stop offset="100%" stopColor={palette.bg2} />
        </radialGradient>
      </defs>

      <rect width="240" height="145" fill={`url(#${gradId})`} />
      <circle cx="120" cy="72" r="62" fill="none" stroke={palette.primary} strokeOpacity="0.16" strokeDasharray="3 4" />
      <circle cx="120" cy="72" r="50" fill="none" stroke={palette.secondary} strokeOpacity="0.2" strokeWidth="0.75" />
      <line x1="12" y1="72" x2="228" y2="72" stroke={palette.primary} strokeOpacity="0.1" />
      <line x1="120" y1="8" x2="120" y2="137" stroke={palette.primary} strokeOpacity="0.1" />

      {/* SCÈNES V2.0 DU QUOTIDIEN, COMMUNS & SATIRE */}
      {scene === 'tree_garden' && (
        <g transform="translate(120,76)" fill="none">
          <path d="M -52,32 Q 0,20 52,32" stroke={palette.secondary} strokeWidth="2" />
          <path d="M 0,26 L 0,-8" stroke={palette.primary} strokeWidth="4" strokeLinecap="round" />
          <path d="M 0,8 L -14,-4 M 0,2 L 15,-10" stroke={palette.primary} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="0" cy="-22" r="22" fill={palette.primary} fillOpacity="0.22" stroke={palette.primary} strokeWidth="2" />
          <circle cx="-16" cy="-12" r="14" fill={palette.secondary} fillOpacity="0.18" stroke={palette.secondary} strokeWidth="1.6" />
          <circle cx="16" cy="-12" r="14" fill={palette.secondary} fillOpacity="0.18" stroke={palette.secondary} strokeWidth="1.6" />
          <circle cx="-8" cy="-26" r="3" fill="#fb7185" />
          <circle cx="10" cy="-20" r="3" fill="#fb7185" />
          <circle cx="3" cy="-10" r="2.8" fill="#fbbf24" />
        </g>
      )}

      {scene === 'bike_repair' && (
        <g transform="translate(120,75)" fill="none">
          <circle cx="-28" cy="14" r="17" stroke={palette.primary} strokeWidth="2.2" />
          <circle cx="28" cy="14" r="17" stroke={palette.primary} strokeWidth="2.2" />
          <circle cx="-28" cy="14" r="3" fill={palette.secondary} />
          <circle cx="28" cy="14" r="3" fill={palette.secondary} />
          <path d="M -28,14 L -4,14 L 14,-8 L -14,-8 Z" stroke={palette.secondary} strokeWidth="2" strokeLinejoin="round" />
          <path d="M 14,-8 L 28,14 M 14,-8 L 10,-18 L 20,-18" stroke={palette.primary} strokeWidth="2" strokeLinecap="round" />
          <path d="M -14,-8 L -18,-16 L -8,-16" stroke={palette.primary} strokeWidth="2" strokeLinecap="round" />
          <path d="M -6,-28 L 6,-16" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {scene === 'coop_commons' && (
        <g transform="translate(120,74)" fill="none">
          <polygon points="0,-38 44,-12 -44,-12" stroke={palette.primary} strokeWidth="2.2" fill={palette.primary} fillOpacity="0.16" />
          <rect x="-34" y="-12" width="68" height="40" rx="3" stroke={palette.secondary} strokeWidth="1.8" />
          <line x1="-18" y1="-12" x2="-18" y2="28" stroke={palette.primary} strokeWidth="1.8" />
          <line x1="18" y1="-12" x2="18" y2="28" stroke={palette.primary} strokeWidth="1.8" />
          <rect x="-8" y="4" width="16" height="24" rx="2" stroke={palette.primary} strokeWidth="1.6" fill={palette.secondary} fillOpacity="0.2" />
          <circle cx="0" cy="-23" r="5" fill={palette.secondary} />
        </g>
      )}

      {scene === 'water_ocean' && (
        <g transform="translate(120,72)" fill="none">
          <path d="M 0,-38 C 16,-16 22,-2 22,10 A 22,22 0 1 1 -22,10 C -22,-2 -16,-16 0,-38 Z" fill={palette.primary} fillOpacity="0.22" stroke={palette.primary} strokeWidth="2" />
          <path d="M -46,24 Q -24,14 0,24 T 46,24" stroke={palette.secondary} strokeWidth="2" />
          <path d="M -36,34 Q -18,26 0,34 T 36,34" stroke={palette.primary} strokeWidth="1.5" strokeOpacity="0.8" />
        </g>
      )}

      {scene === 'suv_traffic' && (
        <g transform="translate(120,76)" fill="none">
          <path d="M -42,14 L -42,-4 L -24,-6 L -14,-22 L 24,-22 L 36,-4 L 44,-2 L 44,14 Z" fill={palette.primary} fillOpacity="0.2" stroke={palette.primary} strokeWidth="2.2" />
          <circle cx="-24" cy="16" r="10" fill="#0f172a" stroke={palette.secondary} strokeWidth="2.4" />
          <circle cx="24" cy="16" r="10" fill="#0f172a" stroke={palette.secondary} strokeWidth="2.4" />
          <circle cx="-50" cy="-12" r="6" stroke={palette.secondary} strokeOpacity="0.7" strokeDasharray="2 2" />
          <circle cx="-58" cy="-22" r="9" stroke={palette.primary} strokeOpacity="0.55" strokeDasharray="3 2" />
        </g>
      )}

      {scene === 'drone_gadget' && (
        <g transform="translate(120,72)" fill="none">
          <line x1="-34" y1="-16" x2="34" y2="-16" stroke={palette.primary} strokeWidth="2.4" />
          <line x1="-38" y1="-24" x2="-18" y2="-24" stroke={palette.secondary} strokeWidth="2.2" />
          <line x1="18" y1="-24" x2="38" y2="-24" stroke={palette.secondary} strokeWidth="2.2" />
          <rect x="-14" y="-21" width="28" height="12" rx="4" fill={palette.primary} fillOpacity="0.25" stroke={palette.primary} strokeWidth="1.8" />
          <line x1="-6" y1="-9" x2="-10" y2="12" stroke={palette.secondary} strokeWidth="1.5" />
          <line x1="6" y1="-9" x2="10" y2="12" stroke={palette.secondary} strokeWidth="1.5" />
          <rect x="-16" y="12" width="32" height="18" rx="2" stroke={palette.secondary} strokeWidth="1.8" fill={palette.secondary} fillOpacity="0.15" />
        </g>
      )}

      {scene === 'clickfarm_screen' && (
        <g transform="translate(120,72)" fill="none">
          <rect x="-22" y="-36" width="44" height="72" rx="6" stroke={palette.primary} strokeWidth="2.2" fill={palette.primary} fillOpacity="0.12" />
          <line x1="-14" y1="-20" x2="14" y2="-20" stroke={palette.secondary} strokeWidth="2" />
          <line x1="-14" y1="-8" x2="8" y2="-8" stroke={palette.primary} strokeWidth="2" />
          <line x1="-14" y1="4" x2="14" y2="4" stroke={palette.secondary} strokeWidth="2" />
          <circle cx="0" cy="24" r="3.5" fill={palette.primary} />
          <circle cx="24" cy="-26" r="7" fill={palette.secondary} />
        </g>
      )}

      {scene === 'factory_oil' && (
        <g transform="translate(120,76)" fill="none">
          <rect x="-38" y="-4" width="76" height="32" stroke={palette.primary} strokeWidth="2" fill={palette.primary} fillOpacity="0.16" />
          <rect x="-28" y="-28" width="14" height="24" stroke={palette.secondary} strokeWidth="1.8" />
          <rect x="8" y="-24" width="14" height="20" stroke={palette.secondary} strokeWidth="1.8" />
          <circle cx="-18" cy="-36" r="6" stroke={palette.primary} strokeDasharray="2 2" />
          <circle cx="18" cy="-34" r="7" stroke={palette.secondary} strokeDasharray="2 2" />
          <path d="M -26,12 L 26,12" stroke={palette.secondary} strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}

      {/* 10 GRAVURES SCIENTIFIQUES HISTORIQUES (ACTIVES SI !scene) */}
      {!scene && emblem === 'radium' && (
        <g transform="translate(120,72)">
          <ellipse rx="46" ry="18" fill="none" stroke={palette.primary} strokeWidth="1.6" />
          <ellipse rx="46" ry="18" fill="none" stroke={palette.primary} strokeWidth="1.6" transform="rotate(60)" />
          <ellipse rx="46" ry="18" fill="none" stroke={palette.secondary} strokeWidth="1.6" transform="rotate(120)" />
          <circle r="9" fill={palette.primary} />
          <circle r="15" fill="none" stroke={palette.primary} strokeDasharray="2 2" />
          <circle cx="46" cy="0" r="3.5" fill={palette.secondary} />
          <circle cx="-23" cy="39" r="3.5" fill={palette.primary} />
          <circle cx="-23" cy="-39" r="3.5" fill={palette.secondary} />
        </g>
      )}

      {!scene && emblem === 'topology' && (
        <g transform="translate(120,72)" fill="none" strokeLinecap="round">
          <polygon points="0,-46 40,24 -40,24" stroke={palette.primary} strokeWidth="1.7" />
          <polygon points="0,46 40,-24 -40,-24" stroke={palette.secondary} strokeWidth="1.4" strokeOpacity="0.85" />
          <path d="M -32,0 C -32,-28 32,-28 32,0 C 32,28 -32,28 -32,0 Z" stroke={palette.primary} strokeWidth="2" />
          <path d="M -14,0 C -8,-10 8,-10 14,0 C 8,10 -8,10 -14,0 Z" stroke={palette.secondary} strokeWidth="1.5" />
        </g>
      )}

      {!scene && emblem === 'thermo' && (
        <g transform="translate(120,72)" fill="none">
          <rect x="-42" y="-30" width="84" height="60" rx="6" stroke={palette.primary} strokeWidth="1.6" />
          <path d="M -32,18 Q -10,-28 10,6 T 34,-18" stroke={palette.secondary} strokeWidth="2.4" />
          <circle cx="-22" cy="-10" r="3" fill={palette.primary} />
          <circle cx="0" cy="-16" r="2.5" fill={palette.secondary} />
          <circle cx="20" cy="12" r="3.5" fill={palette.primary} />
          <circle cx="-10" cy="14" r="2.5" fill={palette.secondary} />
          <path d="M 0,-42 L 7,-30 L -7,-30 Z" fill={palette.primary} />
        </g>
      )}

      {!scene && emblem === 'icecore' && (
        <g transform="translate(120,72)" fill="none" stroke={palette.primary} strokeWidth="1.6">
          <line x1="0" y1="-44" x2="0" y2="44" />
          <line x1="-38" y1="-22" x2="38" y2="22" />
          <line x1="-38" y1="22" x2="38" y2="-22" />
          <polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" stroke={palette.secondary} strokeWidth="1.8" />
          <circle cx="0" cy="0" r="6" fill={palette.primary} fillOpacity="0.35" />
        </g>
      )}

      {!scene && emblem === 'biosphere' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="38" stroke={palette.primary} strokeWidth="1.8" />
          <ellipse rx="38" ry="15" stroke={palette.secondary} strokeWidth="1.2" />
          <ellipse rx="16" ry="38" stroke={palette.primary} strokeWidth="1.2" />
          <path d="M 0,26 C -18,8 -18,-18 0,-30 C 18,-18 18,8 0,26 Z" fill={palette.primary} fillOpacity="0.25" stroke={palette.secondary} strokeWidth="1.6" />
        </g>
      )}

      {!scene && emblem === 'photons' && (
        <g transform="translate(120,72)" fill="none">
          <circle cx="-22" cy="0" r="18" stroke={palette.primary} strokeWidth="1.8" />
          <circle cx="22" cy="0" r="18" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M -52,0 Q -38,-16 -24,0 T 4,0 T 32,0 T 52,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="-22" cy="0" r="4" fill={palette.secondary} />
          <circle cx="22" cy="0" r="4" fill={palette.primary} />
        </g>
      )}

      {!scene && emblem === 'laser' && (
        <g transform="translate(120,72)" fill="none">
          <line x1="-56" y1="0" x2="56" y2="0" stroke={palette.secondary} strokeWidth="2.6" />
          <path d="M -45,0 L -35,-8 L -25,8 L -15,-22 L -5,24 L 5,-38 L 15,38 L 25,-18 L 35,10 L 45,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="5" cy="0" r="28" stroke={palette.primary} strokeOpacity="0.35" strokeDasharray="4 3" />
        </g>
      )}

      {!scene && emblem === 'lattice' && (
        <g transform="translate(120,72)" fill="none">
          {[-30, -10, 10, 30].map((x) =>
            [-30, -10, 10, 30].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="3.2"
                fill={(x + y) % 40 === 0 ? palette.primary : palette.secondary}
              />
            ))
          )}
          <path d="M -30,-30 L -10,-30 L -10,-10 L 10,-10 L 10,10 L 30,10 L 30,30" stroke={palette.primary} strokeWidth="2.4" />
          <path d="M -30,10 L -10,10 L -10,30" stroke={palette.secondary} strokeWidth="1.6" />
        </g>
      )}

      {!scene && emblem === 'phase' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="40" stroke={palette.primary} strokeWidth="1.6" />
          <path d="M 0,0 L 0,-40" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M 0,0 L 35,20" stroke={palette.primary} strokeWidth="1.8" />
          <path d="M 0,0 L -35,20" stroke={palette.secondary} strokeWidth="1.8" />
          <circle r="5" fill={palette.primary} />
        </g>
      )}

      {!scene && emblem === 'crisis' && (
        <g transform="translate(120,72)" fill="none">
          <polygon points="0,-42 44,34 -44,34" stroke={palette.primary} strokeWidth="2.4" fill={palette.primary} fillOpacity="0.15" />
          <line x1="0" y1="-16" x2="0" y2="12" stroke={palette.secondary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="23" r="2.8" fill={palette.secondary} />
        </g>
      )}

      <path d="M 6,20 L 6,6 L 20,6" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 234,20 L 234,6 L 220,6" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 6,125 L 6,139 L 20,139" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M 234,125 L 234,139 L 220,139" fill="none" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="1.5" />
    </svg>
  );
}