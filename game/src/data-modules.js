// data-modules.js — the 13 draftable modules of GYRE VAULT.
// After every cleared vault the player drafts 1 of 3 offered modules.
// Each module is one flag on the run's mod set; physics.js and
// entities.js read those flags, so a module changes real behaviour.

export const MODULES = [
  { id: 'extra-bounce', name: 'EXTRA BOUNCE', icon: '+1', maxStacks: 2,
    desc: '+1 bounce before the orb starts to tire. Chains last longer.' },
  { id: 'magnet-catch', name: 'MAGNET CATCH', icon: 'U', maxStacks: 1,
    desc: 'Catcher pulls a slow orb in from 90px away.' },
  { id: 'twin-ring', name: 'TWIN RING', icon: '8', maxStacks: 1,
    desc: 'Every ring scores twice when threaded cleanly.' },
  { id: 'slow-mo', name: 'SLOW-MO', icon: 'S', maxStacks: 1,
    desc: 'Hold SHIFT to slow the orb to 45% while aiming the catch.' },
  { id: 'heavy-orb', name: 'HEAVY ORB', icon: 'H', maxStacks: 2,
    desc: 'Orb keeps 12% more speed after every bounce.' },
  { id: 'wide-catcher', name: 'WIDE CATCHER', icon: 'W', maxStacks: 1,
    desc: 'Catcher is 60% wider. Forgiving returns.' },
  { id: 'bumper-boost', name: 'BUMPER BOOST', icon: 'B', maxStacks: 2,
    desc: 'Bumpers pay triple and kick the orb 25% faster.' },
  { id: 'ring-sense', name: 'RING SENSE', icon: 'R', maxStacks: 1,
    desc: 'Rings glow gold and show their multiplier from afar.' },
  { id: 'combo-keeper', name: 'COMBO KEEPER', icon: 'K', maxStacks: 1,
    desc: 'A caught orb keeps half its combo into the next launch.' },
  { id: 'ghost-pass', name: 'GHOST PASS', icon: 'G', maxStacks: 1,
    desc: 'The orb phases through one dead zone per vault.' },
  { id: 'time-dilate', name: 'TIME DILATE', icon: 'T', maxStacks: 1,
    desc: 'The whole vault runs 15% slower. More thinking time.' },
  { id: 'score-doubler', name: 'SCORE DOUBLER', icon: 'x2', maxStacks: 1,
    desc: 'All points x2 — but the orb tires 10% faster.' },
  { id: 'second-wind', name: 'SECOND WIND', icon: '1UP', maxStacks: 1,
    desc: 'Once per run, a lost orb returns instead of a lost life.' },
];

export function freshModSet() {
  const set = {};
  for (const m of MODULES) set[m.id] = 0;
  return set;
}

export function moduleById(id) {
  return MODULES.find((m) => m.id === id) || null;
}
