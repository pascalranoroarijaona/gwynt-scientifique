// src/components/CardBack.jsx
import React from 'react';
import { Atom, Sparkles } from 'lucide-react';
import { UI_TEXT } from '../i18n';

export default function CardBack({ lang = 'fr', forPrint = false, rarity = 'common', hintFlip = false }) {
  const t = UI_TEXT[lang] || UI_TEXT.fr;

  const rarityGlowClass = {
    common: 'glow-common border-slate-500/80',
    rare: 'glow-rare border-sky-400/85',
    epic: 'glow-epic border-purple-400/85',
    legendary: 'glow-legendary border-amber-400',
    mythic: 'glow-legendary border-amber-300 ring-2 ring-amber-400/60'
  }[rarity] || 'glow-common border-amber-500/80';

  const rarityOrbClass = {
    common: 'border-slate-400/70 bg-slate-400/10 text-slate-200',
    rare: 'border-sky-400/80 bg-sky-400/15 text-sky-300',
    epic: 'border-purple-400/80 bg-purple-500/15 text-purple-300',
    legendary: 'border-amber-300 bg-amber-400/20 text-amber-300 animate-pulse',
    mythic: 'border-amber-200 bg-gradient-to-br from-amber-400/30 via-purple-500/25 to-emerald-400/30 text-amber-200 animate-pulse'
  }[rarity] || 'border-amber-400/70 bg-amber-500/10 text-amber-300';

  return (
    <div
      className={`${
        forPrint
          ? 'w-[63mm] h-[88mm] border-amber-500/80 p-3'
          : `w-[290px] h-[430px] p-5 transition-shadow duration-300 cursor-pointer ${rarityGlowClass}`
      } rounded-xl border-2 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-between text-center relative overflow-hidden select-none`}
    >
      <div className="pointer-events-none absolute inset-3 rounded-lg border border-amber-500/20" />
      <div className="pointer-events-none absolute w-56 h-56 rounded-full border border-dashed border-amber-400/15 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className={`w-full flex justify-between ${forPrint ? 'text-[7.5px]' : 'text-[10px]'} text-amber-400/80 font-mono z-10`}>
        <span>DECK 30 • +2 MANA</span>
        <span>{t.cardBackTopRight}</span>
      </div>

      <div className="my-auto flex flex-col items-center z-10">
        <div
          className={`${
            forPrint ? 'w-20 h-20 border-amber-400/70 bg-amber-500/10 text-amber-300' : `w-28 h-28 ${rarityOrbClass}`
          } rounded-full border-2 flex items-center justify-center mb-3 shadow-inner`}
        >
          <Atom className={forPrint ? 'w-11 h-11' : 'w-14 h-14'} />
        </div>
        <h4 className={`font-serif font-bold ${forPrint ? 'text-sm' : 'text-lg'} tracking-widest text-amber-200 uppercase`}>
          Noosphère Scientifique
        </h4>
        <p className={`${forPrint ? 'text-[8.5px]' : 'text-xs'} text-emerald-300 tracking-wider uppercase mt-1`}>
          {lang === 'en' ? 'Age of the Commons • TCG' : 'L’Âge des Communs • TCG'}
        </p>

        {hintFlip && !forPrint && (
          <span className="mt-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/90 border border-amber-400/40 text-[11px] font-semibold text-amber-200 shadow">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {lang === 'fr' ? 'Cliquer pour révéler' : 'Click to reveal'}
          </span>
        )}
      </div>

      <div className={`${forPrint ? 'text-[7.5px]' : 'text-[11px]'} text-slate-400 italic font-serif z-10`}>
        {t.cardBackQuote}
      </div>
    </div>
  );
}