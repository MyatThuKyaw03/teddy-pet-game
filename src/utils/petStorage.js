export const STORAGE_KEY = 'koko_cozy_pet_state_v1';
export const MIN_STAT = 15;
export const MAX_STAT = 100;
export const INITIAL_COINS = 50;

// Realistic per-hour offline rates (stats never drop below MIN_STAT = 15)
const AWAKE_DECAY_PER_HOUR = {
  hunger: 5.5,
  happiness: 4.0,
  energy: 4.5,
};

const SLEEP_RATES_PER_HOUR = {
  hunger: -1.8, // gently gets slightly hungrier overnight
  happiness: -0.8,
  energy: 24.0, // steadily restores energy while asleep
};

export function clampStat(value) {
  return Math.round(Math.max(MIN_STAT, Math.min(MAX_STAT, value)) * 100) / 100;
}

/**
 * Allows active gameplay actions (like spending 10 Energy to play Bear-Uno)
 * to go down to 0 cleanly while still clamping max at 100.
 */
export function clampActiveEnergy(value) {
  return Math.round(Math.max(0, Math.min(MAX_STAT, value)) * 100) / 100;
}

/**
 * Passive/offline decay never drops a stat below MIN_STAT (15) so the bear never dies;
 * if Energy is already below 15 from active play, passive decay leaves it as-is.
 */
function decayStat(current, delta) {
  if (current <= MIN_STAT) return current;
  return clampStat(current - delta);
}

export function createDefaultState(now = Date.now()) {
  return {
    hunger: 80,
    happiness: 84,
    energy: 86,
    honeyCoins: INITIAL_COINS,
    isSleeping: false,
    lastUpdated: now,
  };
}

/**
 * Applies realistic stat decay (or sleep energy recovery) for the elapsed time
 * since lastUpdated, flooring passive decay cleanly at MIN_STAT (15).
 */
export function applyElapsedTime(state, now = Date.now()) {
  const prevTimestamp = typeof state.lastUpdated === 'number' ? state.lastUpdated : now;
  const elapsedMs = Math.max(0, now - prevTimestamp);
  const elapsedHours = elapsedMs / 3600000;
  const elapsedMinutes = elapsedMs / 60000;

  if (elapsedMs < 1000) {
    return {
      nextState: { ...state, lastUpdated: now },
      elapsedMinutes: 0,
    };
  }

  let hunger = state.hunger;
  let happiness = state.happiness;
  let energy = state.energy;

  if (state.isSleeping) {
    hunger = decayStat(hunger, Math.abs(SLEEP_RATES_PER_HOUR.hunger) * elapsedHours);
    happiness = decayStat(happiness, Math.abs(SLEEP_RATES_PER_HOUR.happiness) * elapsedHours);
    energy = clampActiveEnergy(energy + SLEEP_RATES_PER_HOUR.energy * elapsedHours);
  } else {
    hunger = decayStat(hunger, AWAKE_DECAY_PER_HOUR.hunger * elapsedHours);
    happiness = decayStat(happiness, AWAKE_DECAY_PER_HOUR.happiness * elapsedHours);
    energy = decayStat(energy, AWAKE_DECAY_PER_HOUR.energy * elapsedHours);
  }

  return {
    nextState: {
      ...state,
      hunger,
      happiness,
      energy,
      lastUpdated: now,
    },
    elapsedMinutes,
  };
}

export function loadPetState() {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultState(now);
      savePetState(fresh);
      return { state: fresh, elapsedMinutes: 0, isReturning: false };
    }

    const parsed = JSON.parse(raw);
    const sanitized = {
      hunger: typeof parsed.hunger === 'number' ? clampStat(parsed.hunger) : 80,
      happiness: typeof parsed.happiness === 'number' ? clampStat(parsed.happiness) : 84,
      energy: typeof parsed.energy === 'number' ? clampActiveEnergy(parsed.energy) : 86,
      honeyCoins:
        typeof parsed.honeyCoins === 'number' && Number.isFinite(parsed.honeyCoins)
          ? Math.max(0, Math.floor(parsed.honeyCoins))
          : INITIAL_COINS,
      isSleeping: Boolean(parsed.isSleeping),
      lastUpdated: typeof parsed.lastUpdated === 'number' ? parsed.lastUpdated : now,
    };

    const { nextState, elapsedMinutes } = applyElapsedTime(sanitized, now);
    savePetState(nextState);
    return { state: nextState, elapsedMinutes, isReturning: true };
  } catch {
    const fresh = createDefaultState(now);
    return { state: fresh, elapsedMinutes: 0, isReturning: false };
  }
}

export function savePetState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode write errors gracefully
  }
}
