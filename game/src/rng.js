// rng.js — deterministic seeded random for GYRE VAULT.
// Every run of game logic draws from one mulberry32 stream, so the same
// seed always rebuilds the same vault layout, the same draft offers and
// the same bounce jitter. No Math.random anywhere in game logic.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function rngInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Fisher-Yates with the seeded stream, returns a new shuffled array.
export function rngShuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// Deterministic pick of k distinct items from a list.
export function rngSample(rng, list, k) {
  return rngShuffle(rng, list).slice(0, Math.min(k, list.length));
}

// Seeded coin flip: true with probability p (0..1).
export function rngChance(rng, p) {
  return rng() < p;
}
