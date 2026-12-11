// src/components/ScientificArtwork.jsx
import React, { useId } from 'react';

export default function ScientificArtwork({ emblem = 'radium', holoStyle = 'gold-nobel', customImage = '' }) {
  const uid = useId();

  if (customImage) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-slate-950 flex items-center justify-center">
        <img
          src={customImage}
          alt="Illustration scientifique"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/30 pointer-events-none" />
      </div>
    );
  }

  const palette = {
    'gold-nobel': { primary: '#fbbf24', secondary: '#f59e0b', glow: 'rgba(251, 191, 36, 0.25)', bg1: '#1c1507', bg2: '#0f172a' },
    'prism-fields': { primary: '#38bdf8', secondary: '#c084fc', glow: 'rgba(56, 189, 248, 0.25)', bg1: '#0b1528', bg2: '#1e1030' },
    'emerald-earth': { primary: '#34d399', secondary: '#a3e635', glow: 'rgba(52, 211, 153, 0.25)', bg1: '#062019', bg2: '#0f172a' },
    'crimson-crisis': { primary: '#fb7185', secondary: '#f97316', glow: 'rgba(251, 113, 133, 0.28)', bg1: '#280911', bg2: '#170d0a' }
  }[holoStyle] || { primary: '#fbbf24', secondary: '#38bdf8', glow: 'rgba(251,191,36,0.2)', bg1: '#0f172a', bg2: '#020617' };

  const gradId = `grad-${emblem}-${holoStyle}-${uid}`;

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
      <circle cx="120" cy="72" r="62" fill="none" stroke={palette.primary} strokeOpacity="0.18" strokeDasharray="3 4" />
      <circle cx="120" cy="72" r="50" fill="none" stroke={palette.secondary} strokeOpacity="0.22" strokeWidth="0.75" />
      <line x1="12" y1="72" x2="228" y2="72" stroke={palette.primary} strokeOpacity="0.12" />
      <line x1="120" y1="8" x2="120" y2="137" stroke={palette.primary} strokeOpacity="0.12" />

      {emblem === 'radium' && (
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

      {emblem === 'topology' && (
        <g transform="translate(120,72)" fill="none" strokeLinecap="round">
          <polygon points="0,-46 40,24 -40,24" stroke={palette.primary} strokeWidth="1.7" />
          <polygon points="0,46 40,-24 -40,-24" stroke={palette.secondary} strokeWidth="1.4" strokeOpacity="0.85" />
          <path d="M -32,0 C -32,-28 32,-28 32,0 C 32,28 -32,28 -32,0 Z" stroke={palette.primary} strokeWidth="2" />
          <path d="M -14,0 C -8,-10 8,-10 14,0 C 8,10 -8,10 -14,0 Z" stroke={palette.secondary} strokeWidth="1.5" />
        </g>
      )}

      {emblem === 'thermo' && (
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

      {emblem === 'icecore' && (
        <g transform="translate(120,72)" fill="none" stroke={palette.primary} strokeWidth="1.6">
          <line x1="0" y1="-44" x2="0" y2="44" />
          <line x1="-38" y1="-22" x2="38" y2="22" />
          <line x1="-38" y1="22" x2="38" y2="-22" />
          <polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" stroke={palette.secondary} strokeWidth="1.8" />
          <circle cx="0" cy="0" r="6" fill={palette.primary} fillOpacity="0.35" />
        </g>
      )}

      {emblem === 'biosphere' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="38" stroke={palette.primary} strokeWidth="1.8" />
          <ellipse rx="38" ry="15" stroke={palette.secondary} strokeWidth="1.2" />
          <ellipse rx="16" ry="38" stroke={palette.primary} strokeWidth="1.2" />
          <path d="M 0,26 C -18,8 -18,-18 0,-30 C 18,-18 18,8 0,26 Z" fill={palette.primary} fillOpacity="0.25" stroke={palette.secondary} strokeWidth="1.6" />
        </g>
      )}

      {emblem === 'photons' && (
        <g transform="translate(120,72)" fill="none">
          <circle cx="-22" cy="0" r="18" stroke={palette.primary} strokeWidth="1.8" />
          <circle cx="22" cy="0" r="18" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M -52,0 Q -38,-16 -24,0 T 4,0 T 32,0 T 52,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="-22" cy="0" r="4" fill={palette.secondary} />
          <circle cx="22" cy="0" r="4" fill={palette.primary} />
        </g>
      )}

      {emblem === 'laser' && (
        <g transform="translate(120,72)" fill="none">
          <line x1="-56" y1="0" x2="56" y2="0" stroke={palette.secondary} strokeWidth="2.6" />
          <path d="M -45,0 L -35,-8 L -25,8 L -15,-22 L -5,24 L 5,-38 L 15,38 L 25,-18 L 35,10 L 45,0" stroke={palette.primary} strokeWidth="2" />
          <circle cx="5" cy="0" r="28" stroke={palette.primary} strokeOpacity="0.35" strokeDasharray="4 3" />
        </g>
      )}

      {emblem === 'lattice' && (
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

      {emblem === 'phase' && (
        <g transform="translate(120,72)" fill="none">
          <circle r="40" stroke={palette.primary} strokeWidth="1.6" />
          <path d="M 0,0 L 0,-40" stroke={palette.secondary} strokeWidth="1.8" />
          <path d="M 0,0 L 35,20" stroke={palette.primary} strokeWidth="1.8" />
          <path d="M 0,0 L -35,20" stroke={palette.secondary} strokeWidth="1.8" />
          <circle r="5" fill={palette.primary} />
        </g>
      )}

      {emblem === 'crisis' && (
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