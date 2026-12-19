// src/components/BoosterModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Eye } from 'lucide-react';
import HoloCard from './HoloCard';
import CardBack from './CardBack';
import { RARITIES } from '../data/cards';
import { ALL_V2_CARDS } from '../data/v2CardAdapter';
import { UI_TEXT } from '../i18n';
import { playBoosterFlipSound, playCardHoverTease } from '../engine/soundEngine';

export default function BoosterModal({
  packCards,
  lang = 'fr',
  totalCards = ALL_V2_CARDS.length,
  onClose,
  onOpenAnother
}) {
  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const [flippedMap, setFlippedMap] = useState({});
  const flippedRef = useRef({});
  const timersRef = useRef([]);

  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    flippedRef.current = {};
    setFlippedMap({});
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, [packCards]);

  if (!packCards) return null;

  const getUid = (card, idx) => card.packUid || `${card.id}-${idx}`;

  const flipCard = (card, uid) => {
    if (flippedRef.current[uid]) return;
    flippedRef.current[uid] = true;
    playBoosterFlipSound(card.rarity || 'common');
    setFlippedMap((prev) => ({ ...prev, [uid]: true }));
  };

  const revealAllSequentially = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    let delayStep = 0;

    packCards.forEach((c, idx) => {
      const uid = getUid(c, idx);
      if (flippedRef.current[uid]) return;
      const timer = setTimeout(() => {
        flipCard(c, uid);
      }, delayStep * 280);
      timersRef.current.push(timer);
      delayStep += 1;
    });
  };

  const flippedCount = packCards.filter((c, idx) => flippedMap[getUid(c, idx)]).length;
  const allRevealed = flippedCount === packCards.length;

  const rarityBadgeStyle = {
    common: 'bg-slate-800 text-slate-200 border-slate-600',
    rare: 'bg-sky-950/90 text-sky-300 border-sky-400/60',
    epic: 'bg-purple-950/90 text-purple-200 border-purple-400/60',
    legendary: 'bg-amber-950/90 text-amber-300 border-amber-400 shadow shadow-amber-500/30',
    mythic: 'bg-gradient-to-r from-amber-900 via-yellow-800 to-purple-900 text-amber-100 border-amber-300 shadow-lg shadow-amber-400/40'
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md overflow-y-auto overscroll-contain p-4 sm:p-6 flex items-start justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-[1540px] w-full text-center space-y-5 my-auto py-4"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-5xl mx-auto px-2">
          <div className="text-left">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              {lang === 'fr'
                ? `Booster Noosphère (${totalCards} Cartes) — Cliquez pour révéler !`
                : `Noosphere Booster (${totalCards} Cards) — Click to flip & reveal!`}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'fr'
                ? `Gestes du quotidien (1–5 Mana), Communs, Sorts & Légendes (${flippedCount}/${packCards.length} révélées).`
                : `Everyday actions (1–5 Mana), Commons, Spells & Legends (${flippedCount}/${packCards.length} revealed).`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!allRevealed && (
              <button
                type="button"
                onClick={revealAllSequentially}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Tout révéler' : 'Reveal All'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-lg flex items-center justify-center shrink-0 cursor-pointer"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-5 pt-2">
          {packCards.map((bCard, idx) => {
            const uid = getUid(bCard, idx);
            const isFlipped = Boolean(flippedMap[uid]);
            const rarityKey = bCard.rarity || 'common';
            const rarityLabel =
              (RARITIES[rarityKey] && RARITIES[rarityKey][lang]) || rarityKey;
            const roleLabel =
              bCard.v2Type === 'common'
                ? lang === 'en' ? 'Common' : 'Commun'
                : bCard.v2Type === 'spell'
                ? lang === 'en' ? 'Spell' : 'Sort'
                : lang === 'en' ? 'Unit' : 'Unité';

            return (
              <div key={uid} className="flex flex-col items-center gap-2.5">
                <div
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => !isFlipped && playCardHoverTease(rarityKey)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isFlipped) flipCard(bCard, uid);
                  }}
                  onKeyDown={(e) => {
                    if (!isFlipped && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      flipCard(bCard, uid);
                    }
                  }}
                  style={{ perspective: '1200px' }}
                  className={`w-[290px] h-[430px] select-none ${
                    isFlipped ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div
                    style={{
                      transformStyle: 'preserve-3d',
                      WebkitTransformStyle: 'preserve-3d',
                      transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
                      transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                    }}
                    className={`relative w-full h-full ${
                      !isFlipped ? 'hover:-translate-y-1.5 transition-transform' : ''
                    }`}
                  >
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(0deg)',
                        pointerEvents: isFlipped ? 'none' : 'auto'
                      }}
                      className="absolute inset-0"
                    >
                      <CardBack lang={lang} rarity={rarityKey} hintFlip />
                    </div>

                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        pointerEvents: isFlipped ? 'auto' : 'none'
                      }}
                      className="absolute inset-0"
                    >
                      <HoloCard card={bCard} lang={lang} />
                    </div>
                  </div>
                </div>

                <div className="h-6 flex items-center justify-center gap-1.5">
                  {isFlipped ? (
                    <>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border animate-card-deploy ${
                          rarityBadgeStyle[rarityKey] || rarityBadgeStyle.common
                        }`}
                      >
                        ✦ {rarityLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-sky-500/40 text-sky-300">
                        {bCard.manaCost ?? 1}M • {roleLabel}
                      </span>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => flipCard(bCard, uid)}
                      className="text-[11px] text-amber-300/80 hover:text-amber-200 italic cursor-pointer"
                    >
                      {lang === 'fr' ? 'Cliquer pour retourner ↻' : 'Click to flip ↻'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 pb-4 flex items-center justify-center gap-3">
          {allRevealed && onOpenAnother && (
            <button
              type="button"
              onClick={onOpenAnother}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-amber-500 to-emerald-500 text-slate-950 font-extrabold text-sm shadow-lg hover:brightness-110 cursor-pointer"
            >
              {lang === 'fr' ? '✨ Ouvrir un autre Booster' : '✨ Open Another Booster'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}