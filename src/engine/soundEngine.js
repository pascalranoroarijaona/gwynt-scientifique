// src/engine/soundEngine.js
const SOUND_PREF_KEY = 'gwynt_scientifique_sound_enabled';

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!isSoundEnabled()) return null;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() {
  try {
    const saved = localStorage.getItem(SOUND_PREF_KEY);
    return saved !== null ? saved === 'true' : true;
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // ignore storage errors
  }
  if (!enabled && audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

// Helper : Oscillateur avec enveloppe ADSR exponentielle propre (sans clic parasite)
function playTone(ctx, { freq, endFreq = null, type = 'sine', startTime, duration, peakGain = 0.12 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.025, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

// Helper : Bruit blanc filtré (souffle d'air de carte / impact thermique Scorch / grondement Crise)
function playFilteredNoise(
  ctx,
  { startTime, duration, filterType = 'bandpass', startFreq = 800, endFreq = 2400, q = 1.5, peakGain = 0.08 }
) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, startTime);
  filter.frequency.setValueAtTime(startFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(startTime);
  noise.stop(startTime + duration + 0.02);
}

// ============================================================================
// 1. SONS DU BOOSTER HEARTHSTONE (OUVERTURE + FLIP LENT 180° SUR 950ms)
// ============================================================================

/** Son d'ouverture du paquet de 5 cartes (woosh ascendant + scintillement) */
export function playBoosterOpenSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  playFilteredNoise(ctx, {
    startTime: now,
    duration: 0.42,
    filterType: 'bandpass',
    startFreq: 250,
    endFreq: 2800,
    q: 1.8,
    peakGain: 0.11
  });

  [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
    playTone(ctx, {
      freq: f,
      type: 'triangle',
      startTime: now + 0.08 + idx * 0.055,
      duration: 0.38,
      peakGain: 0.06
    });
  });
}

/** Subtil tintement mystique au survol d'une carte Épique ou Légendaire face cachée */
export function playCardHoverTease(rarity = 'common') {
  if (rarity !== 'epic' && rarity !== 'legendary') return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const baseFreq = rarity === 'legendary' ? 1318.5 : 987.77; // Mi6 ou Si5
  playTone(ctx, {
    freq: baseFreq,
    endFreq: baseFreq * 1.03,
    type: 'sine',
    startTime: now,
    duration: 0.22,
    peakGain: 0.035
  });
}

/**
 * Son du retournement lent à 180° (calé sur les 950ms de .booster-flip-inner) :
 * - Phase 1 (0 ms -> 420 ms) : souffle aérodynamique de la carte qui pivote dans l'air
 * - Phase 2 (~440 ms, passage exact à 90° où la face avant apparaît) : carillon cristallin selon la rareté
 */
export function playBoosterFlipSound(rarity = 'common') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Phase 1 : Rotation physique de la carte
  playFilteredNoise(ctx, {
    startTime: now,
    duration: 0.42,
    filterType: 'bandpass',
    startFreq: 320,
    endFreq: 1950,
    q: 2.2,
    peakGain: 0.09
  });

  // Phase 2 : Révélation cristalline à mi-rotation (~430 ms)
  const revealTime = now + 0.41;

  switch (rarity) {
    case 'legendary': {
      // Fanfare cristalline Nobel / Fields : arpège Majeur 9 + harmoniques scintillantes aiguës
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98, 2093.0]; // Do5 -> Do7
      chord.forEach((freq, i) => {
        playTone(ctx, {
          freq,
          type: i % 2 === 0 ? 'triangle' : 'sine',
          startTime: revealTime + i * 0.055,
          duration: 0.95 - i * 0.06,
          peakGain: i >= 5 ? 0.075 : 0.1
        });
      });
      // Résonance grave chaleureuse
      playTone(ctx, {
        freq: 261.63,
        type: 'sine',
        startTime: revealTime,
        duration: 1.05,
        peakGain: 0.11
      });
      break;
    }

    case 'epic': {
      // Accord mystique Lydien à 4 notes (Ré5 - Fa#5 - La5 - Do#6 - Mi6)
      const chord = [587.33, 739.99, 880.0, 1108.73, 1318.51];
      chord.forEach((freq, i) => {
        playTone(ctx, {
          freq,
          type: 'triangle',
          startTime: revealTime + i * 0.06,
          duration: 0.72,
          peakGain: 0.085
        });
      });
      break;
    }

    case 'rare': {
      // Double quinte claire et cristalline (Sol5 -> Ré6 -> Sol6)
      [783.99, 1174.66, 1567.98].forEach((freq, i) => {
        playTone(ctx, {
          freq,
          type: 'sine',
          startTime: revealTime + i * 0.065,
          duration: 0.52,
          peakGain: 0.08
        });
      });
      break;
    }

    case 'common':
    default: {
      // Note douce boisée + octave légère (Do5 -> Sol5)
      playTone(ctx, {
        freq: 523.25,
        type: 'sine',
        startTime: revealTime,
        duration: 0.32,
        peakGain: 0.07
      });
      playTone(ctx, {
        freq: 783.99,
        type: 'triangle',
        startTime: revealTime + 0.05,
        duration: 0.28,
        peakGain: 0.05
      });
      break;
    }
  }
}

// ============================================================================
// 2. SONS D'IMPACTS DE SORTS & POUVOIRS EN DUEL NOOSPHERE
// ============================================================================

/**
 * Déclenche la signature sonore correspondant exactement au type d'événement du duel
 * @param {'deploy'|'crisis'|'purify'|'scorch'} eventType
 * @param {string} mechanic - mécanique de la carte jouée (hero, shield_row, quantum_bond, etc.)
 */
export function playDuelEventSound(eventType, mechanic = 'none') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (eventType === 'scorch') {
    // SECOND PRINCIPE / RUPTURE (Carnot, Jancovici, Dumont) :
    // Impact thermodynamique lourd + souffle de dissipation entropique
    playTone(ctx, {
      freq: 175,
      endFreq: 42,
      type: 'sawtooth',
      startTime: now,
      duration: 0.48,
      peakGain: 0.14
    });
    playFilteredNoise(ctx, {
      startTime: now,
      duration: 0.52,
      filterType: 'lowpass',
      startFreq: 2200,
      endFreq: 140,
      q: 3.0,
      peakGain: 0.16
    });
    playTone(ctx, {
      freq: 440,
      endFreq: 220,
      type: 'triangle',
      startTime: now + 0.04,
      duration: 0.35,
      peakGain: 0.08
    });
    return;
  }

  if (eventType === 'crisis') {
    // SORT DE CRISE PLANÉTAIRE (Bombe Méthane, Dôme de Chaleur, Deepfakes) :
    // Dissonance triton grave descendante + grondement sourd d'alerte
    playTone(ctx, {
      freq: 196.0, // Sol3
      endFreq: 98.0,
      type: 'sawtooth',
      startTime: now,
      duration: 0.62,
      peakGain: 0.1
    });
    playTone(ctx, {
      freq: 277.18, // Do#4 (triton)
      endFreq: 130.81,
      type: 'triangle',
      startTime: now + 0.03,
      duration: 0.62,
      peakGain: 0.09
    });
    playFilteredNoise(ctx, {
      startTime: now,
      duration: 0.58,
      filterType: 'lowpass',
      startFreq: 650,
      endFreq: 95,
      q: 1.4,
      peakGain: 0.12
    });
    return;
  }

  if (eventType === 'purify') {
    // LUCIDITÉ / PROTOCOLE DE MONTRÉAL / GROTHENDIECK / ROCKSTRÖM :
    // Balayage lumineux ascendant qui dissipe le brouillard
    playFilteredNoise(ctx, {
      startTime: now,
      duration: 0.38,
      filterType: 'highpass',
      startFreq: 600,
      endFreq: 4200,
      q: 1.0,
      peakGain: 0.06
    });
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((freq, idx) => {
      playTone(ctx, {
        freq,
        type: 'sine',
        startTime: now + idx * 0.048,
        duration: 0.65,
        peakGain: 0.08
      });
    });
    return;
  }

  // Déploiement d'unité sur une ligne (avec couleur selon la capacité scientifique)
  // Impact feutré de pose sur table en bois
  playTone(ctx, {
    freq: 140,
    endFreq: 55,
    type: 'sine',
    startTime: now,
    duration: 0.11,
    peakGain: 0.13
  });

  if (mechanic === 'hero') {
    // Accord noble doré (Quinte + Octave)
    [440, 659.25, 880].forEach((f, i) => {
      playTone(ctx, {
        freq: f,
        type: 'triangle',
        startTime: now + 0.03 + i * 0.04,
        duration: 0.45,
        peakGain: 0.08
      });
    });
  } else if (mechanic === 'quantum_bond') {
    // Résonance d'intrication (deux ondes proches créant un battement quantique)
    playTone(ctx, { freq: 659.25, type: 'sine', startTime: now + 0.03, duration: 0.42, peakGain: 0.075 });
    playTone(ctx, { freq: 663.5, type: 'sine', startTime: now + 0.03, duration: 0.42, peakGain: 0.075 });
    playTone(ctx, { freq: 987.77, type: 'triangle', startTime: now + 0.09, duration: 0.38, peakGain: 0.06 });
  } else if (mechanic === 'shield_row') {
    // Dôme harmonique protecteur
    playTone(ctx, { freq: 392.0, endFreq: 587.33, type: 'sine', startTime: now + 0.02, duration: 0.36, peakGain: 0.085 });
    playTone(ctx, { freq: 783.99, type: 'triangle', startTime: now + 0.08, duration: 0.35, peakGain: 0.06 });
  } else if (mechanic === 'draw_one') {
    // Glissement vif de pioche de carte
    playFilteredNoise(ctx, {
      startTime: now + 0.04,
      duration: 0.16,
      filterType: 'bandpass',
      startFreq: 900,
      endFreq: 3200,
      q: 2.0,
      peakGain: 0.07
    });
  }
}

/** Fanfare courte de fin de manche / victoire */
export function playRoundResultSound(didWin = true) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = didWin
    ? [523.25, 659.25, 783.99, 1046.5] // Do Majeur ascendant
    : [392.0, 349.23, 311.13, 261.63]; // Mineur descendant sobre

  notes.forEach((freq, idx) => {
    playTone(ctx, {
      freq,
      type: 'triangle',
      startTime: now + idx * 0.09,
      duration: 0.45,
      peakGain: 0.085
    });
  });
}