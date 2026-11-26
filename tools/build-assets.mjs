#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Builds animations/, assets/ and manifest.json from the movement clip library.

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bakeLibrary } from './bake-lib.mjs';
import { ENTRIES, CLIPS, GROUPS, MOTION_DEFS } from '../src/library.js';
import { validateClip, validateManifest, summarizeManifest } from '../vendor/stickfigure-engine.mjs';

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

let failed = false;
for (const motion of MOTION_DEFS) {
  const check = validateClip(motion.clip.toJSON());
  if (!check.ok) {
    failed = true;
    console.error(`invalid clip ${motion.id}: ${check.errors.join('; ')}`);
  }
}
if (failed) process.exit(1);

const manifest = await bakeLibrary({
  entries: ENTRIES,
  clips: CLIPS,
  groups: GROUPS,
  outDir,
  manifest: {
    repository: {
      name: 'StickFigure-Movement',
      description: 'Reusable stick-figure locomotion and platforming animation: idle, walk, run, sprint, jump, land, slide, roll, climb, wall jump, parkour, turning and direction changes, with a playable JavaScript controller.',
      url: 'https://github.com/GmasterPo/StickFigure-Movement',
      keywords: ['stick-figure', 'platformer', 'locomotion', 'animation', 'canvas', 'javascript', 'parkour'],
    },
    license: 'MIT',
    skeleton: 'stick-humanoid',
    engine: {
      name: 'StickFigure-Animation-Engine',
      version: '^1.0.0',
      url: 'https://github.com/GmasterPo/StickFigure-Animation-Engine',
    },
    attribution: 'Original procedural animation authored for the StickFigure Animation Ecosystem. MIT licensed.',
    relatedRepositories: [
      { name: 'StickFigure-Animation-Engine', role: 'runtime, rig, renderers, state machine' },
      { name: 'StickFigure-Combat', role: 'strikes, reactions and combat runtime' },
      { name: 'StickFigure-Physics', role: 'ragdoll and knockback simulation' },
    ],
    bake: { fps: 20, cell: 128, scale: 0.7, originX: 64, originY: 82 },
  },
});

const check = validateManifest(manifest);
if (!check.ok) {
  for (const error of check.errors) console.error(` - ${error}`);
  process.exit(1);
}
for (const warning of check.warnings) console.warn(`warning: ${warning}`);

const summary = summarizeManifest(manifest);
console.log(`StickFigure-Movement: ${summary.count} clips, ${summary.totalDuration}s of animation`);
console.log(`  actions: ${Object.entries(summary.byAction).map(([k, v]) => `${k}=${v}`).join(', ')}`);
console.log(`  atlases: ${Object.keys(manifest.atlases).join(', ')}`);
