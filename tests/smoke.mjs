#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Smoke tests for the movement library and the platformer controller.

import assert from 'node:assert/strict';
import {
  MOTION_DEFS, CLIPS, CLIP_IDS, getMotion, getClip, searchMotions, buildLocomotionStates, GROUPS,
  PlatformerController, PlatformLevel, createKeyboardInput, EMPTY_INPUT,
} from '../src/index.js';
import { validateClip, Skeleton } from '../vendor/stickfigure-engine.mjs';

const results = [];
const test = (name, fn) => { try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, error: e }); } };

function step(controller, frames, input = {}) {
  for (let i = 0; i < frames; i += 1) controller.update(1 / 60, input);
}

test('library covers every required movement category', () => {
  assert.ok(MOTION_DEFS.length >= 20);
  for (const action of ['idle', 'walk', 'run', 'sprint', 'jump', 'land', 'slide', 'roll', 'climb', 'wall', 'parkour', 'turn', 'skid', 'crouch']) {
    assert.ok(MOTION_DEFS.some((m) => m.action === action), `missing ${action}`);
  }
});

test('every movement clip is valid and every loop closes', () => {
  for (const motion of MOTION_DEFS) {
    const check = validateClip(motion.clip.toJSON());
    assert.equal(check.ok, true, `${motion.id}: ${check.errors.join(', ')}`);
    if (motion.loop === 'loop') {
      const a = motion.clip.sample(0);
      const b = motion.clip.sample(motion.duration);
      for (const bone of Object.keys(a.rotations)) {
        assert.ok(Math.abs(a.rotations[bone] - b.rotations[bone]) < 0.01, `${motion.id}/${bone} loop mismatch`);
      }
    }
  }
});

test('search and state helpers', () => {
  assert.ok(searchMotions({ text: 'wall' }).length >= 2);
  assert.ok(searchMotions({ action: 'jump' }).length >= 1);
  const states = buildLocomotionStates();
  assert.equal(Object.keys(states).length, CLIP_IDS.length);
  assert.equal(GROUPS.climb.ids.length, 6);
});

test('the controller falls, lands and settles into idle', () => {
  const c = new PlatformerController({ y: -200 });
  step(c, 120);
  assert.equal(c.grounded, true);
  assert.ok(Math.abs(c.y) < 0.001);
  assert.equal(c.state, 'idle');
});

test('jumping leaves the ground and lands again', () => {
  const c = new PlatformerController({ y: 0, grounded: true });
  c.update(1 / 60, { jump: true });
  assert.ok(c.vy < 0, 'jump should move upward');
  assert.equal(c.state, 'jump');
  step(c, 160, {});
  assert.equal(c.grounded, true);
});

test('walking, running and auto-sprint reach the expected speeds', () => {
  const walker = new PlatformerController({ grounded: true });
  step(walker, 120, { right: true });
  assert.ok(walker.speed > 60 && walker.speed <= walker.walkSpeed + 1, `walk speed ${walker.speed}`);

  const runner = new PlatformerController({ grounded: true });
  step(runner, 60, { right: true, run: true });
  assert.ok(runner.speed > runner.walkSpeed + 20, `run speed ${runner.speed}`);

  const sprinter = new PlatformerController({ grounded: true });
  step(sprinter, 120, { right: true, run: true });
  assert.ok(sprinter.speed > runner.runSpeed + 20, `sprint speed ${sprinter.speed}`);
});

test('a slide starts from a run and ends back in idle', () => {
  const c = new PlatformerController({ grounded: true });
  step(c, 60, { right: true, run: true });
  c.update(1 / 60, { down: true });
  assert.equal(c.state, 'slide');
  assert.ok(c.invulnerable);
  step(c, 80);
  assert.notEqual(c.state, 'slide');
});

test('down + jump on the spot triggers a roll', () => {
  const c = new PlatformerController({ grounded: true });
  c.update(1 / 60, { down: true, jump: true });
  assert.equal(c.state, 'roll');
  step(c, 80);
  assert.notEqual(c.state, 'roll');
});

test('wall slide and wall jump use the wall direction', () => {
  const level = new PlatformLevel({ walls: [{ x: 40, y: -300, w: 30, h: 600 }], groundY: 400 });
  const c = new PlatformerController({ x: 26, y: -120, vy: 120, level });
  step(c, 2, { right: true });
  assert.equal(c.state, 'wallslide', `state was ${c.state}`);
  c.update(1 / 60, { right: true, jump: true });
  assert.ok(c.vx < 0, 'wall jump pushes away from the wall');
  assert.ok(c.vy < 0);
});

test('ladders switch the controller into climb', () => {
  const level = new PlatformLevel({ ladders: [{ x: -20, y: -300, w: 40, h: 300 }], groundY: 400 });
  const c = new PlatformerController({ x: 0, y: -40, level });
  c.update(1 / 60, { up: true });
  assert.equal(c.state, 'climb');
  assert.ok(c.vy < 0);
});

test('ledge grab and mantle', () => {
  const level = new PlatformLevel({ platforms: [{ x: 60, y: -150, w: 220, h: 20 }], ledges: [{ x: 100, y: -150, dir: 1 }], groundY: 400 });
  const c = new PlatformerController({ x: 96, y: -200, vy: 40, level });
  c.update(1 / 60, {});
  assert.equal(c.state, 'ledge', `state was ${c.state}`);
  c.update(1 / 60, { up: true });
  assert.equal(c.state, 'mantle');
  step(c, 60);
  assert.equal(c.state, 'idle');
  assert.ok(c.y < -100, 'mantle should finish above the grab point');
});

test('keyboard input maps keys onto the input object', () => {
  const listeners = {};
  const target = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    removeEventListener: () => {},
  };
  const keyboard = createKeyboardInput(target);
  listeners.keydown({ code: 'ArrowRight', preventDefault() {} });
  listeners.keydown({ code: 'ShiftLeft', preventDefault() {} });
  assert.equal(keyboard.input.right, true);
  assert.equal(keyboard.input.run, true);
  listeners.keyup({ code: 'ArrowRight' });
  assert.equal(keyboard.input.right, false);
  assert.deepEqual(Object.keys(EMPTY_INPUT).sort(), Object.keys(keyboard.input).sort());
});

test('the rig still renders with a movement pose', () => {
  const skeleton = new Skeleton();
  const pose = getClip('run').sample(0.2);
  const resolved = skeleton.resolve(pose);
  assert.ok(resolved.bones['foot.L'].end.y > -40);
  assert.ok(getMotion('run').moves.strideLength > 0);
});

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}`);
if (failed.length) { for (const f of failed) console.error(`- ${f.name}\n  ${f.error?.stack || f.error}`); process.exit(1); }
console.log(`\n${results.length} checks passed (StickFigure-Movement)`);
