<!-- Generated from manifest.json by the project authors. Do not edit by hand. -->

# Animation catalog — StickFigure-Movement

21 clips · 15.42s total · 4 sprite atlases · license MIT.

## Categories

| Category | Clips | Description |
| --- | --- | --- |
| `locomotion` | 8 | Idle, walk, backpedal, run, sprint, turn, skid and crouch cycles. |
| `air` | 5 | Launch, rise, fall, soft landing and hard landing. |
| `ground` | 2 | Slide and evasive roll with invulnerability windows. |
| `climb` | 6 | Ladder climb, wall slide, wall jump, parkour vault, ledge hang and mantle. |

## Clips

| ID | Name | Action | Duration | Loop | Complexity | Frame data (startup/active/recovery, dmg) | Tags |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `idle` | Idle | idle | 2.4s | loop | 1/5 | — / — / —, — | loop, standing, breathing, default |
| `walk` | Walk | walk | 0.9s | loop | 2/5 | — / — / —, — | loop, ground, slow, cycles |
| `walk-backpedal` | Backpedal | walk | 0.9s | loop | 2/5 | — / — / —, — | loop, ground, backward, defensive |
| `run` | Run | run | 0.62s | loop | 3/5 | — / — / —, — | loop, ground, fast, flight-phase |
| `sprint` | Sprint | sprint | 0.48s | loop | 4/5 | — / — / —, — | loop, ground, fastest, aggressive |
| `turn-in-place` | Turn In Place | turn | 0.35s | loop | 2/5 | — / — / —, — | direction-change, pivot, quick |
| `skid-stop` | Skid Stop | skid | 0.45s | loop | 3/5 | — / — / —, — | brake, stop, heavy, deceleration |
| `crouch-idle` | Crouch Idle | crouch | 1.6s | loop | 1/5 | — / — / —, — | loop, crouch, stealth, low-profile |
| `jump-start` | Jump Start | jump | 0.22s | once | 2/5 | — / — / —, — | jump, launch, takeoff, anticipation |
| `jump-rise` | Jump Rise | jump | 0.5s | loop | 2/5 | — / — / —, — | loop, air, rising, tuck |
| `jump-fall` | Jump Fall | jump | 0.5s | loop | 2/5 | — / — / —, — | loop, air, falling, reach |
| `land-soft` | Soft Landing | land | 0.3s | once | 2/5 | — / — / 0.2, — | landing, absorb, quiet, recovery |
| `land-hard` | Hard Landing | land | 0.45s | once | 3/5 | — / — / 0.36, — | landing, heavy, impact, long-recovery |
| `slide` | Slide | slide | 0.55s | once | 3/5 | — / — / —, — | slide, low-profile, momentum, i-frames |
| `roll` | Combat Roll | roll | 0.6s | once | 4/5 | — / — / —, — | roll, evade, i-frames, tuck |
| `climb` | Climb | climb | 1s | loop | 3/5 | — / — / —, — | loop, vertical, ladder, alternating |
| `wall-slide` | Wall Slide | wall | 0.5s | loop | 2/5 | — / — / —, — | loop, wall, falling, brake |
| `wall-jump` | Wall Jump | wall | 0.4s | once | 3/5 | — / — / —, — | wall, jump, push-off, launch |
| `parkour-vault` | Parkour Vault | parkour | 0.7s | once | 5/5 | — / — / —, — | parkour, vault, obstacle, flow |
| `ledge-hang` | Ledge Hang | climb | 1.4s | loop | 2/5 | — / — / —, — | loop, ledge, hang, vertical |
| `ledge-climb` | Ledge Climb | climb | 0.6s | once | 4/5 | — / — / —, — | ledge, climb-up, mantle, vertical |

## Events

- `idle`: 1.2s → `breath`
- `walk`: 0s → `footstep-left`, 0.45s → `footstep-right`
- `walk-backpedal`: 0s → `footstep-right`, 0.45s → `footstep-left`
- `run`: 0s → `footstep-left`, 0.31s → `footstep-right`
- `sprint`: 0s → `footstep-left`, 0.24s → `footstep-right`
- `turn-in-place`: 0.18s → `facing-flip`
- `skid-stop`: 0.04s → `skid-start`, 0.3s → `stopped`
- `jump-start`: 0.03s → `load`, 0.14s → `takeoff`
- `land-soft`: 0s → `touchdown`, 0.08s → `absorb`
- `land-hard`: 0s → `touchdown`, 0.06s → `impact`, 0.34s → `recover`
- `slide`: 0.06s → `slide-start`, 0.14s → `lowest`, 0.46s → `slide-end`
- `roll`: 0.04s → `roll-start`, 0.26s → `mid-roll`, 0.5s → `roll-end`
- `climb`: 0s → `grab-right`, 0.5s → `grab-left`
- `wall-slide`: 0.25s → `scrape`
- `wall-jump`: 0.02s → `compress`, 0.1s → `push-off`
- `parkour-vault`: 0.14s → `hand-plant`, 0.34s → `clear`, 0.58s → `land`
- `ledge-hang`: 0.7s → `sway`
- `ledge-climb`: 0.16s → `pull`, 0.34s → `knee-up`, 0.5s → `mantle`

## Files per clip

Every entry exposes the same four paths, relative to the repository root:

```json
{
  "json": "animations/idle.json",
  "svg": "assets/svg/idle.svg",
  "spritesheet": "assets/spritesheets/locomotion.png",
  "atlas": "assets/spritesheets/locomotion.json"
}
```

`sheet` describes the sprite sheet slice (`fps`, `frames`, `loop`), and `formats` lists `json`, `svg`, `spritesheet`, `atlas`.
