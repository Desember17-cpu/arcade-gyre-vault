// data-vaults.js — the 8 vaults of GYRE VAULT.
// One job: describe each vault (name, accent colour, rings, shards, clear target, boss).
// The vault order is the difficulty ladder; the Warden waits in vault 4 and vault 8.
export const VAULTS = [
  { name: 'COPPER',   sub: 'The First Hall',  accent: '#e08a4c', ring: '#ffd27a', rings: 3, shards: 2,  target: 3,  boss: null,           speed: 300, blurb: 'Learn the launch. One ring, one catch.' },
  { name: 'SILVER',   sub: 'The Quiet Gallery', accent: '#c9d4e8', ring: '#ffe9a8', rings: 4, shards: 3,  target: 4,  boss: null,           speed: 330, blurb: 'Rings drift. Aim ahead of the glow.' },
  { name: 'GOLD',     sub: 'The Gilded Maze', accent: '#f5c542', ring: '#ffe066', rings: 5, shards: 4,  target: 5,  boss: null,           speed: 360, blurb: 'Narrow rings pay x8. Wide rings pay safe.' },
  { name: 'CRYSTAL',  sub: 'Warden’s Gate',  accent: '#8fd8ff', ring: '#aef3ff', rings: 5, shards: 5,  target: 5,  boss: 'mirror',         speed: 380, blurb: 'BOSS: MIRROR WARDEN wakes. Break the shield.' },
  { name: 'VOID',     sub: 'The Hollow Deep', accent: '#9b7bff', ring: '#c9a8ff', rings: 6, shards: 6,  target: 6,  boss: null,           speed: 400, blurb: 'Dead zones eat slow orbs. Keep it fast.' },
  { name: 'STORM',    sub: 'The Gyre Howls',  accent: '#7fe0c3', ring: '#ffe066', rings: 6, shards: 7,  target: 6,  boss: null,           speed: 430, blurb: 'Walls slide. Rings ride the storm.' },
  { name: 'CROWN',    sub: 'The Gilded Throne', accent: '#ffd700', ring: '#fff3b0', rings: 7, shards: 8,  target: 7,  boss: null,           speed: 460, blurb: 'The ladder of rings. Climb it or fall.' },
  { name: 'ETERNITY', sub: 'The Last Vault',  accent: '#ff9df5', ring: '#ffd6ff', rings: 8, shards: 9,  target: 8,  boss: 'eternity',       speed: 490, blurb: 'FINAL BOSS: ETERNITY WARDEN. Three phases.' },
];

export const VAULT_COUNT = VAULTS.length;

// Difficulty tiers: same vaults, harsher numbers. Endless repeats vault 8.
export const TIERS = [
  { id: 'APPRENTICE', label: 'APPRENTICE', lives: 4, orbSlow: 0.955, shardScale: 0.8, note: 'Learn the gyre' },
  { id: 'VAULTBORN',  label: 'VAULTBORN',  lives: 3, orbSlow: 0.94,  shardScale: 1.0, note: 'The true vault' },
  { id: 'ETERNAL',    label: 'ETERNAL',    lives: 2, orbSlow: 0.925, shardScale: 1.25, note: 'No mercy' },
];

// Score paid per bounce, multiplied by the live chain multiplier.
export const BOUNCE_POINTS = 25;
// Score paid per ring, multiplied by the ring value and the chain multiplier.
export const RING_POINTS = 500;
// Chain multiplier: +0.25 per bounce, capped here.
export const MULT_CAP = 8;
