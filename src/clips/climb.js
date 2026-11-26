// SPDX-License-Identifier: MIT
// Vertical movement: climbing, wall slide, wall jump, parkour vault, ledge hang
// and the ledge climb-out.

import { defineMotion, k } from '../poses.js';

const climb = defineMotion({
  id: 'climb',
  name: 'Climb',
  action: 'climb',
  complexity: 3,
  tags: ['loop', 'vertical', 'ladder', 'alternating'],
  description:
    'Ladder climb with alternating hands and feet. The body stays close to the surface and the hips travel with each pull, so it syncs naturally with vertical movement.',
  duration: 1.0,
  loop: 'loop',
  events: [
    { time: 0.0, name: 'grab-right' },
    { time: 0.5, name: 'grab-left' },
  ],
  moves: { speed: 60, loopable: true, vertical: true },
  keys: [
    k(0.0, {
      'upperArm.R': -158, 'foreArm.R': -18, 'hand.R': -10,
      'upperArm.L': -120, 'foreArm.L': -70, 'hand.L': -6,
      'thigh.L': -46, 'shin.L': 86, 'foot.L': 8,
      'thigh.R': -12, 'shin.R': 44, 'foot.R': 6,
      spine: -4, chest: 2, head: 6,
    }, { y: 0, rot: -4 }, 'easeInOutSine'),
    k(0.25, {
      'upperArm.R': -126, 'foreArm.R': -58, 'upperArm.L': -156, 'foreArm.L': -20,
      'thigh.L': -14, 'shin.L': 42, 'thigh.R': -44, 'shin.R': 84, spine: 0, head: 4,
    }, { y: -4, rot: -3 }, 'easeInOutSine'),
    k(0.5, {
      'upperArm.L': -158, 'foreArm.L': -18, 'hand.L': -10,
      'upperArm.R': -120, 'foreArm.R': -70, 'hand.R': -6,
      'thigh.R': -46, 'shin.R': 86, 'foot.R': 8,
      'thigh.L': -12, 'shin.L': 44, 'foot.L': 6,
      spine: -4, chest: 2, head: 6,
    }, { y: 0, rot: -4 }, 'easeInOutSine'),
    k(0.75, {
      'upperArm.L': -126, 'foreArm.L': -58, 'upperArm.R': -156, 'foreArm.R': -20,
      'thigh.R': -14, 'shin.R': 42, 'thigh.L': -44, 'shin.L': 84, spine: 0, head: 4,
    }, { y: -4, rot: -3 }, 'easeInOutSine'),
    k(1.0, {
      'upperArm.R': -158, 'foreArm.R': -18, 'hand.R': -10,
      'upperArm.L': -120, 'foreArm.L': -70, 'hand.L': -6,
      'thigh.L': -46, 'shin.L': 86, 'foot.L': 8,
      'thigh.R': -12, 'shin.R': 44, 'foot.R': 6,
      spine: -4, chest: 2, head: 6,
    }, { y: 0, rot: -4 }),
  ],
});

const wallSlide = defineMotion({
  id: 'wall-slide',
  name: 'Wall Slide',
  action: 'wall',
  complexity: 2,
  tags: ['loop', 'wall', 'falling', 'brake'],
  description:
    'Sliding down a wall with one hand and one boot against the surface. Small bobs in the loop keep it alive while vertical speed is clamped.',
  duration: 0.5,
  loop: 'loop',
  events: [{ time: 0.25, name: 'scrape' }],
  moves: { loopable: true, air: true, wallCling: true },
  keys: [
    k(0.0, {
      'upperArm.R': -146, 'foreArm.R': -30, 'hand.R': -12,
      'upperArm.L': -40, 'foreArm.L': -70,
      'thigh.L': -34, 'shin.L': 60, 'foot.L': -18,
      'thigh.R': 16, 'shin.R': 34, 'foot.R': 10,
      spine: -6, chest: 4, head: 8,
    }, { y: 0, rot: -8 }, 'easeInOutSine'),
    k(0.25, {
      'upperArm.R': -142, 'foreArm.R': -36, 'upperArm.L': -36, 'foreArm.L': -74,
      'thigh.L': -30, 'shin.L': 54, 'thigh.R': 12, 'shin.R': 30, spine: -4, head: 6,
    }, { y: 2, rot: -7 }, 'easeInOutSine'),
    k(0.5, {
      'upperArm.R': -146, 'foreArm.R': -30, 'hand.R': -12,
      'upperArm.L': -40, 'foreArm.L': -70,
      'thigh.L': -34, 'shin.L': 60, 'foot.L': -18,
      'thigh.R': 16, 'shin.R': 34, 'foot.R': 10,
      spine: -6, chest: 4, head: 8,
    }, { y: 0, rot: -8 }),
  ],
});

const wallJump = defineMotion({
  id: 'wall-jump',
  name: 'Wall Jump',
  action: 'wall',
  complexity: 3,
  tags: ['wall', 'jump', 'push-off', 'launch'],
  description:
    'Compress against the wall, then kick off it. The body pushes away from the surface and the legs trail for a frame before tucking, which gives the jump its snap.',
  duration: 0.4,
  loop: 'once',
  events: [
    { time: 0.02, name: 'compress' },
    { time: 0.1, name: 'push-off' },
  ],
  moves: { impulseX: -320, impulseY: -520, loopable: false, air: true },
  keys: [
    k(0.0, {
      'upperArm.R': -140, 'foreArm.R': -40, 'upperArm.L': -34, 'foreArm.L': -70,
      'thigh.L': -40, 'shin.L': 66, 'thigh.R': 12, 'shin.R': 34, spine: -4, head: 6,
    }, { y: 0, rot: -8 }),
    k(0.06, {
      'upperArm.R': -120, 'foreArm.R': -60, 'upperArm.L': -20, 'foreArm.L': -60,
      'thigh.L': -50, 'shin.L': 84, 'thigh.R': 24, 'shin.R': 52, spine: 4, head: -4,
    }, { y: 4, rot: -12 }, 'easeOutSine'),
    k(0.16, {
      'upperArm.R': -60, 'foreArm.R': -24, 'upperArm.L': -80, 'foreArm.L': -30,
      'thigh.L': -16, 'shin.L': 20, 'thigh.R': 20, 'shin.R': 26, 'foot.L': 12, 'foot.R': 10, spine: -6, head: 6,
    }, { x: -10, y: -8, rot: -16 }, 'easeOutCubic'),
    k(0.28, {
      'upperArm.R': -100, 'foreArm.R': -26, 'upperArm.L': -92, 'foreArm.L': -32,
      'thigh.L': -28, 'shin.L': 46, 'thigh.R': 8, 'shin.R': 36, spine: -2, head: 4,
    }, { x: -22, y: -16, rot: -6 }),
    k(0.4, {
      'upperArm.R': -110, 'foreArm.R': -28, 'upperArm.L': -100, 'foreArm.L': -34,
      'thigh.L': -32, 'shin.L': 52, 'thigh.R': 10, 'shin.R': 40, spine: 0, head: 4,
    }, { x: -30, y: -18, rot: 0 }),
  ],
});

const vault = defineMotion({
  id: 'parkour-vault',
  name: 'Parkour Vault',
  action: 'parkour',
  complexity: 5,
  tags: ['parkour', 'vault', 'obstacle', 'flow'],
  description:
    'Speed vault: plant one hand on the obstacle, swing both legs to the side over it and land running. The hips rise above the hand for a frame, which is what sells the clearance.',
  duration: 0.7,
  loop: 'once',
  events: [
    { time: 0.14, name: 'hand-plant' },
    { time: 0.34, name: 'clear' },
    { time: 0.58, name: 'land' },
  ],
  moves: { speed: 260, clearance: 46, loopable: false, obstacleHeight: 40 },
  keys: [
    k(0.0, {
      'thigh.L': -34, 'shin.L': 40, 'thigh.R': 24, 'shin.R': 46,
      'upperArm.R': -50, 'foreArm.R': -60, 'upperArm.L': 34, 'foreArm.L': -40, spine: 14, head: -6,
    }, { y: 0, rot: 12 }),
    k(0.14, {
      'upperArm.R': -84, 'foreArm.R': -12, 'hand.R': 16, 'upperArm.L': -40, 'foreArm.L': -30,
      'thigh.L': -48, 'shin.L': 70, 'thigh.R': 16, 'shin.R': 44, spine: 22, head: -10,
    }, { y: -4, rot: 16 }, 'easeOutCubic'),
    k(0.32, {
      'upperArm.R': -70, 'foreArm.R': -6, 'hand.R': 20, 'upperArm.L': -70, 'foreArm.L': -24,
      'thigh.L': -88, 'shin.L': 96, 'thigh.R': -72, 'shin.R': 88, 'foot.L': -10, 'foot.R': -8,
      spine: 8, chest: -6, head: 4,
    }, { y: -16, rot: 24 }),
    k(0.46, {
      'upperArm.R': -40, 'foreArm.R': -20, 'upperArm.L': -46, 'foreArm.L': -30,
      'thigh.L': -60, 'shin.L': 60, 'thigh.R': -40, 'shin.R': 40, spine: 4, head: 2,
    }, { y: -10, rot: 18 }, 'easeOutQuad'),
    k(0.58, {
      'thigh.L': -30, 'shin.L': 44, 'thigh.R': 22, 'shin.R': 38, spine: 14, head: -6,
      'upperArm.R': -24, 'foreArm.R': -50, 'upperArm.L': -20, 'foreArm.L': -54,
    }, { y: 6, rot: 8 }, 'easeInCubic'),
    k(0.7, {}, {}),
  ],
});

const hang = defineMotion({
  id: 'ledge-hang',
  name: 'Ledge Hang',
  action: 'climb',
  complexity: 2,
  tags: ['loop', 'ledge', 'hang', 'vertical'],
  description:
    'Hanging from a ledge by both hands with the legs dangling. A slow sway in the loop keeps the weight believable without looking like a swing.',
  duration: 1.4,
  loop: 'loop',
  events: [{ time: 0.7, name: 'sway' }],
  moves: { loopable: true, vertical: true, hang: true },
  keys: [
    k(0.0, {
      'upperArm.R': -168, 'foreArm.R': -10, 'hand.R': -16,
      'upperArm.L': -164, 'foreArm.L': -12, 'hand.L': -14,
      'thigh.L': 4, 'shin.L': 12, 'foot.L': 6,
      'thigh.R': 8, 'shin.R': 18, 'foot.R': 4,
      spine: -2, chest: 2, head: 4,
    }, { y: 0, rot: -2 }, 'easeInOutSine'),
    k(0.35, {
      'upperArm.R': -165, 'foreArm.R': -14, 'upperArm.L': -161, 'foreArm.L': -16,
      'thigh.L': 10, 'shin.L': 20, 'thigh.R': 4, 'shin.R': 12, spine: 0, head: 2,
    }, { y: 1, rot: -1 }, 'easeInOutSine'),
    k(0.7, {
      'upperArm.R': -168, 'foreArm.R': -10, 'hand.R': -16,
      'upperArm.L': -164, 'foreArm.L': -12, 'hand.L': -14,
      'thigh.L': 4, 'shin.L': 12, 'foot.L': 6,
      'thigh.R': 8, 'shin.R': 18, 'foot.R': 4,
      spine: -2, chest: 2, head: 4,
    }, { y: 0, rot: -2 }, 'easeInOutSine'),
    k(1.05, {
      'upperArm.R': -170, 'foreArm.R': -8, 'upperArm.L': -166, 'foreArm.L': -10,
      'thigh.L': 0, 'shin.L': 8, 'thigh.R': 12, 'shin.R': 22, spine: -4, head: 6,
    }, { y: 0.5, rot: -3 }, 'easeInOutSine'),
    k(1.4, {
      'upperArm.R': -168, 'foreArm.R': -10, 'hand.R': -16,
      'upperArm.L': -164, 'foreArm.L': -12, 'hand.L': -14,
      'thigh.L': 4, 'shin.L': 12, 'foot.L': 6,
      'thigh.R': 8, 'shin.R': 18, 'foot.R': 4,
      spine: -2, chest: 2, head: 4,
    }, { y: 0, rot: -2 }),
  ],
});

const ledgeClimb = defineMotion({
  id: 'ledge-climb',
  name: 'Ledge Climb',
  action: 'climb',
  complexity: 4,
  tags: ['ledge', 'climb-up', 'mantle', 'vertical'],
  description:
    'Mantle out of a ledge hang: pull with the arms, drive one knee onto the ledge, then push up to standing. Eighteen pixels of root rise carry the body over the edge.',
  duration: 0.6,
  loop: 'once',
  events: [
    { time: 0.16, name: 'pull' },
    { time: 0.34, name: 'knee-up' },
    { time: 0.5, name: 'mantle' },
  ],
  moves: { rise: 18, loopable: false, vertical: true },
  keys: [
    k(0.0, {
      'upperArm.R': -168, 'foreArm.R': -10, 'upperArm.L': -164, 'foreArm.L': -12,
      'thigh.L': 4, 'shin.L': 12, 'thigh.R': 8, 'shin.R': 18, spine: -2, head: 4,
    }, { y: 0, rot: -2 }),
    k(0.16, {
      'upperArm.R': -120, 'foreArm.R': -96, 'upperArm.L': -116, 'foreArm.L': -100,
      'thigh.L': -40, 'shin.L': 76, 'thigh.R': -20, 'shin.R': 60, spine: 6, head: 0,
    }, { y: -12, rot: 2 }, 'easeOutCubic'),
    k(0.34, {
      'upperArm.R': -96, 'foreArm.R': -120, 'upperArm.L': -92, 'foreArm.L': -124,
      'thigh.L': -96, 'shin.L': 116, 'foot.L': -18, 'thigh.R': -30, 'shin.R': 70, spine: 18, head: -8,
    }, { y: -16, rot: 8 }, 'easeOutQuad'),
    k(0.5, {
      'upperArm.R': -40, 'foreArm.R': -50, 'upperArm.L': -36, 'foreArm.L': -54,
      'thigh.L': -54, 'shin.L': 70, 'thigh.R': -10, 'shin.R': 30, spine: 20, head: -10,
    }, { y: -10, rot: 10 }, 'easeInOutSine'),
    k(0.6, {}, { y: 0, rot: 0 }),
  ],
});

export const CLIMB_MOVES = [climb, wallSlide, wallJump, vault, hang, ledgeClimb];
