/**
 * Generador pseudoaleatorio determinista (Mulberry32) basado en semilla entera.
 * Garantiza reproducibilidad exacta: misma semilla + misma configuración = mismo dataset.
 */

export interface SeededRng {
  next: () => number;
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  chance: (probability: number) => boolean;
  float: (min: number, max: number, decimals?: number) => number;
}

export function normalizeSeed(seed: number | string): number {
  const n = typeof seed === "number" ? seed : Number(seed);
  if (Number.isFinite(n)) return (Math.floor(Math.abs(n)) >>> 0) || 1;
  return 2026;
}

export function createRng(seed: number | string): SeededRng {
  let state = normalizeSeed(seed);
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    int(min: number, max: number) {
      return Math.floor(next() * (max - min + 1)) + min;
    },
    pick<T>(items: readonly T[]): T {
      return items[Math.floor(next() * items.length)]!;
    },
    chance(probability: number) {
      return next() < probability;
    },
    float(min: number, max: number, decimals = 2) {
      const val = next() * (max - min) + min;
      const factor = 10 ** decimals;
      return Math.round(val * factor) / factor;
    },
  };
}
