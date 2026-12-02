// data-modules.js — the 13 draftable modules of GYRE VAULT.
// One job: describe each module (id, name, tier colour, one-line effect, apply key).
// A module is drafted between vaults: pick 1 of 3. Effects stack and lock together
// with ricochets, rings and the catch — that is the depth of the game.
export const MODULES = [
  { id: 'extra-bounce', name: 'EXTRA BOUNCE',  icon: '↻', tier: 'CORE',   color: '#ffd700', desc: 'Orb keeps +25% speed after every bounce.',      apply: 'bounceKeep' },
  { id: 'catch-magnet', name: 'CATCH MAGNET',  icon: '🧲', tier: 'CORE',   color: '#ff9df5', desc: 'Catch pad pulls the orb in from 90px away.',      apply: 'magnet' },
  { id: 'double-ring',  name: 'DOUBLE RING',   icon: '◎',  tier: 'CORE',   color: '#ffe066', desc: 'Every ring you thread counts twice.',              apply: 'doubleRing' },
  { id: 'slow-mo',      name: 'SLOW-MO',       icon: '◷',  tier: 'CORE',   color: '#8fd8ff', desc: 'Hold SHIFT: time crawls to 35% for aiming.',        apply: 'slowmo' },
  { id: 'gold-orb',     name: 'GOLD ORB',      icon: '●',  tier: 'GOLD',   color: '#f5c542', desc: 'All bounce points doubled. The orb turns gold.',    apply: 'goldOrb' },
  { id: 'wide-pad',     name: 'WIDE PAD',      icon: '▬',  tier: 'GOLD',   color: '#7fe0c3', desc: 'Catch pad 60% wider. Room to breathe.',             apply: 'widePad' },
  { id: 'ring-sense',   name: 'RING SENSE',    icon: '◉',  tier: 'GOLD',   color: '#c9a8ff', desc: 'True rings glow gold; fake rings show red cracks.',  apply: 'ringSense' },
  { id: 'bounce-boost', name: 'BOUNCE BOOST',  icon: '▲',  tier: 'GOLD',   color: '#ff8a5c', desc: 'Launch speed +20%. Faster orb, bigger chains.',     apply: 'boost' },
  { id: 'shield-orb',   name: 'SHIELD ORB',    icon: '⛨',  tier: 'MYTHIC', color: '#8fd8ff', desc: 'One free shard hit per vault. The orb flashes blue.', apply: 'shield' },
  { id: 'chain-saver',  name: 'CHAIN SAVER',   icon: '⚓',  tier: 'MYTHIC', color: '#ffd700', desc: 'A missed catch keeps half your chain multiplier.',  apply: 'chainSaver' },
  { id: 'vault-key',    name: 'VAULT KEY',     icon: '⚿',  tier: 'MYTHIC', color: '#ffe9a8', desc: 'Skip one vault target: clear with one fewer ring.',  apply: 'vaultKey' },
  { id: 'mirror-breaker', name: 'MIRROR BREAKER', icon: '✦', tier: 'MYTHIC', color: '#ff9df5', desc: 'Orb hits vs the Warden deal double damage.',        apply: 'mirrorBreaker' },
  { id: 'eternity-engine', name: 'ETERNITY ENGINE', icon: '∞', tier: 'MYTHIC', color: '#ffffff', desc: 'Orb never fully stops: minimum speed floor +40.', apply: 'engine' },
];

export const MODULE_COUNT = MODULES.length;

// Synergy notes shown on the draft screen so the choice reads as a real decision.
export const SYNERGIES = {
  'extra-bounce': 'Pairs with SLOW-MO: long chains stay aimable.',
  'catch-magnet': 'Pairs with WIDE PAD: catches feel effortless.',
  'double-ring': 'Pairs with GOLD ORB: rings become the jackpot.',
  'slow-mo': 'Pairs with EXTRA BOUNCE: steer the long chain.',
  'gold-orb': 'Pairs with DOUBLE RING: score explodes on rings.',
  'wide-pad': 'Pairs with CATCH MAGNET: the safety net.',
  'ring-sense': 'Pairs with MIRROR BREAKER: no fake rings in boss fights.',
  'bounce-boost': 'Pairs with CHAIN SAVER: fast chains, soft falls.',
  'shield-orb': 'Pairs with ETERNITY ENGINE: survive the shard storm.',
  'chain-saver': 'Pairs with BOUNCE BOOST: keep what you earn.',
  'vault-key': 'Pairs with DOUBLE RING: clear vaults in a flash.',
  'mirror-breaker': 'Pairs with RING SENSE: boss fights, solved.',
  'eternity-engine': 'Pairs with SHIELD ORB: the orb simply refuses to die.',
};
