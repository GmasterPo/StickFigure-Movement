# Attribution and licensing

## Summary

| Item | License | Origin |
| --- | --- | --- |
| JavaScript source (`src/`, `tools/`, `tests/`, examples) | MIT | Written for this project |
| Movement clips (`animations/*.json`) | MIT | Hand-authored in `src/clips/*.js`, baked by `tools/build-assets.mjs` |
| SVG posters (`assets/svg/*.svg`) | MIT | Generated from the clips |
| Sprite atlases (`assets/spritesheets/*.png`, `*.json`) | MIT | Generated from the clips |
| Vendored engine (`vendor/stickfigure-engine.mjs`) | MIT | Built from [StickFigure-Animation-Engine](../StickFigure-Animation-Engine) `dist/` |
| Third-party code, fonts, textures, motion capture | — | **None included** |
| Runtime dependencies | — | **None** |

No animation, sprite or code was copied from another game or asset pack. The gait, jump, climb and parkour motions are
hand-authored keyframes; the controller's tuning values are ordinary platformer conventions (coyote time, jump buffering),
which are techniques rather than protected assets.

## How the animations were produced

1. Poses are written with `defineMotion({ id, name, action, keys, … })` in `src/clips/*.js`, starting from `STAND` or `READY`.
2. `k(time, rotations, root, ease)` builds keyframes on top of `BASIC_POSE`.
3. `src/library.js` collects the motions, their clips and the state-machine table used by the controller.
4. `tools/bake-assets.mjs` writes clip JSON, SVG posters, PNG atlases and the manifest.

Regenerate with `npm run build`. Refresh the vendored engine with `npm run sync-vendor` after rebuilding the engine repo.

## Attribution requirements

- Keep the MIT notice (`LICENSE`) with any substantial copy of the code or assets.
- A credit such as “StickFigure Movement (MIT)” is appreciated but not required.
- Edited clips and tuning values are yours to license as you wish.

## Reporting a problem

If something here is misattributed, open an issue with the file path and the original source. Genuine licensing conflicts
will be removed rather than argued about.
