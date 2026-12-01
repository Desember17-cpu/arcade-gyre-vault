# arcade-gyre-vault

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Desember17-cpu/arcade-gyre-vault/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Desember17-cpu/arcade-gyre-vault/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# GYRE VAULT — Launch-and-Ricochet Arcade

Launch the orb, ride every ricochet, catch it before it dies. Bumpers,
rings and walls pay per bounce; the combo climbs with every ricochet, and
a dropped orb costs a life.

**Vaults:** 8, each with its own layout. **Boss:** the MIRROR WARDEN,
2 phases — moving walls, fake rings and dead zones. **Modules:** draft
1 of 3 between vaults (13 modules, 3 stackable). **Meta:** an orb bank
that carries progress between runs. 3 difficulty tiers + endless.

## How to run

Open `game/index.html` in a browser — no network, no build step.

- **Mouse / Arrow keys** — aim and launch
- **R** — instant restart · **M** — mute

Deterministic seeded runs (seed 1337), original WebAudio synth, system
fonts only.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` into `MAKEFUN_OUTPUT_DIR`
and writes `dossier.json` via the kit's `vendor/makefun-game.ts` helper.
