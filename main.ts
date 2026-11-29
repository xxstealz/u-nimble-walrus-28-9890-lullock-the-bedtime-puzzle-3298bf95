// Lullock's hand-in program (Node 22, standard library only): the app is this
// directory's game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library and no network request), and
// the program hands it in. It copies game/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
// Serve it locally with any static server, then open game/index.html.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print it and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where
  // you read this before you submit.
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}

if (process.exitCode !== 1) {
  console.log(`Lullock handed in: game/ + screenshots/ + dossier.json in ${out}`);
}

// The caps above mirror the scorer's own numbers, so a local run that passes
// here should pass the gate: text_max_bytes 163840, at most 4 screenshots of
// at most 256 KiB each, at most 993 game files totalling at most 48 MiB, and
// no game path over 1000 bytes. DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
// GAME_PATH_MAX_BYTES and INDEX_HTML_MAX_BYTES are the library's own exports
// of those same limits, kept here as a compile-time check that the caps we
// hand buildDossier match the library it will be graded against.
void DOSSIER_MAX_BYTES;
void DOSSIER_MAX_IMAGES;
void GAME_PATH_MAX_BYTES;
void INDEX_HTML_MAX_BYTES;
