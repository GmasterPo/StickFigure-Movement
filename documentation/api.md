# API reference

Everything is exported from `src/index.js`; the renderer comes from the vendored engine.

```js
import { PlatformerController, PlatformLevel, createKeyboardInput, getMotion, searchMotions } from './src/index.js';
import { CanvasRenderer } from './vendor/stickfigure-engine.mjs';
```

## PlatformerController

```js
new PlatformerController({
  level, x: 0, y: 0, facing: 1,
  width: 28, height: 112,
  gravity: 2200, maxFallSpeed: 1100,
  walkSpeed: 96, runSpeed: 220, sprintSpeed: 305,
  accel: 1500, airAccel: 900, friction: 1900,
  jumpVelocity: 640, maxJumps: 1,
  coyoteTime: 0.1, jumpBufferTime: 0.13,
  wallSlideSpeed: 190, wallJumpPush: 320,
  climbSpeed: 92, slideSpeed: 330, rollSpeed: 300,
  autoSprintAfter: 0.45,
  grounded: false,
  idleClip: 'idle',
  clips: CLIPS,
});
```

All tuning values can be changed at runtime (`player.runSpeed = 260`); the controller reads them every update.

### Properties

| Property | Meaning |
| --- | --- |
| `x`, `y` | Feet position in world pixels (`y` positive down) |
| `vx`, `vy` | Velocity in px/s |
| `facing` | `1` right, `-1` left; follows input direction |
| `grounded` | Standing on ground, platform or a wall ledge |
| `jumpsLeft` | Air jumps remaining (resets on landing) |
| `wallDir` | `-1` wall on the left, `1` wall on the right, `0` none |
| `state` | High-level state: `idle`, `walk`, `run`, `sprint`, `jump`, `fall`, `land`, `slide`, `roll`, `climb`, `wall-slide`, `ledge`, `mantle` |
| `animState` | Clip currently requested from the state machine |
| `speed` | `|vx|` |
| `hipY` | `y - 56` — hip position for the renderer |
| `invulnerable` | True during `slide` and `roll` |
| `isBusy` | True for `slide`, `roll`, `mantle` (input is limited) |
| `events` | Events recorded during the last `update` |
| `pose` | Current crossfaded pose |
| `sm` | The underlying `AnimationStateMachine` |

### Methods

| Method | Notes |
| --- | --- |
| `update(dt, input)` | Full step: input, physics, collisions, state selection, animation. `dt` is clamped to 0.05 s |
| `setPosition(x, y = this.y)` | Teleport, cancelling velocity and transient states |
| `setLevel(level)` | Swap the collision level |
| `_anim(id, fade)` | Internal helper if you want to force a clip |

### Update order

1. Read input (edge-detect jump, buffer jump, track coyote time and run hold).
2. Resolve special states first: slide → roll → mantle → ledge → ladder.
3. Horizontal acceleration, friction, jump and wall jump.
4. Integrate gravity and velocity.
5. `level.resolve` for ground, platform, wall and bounds collisions.
6. Choose the animation state and transition the state machine.
7. Advance the state machine and record events.

## PlatformLevel

```js
new PlatformLevel({ groundY: 0, platforms, walls, ladders, ledges, bounds });
```

| Field | Shape | Notes |
| --- | --- | --- |
| `platforms` | `{ x, y, w, h }[]` | `y` is the top surface; one-way |
| `walls` | `{ x, y, w, h }[]` | Solid rectangles, block horizontally |
| `ladders` | `{ x, y, w, h }[]` | Climbable while overlapping |
| `ledges` | `{ x, y, dir }[]` | Grab points; `dir` is the facing needed to attach |
| `groundY` | number | Floor level |
| `bounds` | `{ minX, maxX }` | Horizontal clamp |

| Method | Notes |
| --- | --- |
| `resolve(controller, prevY)` | Landing, wall collision, bounds; sets `controller.grounded` |
| `contactAt(x, feetY, facing)` | Nearest ladder/ledge at a position, or `null` |

`resolve` is called by the controller; call `contactAt` yourself for custom traversal logic.

## Input

```js
const keyboard = createKeyboardInput(window, DEFAULT_KEYMAP);
keyboard.input;                  // { left, right, up, down, jump, run, sprint }
keyboard.isDown('jump');         // held state without the edge data
keyboard.reset();                // release everything (e.g. on blur)
keyboard.destroy();              // remove listeners
bindButton(document.querySelector('#jump'), keyboard.input, 'jump'); // pointer → input action
```

`DEFAULT_KEYMAP` maps `←`/`A`, `→`/`D`, `↑`/`W`, `↓`/`S`, `Space`/`Z`/`J` (jump), `Shift` (run) and `X` (sprint).
`EMPTY_INPUT` is the all-false default, and `axis(input)` returns `-1`, `0` or `1`.

For a gamepad or AI, pass any object with the same booleans to `update`; nothing else is required.

## Library

```js
MOTION_DEFS        // [{ id, name, action, complexity, tags, clip, … }]
MOTIONS_BY_ID      // id → definition
CLIPS              // Map<id, AnimationClip>
CLIP_IDS           // string[]
GROUPS             // category → ids
ENTRIES            // manifest rows
TRANSITION_TIMES   // { toIdle, walkToRun, toJump, toFall, toLand, toSlide, toRoll, toClimb }
getMotion(id)      // → definition | undefined
getClip(id)        // → AnimationClip | undefined
clipsByGroup(g)    // → AnimationClip[]
searchMotions({ text, action, tag, maxComplexity })
buildLocomotionStates() // { idle: { clip: 'idle', loop, fadeIn, meta }, … }
```

`buildLocomotionStates()` returns the state table the controller uses, so you can extend it (add a swim state, remove
unused states) and pass a custom machine if needed.

## Controller events

Read `controller.events` after `update`; it is rebuilt every frame.

| Name | Payload | When |
| --- | --- | --- |
| `jump` | `{ doubleJump }` | Ground jump or air jump |
| `land` | `{ speed }` | Touchdown, `speed` is the impact velocity |
| `ledge-grab` | — | Hand attaches to a ledge |
| `ledge-release` | — | Let go of a ledge |
| `mantle-start` / `mantle-end` | — | Climb-up transition |
| `wall-jump` | `{ dir }` | Push-off direction |
| `slide-start` / `slide-end` | — | Slide lifecycle |
| `roll-start` / `roll-end` | — | Roll lifecycle |
| `landing-clip` | `{ clip }` | Which landing clip was chosen |

```js
for (const event of player.events) {
  if (event.name === 'land' && event.speed > 700) camera.shake(0.15);
}
```

## Poses used by the clips

`src/poses.js` exports `STAND`, `READY`, `k(time, rotations, root, ease)`, `kp(time, pose, ease)` and
`defineMotion({ id, name, action, keys, … })`. Every clip starts from `STAND` or `READY` so the stance stays consistent.
