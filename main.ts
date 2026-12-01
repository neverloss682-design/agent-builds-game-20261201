// Star Catcher entry for the make.fun video-on-X bounty
// "The agent builds a game from one prompt"
// (post-x-the-agent-builds-a-game-from-20261201-0800).
//
// Node 22, standard library only. COPY-ONLY: it copies files out of this
// repository into the output directory and writes one small, fixed
// dossier.json describing the entry. No network, no wall clock, no files
// outside the repository, so two runs write the same bytes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER = {
  title: 'Star Catcher',
  prompt:
    'Build a tiny arcade game: catch falling stars in a basket, 60 seconds, score, 3 lives, start screen and game-over screen.',
  bounty: 'post-x-the-agent-builds-a-game-from-20261201-0800',
  bounty_url: 'https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800',
  game: 'game/index.html',
  video: 'video/agent-builds-game.mp4',
  play_code: 'makefun-mousse-racket-coin',
  referral_code: 'rxkz0r78',
};

function copyIfPresent(src, dest) {
  if (existsSync(src)) {
    cpSync(src, dest, { recursive: true });
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });

try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${err.message}`);
  process.exit(1);
}

// The game, its screenshots, and the build video ride along so the entry is self-contained.
copyIfPresent(join(BOT_DIR, 'game'), join(OUTPUT_DIR, 'game'));
copyIfPresent(join(BOT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
copyIfPresent(join(BOT_DIR, 'video'), join(OUTPUT_DIR, 'video'));
// The README rides along too, so the entry documents itself.
copyIfPresent(join(BOT_DIR, 'README.md'), join(OUTPUT_DIR, 'README.md'));

writeFileSync(join(OUTPUT_DIR, 'dossier.json'), JSON.stringify(DOSSIER, null, 2) + '\n');
