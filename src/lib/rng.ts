export type Rng = () => number;

/** RNG deterministik untuk pengujian. */
export function mulberry32(seed: number): Rng {
  let state = seed >>> 0;
  return function next() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function randomStep(
  rng: Rng,
  min: number,
  max: number,
  step = 1,
): number {
  const safeStep = Math.max(1, Math.floor(step));
  const count = Math.floor((max - min) / safeStep) + 1;
  const index = Math.floor(rng() * count);
  return min + index * safeStep;
}

export function pick<T>(rng: Rng, values: readonly T[]): T {
  if (values.length === 0) throw new Error("Tidak ada pilihan yang tersedia.");
  return values[Math.floor(rng() * values.length)] as T;
}

export function shuffle<T>(rng: Rng, values: readonly T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Seed acak untuk produksi; tetap bisa diganti RNG deterministik di test. */
export function createRng(): Rng {
  return Math.random;
}
