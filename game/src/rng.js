// rng.js — deterministic seeded random for GYRE VAULT.
// One job: turn a numeric seed into a repeatable stream. No Date, no Math.random.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick k distinct items from an array using the seeded stream.
export function pickDistinct(rng, items, k) {
  const pool = items.slice();
  const out = [];
  while (out.length < k && pool.length > 0) {
    const i = Math.floor(rng() * pool.length);
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

// Integer in [min, max] inclusive from the seeded stream.
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// A stable hash of a short string, for turning vault names into seeds.
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
