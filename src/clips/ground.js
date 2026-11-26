// SPDX-License-Identifier: MIT
// Ground moves: the low slide and the evasive roll.

import { defineMotion, k } from '../poses.js';

const slide = defineMotion({
  id: 'slide',
  name: 'Slide',
  action: 'slide',
  complexity: 3,
  tags: ['slide', 'low-profile', 'momentum', 'i-frames'],
  description:
    'Baseball slide under obstacles or attacks. The lead leg extends, the trailing leg folds and the torso leans back. Momentum carries through the whole clip.',
  duration: 0.55,
  loop: 'once',
  events: [
    { time: 0.06, name: 'slide-start' },
    { time: 0.14, name: 'lowest' },
    { time: 0.46, name: 'slide-end' },
  ],
  moves: { speed: 240, height: 0.4, iFrames: [0.08, 0.42], loopable: false, friction: 0.6 },
  keys: [
    k(0.0, {
      'thigh.L': -28, 'shin.L': 24, 'thigh.R': 22, 'shin.R': 40,
      'upperArm.R': -34, 'foreArm.R': -60, 'upperArm.L': 26, 'foreArm.L': -50, spine: 12, head: -6,
    }, { y: 2, rot: 10 }),
    k(0.08, {
      'thigh.R': -56, 'shin.R': 74, 'thigh.L': 24, 'shin.L': 40,
      'upperArm.R': -20, 'foreArm.R': -30, 'upperArm.L': 18, 'foreArm.L': -28, spine: 4, head: 2,
    }, { y: 10, rot: -8 }, 'easeOutCubic'),
    k(0.16, {
      'thigh.R': -80, 'shin.R': 2, 'foot.R': 22, 'thigh.L': -42, 'shin.L': 98, 'foot.L': 4,
      'upperArm.R': 26, 'foreArm.R': -18, 'upperArm.L': 22, 'foreArm.L': -22, spine: -6, chest: 4, head: 12,
    }, { y: 20, rot: -26 }, 'easeOutQuad'),
    k(0.36, {
      'thigh.R': -76, 'shin.R': 4, 'foot.R': 20, 'thigh.L': -38, 'shin.L': 94,
      'upperArm.R': 22, 'foreArm.R': -22, 'upperArm.L': 18, 'foreArm.L': -26, spine: -4, head: 10,
    }, { y: 22, rot: -24 }),
    k(0.46, {
      'thigh.R': -44, 'shin.R': 40, 'thigh.L': -20, 'shin.L': 60,
      'upperArm.R': -10, 'foreArm.R': -50, 'upperArm.L': -6, 'foreArm.L': -54, spine: 10, head: -4,
    }, { y: 12, rot: 0 }, 'easeInOutSine'),
    k(0.55, {}, {}),
  ],
});

const roll = defineMotion({
  id: 'roll',
  name: 'Combat Roll',
  action: 'roll',
  complexity: 4,
  tags: ['roll', 'evade', 'i-frames', 'tuck'],
  description:
    'Full forward roll: tuck the chin, roll over the shoulder and come up running. Root rotation travels a full 360 degrees, so blend it on the shortest arc.',
  duration: 0.6,
  loop: 'once',
  events: [
    { time: 0.04, name: 'roll-start' },
    { time: 0.26, name: 'mid-roll' },
    { time: 0.5, name: 'roll-end' },
  ],
  moves: { speed: 260, iFrames: [0.04, 0.4], loopable: false, wrapsRootRotation: true },
  keys: [
    k(0.0, {
      'thigh.L': -26, 'shin.L': 34, 'thigh.R': 18, 'shin.R': 30,
      'upperArm.R': -30, 'foreArm.R': -50, 'upperArm.L': -26, 'foreArm.L': -54, spine: 12, head: -8,
    }, { y: 8, rot: 8 }),
    k(0.12, {
      'thigh.L': -60, 'shin.L': 104, 'thigh.R': -44, 'shin.R': 96, 'foot.L': -14, 'foot.R': -12,
      'upperArm.R': -60, 'foreArm.R': -120, 'upperArm.L': -56, 'foreArm.L': -124, spine: 30, chest: -10, head: -22,
    }, { y: 18, rot: -70 }, 'easeInCubic'),
    k(0.28, {
      'thigh.L': -66, 'shin.L': 112, 'thigh.R': -50, 'shin.R': 104,
      'upperArm.R': -66, 'foreArm.R': -126, 'upperArm.L': -62, 'foreArm.L': -128, spine: 34, chest: -12, head: -24,
    }, { y: 22, rot: -190 }),
    k(0.44, {
      'thigh.L': -40, 'shin.L': 70, 'thigh.R': -20, 'shin.R': 56,
      'upperArm.R': -50, 'foreArm.R': -80, 'upperArm.L': -44, 'foreArm.L': -84, spine: 20, head: -12,
    }, { y: 12, rot: -310 }, 'easeOutCubic'),
    k(0.54, {
      'thigh.L': -20, 'shin.L': 28, 'thigh.R': 14, 'shin.R': 24,
      'upperArm.R': -20, 'foreArm.R': -50, 'upperArm.L': -16, 'foreArm.L': -54, spine: 10, head: -4,
    }, { y: 4, rot: -356 }, 'easeOutQuad'),
    k(0.6, {}, { y: 0, rot: -360 }),
  ],
});

export const GROUND_MOVES = [slide, roll];
