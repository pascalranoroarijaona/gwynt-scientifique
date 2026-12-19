// src/components/HoloCard.jsx
import React, { useState, useRef, useLayoutEffect, useMemo } from 'react';
import { Sparkles, BookOpen, Eye } from 'lucide-react';
import { UI_TEXT, localizeCard } from '../i18n';
import { ROW_META } from '../data/baseDeck';
import {
  adaptCardToV2,
  V2_KEYWORDS_META,
  EVERYDAY_COMMONS_380_EN
} from '../data/v2CardAdapter';
import ScientificArtwork from './ScientificArtwork';

function renderFormattedText(text, accentClass = 'text-amber-300') {
  if (!text) return null;
  const str = String(text).trim();

  const colonIdx = str.indexOf(':');
  let prefix = null;
  let body = str;

  if (colonIdx > 1 && colonIdx <= 36) {
    const candidate = str.slice(0, colonIdx).trim();
    if (candidate === candidate.toUpperCase() || candidate.includes('•')) {
      prefix = candidate;
      body = str.slice(colonIdx + 1).trim();
    }
  }

  const highlightTokens = (segment) => {
    const parts = segment.split(/(\+\d+\/\+\d+|\+\d+|-\d+|≤\s*\d+|≥\s*\d+)/g);
    return parts.map((part, idx) =>
      /^(\+\d+\/\+\d+|\+\d+|-\d+|≤\s*\d+|≥\s*\d+)$/.test(part) ? (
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

function summarizeV2Effect(card, lang = 'fr') {
  if (lang === 'en' && card.v2AbilityEn) return card.v2AbilityEn;
  if (lang !== 'en' && card.v2AbilityFr) return card.v2AbilityFr;
  if (card.expansion === 'v2_everyday_commons_380') return card.abilityEffect;

  const eff = card.v2Effect || {};
  const parts = [];
  const kws = (card.keywords || [])
    .map((k) => V2_KEYWORDS_META[k]?.[lang === 'en' ? 'en' : 'fr'])
    .filter(Boolean);
  if (kws.length) parts.push(kws.join(', ') + '.');

  if (lang === 'en') {
    if (eff.healHero) parts.push(`Deploy: +${eff.healHero} Hero HP.`);
    if (eff.dmgEnemyHero) parts.push(`Deploy: ${eff.dmgEnemyHero} dmg to enemy Hero.`);
    if (eff.draw) parts.push(`Draw ${eff.draw}.`);
    if (eff.singleTargetDmg) parts.push(`Deal ${eff.singleTargetDmg} dmg to an enemy unit.`);
    if (eff.aoeEnemyUnits) parts.push(`Deal ${eff.aoeEnemyUnits} dmg to all enemy units.`);
    if (eff.buffAlliesAtk || eff.buffAlliesHp) parts.push(`Allies gain +${eff.buffAlliesAtk || 0}/+${eff.buffAlliesHp || 0}.`);
    if (eff.exileMode) parts.push('Exile target enemy threat.');
    if (eff.recycleMaxCost) parts.push(`Recycle a card ≤ ${eff.recycleMaxCost}M.`);
    if (eff.eotHealHero) parts.push(`End of turn: +${eff.eotHealHero} HP.`);
    if (eff.eotDmgEnemyHero) parts.push(`End of turn: ${eff.eotDmgEnemyHero} dmg to enemy Hero.`);
    if (eff.auraAllyAtk) parts.push(`Aura: +${eff.auraAllyAtk} ATK to allies.`);
    if (eff.selfDmg) parts.push(`(Externality: -${eff.selfDmg} HP).`);
  } else {
    if (eff.healHero) parts.push(`Déploiement : +${eff.healHero} PV.`);
    if (eff.dmgEnemyHero) parts.push(`Déploiement : ${eff.dmgEnemyHero} dégât(s) au Héros ennemi.`);
    if (eff.draw) parts.push(`Piochez ${eff.draw} carte(s).`);
    if (eff.singleTargetDmg) parts.push(`Inflige ${eff.singleTargetDmg} dégâts à une unité ennemie.`);
    if (eff.aoeEnemyUnits) parts.push(`Inflige ${eff.aoeEnemyUnits} dégâts aux unités ennemies.`);
    if (eff.buffAlliesAtk || eff.buffAlliesHp) parts.push(`Donne +${eff.buffAlliesAtk || 0}/+${eff.buffAlliesHp || 0} à vos alliés.`);
    if (eff.exileMode) parts.push('Exile une menace adverse hors du jeu.');
    if (eff.recycleMaxCost) parts.push(`Recyclez une carte ≤ ${eff.recycleMaxCost} Mana.`);
    if (eff.eotHealHero) parts.push(`Fin de tour : +${eff.eotHealHero} PV.`);
    if (eff.eotDmgEnemyHero) parts.push(`Fin de tour : ${eff.eotDmgEnemyHero} dégât(s) au Héros ennemi.`);
    if (eff.auraAllyAtk) parts.push(`Aura : +${eff.auraAllyAtk} ATK aux alliés.`);
    if (eff.selfDmg) parts.push(`(Externalité : -${eff.selfDmg} PV).`);
  }

  return parts.length > 0 ? parts.join(' ') : card.abilityEffect;
}

function computeHeaderFooterSizes(card, forPrint) {
  const titleLen = (card.name || '').length;
  const quoteLen = (card.quote || '').length;

  if (forPrint) {
    return {
      titleSize: titleLen > 28 ? 'text-[9px]' : 'text-[10.2px]',
      quoteSize: quoteLen > 85 ? 'text-[6.1px] leading-[1.12]' : 'text-[6.6px] leading-tight'
    };
  }

  return {
    titleSize: titleLen > 30 ? 'text-[11.5px]' : titleLen > 22 ? 'text-[12.5px]' : 'text-[13.5px]',
    quoteSize: quoteLen > 85 ? 'text-[8.4px] leading-tight' : 'text-[9.1px] leading-snug'
  };
}

export default function HoloCard({
  card: rawInputCard,
  lang = 'fr',
  compact = false,
  onClick,
  onInspect = null,
  selected = false,
  effectivePower = null,
  effectiveCost = null,
  effectiveAtk = null,
  boardEntity = null,
  playable = false,
  isValidTarget = false,
  forPrint = false,
  justDeployed = false
}) {
  const adapted = useMemo(() => {
    if (!rawInputCard) return null;
    if (typeof rawInputCard.manaCost === 'number' && rawInputCard.v2Type) return rawInputCard;
    return adaptCardToV2(rawInputCard);
  }, [rawInputCard]);

  const card = useMemo(() => {
    if (!adapted) return null;
    const baseLoc = localizeCard(adapted, lang);
    if (lang === 'en' && EVERYDAY_COMMONS_380_EN[adapted.id]) {
      return {
        ...baseLoc,
        ...EVERYDAY_COMMONS_380_EN[adapted.id]
      };
    }
    return baseLoc;
  }, [adapted, lang]);

  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const cardRef = useRef(null);
  const bodyZoneRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
  const [bodyFontPx, setBodyFontPx] = useState(forPrint ? 7.2 : 9.6);

  if (!card) return null;

  const v2Type = card.v2Type || 'unit';
  const shownMana = effectiveCost !== null ? effectiveCost : (card.manaCost ?? 1);
  const isDiscounted = shownMana < (card.manaCost ?? 1);
  const shownAtk = effectiveAtk !== null
    ? effectiveAtk
    : boardEntity
    ? boardEntity.atk
    : (card.atk ?? 0);
  const shownHp = boardEntity ? boardEntity.hp : (card.hp ?? 0);
  const maxHp = boardEntity ? boardEntity.maxHp : (card.hp ?? 0);
  const isDamaged = boardEntity && shownHp < maxHp;
  const isBuffedAtk = shownAtk > (card.atk ?? 0);
  const activeKeywords = boardEntity ? boardEntity.keywords : (card.keywords || []);
  const hasGuardian = activeKeywords.includes('gardien');
  const hasShield = boardEntity ? boardEntity.shieldActive : activeKeywords.includes('bouclier');
  const isReady = Boolean(boardEntity?.ready && boardEntity?.attacksLeft > 0);
  const tacticalText = summarizeV2Effect(card, lang);

  const isScientistBio =
    v2Type === 'unit' && card.faction !== 'destroyers' && card.expansion !== 'v2_everyday_commons_380';

  const bioLabel = isScientistBio
    ? t.cardLabelBio || (lang === 'en' ? 'Bio & Achievement:' : 'Vie & Découverte :')
    : t.cardLabelProblem || (lang === 'en' ? 'Context & Action:' : 'Enjeu & Terrain :');

  const resolvedShortBio =
    card.shortBio ||
    `${card.distinction ? card.distinction + ' • ' : ''}${card.discipline || ''}`.trim();

  useLayoutEffect(() => {
    if (compact) return;
    const el = bodyZoneRef.current;
    if (!el) return;

    const maxPx = forPrint ? 7.9 : 10.2;
    const minPx = forPrint ? 5.6 : 7.1;
    const step = 0.25;

    let current = maxPx;
    el.style.fontSize = `${current}px`;

    while (el.scrollHeight > el.clientHeight + 1 && current > minPx) {
      current = Number((current - step).toFixed(2));
      el.style.fontSize = `${current}px`;
    }

    setBodyFontPx(current);
  }, [compact, forPrint, lang, card.id, card.abilityName, tacticalText, resolvedShortBio, card.planetaryWarning]);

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
      tag: 'text-amber-300 bg-amber-950/85 border-amber-500/40',
      bioBox: 'bg-amber-950/25 border-amber-500/30 text-slate-200',
      bioTitle: 'text-amber-300',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.34), rgba(245,158,11,0.12) 38%, transparent 70%)`
    },
    'prism-fields': {
      border: 'border-cyan-400/85',
      tag: 'text-cyan-200 bg-cyan-950/85 border-cyan-400/40',
      bioBox: 'bg-cyan-950/25 border-cyan-500/30 text-slate-200',
      bioTitle: 'text-cyan-300',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(56,189,248,0.36), rgba(192,132,252,0.18) 42%, transparent 72%)`
    },
    'emerald-earth': {
      border: 'border-emerald-400/85',
      tag: 'text-emerald-200 bg-emerald-950/85 border-emerald-400/40',
      bioBox: 'bg-teal-950/30 border-teal-500/30 text-slate-200',
      bioTitle: 'text-teal-300',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(52,211,153,0.34), rgba(163,230,53,0.12) 40%, transparent 70%)`
    },
    'crimson-crisis': {
      border: 'border-rose-500/85',
      tag: 'text-rose-200 bg-rose-950/85 border-rose-500/40',
      bioBox: 'bg-rose-950/30 border-rose-500/30 text-rose-100/95',
      bioTitle: 'text-rose-300',
      glare: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,113,133,0.34), rgba(249,115,22,0.14) 40%, transparent 70%)`
    }
  }[card.holoStyle] || {
    border: 'border-amber-400/70',
    tag: 'text-amber-200 bg-slate-900 border-amber-500/40',
    bioBox: 'bg-slate-900/80 border-slate-700/70 text-slate-200',
    bioTitle: 'text-cyan-300',
    glare: 'none'
  };

  const baseRowInfo = ROW_META[card.row] || ROW_META.biosphere;
  const rowInfo = {
    ...baseRowInfo,
    ...(t.rows?.[card.row] || {})
  };
  const RowIcon = rowInfo.icon;

  const typeBadgeLabel =
    v2Type === 'common'
      ? lang === 'en' ? '🏛️ Common' : '🏛️ Commun'
      : v2Type === 'spell'
      ? lang === 'en' ? '✨ Spell' : '✨ Sort'
      : card.rarity === 'mythic'
      ? '★ 21'
      : lang === 'en' ? '⚔️ Unit' : '⚔️ Unité';

  // ============================================================================
  // MODE COMPACT (MAIN DU JOUEUR, LIGNE DE FRONT, LIGNE DES COMMUNS)
  // ============================================================================
  if (compact) {
    const ringStateClass = isValidTarget
      ? 'ring-2 ring-rose-500 shadow-rose-500/40 animate-pulse cursor-crosshair'
      : selected
      ? 'ring-3 ring-amber-300 -translate-y-1.5 scale-105 shadow-amber-400/30'
      : isReady
      ? 'ring-2 ring-emerald-400/90 shadow-emerald-500/25'
      : playable
      ? 'ring-2 ring-sky-400/80 hover:ring-amber-300'
      : '';

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (onClick && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onClick(e);
          }
        }}
        title={`${card.name} (${shownMana} Mana) — ${tacticalText}`}
        className={`group relative w-[116px] sm:w-[126px] ${
          v2Type === 'common' && boardEntity ? 'h-[118px]' : 'h-[136px]'
        } shrink-0 rounded-xl border-2 ${
          hasGuardian && boardEntity ? 'border-emerald-300' : frameStyles.border
        } bg-slate-900/95 p-1.5 text-left shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between overflow-hidden select-none cursor-pointer ${ringStateClass} ${
          justDeployed || boardEntity?.justDeployed ? 'animate-card-deploy' : ''
        }`}
      >
        {hasShield && boardEntity && (
          <div className="pointer-events-none absolute inset-0 rounded-xl border-2 border-cyan-300/80 bg-cyan-400/10 z-10" />
        )}

        {/* Barre supérieure : Cristal de Mana + Mots-Clés + Loupe d'inspection */}
        <div className="flex items-center justify-between gap-1 z-20">
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shadow border border-white/40 ${
              isDiscounted
                ? 'bg-gradient-to-br from-emerald-400 to-teal-700 text-slate-950'
                : 'bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-800 text-white'
            }`}
          >
            {shownMana}
          </span>

          <div className="flex items-center gap-0.5">
            {activeKeywords.slice(0, 3).map((kw) => (
              <span
                key={kw}
                title={V2_KEYWORDS_META[kw]?.[lang === 'en' ? 'en' : 'fr'] || kw}
                className="text-[10px] leading-none"
              >
                {V2_KEYWORDS_META[kw]?.icon || '•'}
              </span>
            ))}
            {onInspect && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspect(card);
                }}
                title={lang === 'en' ? 'Inspect card' : 'Inspecter la carte'}
                className="ml-0.5 p-0.5 rounded bg-slate-950/80 hover:bg-amber-400 hover:text-slate-950 text-slate-300 border border-slate-700 transition"
              >
                <Eye className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        </div>

        {/* Vignette illustration */}
        <div className="h-11 rounded-md overflow-hidden border border-slate-700/80 my-0.5 shrink-0 relative">
          <ScientificArtwork
            emblem={card.emblem}
            holoStyle={card.holoStyle}
            customImage={card.customImage}
            card={card}
          />
          {hasGuardian && (
            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-emerald-950/90 border border-emerald-400/70 text-[7.5px] font-extrabold text-emerald-200">
              {lang === 'en' ? 'GUARD' : 'GARDIEN'}
            </span>
          )}
        </div>

        {/* Nom & résumé ultra-court */}
        <div className="min-w-0 z-20">
          <p className="text-[10px] font-bold text-slate-100 truncate leading-tight">
            {card.name}
          </p>
          <p className="text-[8px] text-slate-400 truncate leading-tight">
            {tacticalText}
          </p>
        </div>

        {/* Barre inférieure : ATK / PV ou Durabilité ou Sort */}
        <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-slate-800/90 z-20">
          {v2Type === 'unit' ? (
            <>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-black border ${
                  isBuffedAtk
                    ? 'bg-lime-950/90 border-lime-400 text-lime-300'
                    : 'bg-amber-950/90 border-amber-500/60 text-amber-300'
                }`}
              >
                ⚔️{effectivePower !== null && !boardEntity ? effectivePower : shownAtk}
              </span>
              {boardEntity && (
                <span className="text-[8px] font-bold text-slate-400">
                  {isReady ? '🟢' : '💤'}
                </span>
              )}
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-black border ${
                  isDamaged
                    ? 'bg-rose-950 border-rose-400 text-rose-300'
                    : hasShield
                    ? 'bg-cyan-950 border-cyan-300 text-cyan-200'
                    : 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300'
                }`}
              >
                ❤️{shownHp}
              </span>
            </>
          ) : v2Type === 'common' ? (
            <span className="w-full text-center px-1.5 py-0.2 rounded bg-teal-950/85 border border-teal-400/50 text-[9px] font-extrabold text-teal-200 truncate">
              🏛️ {lang === 'en' ? 'Durability' : 'Durabilité'} {shownHp}
            </span>
          ) : (
            <span className="w-full text-center px-1.5 py-0.2 rounded bg-purple-950/85 border border-purple-400/50 text-[9px] font-extrabold text-purple-200 truncate">
              ✨ {lang === 'en' ? 'Instant Spell' : 'Sort Instantané'}
            </span>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // FORMAT COMPLET (290 × 430 px ÉCRAN / 63 × 88 mm IMPRESSION A4)
  // ============================================================================
  const typo = computeHeaderFooterSizes(card, forPrint);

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
      {!forPrint && tilt.hovering && (
        <div
          className="pointer-events-none absolute inset-0 z-20 mix-blend-screen transition-opacity"
          style={{ background: frameStyles.glare }}
        />
      )}

      {/* En-tête : Cristal de Mana + Titre + Badge Type/Domaine */}
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <div
            title={`${shownMana} Mana`}
            className={`shrink-0 ${
              forPrint ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-base'
            } rounded-full font-black flex items-center justify-center shadow-md border-2 border-sky-200/60 bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-900 text-white`}
          >
            {shownMana}
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-serif font-bold tracking-tight text-amber-50 leading-tight line-clamp-2 break-words ${typo.titleSize}`}
            >
              {card.name}
            </h3>
            <p className={`${forPrint ? 'text-[7px]' : 'text-[9.2px]'} text-slate-400 truncate mt-0.5`}>
              {card.years} • {card.discipline}
            </p>
          </div>
        </div>

        <div
          title={`${typeBadgeLabel} — ${rowInfo.label}`}
          className={`shrink-0 px-1.5 py-1 rounded-lg border ${rowInfo.border} ${rowInfo.bg} flex items-center gap-1`}
        >
          <span className={`${forPrint ? 'text-[6.8px]' : 'text-[8.5px]'} font-extrabold text-slate-100`}>
            {typeBadgeLabel}
          </span>
          <RowIcon className={`${forPrint ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${rowInfo.color}`} />
        </div>
      </div>

      {/* Illustration + Pastilles de Mots-Clés v2.0 */}
      <div
        className={`relative rounded-lg overflow-hidden border border-amber-500/30 shrink-0 ${
          forPrint ? 'h-[20.5mm] my-1' : 'h-[122px] my-1'
        }`}
      >
        <ScientificArtwork
          emblem={card.emblem}
          holoStyle={card.holoStyle}
          customImage={card.customImage}
          card={card}
        />

        {activeKeywords.length > 0 && (
          <div className="absolute top-1 left-1 right-1 flex flex-wrap gap-1">
            {activeKeywords.map((kw) => {
              const meta = V2_KEYWORDS_META[kw];
              if (!meta) return null;
              return (
                <span
                  key={kw}
                  className={`px-1.5 py-0 rounded text-[7.2px] leading-tight font-extrabold uppercase tracking-wide border backdrop-blur-sm opacity-90 ${meta.color}`}
                >
                  {meta.icon} {lang === 'en' ? meta.en : meta.fr}
                </span>
              );
            })}
          </div>
        )}

        <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between gap-1">
          <span
            className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border backdrop-blur-sm truncate max-w-[66%] ${frameStyles.tag}`}
          >
            ★ {card.distinction}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[8px] bg-slate-950/85 text-slate-300 border border-slate-700 shrink-0">
            {rowInfo.short}
          </span>
        </div>
      </div>

      {/* Corps central auto-calibré à 3 blocs */}
      <div
        ref={bodyZoneRef}
        style={{ fontSize: `${bodyFontPx}px`, lineHeight: 1.22 }}
        className={`flex-1 min-h-0 flex flex-col justify-between ${
          forPrint ? 'gap-0.5' : 'gap-1'
        } overflow-hidden`}
      >
        <div
          className={`rounded-lg bg-slate-900/95 border border-slate-800 flex-1 flex flex-col justify-center ${
            forPrint ? 'px-1 py-0.5' : 'px-2 py-1'
          }`}
        >
          <div className="flex items-start gap-1 text-amber-300 font-bold mb-0.5 text-[1.04em]">
            <Sparkles className="w-2.5 h-2.5 shrink-0 mt-0.5 text-amber-400" />
            <strong className="font-bold text-amber-300 whitespace-normal break-words leading-tight">
              {card.abilityName}
            </strong>
          </div>
          <p className="text-slate-200 whitespace-normal break-words">
            {renderFormattedText(tacticalText, 'text-amber-200')}
          </p>
        </div>

        {resolvedShortBio && (
          <div
            className={`rounded-lg border flex-1 flex flex-col justify-center ${frameStyles.bioBox} ${
              forPrint ? 'px-1 py-0.5' : 'px-2 py-1'
            }`}
          >
            <p className="whitespace-normal break-words">
              <BookOpen className={`inline w-2.5 h-2.5 mr-1 -mt-0.5 ${frameStyles.bioTitle}`} />
              <strong className={`font-extrabold ${frameStyles.bioTitle}`}>{bioLabel}</strong>{' '}
              {resolvedShortBio}
            </p>
          </div>
        )}

        <div
          className={`rounded-lg bg-emerald-950/35 border border-emerald-700/40 flex-1 flex flex-col justify-center ${
            forPrint ? 'px-1 py-0.5' : 'px-2 py-1'
          }`}
        >
          <p className="text-emerald-200/95 whitespace-normal break-words">
            <strong className="font-extrabold text-emerald-300">{t.cardLabelLimit}</strong>{' '}
            {card.planetaryWarning}
          </p>
        </div>
      </div>

      {/* Pied de carte TCG : Badges ATK / Citation / PV ou Durabilité */}
      <div className="pt-1 mt-1 border-t border-slate-800/90 shrink-0 min-h-[27px] flex items-center justify-between gap-1.5">
        {v2Type === 'unit' ? (
          <span
            title="Attaque (ATK)"
            className={`shrink-0 ${
              forPrint ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-xs'
            } rounded-lg font-black bg-gradient-to-br from-amber-500/25 to-orange-900/70 border border-amber-400/70 text-amber-200 shadow`}
          >
            ⚔️ {shownAtk}
          </span>
        ) : v2Type === 'common' ? (
          <span
            className={`shrink-0 ${
              forPrint ? 'px-1 py-0.5 text-[7.5px]' : 'px-2 py-0.5 text-[10px]'
            } rounded-lg font-extrabold bg-teal-950/90 border border-teal-400/60 text-teal-200`}
          >
            🏛️ {shownHp}
          </span>
        ) : (
          <span
            className={`shrink-0 ${
              forPrint ? 'px-1 py-0.5 text-[7.5px]' : 'px-2 py-0.5 text-[10px]'
            } rounded-lg font-extrabold bg-purple-950/90 border border-purple-400/60 text-purple-200`}
          >
            ✨ {lang === 'en' ? 'SPELL' : 'SORT'}
          </span>
        )}

        <p className={`italic font-serif text-amber-100/75 line-clamp-2 flex-1 text-center ${typo.quoteSize}`}>
          {card.quote
            ? `« ${card.quote} »`
            : `« ${
                lang === 'fr'
                  ? 'On ne négocie pas avec les lois de la physique.'
                  : 'You cannot negotiate with the laws of physics.'
              } »`}
        </p>

        {v2Type === 'unit' && (
          <span
            title="Points de Vie (PV)"
            className={`shrink-0 ${
              forPrint ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-xs'
            } rounded-lg font-black bg-gradient-to-br from-emerald-500/25 to-teal-950/80 border border-emerald-400/70 text-emerald-200 shadow`}
          >
            ❤️ {shownHp}
          </span>
        )}
      </div>
    </div>
  );
}