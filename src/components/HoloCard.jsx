// src/components/HoloCard.jsx
import React, { useState, useRef } from 'react';
import { Sparkles, Shield } from 'lucide-react';
import { UI_TEXT, localizeCard } from '../i18n';
import { ROW_META } from '../data/baseDeck';
import ScientificArtwork from './ScientificArtwork';

// Met en <strong> les préfixes MAJUSCULES ("HÉROS + LUCIDITÉ :", "RUPTURE :", etc.) et les modificateurs (+2, +5, ≥ 9)
function renderFormattedText(text, accentClass = 'text-amber-300') {
  if (!text) return null;
  const str = String(text).trim();

  // Détection d'un préfixe mot-clé avant ":" (ex: "SORT DE CRISE : Réduit à 2...")
  const colonIdx = str.indexOf(':');
  let prefix = null;
  let body = str;

  if (colonIdx > 1 && colonIdx <= 34) {
    const candidate = str.slice(0, colonIdx).trim();
    // Vérifie si le préfixe est majoritairement en majuscules
    if (candidate === candidate.toUpperCase()) {
      prefix = candidate;
      body = str.slice(colonIdx + 1).trim();
    }
  }

  // Mise en valeur des valeurs numériques clés (+2, +5, ≥ 9, Force 2)
  const highlightTokens = (segment) => {
    const parts = segment.split(/(\+\d+|≥\s*\d+|\b2\b(?=\s*(?:la Force|Power|les unités|toutes)))/g);
    return parts.map((part, idx) =>
      /^(\+\d+|≥\s*\d+)$/.test(part) ? (
        <strong key={idx} className="font-extrabold text-white">
          {part}
        </strong>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <>
      {prefix && (
        <strong className={`font-extrabold tracking-wide ${accentClass}`}>
          {prefix} :{' '}
        </strong>
      )}
      {highlightTokens(body)}
    </>
  );
}

// Calcule les tailles de police adaptatives selon la densité totale de caractères de la carte
function computeAdaptiveTypography(card, forPrint) {
  const titleLen = (card.name || '').length;
  const subLen = (card.abilityName || '').length;
  const effectLen = (card.abilityEffect || '').length;
  const warnLen = (card.planetaryWarning || '').length;
  const quoteLen = (card.quote || '').length;
  const totalBodyLen = subLen + effectLen + warnLen + quoteLen;

  if (forPrint) {
    return {
      titleSize: titleLen > 28 ? 'text-[9.5px]' : 'text-[10.8px]',
      subtitleSize: subLen > 36 ? 'text-[7.5px]' : 'text-[8.5px]',
      effectSize: totalBodyLen > 240 ? 'text-[7px] leading-[1.2]' : 'text-[7.8px] leading-snug',
      warnSize: totalBodyLen > 240 ? 'text-[6.8px] leading-[1.18]' : 'text-[7.3px] leading-tight',
      quoteSize: 'text-[7px]'
    };
  }

  return {
    titleSize: titleLen > 30 ? 'text-[12px]' : titleLen > 22 ? 'text-[13px]' : 'text-sm',
    subtitleSize: subLen > 42 ? 'text-[9.8px] leading-tight' : 'text-[11px] leading-snug',
    effectSize:
      totalBodyLen > 290 || effectLen > 105
        ? 'text-[9.3px] leading-[1.25]'
        : totalBodyLen > 230
        ? 'text-[10px] leading-[1.28]'
        : 'text-[10.8px] leading-snug',
    warnSize:
      totalBodyLen > 290 || warnLen > 115
        ? 'text-[9px] leading-[1.22]'
        : totalBodyLen > 230
        ? 'text-[9.6px] leading-[1.25]'
        : 'text-[10.2px] leading-snug',
    quoteSize: quoteLen > 85 ? 'text-[9.2px] leading-tight' : 'text-[10px] leading-snug'
  };
}

export default function HoloCard({
  card: rawCard,
  lang = 'fr',
  compact = false,
  onClick,
  selected = false,
  effectivePower = null,
  forPrint = false,
  justDeployed = false
}) {
  const card = localizeCard(rawCard, lang);
  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMouseMove = (e) => {
    if (forPrint || compact || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    const ry = ((px - 50) / 50) * 10;
    const rx = -((py - 50) / 50) * 10;
    setTilt({ rx, ry, gx: px, gy: py, hovering: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  };

  const frameStyles = {
    'gold-nobel': {
      border: 'border-amber-400/85',
      badgeBg: 'bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-700 text-slate-950',
      tag: 'text-amber-300 bg-amber-950/85 border-amber-500/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.34), rgba(245,158,11,0.12) 38%, transparent 70%)`
    },
    'prism-fields': {
      border: 'border-cyan-400/85',
      badgeBg: 'bg-gradient-to-br from-cyan-300 via-sky-400 to-purple-600 text-slate-950',
      tag: 'text-cyan-200 bg-cyan-950/85 border-cyan-400/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(56,189,248,0.36), rgba(192,132,252,0.18) 42%, transparent 72%)`
    },
    'emerald-earth': {
      border: 'border-emerald-400/85',
      badgeBg: 'bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-700 text-slate-950',
      tag: 'text-emerald-200 bg-emerald-950/85 border-emerald-400/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(52,211,153,0.34), rgba(163,230,53,0.12) 40%, transparent 70%)`
    },
    'crimson-crisis': {
      border: 'border-rose-500/85',
      badgeBg: 'bg-gradient-to-br from-rose-400 via-red-500 to-orange-700 text-white',
      tag: 'text-rose-200 bg-rose-950/85 border-rose-500/40',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,113,133,0.34), rgba(249,115,22,0.14) 40%, transparent 70%)`
    }
  }[card.holoStyle] || {
    border: 'border-amber-400/70',
    badgeBg: 'bg-amber-400 text-slate-950',
    tag: 'text-amber-200 bg-slate-900 border-amber-500/40',
    glare: 'none'
  };

  const baseRowInfo = ROW_META[card.row] || ROW_META.biosphere;
  const rowInfo = {
    ...baseRowInfo,
    ...(t.rows[card.row] || {})
  };
  const RowIcon = rowInfo.icon;
  const isHero = card.mechanic === 'hero' || card.mechanic === 'purify_boost';
  const baseNumericPower = Number(card.power) || 0;
  const shownPower = effectivePower !== null ? effectivePower : baseNumericPower;
  const powerDiff = effectivePower !== null ? effectivePower - baseNumericPower : 0;

  // Format miniature pour le plateau de duel (taille fixe w-28 sm:w-32 h-[112px])
  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={`${card.name} — ${card.abilityName}: ${card.abilityEffect}`}
        className={`group relative w-28 sm:w-32 h-[112px] shrink-0 rounded-lg border-2 ${frameStyles.border} bg-slate-900/95 p-1.5 text-left shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between overflow-hidden ${
          selected ? 'ring-2 ring-amber-300 scale-105' : ''
        } ${justDeployed ? 'animate-card-deploy ring-2 ring-emerald-300' : ''}`}
      >
        <div className="flex items-center justify-between gap-1">
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow transition-colors ${
              card.row === 'planetary_boundary'
                ? 'bg-rose-600 text-white'
                : powerDiff > 0
                ? 'bg-emerald-400 text-slate-950 ring-2 ring-emerald-200'
                : powerDiff < 0
                ? 'bg-rose-500 text-white ring-2 ring-rose-300'
                : frameStyles.badgeBg
            }`}
          >
            {card.row === 'planetary_boundary' ? '⚡' : shownPower}
          </span>
          <div className="flex items-center gap-0.5">
            {isHero && <Shield className="w-3.5 h-3.5 text-amber-300" />}
            <RowIcon className={`w-3.5 h-3.5 ${rowInfo.color}`} />
          </div>
        </div>
        <div className="h-11 rounded overflow-hidden border border-slate-700/70 my-0.5 shrink-0">
          <ScientificArtwork
            emblem={card.emblem}
            holoStyle={card.holoStyle}
            customImage={card.customImage}
          />
        </div>
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold text-slate-100 truncate leading-tight">
            {card.name}
          </p>
          <p className="text-[8.5px] text-amber-300/90 truncate leading-tight">
            {card.abilityName}
          </p>
        </div>
      </button>
    );
  }

  const typo = computeAdaptiveTypography(card, forPrint);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform:
          !forPrint && tilt.hovering
            ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
            : 'perspective(950px) rotateX(0deg) rotateY(0deg)',
        transition: tilt.hovering ? 'transform 60ms ease-out' : 'transform 320ms ease-out'
      }}
      className={`relative select-none rounded-xl border-2 ${frameStyles.border} bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-100 shadow-2xl overflow-hidden flex flex-col justify-between shrink-0 ${
        forPrint ? 'w-[63mm] h-[88mm] p-2 shadow-none' : 'w-[290px] h-[430px] p-3'
      } ${onClick ? 'cursor-pointer' : ''} ${selected ? 'ring-4 ring-amber-400' : ''}`}
    >
      {/* Reflet holographique dynamique */}
      {!forPrint && tilt.hovering && (
        <div
          className="pointer-events-none absolute inset-0 z-20 mix-blend-screen transition-opacity"
          style={{ background: frameStyles.glare }}
        />
      )}

      {/* En-tête fixe : Force + Nom (jusqu'à 2 lignes) + Icône Ligne */}
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <div
            className={`shrink-0 ${
              forPrint ? 'w-7 h-7 text-sm' : 'w-9 h-9 text-base'
            } rounded-full font-black flex items-center justify-center shadow-md border border-white/30 ${frameStyles.badgeBg}`}
          >
            {card.row === 'planetary_boundary' ? '✦' : shownPower}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-serif font-bold tracking-tight text-amber-50 leading-tight line-clamp-2 break-words ${typo.titleSize}`}
            >
              {card.name}
            </h3>
            <p className={`${forPrint ? 'text-[7.5px]' : 'text-[9.5px]'} text-slate-400 truncate mt-0.5`}>
              {card.years} • {card.discipline}
            </p>
          </div>
        </div>

        <div
          title={rowInfo.label}
          className={`shrink-0 p-1.5 rounded-lg border ${rowInfo.border} ${rowInfo.bg} flex items-center gap-1`}
        >
          {isHero && <Shield className="w-3.5 h-3.5 text-amber-300" title="Héros Immunisé" />}
          <RowIcon className={`w-4 h-4 ${rowInfo.color}`} />
        </div>
      </div>

      {/* Cadre Illustration de hauteur fixe */}
      <div
        className={`relative rounded-lg overflow-hidden border border-amber-500/30 shrink-0 ${
          forPrint ? 'h-[21mm] my-1' : 'h-[118px] my-1.5'
        }`}
      >
        <ScientificArtwork
          emblem={card.emblem}
          holoStyle={card.holoStyle}
          customImage={card.customImage}
        />
        <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between gap-1">
          <span
            className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider border backdrop-blur-sm truncate max-w-[62%] ${frameStyles.tag}`}
          >
            ★ {card.distinction}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[8.5px] bg-slate-950/85 text-slate-300 border border-slate-700 shrink-0">
            {rowInfo.short}
          </span>
        </div>
      </div>

      {/* Corps central flexible à hauteur contenue (Capacité jaune multi-lignes + Alerte Planétaire) */}
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 overflow-hidden">
        {/* Bloc Capacité : Correction du sous-titre jaune sur PC (plus de truncate, retour à la ligne propre !) */}
        <div
          className={`rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col justify-center ${
            forPrint ? 'p-1' : 'px-2 py-1.5'
          }`}
        >
          <div className={`flex items-start gap-1 text-amber-300 font-bold mb-0.5 ${typo.subtitleSize}`}>
            <Sparkles className="w-3 h-3 shrink-0 mt-0.5 text-amber-400" />
            <strong className="font-bold text-amber-300 whitespace-normal break-words leading-tight">
              {card.abilityName}
            </strong>
          </div>
          <p className={`${typo.effectSize} text-slate-200 whitespace-normal break-words`}>
            {renderFormattedText(card.abilityEffect, 'text-amber-200')}
          </p>
        </div>

        {/* Bloc Limite Planétaire / Leçon scientifique */}
        <div
          className={`rounded-lg bg-emerald-950/30 border border-emerald-700/35 flex flex-col justify-center ${
            forPrint ? 'p-1' : 'px-2 py-1.5'
          }`}
        >
          <p className={`${typo.warnSize} text-emerald-200/95 whitespace-normal break-words`}>
            <strong className="font-extrabold text-emerald-300">{t.cardLabelLimit}</strong>{' '}
            {card.planetaryWarning}
          </p>
        </div>
      </div>

      {/* Pied de carte fixe : Citation historique (affichée proprement ou devise de secours si vide) */}
      <div className="pt-1 mt-1 border-t border-slate-800/90 shrink-0 min-h-[26px] flex items-center">
        <p className={`italic font-serif text-amber-100/75 line-clamp-2 ${typo.quoteSize}`}>
          {card.quote
            ? `« ${card.quote} »`
            : `« ${lang === 'fr' ? 'On ne négocie pas avec les lois de la physique.' : 'You cannot negotiate with the laws of physics.'} »`}
        </p>
      </div>
    </div>
  );
}