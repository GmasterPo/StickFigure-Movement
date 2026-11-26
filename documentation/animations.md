# Animations and the state table

## What ships

| Group | Clips | Notes |
| --- | --- | --- |
| `locomotion` | idle, walk, backpedal, run, sprint, turn-in-place, skid-stop, crouch-idle | Loops, 0.5–1.0 s each |
| `air` | jump-start, jump-rise, jump-fall, land-soft, land-hard | `once` except the rise/fall holds |
| `ground` | slide, roll | `once`, low poses |
| `climb` | climb, wall-slide, wall-jump, parkour-vault, ledge-hang, ledge-climb | `loop` for climb and hang |

Durations, tags and descriptions: [catalog.md](catalog.md).

## How the controller selects clips

```js
if (mantling)             anim('ledge-climb');
else if (hanging)         anim('ledge-hang');
else if (climbing)        anim('climb');
else if (onWall && falling) anim('wall-slide');
else if (sliding)         anim('slide');
else if (rolling)         anim('roll');
else if (!grounded)       anim(vy < -40 ? 'jump-rise' : 'jump-fall');
else if (landTimer > 0)   anim(landHard ? 'land-hard' : 'land-soft');
else if (speed < 8)       anim(crouching ? 'crouch-idle' : 'idle');
else if (speed < walk*1.3) anim('walk');
else if (speed < run*1.15) anim('run');
else                      anim('sprint');
```

That order matters: special states win over locomotion, and airborne states win over grounded ones. The controller owns this
logic; `controller.animState` always reports what it chose.

Walk, run and sprint clips are time-warped to match ground speed:

```js
current.speed = clamp(speed / referenceSpeed, 0.65, 1.45);
```

so a walk at 60 px/s plays slower than one at 96 px/s instead of sliding.

## Gait phase

`walk`, `run` and `sprint` are authored with **contact at phase 0** and **opposite contact at phase 0.5**, so they can be
crossfaded at the same normalized time without the feet fighting each other. If you add a gait clip, keep that convention.

For continuous motion without keyframes, use the engine's `ProceduralLocomotion`, which advances phase by distance
travelled — see `examples/locomotion-blend.html` for both side by side.

## Transitions

| Transition | Fade |
| --- | --- |
| to idle | 0.16 s |
| walk ↔ run | 0.14 s |
| to jump | 0.06 s (snappy) |
| to fall | 0.12 s |
| to land | 0.05 s (impact) |
| to slide / roll | 0.06 s |
| to climb | 0.12 s |

`TRANSITION_TIMES` in `src/library.js` holds these values; the controller uses plain numbers, so tune them there.

## Landing choice

Landing uses the impact velocity:

| Fall speed | Clip |
| --- | --- |
| < 520 px/s | `land-soft` |
| ≥ 520 px/s | `land-hard` |

`land-hard` includes a deeper crouch and a longer recovery, which is the natural place to add a landing lag mechanic.

## Ledge and mantle

- A ledge is `{ x, y, dir }`. The controller grabs when the player is airborne, falling or nearly still, within 70 px of the
  ledge height, within 30 px horizontally, and facing `dir`.
- Hanging puts the feet 80 px below the ledge so the hands line up with the edge.
- `up` or `jump` starts the mantle: a 0.6 s tween that ends standing on the ledge surface.
- `down` releases; the player drops with the current velocity.

## Wall slide and wall jump

- Contact with a wall while airborne and falling clamps vertical speed to `wallSlideSpeed` (190 px/s) and plays `wall-slide`.
- Jumping while on a wall launches away from it (`wallJumpPush`, 320 px/s) and resets one air jump.
- The wall side comes from `controller.wallDir`, not from input, so you can slide on a wall you are not pushing into.

## Authoring a new motion

```js
import { STAND, k, defineMotion } from '../src/poses.js';

const hop = defineMotion({
  id: 'hop',
  name: 'Hop',
  action: 'air',
  loop: 'once',
  tags: ['hop', 'short-jump'],
  keys: [
    k(0.00, STAND),
    k(0.08, { 'thigh.L': -30, 'shin.L': 50, 'thigh.R': 20, spine: 6 }, { y: -6 }, 'easeOutCubic'),
    k(0.30, { 'thigh.L': -10, 'shin.L': 18 }, { y: -30 }, 'easeInOutSine'),
    k(0.55, STAND, { y: 0 }),
  ],
  events: [{ time: 0.08, name: 'launch' }],
});
```

Then add it to the right array in `src/clips/*.js`, export it through `src/library.js`, and rebuild. If the controller should
select it, add a branch to the state selection in `src/controller.js`.

## Manifest entry

Movement entries look like the engine's entries, with `action` set to the motion group:

```json
{
  "id": "wall-jump",
  "name": "Wall Jump",
  "action": "climb",
  "complexity": 3,
  "duration": 0.42,
  "loop": "once",
  "tags": ["wall", "jump", "air"],
  "files": {
    "json": "animations/wall-jump.json",
    "svg": "assets/svg/wall-jump.svg",
    "spritesheet": "assets/spritesheets/climb.png",
    "atlas": "assets/spritesheets/climb.json"
  },
  "sheet": { "atlas": "climb", "fps": 20, "frames": 9, "loop": "once" },
  "events": [{ "time": 0.08, "name": "push" }]
}
```

## Sprite atlases

One atlas per group: `locomotion.png`, `air.png`, `ground.png`, `climb.png`. Standard bake settings apply — 20 fps, 128 px
cells, 0.7 scale, hip origin `(64, 82)`, 8 columns — so a sprite player can share the same draw offset as the vector renderer.

```js
const atlas = await (await fetch('./assets/spritesheets/locomotion.json')).json();
atlas.image = './assets/spritesheets/locomotion.png';
const sheet = await new SpriteSheet(atlas).load();
const player = new SpriteSheetPlayer(sheet, { animation: 'sprint' });
player.play(controller.animState);
player.update(dt);
player.draw(ctx, { x, y: floorY - 15 * scale, scale, facing: controller.facing });
```

Because the controller exposes `animState`, switching from vector to sprite rendering is a two-line change.
