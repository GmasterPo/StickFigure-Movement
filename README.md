# StickFigure-Movement

21 reusable stick-figure movement animations plus a dependency-free platformer controller for HTML5 Canvas games.

Idle, walk, backpedal, run, sprint, turning, skidding, jumping, landing, sliding, rolling, climbing, wall sliding, wall
jumping, ledge hanging, mantling, vaulting and crouching — authored on the same 18-bone rig as the rest of the ecosystem,
with JSON, SVG and PNG output and a searchable manifest.

- **21 clips, 15.42 seconds**, four categories, four sprite atlases.
- **Playable controller**: acceleration, friction, coyote time, jump buffering, double jump, wall slide, wall jump, ladders,
  ledges, mantling, sliding, rolling and auto-sprint.
- **Distance-driven gait** so feet never skate at any speed.
- **Zero dependencies.** The engine is vendored at `vendor/stickfigure-engine.mjs`.

## Quick start

```bash
cd StickFigure-Movement
npm test          # 13 checks: clips, controller states, collisions
npm start         # http://localhost:5173/examples/platformer.html
```

Play it: `A`/`D` or arrows to move, `Shift` to run, `Space` to jump, `S` to slide or crouch, `S`+`Space` to roll, `W` to climb
or mantle, `R` to respawn.

## Use it in your game

```js
import { CanvasRenderer } from './vendor/stickfigure-engine.mjs';
import { PlatformerController, PlatformLevel, createKeyboardInput } from './src/index.js';

const level = new PlatformLevel({
  groundY: 0,
  platforms: [{ x: -40, y: -120, w: 200, h: 18 }],
  walls: [{ x: 300, y: -240, w: 24, h: 240 }],
  ladders: [{ x: -120, y: -240, w: 36, h: 240 }],
  ledges: [{ x: -40, y: -120, dir: 1 }],
  bounds: { minX: -600, maxX: 600 },
});

const controller = new PlatformerController({ x: 0, y: 0, level, maxJumps: 2 });
const keyboard = createKeyboardInput(window);
const renderer = new CanvasRenderer(canvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  controller.update(dt, keyboard.input);

  renderer.clear('#080b11');
  renderer.draw(controller.pose, {
    x: 480 + controller.x,
    y: 360 + controller.y - 44 * 1.85,
    scale: 1.85,
    facing: controller.facing,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

`controller.update` handles physics, collisions, state selection and the animation state machine in one call — there is no
separate "which clip do I play" step.

## What's inside

| Category | Clips | Moves |
| --- | --- | --- |
| Locomotion | 8 | idle, walk, backpedal, run, sprint, turn-in-place, skid-stop, crouch-idle |
| Air | 5 | jump-start, jump-rise, jump-fall, land-soft, land-hard |
| Ground | 2 | slide, roll |
| Climb | 6 | climb, wall-slide, wall-jump, parkour-vault, ledge-hang, ledge-climb |

Exact durations and tags: [documentation/catalog.md](documentation/catalog.md).

## Controller features

| Feature | Default |
| --- | --- |
| Walk / run / sprint speed | 96 / 220 / 305 px/s |
| Acceleration (ground / air) | 1500 / 900 px/s² |
| Friction | 1900 px/s² |
| Jump velocity | 640 px/s |
| Gravity / max fall | 2200 / 1100 px/s |
| Coyote time | 0.1 s |
| Jump buffer | 0.13 s |
| Extra jumps | 0 (set `maxJumps: 2` for a double jump) |
| Wall slide / wall jump push | 190 / 320 px/s |
| Climb speed | 92 px/s |
| Slide / roll speed | 330 / 300 px/s |

Every value is a constructor option, so tuning is a config change, not a code change.

## Level format

`PlatformLevel` takes plain rectangles in world pixels with `y` **negative upward** and the floor at `groundY`:

```js
new PlatformLevel({
  groundY: 0,
  platforms: [{ x: 60, y: -150, w: 220, h: 20 }],   // top surface at y = -150
  walls: [{ x: 330, y: -250, w: 26, h: 250 }],      // solid, blocks horizontally
  ladders: [{ x: -120, y: -260, w: 38, h: 260 }],   // climbable region
  ledges: [{ x: 100, y: -150, dir: 1 }],            // grab point, dir = facing to attach
  bounds: { minX: -560, maxX: 560 },
});
```

Platforms are one-way (land from above, jump through from below); walls are solid both ways.

## Input

`createKeyboardInput(window)` maps codes to an input object:

| Action | Keys |
| --- | --- |
| left / right | `←` `→` `A` `D` |
| up / down | `↑` `↓` `W` `S` |
| jump | `Space` `Z` `J` |
| run | `Shift` |
| sprint | `X` |

Pass your own map as the second argument to rebind. `bindButton(element, input, 'jump')` wires on-screen touch controls.

## API at a glance

| Export | Purpose |
| --- | --- |
| `PlatformerController` | Movement, collisions, animation state machine |
| `PlatformLevel` | Platforms, walls, ladders, ledges, bounds |
| `createKeyboardInput`, `DEFAULT_KEYMAP`, `EMPTY_INPUT`, `bindButton` | Input |
| `buildLocomotionStates()` | The controller's animation state table |
| `MOTION_DEFS`, `CLIPS`, `CLIP_IDS`, `GROUPS`, `TRANSITION_TIMES` | Library data |
| `getMotion(id)`, `getClip(id)`, `searchMotions(query)` | Library queries |
| `axis(input)` | -1 / 0 / 1 from an input object |

Full signatures: [documentation/api.md](documentation/api.md).

## Events

Every update records what happened in `controller.events`: `jump`, `double-jump`, `land`, `wall-jump`, `slide-start`,
`roll-start`, `climb`, `mantle-end`, `skid`, `footstep`. Read and clear the array each frame to trigger sounds, dust and camera
impulses.

## Examples

- [`examples/platformer.html`](examples/platformer.html) — playable level with platforms, walls, a ladder and ledges.
- [`examples/locomotion-blend.html`](examples/locomotion-blend.html) — procedural gait versus baked walk/run blending, with a
  live stride and speed comparison.

## Documentation

- [Getting started](documentation/getting-started.md)
- [API reference](documentation/api.md)
- [Animations and the state table](documentation/animations.md)
- [Integration guide](documentation/integration.md)
- [Catalog](documentation/catalog.md)
- [Attribution](ATTRIBUTION.md)

## Ecosystem

| Repository | Role |
| --- | --- |
| [StickFigure-Animation-Engine](https://github.com/GmasterPo/StickFigure-Animation-Engine) | Rig, clips, state machines, renderers (vendored here) |
| [StickFigure-Combat](https://github.com/GmasterPo/StickFigure-Combat) | Combat clips + fighting runtime |
| **StickFigure-Movement** | Movement clips + platformer controller |
| [StickFigure-Physics](https://github.com/GmasterPo/StickFigure-Physics) | Ragdolls, knockback, balance, fall recovery |

All four share the `stick-humanoid` rig and `stickfigure-clip` format. Repository URLs assume the `stickfigure` GitHub
organisation; update them if you publish elsewhere.

## License

MIT — see [LICENSE](LICENSE). All animation data is original work under the same license; see [ATTRIBUTION.md](ATTRIBUTION.md).
