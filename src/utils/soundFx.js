/**
 * Soft, cozy Web Audio API synthesizer — zero external audio files needed.
 * Lazily unlocks AudioContext on user interaction and persists mute state in localStorage.
 */

const MUTE_STORAGE_KEY = 'koko_cozy_sound_muted_v1';

let audioCtx = null;
let muted = readInitialMute();

function readInitialMute() {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(nextMuted) {
  muted = Boolean(nextMuted);
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage errors
  }
  return muted;
}

function getContext() {
  if (muted || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({
  type = 'sine',
  startFreq = 440,
  endFreq = 440,
  duration = 0.12,
  gain = 0.1,
  delay = 0,
}) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.018, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.015);
}

/** Gentle bubbly pop when petting Ko Ko Bear */
export function playPetPop() {
  const pitchJitter = 0.94 + Math.random() * 0.14;
  playTone({
    type: 'sine',
    startFreq: 360 * pitchJitter,
    endFreq: 640 * pitchJitter,
    duration: 0.11,
    gain: 0.11,
  });
  playTone({
    type: 'triangle',
    startFreq: 720 * pitchJitter,
    endFreq: 960 * pitchJitter,
    duration: 0.08,
    gain: 0.045,
    delay: 0.025,
  });
}

/** Cute cozy double-nom bounce when feeding snacks */
export function playChomp() {
  playTone({
    type: 'triangle',
    startFreq: 270,
    endFreq: 420,
    duration: 0.09,
    gain: 0.11,
    delay: 0,
  });
  playTone({
    type: 'triangle',
    startFreq: 320,
    endFreq: 520,
    duration: 0.11,
    gain: 0.11,
    delay: 0.12,
  });
}

/** Warm sparkling coin chime for Honey Coins & unlocks */
export function playCoinChime() {
  playTone({
    type: 'sine',
    startFreq: 880,
    endFreq: 880,
    duration: 0.14,
    gain: 0.09,
    delay: 0,
  });
  playTone({
    type: 'sine',
    startFreq: 1318.5,
    endFreq: 1318.5,
    duration: 0.24,
    gain: 0.1,
    delay: 0.075,
  });
  playTone({
    type: 'triangle',
    startFreq: 1760,
    endFreq: 1760,
    duration: 0.18,
    gain: 0.04,
    delay: 0.1,
  });
}

/** Soft airy paper-flip whoosh for Bear-Uno cards */
export function playCardFlip() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.095;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Tiny soft card snap body
  playTone({
    type: 'sine',
    startFreq: 250,
    endFreq: 180,
    duration: 0.055,
    gain: 0.055,
  });
}

/** Playful boing cue for +2 / +4 / Skip / Reverse actions */
export function playCardSpecial() {
  playCardFlip();
  playTone({
    type: 'triangle',
    startFreq: 420,
    endFreq: 680,
    duration: 0.14,
    gain: 0.085,
    delay: 0.03,
  });
}

/** Cheerful pastel arpeggio for UNO! call or round victory */
export function playUnoFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({
      type: 'sine',
      startFreq: freq,
      endFreq: freq,
      duration: idx === notes.length - 1 ? 0.28 : 0.13,
      gain: 0.085,
      delay: idx * 0.07,
    });
  });
}

/** Soft bedtime lullaby or gentle wake-up chime */
export function playSleepToggle(goingToSleep) {
  if (goingToSleep) {
    playTone({ type: 'sine', startFreq: 587.3, endFreq: 587.3, duration: 0.18, gain: 0.075, delay: 0 });
    playTone({ type: 'sine', startFreq: 440, endFreq: 440, duration: 0.26, gain: 0.075, delay: 0.12 });
  } else {
    playTone({ type: 'sine', startFreq: 440, endFreq: 440, duration: 0.14, gain: 0.075, delay: 0 });
    playTone({ type: 'sine', startFreq: 659.25, endFreq: 659.25, duration: 0.22, gain: 0.08, delay: 0.1 });
  }
}

/** Pillowy soft click for wardrobe dressing & stamps */
export function playSoftTap() {
  playTone({
    type: 'sine',
    startFreq: 520,
    endFreq: 400,
    duration: 0.06,
    gain: 0.075,
  });
}
