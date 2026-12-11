// src/components/BoosterModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Eye } from 'lucide-react';
import HoloCard from './HoloCard';
import CardBack from './CardBack';
import { RARITIES } from '../data/cards';
import { UI_TEXT } from '../i18n';
import { playBoosterFlipSound, playCardHoverTease } from '../engine/soundEngine';

export default function BoosterModal({ packCards, lang = 'fr', onClose, onOpenAnother }) {
  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const [flippedMap, setFlippedMap] = useState({});
  const flippedRef = useRef({});
  const timersRef = useRef([]);

  // Réinitialise toutes les cartes face cachée à chaque nouveau booster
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
    legendary: 'bg-amber-950/90 text-amber-300 border-amber-400 shadow shadow-amber-500/30'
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
        {/* En-tête du Booster */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-5xl mx-auto px-2">
          <div className="text-left">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              {lang === 'fr'
                ? 'Booster Planétaire — Cliquez sur chaque carte pour la retourner !'
                : 'Planetary Booster — Click each card to flip and reveal!'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'fr'
                ? `Survolez le dos des cartes pour sentir leur aura de rareté (${flippedCount}/${packCards.length} révélées).`
                : `Hover over card backs to sense their rarity aura (${flippedCount}/${packCards.length} revealed).`}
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

        {/* Grille des 5 cartes — Scène 3D Flip lent à 180° (950ms) sans conflit Tailwind v4 */}
        <div className="flex flex-wrap justify-center gap-5 pt-2">
          {packCards.map((bCard, idx) => {
            const uid = getUid(bCard, idx);
            const isFlipped = Boolean(flippedMap[uid]);
            const rarityKey = bCard.rarity || 'common';
            const rarityLabel =
              (RARITIES[rarityKey] && RARITIES[rarityKey][lang]) || rarityKey;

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
                    {/* FACE ARRIÈRE (0° — capte le clic uniquement tant qu'elle n'est pas retournée) */}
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

                    {/* FACE AVANT HOLOGRAPHIQUE (180° — désactivée aux clics tant qu'elle est cachée) */}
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

                {/* Badge de Rareté révélé après retournement */}
                <div className="h-6 flex items-center justify-center">
                  {isFlipped ? (
                    <span
                      className={`px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border animate-card-deploy ${
                        rarityBadgeStyle[rarityKey] || rarityBadgeStyle.common
                      }`}
                    >
                      ✦ {rarityLabel}
                    </span>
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

        {/* Boutons d'action en pied de modale */}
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