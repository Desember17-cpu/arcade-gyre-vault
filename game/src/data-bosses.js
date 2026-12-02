// data-bosses.js — the two phased bosses of GYRE VAULT.
// One job: describe each Warden (phases, health, tricks, defeat bonus).
// The Mirror Warden guards vault 4; the Eternity Warden guards vault 8.
export const BOSSES = {
  mirror: {
    id: 'mirror',
    name: 'MIRROR WARDEN',
    title: 'Warden of the Crystal Gate',
    color: '#c9d4e8',
    shield: '#e8f4ff',
    phases: [
      { n: 1, label: 'PHASE 1 — THE REFLECTION', hp: 6, walls: 2, fakes: 1, dead: 1, move: 26, note: 'Walls slide. The shield turns your orb back.' },
      { n: 2, label: 'PHASE 2 — THE SHATTERING', hp: 8, walls: 3, fakes: 3, dead: 2, move: 48, note: 'Fake rings bloom. Dead zones open under the orb.' },
    ],
    defeatBonus: 5000,
    taunt: 'YOUR ORB IS MINE, THIEF.',
  },
  eternity: {
    id: 'eternity',
    name: 'ETERNITY WARDEN',
    title: 'Warden of the Last Vault',
    color: '#ff9df5',
    shield: '#ffd6ff',
    phases: [
      { n: 1, label: 'PHASE 1 — THE CROWN', hp: 8, walls: 3, fakes: 2, dead: 2, move: 40, note: 'The crown spins. Rings hide behind walls.' },
      { n: 2, label: 'PHASE 2 — THE STORM', hp: 10, walls: 4, fakes: 4, dead: 3, move: 62, note: 'Storm walls sweep the vault. Nothing stays still.' },
      { n: 3, label: 'PHASE 3 — ETERNITY', hp: 12, walls: 5, fakes: 5, dead: 4, move: 84, note: 'Everything moves. Thread the last true ring.' },
    ],
    defeatBonus: 15000,
    taunt: 'ETERNITY HAS NO EXIT.',
  },
};

// Boss health bar segments: one pip per hit the shield can still take.
export function bossPhaseOf(boss, phaseIndex) {
  return boss.phases[Math.min(phaseIndex, boss.phases.length - 1)];
}
