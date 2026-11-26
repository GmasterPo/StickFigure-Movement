// SPDX-License-Identifier: MIT
// Jumping and landing: launch, rise, fall and the two landing weights.

import { defineMotion, k, READY } from '../poses.js';

const jumpStart = defineMotion({
  id: 'jump-start',
  name: 'Jump Start',
  action: 'jump',
  complexity: 2,
  tags: ['jump', 'launch', 'takeoff', 'anticipation'],
  description:
    'Crouch, load and explode upward. The anticipation is only two frames long, which keeps the jump responsive while still reading as a real push-off.',
  duration: 0.22,
  loop: 'once',
  events: [
    { time: 0.03, name: 'load' },
    { time: 0.14, name: 'takeoff' },
  ],
  moves: { impulseY: -1, loopable: false, transitionsTo: 'jump-rise' },
  keys: [
    k(0.0, READY, { y: 6, rot: 6 }),
    k(0.06, {
      ...READY,
      'thigh.L': -40, 'shin.L': 58, 'thigh.R': 32, 'shin.R': 54, spine: 16, head: -8,
      'upperArm.R': 20, 'foreArm.R': -20, 'upperArm.L': 24, 'foreArm.L': -16,
    }, { y: 12, rot: 10 }, 'easeOutSine'),
    k(0.14, {
      'thigh.L': -6, 'shin.L': 8, 'thigh.R': 4, 'shin.R': 6, 'foot.L': 14, 'foot.R': 12,
      'upperArm.R': -70, 'foreArm.R': -20, 'upperArm.L': -60, 'foreArm.L': -24, spine: 0, head: 4,
    }, { y: -6, rot: 2 }, 'easeOutCubic'),
    k(0.22, {
      'thigh.L': -16, 'shin.L': 24, 'thigh.R': 8, 'shin.R': 20, 'foot.L': 8, 'foot.R': 8,
      'upperArm.R': -110, 'foreArm.R': -24, 'upperArm.L': -96, 'foreArm.L': -30, spine: -2, head: 6,
    }, { y: -14, rot: 0 }, 'easeOutQuad'),
  ],
});

const jumpRise = defineMotion({
  id: 'jump-rise',
  name: 'Jump Rise',
  action: 'jump',
  complexity: 2,
  tags: ['loop', 'air', 'rising', 'tuck'],
  description:
    'Rising through the air with the knees tucked and the arms up. Loops so it can be held for any jump height.',
  duration: 0.5,
  loop: 'loop',
  moves: { loopable: true, air: true },
  keys: [
    k(0.0, {
      'thigh.L': -34, 'shin.L': 54, 'thigh.R': 10, 'shin.R': 44, 'foot.L': 10, 'foot.R': 8,
      'upperArm.R': -120, 'foreArm.R': -30, 'upperArm.L': -104, 'foreArm.L': -36, spine: -2, head: 8,
    }, { y: 0, rot: -2 }, 'easeInOutSine'),
    k(0.25, {
      'thigh.L': -28, 'shin.L': 46, 'thigh.R': 6, 'shin.R': 38,
      'upperArm.R': -116, 'foreArm.R': -36, 'upperArm.L': -100, 'foreArm.L': -42, spine: 0, head: 6,
    }, { y: -2, rot: 0 }, 'easeInOutSine'),
    k(0.5, {
      'thigh.L': -34, 'shin.L': 54, 'thigh.R': 10, 'shin.R': 44, 'foot.L': 10, 'foot.R': 8,
      'upperArm.R': -120, 'foreArm.R': -30, 'upperArm.L': -104, 'foreArm.L': -36, spine: -2, head: 8,
    }, { y: 0, rot: -2 }),
  ],
});

const jumpFall = defineMotion({
  id: 'jump-fall',
  name: 'Jump Fall',
  action: 'jump',
  complexity: 2,
  tags: ['loop', 'air', 'falling', 'reach'],
  description:
    'Falling pose: legs reach for the ground, arms float out for balance and the chest stays tall. Loops until the landing clip takes over.',
  duration: 0.5,
  loop: 'loop',
  moves: { loopable: true, air: true },
  keys: [
    k(0.0, {
      'thigh.L': -18, 'shin.L': 26, 'thigh.R': 12, 'shin.R': 20, 'foot.L': 16, 'foot.R': 14,
      'upperArm.R': -40, 'foreArm.R': -40, 'upperArm.L': -34, 'foreArm.L': -44, spine: 2, head: -2,
    }, { y: 0, rot: 2 }, 'easeInOutSine'),
    k(0.25, {
      'thigh.L': -14, 'shin.L': 20, 'thigh.R': 10, 'shin.R': 16,
      'upperArm.R': -26, 'foreArm.R': -50, 'upperArm.L': -22, 'foreArm.L': -52, spine: 4, head: -4,
    }, { y: 1, rot: 4 }, 'easeInOutSine'),
    k(0.5, {
      'thigh.L': -18, 'shin.L': 26, 'thigh.R': 12, 'shin.R': 20, 'foot.L': 16, 'foot.R': 14,
      'upperArm.R': -40, 'foreArm.R': -40, 'upperArm.L': -34, 'foreArm.L': -44, spine: 2, head: -2,
    }, { y: 0, rot: 2 }),
  ],
});

const landSoft = defineMotion({
  id: 'land-soft',
  name: 'Soft Landing',
  action: 'land',
  complexity: 2,
  tags: ['landing', 'absorb', 'quiet', 'recovery'],
  description:
    'Short absorb on touchdown: knees compress, hands drop and the body recovers in a third of a second. Used for small drops and jump landings with no damage.',
  duration: 0.3,
  loop: 'once',
  events: [
    { time: 0.0, name: 'touchdown' },
    { time: 0.08, name: 'absorb' },
  ],
  moves: { impactSpeed: 320, recovery: 0.2, loopable: false },
  keys: [
    k(0.0, { 'thigh.L': -20, 'shin.L': 30, 'thigh.R': 16, 'shin.R': 26, 'foot.L': 12, 'foot.R': 12, spine: 4 }, { y: 2, rot: 2 }),
    k(0.08, {
      'thigh.L': -38, 'shin.L': 56, 'foot.L': -12, 'thigh.R': 30, 'shin.R': 52, 'foot.R': -14,
      'upperArm.R': -24, 'foreArm.R': -40, 'upperArm.L': -20, 'foreArm.L': -44, spine: 16, head: -8,
    }, { y: 12, rot: 8 }, 'easeOutCubic'),
    k(0.18, { spine: 8, 'thigh.L': -24, 'shin.L': 36, 'thigh.R': 18, 'shin.R': 32, head: -3 }, { y: 6, rot: 5 }, 'easeOutQuad'),
    k(0.3, {}, {}),
  ],
});

const landHard = defineMotion({
  id: 'land-hard',
  name: 'Hard Landing',
  action: 'land',
  complexity: 3,
  tags: ['landing', 'heavy', 'impact', 'long-recovery'],
  description:
    'Heavy landing from a long fall: deep crouch, one hand to the floor and a slow rise. Perfect for communicating fall damage or a big drop.',
  duration: 0.45,
  loop: 'once',
  events: [
    { time: 0.0, name: 'touchdown' },
    { time: 0.06, name: 'impact' },
    { time: 0.34, name: 'recover' },
  ],
  moves: { impactSpeed: 700, recovery: 0.36, loopable: false, damageThreshold: 900 },
  keys: [
    k(0.0, { 'thigh.L': -22, 'shin.L': 30, 'thigh.R': 18, 'shin.R': 26, spine: 6 }, { y: 3, rot: 4 }),
    k(0.06, {
      'thigh.L': -56, 'shin.L': 84, 'foot.L': -20, 'thigh.R': 44, 'shin.R': 76, 'foot.R': -22,
      'upperArm.R': -18, 'foreArm.R': -14, 'hand.R': 20, 'upperArm.L': -14, 'foreArm.L': -18, spine: 26, chest: -6, head: -16,
    }, { y: 18, rot: 12 }, 'easeOutCubic'),
    k(0.2, {
      'thigh.L': -52, 'shin.L': 78, 'thigh.R': 40, 'shin.R': 70,
      'upperArm.R': -20, 'foreArm.R': -18, 'upperArm.L': -16, 'foreArm.L': -22, spine: 24, head: -14,
    }, { y: 17, rot: 12 }),
    k(0.34, { 'thigh.L': -32, 'shin.L': 46, 'thigh.R': 24, 'shin.R': 38, spine: 14, head: -6 }, { y: 8, rot: 8 }, 'easeInOutSine'),
    k(0.45, {}, {}),
  ],
});

export const AIR_MOVES = [jumpStart, jumpRise, jumpFall, landSoft, landHard];
