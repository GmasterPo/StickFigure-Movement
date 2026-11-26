# Integration guide

## 1. Drop the controller into your loop

```js
import { PlatformerController, PlatformLevel, createKeyboardInput } from './src/index.js';
import { CanvasRenderer } from './vendor/stickfigure-engine.mjs';

const level = new PlatformLevel({ groundY: 0, platforms, walls, ladders, ledges, bounds: { minX: -800, maxX: 800 } });
const player = new PlatformerController({ x: 0, y: 0, level, maxJumps: 2 });
const keyboard = createKeyboardInput(window);
const renderer = new CanvasRenderer(canvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  player.update(dt, keyboard.input);

  renderer.clear('#080b11');
  camera.x += (player.x - camera.x) * Math.min(1, dt * 6);
  renderer.draw(player.pose, {
    x: canvas.width / 2 + (player.x - camera.x),
    y: floorY + player.y - 44 * scale,
    scale,
    facing: player.facing,
  });
  requestAnimationFrame(frame);
}
```

## 2. Fixed timestep

The controller is stable with variable `dt` (it clamps to 0.05 s), but platforming is more predictable at a fixed rate:

```js
const STEP = 1 / 120;
let acc = 0;
function tick(realDt) {
  acc += Math.min(realDt, 0.1);
  while (acc >= STEP) {
    player.update(STEP, keyboard.input);
    acc -= STEP;
  }
}
```

120 Hz makes wall jumps and ledges forgiving; 60 Hz is fine for most games.

## 3. Camera

Follow the player smoothly and clamp to level bounds:

```js
const target = clamp(player.x, level.bounds.minX + 480, level.bounds.maxX - 480);
camera.x = damp(camera.x, target, 6, dt);

// vertical follow with a dead zone
const hip = player.y + player.hipY * 0; // hipY is already y - 56
const desired = clamp(player.y, -320, 0);
camera.y = damp(camera.y, desired, 4, dt);
```

Draw the background with a smaller parallax factor than the platforms — a 0.3 factor is enough to sell depth without
distracting.

## 4. Using only the clips

If you already have a character controller, skip `PlatformerController` and drive the state machine yourself:

```js
import { AnimationStateMachine, AnimationClip, loadClip } from './vendor/stickfigure-engine.mjs';

const clips = {
  idle: await loadClip('./animations/idle.json'),
  walk: await loadClip('./animations/walk.json'),
  run: await loadClip('./animations/run.json'),
  jump: await loadClip('./animations/jump-rise.json'),
};

const sm = new AnimationStateMachine({
  clips,
  initial: 'idle',
  parameters: { speed: 0, grounded: true },
  states: {
    idle: { clip: 'idle', transitions: [{ to: 'walk', when: { param: 'speed', gte: 10 } }] },
    walk: {
      clip: 'walk',
      transitions: [
        { to: 'run', when: { param: 'speed', gte: 140 }, duration: 0.14 },
        { to: 'idle', when: { param: 'speed', lt: 10 } },
      ],
    },
    run: { clip: 'run', transitions: [{ to: 'walk', when: { param: 'speed', lt: 130 } }] },
    jump: { clip: 'jump', loop: 'once', next: 'idle', interruptible: false },
  },
});

sm.setParameters({ speed: mySpeed, grounded: myGrounded });
sm.update(dt);
```

The clips are plain `stickfigure-clip` JSON, so they also load in the Combat or Physics repositories.

## 5. Speed-matched playback

To avoid foot sliding without the controller, advance the clip by distance:

```js
const stride = 70;          // px per cycle
phase = (phase + (speed * dt) / stride) % 1;
const pose = walkClip.sample(phase * walkClip.duration);
```

Or use `ProceduralLocomotion` from the engine, which does exactly this and blends walk into run by speed.

## 6. Touch and gamepad

```js
// on-screen buttons
bindButton(document.querySelector('#left'), keyboard.input, 'left');
bindButton(document.querySelector('#jump'), keyboard.input, 'jump');

// gamepad
function pollGamepad(input) {
  const pad = navigator.getGamepads()[0];
  if (!pad) return;
  input.left = pad.axes[0] < -0.3 || pad.buttons[14].pressed;
  input.right = pad.axes[0] > 0.3 || pad.buttons[15].pressed;
  input.jump = pad.buttons[0].pressed;
  input.run = pad.buttons[1].pressed;
}
```

`input.jump` is edge-detected inside the controller, so holding the button does not chain jumps.

## 7. One-way platforms and walls

- Platforms only collide from above. To make a platform solid, add it to `walls` as well.
- Wall slide and wall jump use `controller.wallDir`; the level sets it during `resolve`.
- Slopes are not supported: rectangles are resolved axis-aligned. Approximate slopes with stacked platforms or handle them
  in your own level class by overriding `resolve`.

## 8. Combining with combat

Both systems share the rig, so you can keep one skeleton and switch owners:

```js
if (inCombat) {
  fighter.update(dt, opponent);
  pose = fighter.pose;
} else {
  platformer.update(dt, input);
  pose = platformer.pose;
}
```

Copy `x`, `y` and `facing` when switching, and reset the outgoing system's transient state (`slide`, `roll`, `mantle`) so the
fighter cannot start a match mid-roll. See [StickFigure-Combat](../../StickFigure-Combat).

## 9. Sprite fallback

```js
const atlas = await (await fetch('./assets/spritesheets/locomotion.json')).json();
atlas.image = './assets/spritesheets/locomotion.png';
const sheet = await new SpriteSheet(atlas).load();
const sprite = new SpriteSheetPlayer(sheet, { animation: 'idle' });

// each frame
sprite.play(controller.animState);
sprite.update(dt);
sprite.draw(ctx, { x, y: floorY - 15 * scale, scale, facing: controller.facing });
```

The controller still runs; only rendering changes. This is the cheapest way to support low-end devices or very large crowds.

## 10. Pitfalls

| Symptom | Cause |
| --- | --- |
| Character sinks into the floor | Drew at `player.y` instead of `player.y - 44 * scale` |
| Jumps feel unresponsive | `dt` not clamped, or jump pressed before landing without a buffer |
| Ledge never grabs | `dir` does not match facing, or the player is falling faster than the grab check allows |
| Wall jump pushes into the wall | `wallDir` was overridden after `resolve` |
| Animation snaps at high speed | Clip `speed` was set outside 0.65–1.45, or a transition fade was 0 |
| Player leaves the level | `bounds` missing, or the level's bounds are wider than the camera |
| Slide never ends | `slideTimer` not decreasing because `update` is called with `dt = 0` |
