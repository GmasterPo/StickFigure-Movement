# Getting started

## Requirements

- Node 18+ for tests and asset baking. The runtime is plain ESM with no dependencies; the animation engine is vendored at
  `vendor/stickfigure-engine.mjs`.

## Run it

```bash
cd StickFigure-Movement
npm test          # 13 checks over clips, controller state machine and collisions
npm start         # http://localhost:5173
```

Open:

- http://localhost:5173/examples/platformer.html — a playable level
- http://localhost:5173/examples/locomotion-blend.html — procedural gait versus blended clips

The pages use ES modules and `fetch`, so serve them over HTTP rather than opening the files directly.

## A walking character in 30 lines

```html
<canvas id="stage" width="960" height="470"></canvas>
<script type="module">
  import { CanvasRenderer } from '../vendor/stickfigure-engine.mjs';
  import { PlatformerController, PlatformLevel, createKeyboardInput } from '../src/index.js';

  const renderer = new CanvasRenderer(document.getElementById('stage'));
  renderer.resize(960, 470);

  const level = new PlatformLevel({ groundY: 0, bounds: { minX: -500, maxX: 500 } });
  const player = new PlatformerController({ x: 0, y: 0, level, maxJumps: 2 });
  const keyboard = createKeyboardInput(window);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    player.update(dt, keyboard.input);

    renderer.clear('#080b11');
    renderer.draw(player.pose, {
      x: 480 + player.x,
      y: 360 + player.y - 44 * 1.85,   // hip position
      scale: 1.85,
      facing: player.facing,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
```

Walk with `A`/`D`, run with `Shift`, jump with `Space`. The controller selects idle, walk, run, sprint, jump, fall, land and
slide clips by itself.

## Coordinates

- World `x` is positive right; **world `y` is positive downward**, with the floor at `level.groundY` (usually `0`).
- Platform `y` is the **top surface**; a platform at `y: -150` is 150 px above the floor.
- `player.x`, `player.y` are the **feet** position (hip is `player.hipY`).
- To draw on a canvas whose floor is at screen `360`: `y = 360 + player.y - 44 * scale`.
- The rig is 112 px tall from hip to floor, so `44 * scale` below the hip is the standing foot line.

## The input object

```js
{ left, right, up, down, jump, run, sprint }
```

`jump` is edge-detected internally (holding it does not repeat jumps) and buffered for 0.13 s. `run` raises speed to
`runSpeed`; holding it past `autoSprintAfter` (0.45 s) reaches `sprintSpeed`, or press `sprint` directly.

Build your own input source — gamepad, touch, AI — by passing any object with those booleans to `update`.

## Building a level

```js
const level = new PlatformLevel({
  groundY: 0,
  platforms: [
    { x: -380, y: -110, w: 180, h: 18 },
    { x: -40, y: -170, w: 200, h: 18 },
  ],
  walls: [{ x: 330, y: -250, w: 26, h: 250 }],
  ladders: [{ x: -120, y: -260, w: 38, h: 260 }],
  ledges: [{ x: -40, y: -170, dir: 1 }],
  bounds: { minX: -560, maxX: 560 },
});
```

- **Platforms** are one-way: you land on top, you can jump up through them.
- **Walls** are solid and enable wall sliding and wall jumping.
- **Ladders** are climbable while `up`/`down` is held and the player overlaps them.
- **Ledges** are grab points: fall past one facing the right way and the player hangs; press `up` to mantle.
- **Bounds** clamp horizontal position so the player cannot leave the level.

## Reading state

```js
player.state        // 'idle' | 'walk' | 'run' | 'sprint' | 'jump' | 'fall' | 'land' | 'slide' | 'roll' | 'climb' | 'wall-slide' | 'ledge' | 'mantle'
player.animState    // the clip currently playing
player.speed        // |vx| in px/s
player.grounded
player.jumpsLeft
player.invulnerable // true during slide and roll
player.events       // [{ name, ...data }] for this frame
```

Use `player.events` for feedback:

```js
for (const event of player.events) {
  if (event.name === 'jump') playSound('jump');
  if (event.name === 'land') spawnDust(player.x, player.y, event.speed);
}
```

## Tuning

Every value is a constructor option:

```js
new PlatformerController({
  level,
  walkSpeed: 110, runSpeed: 240, sprintSpeed: 330,
  jumpVelocity: 680, gravity: 2100, maxFallSpeed: 1200,
  coyoteTime: 0.12, jumpBufferTime: 0.15,
  maxJumps: 2, wallJumpPush: 340, climbSpeed: 100,
  slideSpeed: 360, rollSpeed: 320,
});
```

## Rebuilding assets

```bash
npm run build        # animations/, assets/ and manifest.json
npm test             # validate clips and controller behaviour
npm run sync-vendor  # pull the latest engine bundle into vendor/
```

## Next steps

- [API reference](api.md)
- [Animations and the state table](animations.md)
- [Integration guide](integration.md)
- [Catalog](catalog.md)
