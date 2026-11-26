// SPDX-License-Identifier: MIT
// Ground locomotion: idle, walk, backpedal, run, sprint, turn, skid, crouch.

import { defineMotion, k, READY, STAND } from '../poses.js';

const idle = defineMotion({
  id: 'idle',
  name: 'Idle',
  action: 'idle',
  complexity: 1,
  tags: ['loop', 'standing', 'breathing', 'default'],
  description:
    'Relaxed standing idle with a slow breathing cycle and a subtle weight shift. Loops seamlessly and reads calm rather than frozen.',
  duration: 2.4,
  loop: 'loop',
  events: [{ time: 1.2, name: 'breath' }],
  moves: { speed: 0, loopable: true },
  keys: [
    k(0.0, { spine: 2, chest: -1, 'upperArm.L': -9, 'upperArm.R': 7 }, { y: 0 }, 'easeInOutSine'),
    k(0.6, { spine: 3, chest: 0, 'upperArm.L': -10, 'upperArm.R': 8, head: 1 }, { y: -0.8 }, 'easeInOutSine'),
    k(1.2, { spine: 2, chest: -1, 'upperArm.L': -8, 'upperArm.R': 6, head: -1 }, { y: 0 }, 'easeInOutSine'),
    k(1.8, { spine: 3, chest: -2, 'upperArm.L': -10, 'upperArm.R': 7, head: 0 }, { y: -0.6 }, 'easeInOutSine'),
    k(2.4, { spine: 2, chest: -1, 'upperArm.L': -9, 'upperArm.R': 7 }, { y: 0 }),
  ],
});

const walk = defineMotion({
  id: 'walk',
  name: 'Walk',
  action: 'walk',
  complexity: 2,
  tags: ['loop', 'ground', 'slow', 'cycles'],
  description:
    'Full walk cycle at roughly 1.1 cycles per second: contact, down, passing and up phases with contralateral arm swing. Loops seamlessly at the contact pose.',
  duration: 0.9,
  loop: 'loop',
  events: [
    { time: 0.0, name: 'footstep-left' },
    { time: 0.45, name: 'footstep-right' },
  ],
  moves: { speed: 78, strideLength: 62, loopable: true, gait: 'walk' },
  keys: [
    k(0.0, {
      'thigh.L': -24, 'shin.L': 6, 'foot.L': 2,
      'thigh.R': 20, 'shin.R': 30, 'foot.R': 8,
      'upperArm.R': -18, 'foreArm.R': -22, 'upperArm.L': 14, 'foreArm.L': -8, spine: 2,
    }, { rot: 3 }),
    k(0.225, {
      'thigh.L': -6, 'shin.L': 10, 'foot.L': -2,
      'thigh.R': 6, 'shin.R': 54, 'foot.R': 12,
      'upperArm.R': 2, 'foreArm.R': -18, 'upperArm.L': 2, 'foreArm.L': -12, spine: 2,
    }, { y: 2, rot: 3 }),
    k(0.45, {
      'thigh.R': -24, 'shin.R': 6, 'foot.R': 2,
      'thigh.L': 20, 'shin.L': 30, 'foot.L': 8,
      'upperArm.L': -18, 'foreArm.L': -22, 'upperArm.R': 14, 'foreArm.R': -8, spine: 2,
    }, { rot: 3 }),
    k(0.675, {
      'thigh.R': -6, 'shin.R': 10, 'foot.R': -2,
      'thigh.L': 6, 'shin.L': 54, 'foot.L': 12,
      'upperArm.L': 2, 'foreArm.L': -18, 'upperArm.R': 2, 'foreArm.R': -12, spine: 2,
    }, { y: 2, rot: 3 }),
    k(0.9, {
      'thigh.L': -24, 'shin.L': 6, 'foot.L': 2,
      'thigh.R': 20, 'shin.R': 30, 'foot.R': 8,
      'upperArm.R': -18, 'foreArm.R': -22, 'upperArm.L': 14, 'foreArm.L': -8, spine: 2,
    }, { rot: 3 }),
  ],
});

const backpedal = defineMotion({
  id: 'walk-backpedal',
  name: 'Backpedal',
  action: 'walk',
  complexity: 2,
  tags: ['loop', 'ground', 'backward', 'defensive'],
  description:
    'Reverse walk with shorter steps, an upright torso and the hands up. Reads as cautious retreat rather than a run turned around.',
  duration: 0.9,
  loop: 'loop',
  events: [
    { time: 0.0, name: 'footstep-right' },
    { time: 0.45, name: 'footstep-left' },
  ],
  moves: { speed: -52, strideLength: 48, loopable: true, gait: 'backpedal' },
  keys: [
    k(0.0, {
      'thigh.L': 10, 'shin.L': 24, 'foot.L': 6,
      'thigh.R': -12, 'shin.R': 34, 'foot.R': 4,
      'upperArm.R': -24, 'foreArm.R': -54, 'upperArm.L': -18, 'foreArm.L': -50, spine: -2, head: 4,
    }, { y: 0, rot: -4 }),
    k(0.225, {
      'thigh.L': -6, 'shin.L': 30, 'thigh.R': 4, 'shin.R': 44,
      'upperArm.R': -22, 'foreArm.R': -52, 'upperArm.L': -20, 'foreArm.L': -52, spine: 0, head: 3,
    }, { y: 2, rot: -4 }),
    k(0.45, {
      'thigh.R': 10, 'shin.R': 24, 'foot.R': 6,
      'thigh.L': -12, 'shin.L': 34, 'foot.L': 4,
      'upperArm.R': -24, 'foreArm.R': -54, 'upperArm.L': -18, 'foreArm.L': -50, spine: -2, head: 4,
    }, { y: 0, rot: -4 }),
    k(0.675, {
      'thigh.R': -6, 'shin.R': 30, 'thigh.L': 4, 'shin.L': 44,
      'upperArm.R': -22, 'foreArm.R': -52, 'upperArm.L': -20, 'foreArm.L': -52, spine: 0, head: 3,
    }, { y: 2, rot: -4 }),
    k(0.9, {
      'thigh.L': 10, 'shin.L': 24, 'foot.L': 6,
      'thigh.R': -12, 'shin.R': 34, 'foot.R': 4,
      'upperArm.R': -24, 'foreArm.R': -54, 'upperArm.L': -18, 'foreArm.L': -50, spine: -2, head: 4,
    }, { rot: -4 }),
  ],
});

const run = defineMotion({
  id: 'run',
  name: 'Run',
  action: 'run',
  complexity: 3,
  tags: ['loop', 'ground', 'fast', 'flight-phase'],
  description:
    'Run cycle with a forward lean and two flight phases. Legs reach further than the walk and the arms drive at the elbows instead of swinging straight.',
  duration: 0.62,
  loop: 'loop',
  events: [
    { time: 0.0, name: 'footstep-left' },
    { time: 0.31, name: 'footstep-right' },
  ],
  moves: { speed: 190, strideLength: 96, loopable: true, gait: 'run' },
  keys: [
    k(0.0, {
      'thigh.L': -38, 'shin.L': 16, 'foot.L': 4,
      'thigh.R': 28, 'shin.R': 62, 'foot.R': 12,
      'upperArm.R': -46, 'foreArm.R': -80, 'upperArm.L': 34, 'foreArm.L': -60, spine: 8, head: -4,
    }, { y: -2, rot: 12 }),
    k(0.155, {
      'thigh.L': 10, 'shin.L': 50, 'thigh.R': -30, 'shin.R': 70,
      'upperArm.R': -10, 'foreArm.R': -84, 'upperArm.L': 6, 'foreArm.L': -70, spine: 8, head: -4,
    }, { y: -9, rot: 13 }, 'easeOutQuad'),
    k(0.31, {
      'thigh.R': -38, 'shin.R': 16, 'foot.R': 4,
      'thigh.L': 28, 'shin.L': 62, 'foot.L': 12,
      'upperArm.L': -46, 'foreArm.L': -80, 'upperArm.R': 34, 'foreArm.R': -60, spine: 8, head: -4,
    }, { y: -2, rot: 12 }),
    k(0.465, {
      'thigh.R': 10, 'shin.R': 50, 'thigh.L': -30, 'shin.L': 70,
      'upperArm.L': -10, 'foreArm.L': -84, 'upperArm.R': 6, 'foreArm.R': -70, spine: 8, head: -4,
    }, { y: -9, rot: 13 }, 'easeOutQuad'),
    k(0.62, {
      'thigh.L': -38, 'shin.L': 16, 'foot.L': 4,
      'thigh.R': 28, 'shin.R': 62, 'foot.R': 12,
      'upperArm.R': -46, 'foreArm.R': -80, 'upperArm.L': 34, 'foreArm.L': -60, spine: 8, head: -4,
    }, { y: -2, rot: 12 }),
  ],
});

const sprint = defineMotion({
  id: 'sprint',
  name: 'Sprint',
  action: 'sprint',
  complexity: 4,
  tags: ['loop', 'ground', 'fastest', 'aggressive'],
  description:
    'All-out sprint: long stride, deep forward lean, elbows at ninety degrees and a big vertical bounce. The fastest locomotion clip in the set.',
  duration: 0.48,
  loop: 'loop',
  events: [
    { time: 0.0, name: 'footstep-left' },
    { time: 0.24, name: 'footstep-right' },
  ],
  moves: { speed: 290, strideLength: 136, loopable: true, gait: 'sprint' },
  keys: [
    k(0.0, {
      'thigh.L': -48, 'shin.L': 20, 'foot.L': 2,
      'thigh.R': 36, 'shin.R': 76, 'foot.R': 14,
      'upperArm.R': -60, 'foreArm.R': -96, 'upperArm.L': 44, 'foreArm.L': -74, spine: 12, head: -8,
    }, { y: -3, rot: 18 }),
    k(0.12, {
      'thigh.L': 14, 'shin.L': 58, 'thigh.R': -40, 'shin.R': 84,
      'upperArm.R': -14, 'foreArm.R': -96, 'upperArm.L': 10, 'foreArm.L': -84, spine: 12, head: -8,
    }, { y: -12, rot: 19 }, 'easeOutQuad'),
    k(0.24, {
      'thigh.R': -48, 'shin.R': 20, 'foot.R': 2,
      'thigh.L': 36, 'shin.L': 76, 'foot.L': 14,
      'upperArm.L': -60, 'foreArm.L': -96, 'upperArm.R': 44, 'foreArm.R': -74, spine: 12, head: -8,
    }, { y: -3, rot: 18 }),
    k(0.36, {
      'thigh.R': 14, 'shin.R': 58, 'thigh.L': -40, 'shin.L': 84,
      'upperArm.L': -14, 'foreArm.L': -96, 'upperArm.R': 10, 'foreArm.R': -84, spine: 12, head: -8,
    }, { y: -12, rot: 19 }, 'easeOutQuad'),
    k(0.48, {
      'thigh.L': -48, 'shin.L': 20, 'foot.L': 2,
      'thigh.R': 36, 'shin.R': 76, 'foot.R': 14,
      'upperArm.R': -60, 'foreArm.R': -96, 'upperArm.L': 44, 'foreArm.L': -74, spine: 12, head: -8,
    }, { y: -3, rot: 18 }),
  ],
});

const turn = defineMotion({
  id: 'turn-in-place',
  name: 'Turn In Place',
  action: 'turn',
  complexity: 2,
  tags: ['direction-change', 'pivot', 'quick'],
  description:
    'Quick pivot on the spot: weight shifts onto the ball of the foot, the chest leads the turn and the feet re-plant. Games normally flip `facing` at the midpoint.',
  duration: 0.35,
  events: [{ time: 0.18, name: 'facing-flip' }],
  moves: { facingChangeAt: 0.18, loopable: false },
  keys: [
    k(0.0, {}, {}),
    k(0.08, {
      'thigh.R': -20, 'shin.R': 40, 'foot.R': 6, chest: -6, head: 10,
      'upperArm.R': -4, 'foreArm.R': -30, 'upperArm.L': -16, 'foreArm.L': -40,
    }, { rot: -8, y: -1 }),
    k(0.18, {
      'thigh.L': -10, 'shin.L': 24, 'thigh.R': -4, 'shin.R': 30, chest: 8, head: -12,
      'upperArm.R': -20, 'foreArm.R': -44, 'upperArm.L': 6, 'foreArm.L': -30,
    }, { rot: 18, y: 1 }),
    k(0.28, { 'thigh.L': -6, 'shin.L': 14, chest: 2, head: -2 }, { rot: 4, y: 0 }),
    k(0.35, {}, {}),
  ],
});

const skid = defineMotion({
  id: 'skid-stop',
  name: 'Skid Stop',
  action: 'skid',
  complexity: 3,
  tags: ['brake', 'stop', 'heavy', 'deceleration'],
  description:
    'Hard brake from a run: hips drop, the lead foot slides flat, the torso leans back and the arms come forward for balance. Excellent for readable stops.',
  duration: 0.45,
  events: [
    { time: 0.04, name: 'skid-start' },
    { time: 0.3, name: 'stopped' },
  ],
  moves: { speedFrom: 190, speedTo: 0, loopable: false },
  keys: [
    k(0.0, {
      'thigh.L': -30, 'shin.L': 20, 'thigh.R': 24, 'shin.R': 50,
      'upperArm.R': -40, 'foreArm.R': -70, 'upperArm.L': 30, 'foreArm.L': -50, spine: 10, head: -4,
    }, { y: -2, rot: 12 }),
    k(0.1, {
      'thigh.R': -34, 'shin.R': 6, 'foot.R': 10, 'thigh.L': 18, 'shin.L': 24,
      'upperArm.R': -50, 'foreArm.R': -30, 'upperArm.L': -44, 'foreArm.L': -34, spine: -6, head: 8,
    }, { y: 4, rot: -12 }, 'easeOutCubic'),
    k(0.24, {
      'thigh.R': -26, 'shin.R': 14, 'thigh.L': 14, 'shin.L': 30,
      'upperArm.R': -30, 'foreArm.R': -50, 'upperArm.L': -24, 'foreArm.L': -46, spine: 0, head: 4,
    }, { y: 6, rot: -8 }, 'easeOutQuad'),
    k(0.45, {}, {}),
  ],
});

const crouch = defineMotion({
  id: 'crouch-idle',
  name: 'Crouch Idle',
  action: 'crouch',
  complexity: 1,
  tags: ['loop', 'crouch', 'stealth', 'low-profile'],
  description:
    'Crouched hold with the chest low and the hands ready. Loops with a small breathing motion and works as the base for stealth or slide recovery.',
  duration: 1.6,
  loop: 'loop',
  moves: { height: 0.55, loopable: true },
  keys: [
    k(0.0, READY, { y: 6, rot: 6 }),
    k(0.4, { ...READY, spine: 12, 'upperArm.R': -14, 'upperArm.L': -10, head: -6 }, { y: 7, rot: 6 }, 'easeInOutSine'),
    k(0.8, { ...READY, spine: 10, head: -3 }, { y: 6, rot: 6 }, 'easeInOutSine'),
    k(1.2, { ...READY, spine: 12, 'upperArm.R': -13, head: -5 }, { y: 7, rot: 6 }, 'easeInOutSine'),
    k(1.6, READY, { y: 6, rot: 6 }),
  ],
});

export const LOCOMOTION = [idle, walk, backpedal, run, sprint, turn, skid, crouch];
