// SPDX-License-Identifier: MIT
// Shared helpers for the movement clip library.
//
// All clips are authored relative to BASIC_POSE (relaxed standing) so a clip
// only describes the motion that matters. Root channels move the hips: x is
// forward travel, y is negative upward, rot leans the whole body.

import { BASIC_POSE, clipFromPoses } from '../vendor/stickfigure-engine.mjs';

/** Keyframe helper: `k(0.2, { 'thigh.L': -20 }, { y: -4 })`. */
export function k(time, rotations = {}, root = {}, ease = 'easeInOutSine') {
  return [time, { rotations: { ...BASIC_POSE, ...rotations }, root: { x: 0, y: 0, rot: 0, ...root }, ease }];
}

/** Keyframe with a complete pose object (already merged). */
export function kp(time, pose, ease) {
  return [time, { ...pose, ease: ease || pose.ease || 'easeInOutSine' }];
}

/**
 * Declarative movement clip factory.
 * @param {object} def
 * @param {'idle'|'walk'|'run'|'sprint'|'jump'|'land'|'slide'|'roll'|'climb'|'wall'|'parkour'|'turn'|'crouch'|'skid'} def.action
 */
export function defineMotion(def) {
  const {
    id, name, action, style = 'realistic', complexity = 2, tags = [], description = '',
    duration, loop = 'loop', keys, events = [], moves = null, ease = 'easeInOutSine', meta = {},
  } = def;
  if (!id || !keys?.length) throw new Error(`defineMotion("${id}") needs keys`);
  const clip = clipFromPoses(id, keys, {
    name,
    duration: duration || keys[keys.length - 1][0],
    loop,
    ease,
    events,
    meta: {
      action,
      style,
      complexity,
      tags,
      license: 'MIT',
      source: 'original-procedural',
      repository: 'StickFigure-Movement',
      skeleton: 'stick-humanoid',
      ...meta,
    },
  });
  return { id, name, action, style, complexity, tags, description, duration: clip.duration, loop, events, moves, clip };
}

/** Neutral standing deltas reused by several clips. */
export const STAND = {
  'upperArm.R': 7,
  'foreArm.R': -16,
  'upperArm.L': -9,
  'foreArm.L': -12,
};

/** A light athletic crouch. */
export const READY = {
  'thigh.L': -22,
  'shin.L': 34,
  'foot.L': -10,
  'thigh.R': 18,
  'shin.R': 30,
  'foot.R': -12,
  'upperArm.R': -12,
  'foreArm.R': -40,
  'upperArm.L': -8,
  'foreArm.L': -46,
  'spine': 10,
  'chest': -4,
  'head': -4,
};
