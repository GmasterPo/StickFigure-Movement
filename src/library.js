// SPDX-License-Identifier: MIT
// The movement clip library: 22 clips covering idle, ground locomotion, air
// control and vertical traversal, plus lookup helpers and state presets.

import { searchManifest } from '../vendor/stickfigure-engine.mjs';
import { LOCOMOTION } from './clips/locomotion.js';
import { AIR_MOVES } from './clips/air.js';
import { GROUND_MOVES } from './clips/ground.js';
import { CLIMB_MOVES } from './clips/climb.js';

export const MOTION_DEFS = [...LOCOMOTION, ...AIR_MOVES, ...GROUND_MOVES, ...CLIMB_MOVES];
export const MOTIONS_BY_ID = Object.fromEntries(MOTION_DEFS.map((m) => [m.id, m]));
export const CLIPS = new Map(MOTION_DEFS.map((m) => [m.id, m.clip]));
export const CLIP_IDS = MOTION_DEFS.map((m) => m.id);

export const ENTRIES = MOTION_DEFS.map((motion) => ({
  id: motion.id,
  name: motion.name,
  action: motion.action,
  style: motion.style,
  complexity: motion.complexity,
  tags: motion.tags,
  description: motion.description,
  ...(motion.moves ? { moves: motion.moves } : {}),
}));

export const GROUPS = {
  locomotion: {
    label: 'Locomotion',
    description: 'Idle, walk, backpedal, run, sprint, turn, skid and crouch cycles.',
    ids: LOCOMOTION.map((m) => m.id),
  },
  air: {
    label: 'Jump & Land',
    description: 'Launch, rise, fall, soft landing and hard landing.',
    ids: AIR_MOVES.map((m) => m.id),
  },
  ground: {
    label: 'Ground Moves',
    description: 'Slide and evasive roll with invulnerability windows.',
    ids: GROUND_MOVES.map((m) => m.id),
  },
  climb: {
    label: 'Climb & Parkour',
    description: 'Ladder climb, wall slide, wall jump, parkour vault, ledge hang and mantle.',
    ids: CLIMB_MOVES.map((m) => m.id),
  },
};

export function getMotion(id) {
  const motion = MOTIONS_BY_ID[id];
  if (!motion) throw new Error(`Unknown movement clip "${id}"`);
  return motion;
}

export function getClip(id) {
  return getMotion(id).clip;
}

export function clipsByGroup(group) {
  const def = GROUPS[group];
  if (!def) throw new Error(`Unknown group "${group}"`);
  return def.ids.map((id) => MOTIONS_BY_ID[id]);
}

export function searchMotions(query = {}) {
  return searchManifest({ animations: ENTRIES }, query);
}

/**
 * State map for AnimationStateMachine: every clip is a state, plus the
 * controller's favourite transitions. Games can use this as-is or pick clips.
 */
export function buildLocomotionStates() {
  const states = {};
  for (const motion of MOTION_DEFS) {
    states[motion.id] = {
      clip: motion.id,
      loop: motion.loop,
      fadeIn: motion.action === 'land' ? 0.05 : 0.1,
      meta: { action: motion.action },
    };
  }
  return states;
}

/** Suggested crossfade durations by transition, in seconds. */
export const TRANSITION_TIMES = {
  toIdle: 0.16,
  walkToRun: 0.14,
  toJump: 0.06,
  toFall: 0.12,
  toLand: 0.05,
  toSlide: 0.06,
  toRoll: 0.06,
  toClimb: 0.12,
};
