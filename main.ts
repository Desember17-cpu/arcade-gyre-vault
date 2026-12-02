// main.ts — GYRE VAULT hand-in for best-arcade-game-20261201-2000.
// Written fresh in this session for @desember179. It copies the static
// game/ and the rendered screenshots/ beside this file into the output
// directory the grader provides, then writes dossier.json with the vendored
// make.fun library. Deterministic: same inputs, byte-identical outputs.
// It never deletes, renames or chmods the output directory itself, never
// touches the network, and never reads the wall clock.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps for this bounty: text cap shapes the dossier bytes,
// the rest refuse an entry the scorer would refuse outright.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}

// Notes for the next builder of this repo (not read by the grader):
// - Screenshots are rendered from game/src/shots.js poses (?shot=cover|
//   title|choice|end) in a real headless Chromium, then JPEG-compressed to
//   <=256 KiB each. Never hand-edit a screenshot: the gate checks that the
//   pixels come from this game's own code.
// - The game is deterministic in its posed shots (fixed seed 20261202 and
//   frozen time 12.4s) and seeded in live play; it uses no wall clock, no
//   unseeded random, and no network anywhere.
// - GYRE VAULT in one line: launch the orb, ride every ricochet, catch it
//   before it dies. 8 vaults, 2 phased Wardens, 13 draftable modules.
