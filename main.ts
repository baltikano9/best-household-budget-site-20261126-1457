// Hand-in program for the Tallyhouse household budget site (Node 22, standard library only).
// The site is the app/ folder: plain static files, no build step, nothing loaded from another origin.
// This program copies app/ and screenshots/ to the output directory and writes dossier.json there
// with the vendored make.fun library, which the scorer rebuilds and compares byte for byte.
//
// Run it:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text of 160 KiB, at most 4 screenshots of 256 KiB, app/ within 993 entries and 16 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

/** Copies the site and its screenshots into the output directory. */
function copySite(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'app'), join(outDir, 'app'), { recursive: true });
  const shots = join(here, 'screenshots');
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
  else console.error('main.ts: screenshots/ is missing; take 3 or 4 screenshots (see shots.json) before handing in.');
}

/** Writes dossier.json, or prints why the library refused and sets a failing exit code. */
function writeDossier(): void {
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
    console.log(`Tallyhouse written to ${outDir}: app/, screenshots/ and dossier.json`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

copySite();
writeDossier();
