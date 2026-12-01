// data-vaults.js — the 8 vaults of GYRE VAULT, Copper to Eternity.
// A vault is a parameter table; the exact bumper/gem placement is built
// from it by entities.js with the seeded stream, so every layout is
// reproducible from its vault index. Boss vaults (4 and 8) add the
// MIRROR WARDEN with its moving walls, fake rings and dead zones.
// parScore is the score a clean run should beat in that vault; clearing
// above par prints PAR BEATEN and pays a bonus.

export const VAULT_COUNT = 8;

export const VAULTS = [
  {
    name: 'COPPER VAULT', tier: 'TIER I', accent: '#e08a4c', dim: '#7a4a22',
    bumpers: 6, rings: [{ mult: 2, r: 46 }, { mult: 2, r: 46 }],
    gems: 4, wallSpeed: 0, boss: false, decay: 0.996, base: 100, parScore: 8000,
    blurb: 'Learn the launch. Bounce, bank, catch.',
  },
  {
    name: 'SILVER VAULT', tier: 'TIER I', accent: '#cfd6e4', dim: '#5d6b82',
    bumpers: 8, rings: [{ mult: 2, r: 42 }, { mult: 4, r: 34 }],
    gems: 5, wallSpeed: 0, boss: false, decay: 0.994, base: 120, parScore: 20000,
    blurb: 'A x4 ring appears. Thread it or play safe.',
  },
  {
    name: 'GOLD VAULT', tier: 'TIER I', accent: '#f2c14e', dim: '#8a6a1d',
    bumpers: 9, rings: [{ mult: 2, r: 40 }, { mult: 4, r: 32 }, { mult: 4, r: 32 }],
    gems: 6, wallSpeed: 0.35, boss: false, decay: 0.992, base: 140, parScore: 38000,
    blurb: 'The walls start to breathe. Time your launch.',
  },
  {
    name: 'CRYSTAL VAULT', tier: 'TIER II', accent: '#7fe3ff', dim: '#2b6d84',
    bumpers: 10, rings: [{ mult: 4, r: 34 }, { mult: 4, r: 30 }, { mult: 8, r: 22 }],
    gems: 6, wallSpeed: 0.6, boss: true, bossName: 'MIRROR WARDEN',
    decay: 0.99, base: 180, parScore: 65000, blurb: 'BOSS: the Warden mirrors your orb.',
  },
  {
    name: 'VOID VAULT', tier: 'TIER II', accent: '#b78cff', dim: '#5b3a99',
    bumpers: 11, rings: [{ mult: 4, r: 32 }, { mult: 8, r: 24 }, { mult: 8, r: 22 }],
    gems: 7, wallSpeed: 0.8, boss: false, decay: 0.988, base: 220, parScore: 100000,
    blurb: 'Dead zones eat slow orbs. Keep it moving.',
  },
  {
    name: 'STORM VAULT', tier: 'TIER II', accent: '#8cff9e', dim: '#2f7a44',
    bumpers: 12, rings: [{ mult: 4, r: 30 }, { mult: 8, r: 24 }, { mult: 8, r: 20 }],
    gems: 7, wallSpeed: 1.0, boss: false, decay: 0.986, base: 260, parScore: 150000,
    blurb: 'Walls slam. Rings shrink. Nerves hold.',
  },
  {
    name: 'CROWN VAULT', tier: 'TIER III', accent: '#ffd94d', dim: '#8a6d12',
    bumpers: 13, rings: [{ mult: 8, r: 24 }, { mult: 8, r: 22 }, { mult: 8, r: 20 }],
    gems: 8, wallSpeed: 1.2, boss: false, decay: 0.984, base: 320, parScore: 220000,
    blurb: 'Only x8 rings now. Risk is the only currency.',
  },
  {
    name: 'ETERNITY VAULT', tier: 'TIER III', accent: '#ff5d8f', dim: '#8a2347',
    bumpers: 14, rings: [{ mult: 8, r: 22 }, { mult: 8, r: 20 }, { mult: 8, r: 18 }],
    gems: 8, wallSpeed: 1.5, boss: true, bossName: 'MIRROR WARDEN PRIME',
    decay: 0.982, base: 400, parScore: 320000, blurb: 'FINAL BOSS: two phases, fake rings, no mercy.',
  },
];

// Boss phases: phase 1 moving mirror wall, phase 2 adds fake rings + dead zones.
export const WARDEN_PHASES = [
  { name: 'PHASE 1 — MIRROR WALL', wallCount: 1, fakeRings: 0, deadZones: 0, speed: 1.0 },
  { name: 'PHASE 2 — FALSE RINGS', wallCount: 2, fakeRings: 2, deadZones: 2, speed: 1.6 },
];

export function vaultByIndex(i) {
  return VAULTS[Math.max(0, Math.min(VAULTS.length - 1, i))];
}
