# Shield loader

`shield-loader-v2.gif`: 480×480, 25 fps, 215 frames, one seamless 8.6 s loop.
Shield → spinner → key → spinner → shield, all dots moving clockwise.

Design: Figma "Portfolio" file, frames 3 (shield), 5 (circle) and 4 (key).
Live version: `sprout-leaf-fpo` project at `/shield-loader` (v1 and v2 side by side).

## source/

- `ShieldLoaderV2.tsx`: the React component (current version). Timing settings are at the top:
  `HOLD`, `TRAVEL`, `LAPS`, `CHASE` (comet tightness / dot spacing), `PEEL_OFF`, `SETTLE` (keep ≥ 0.4).
- `ShieldLoaderV1.tsx`: earlier version (shield → circle → orbit → key, flat teal).
- `shieldLoaderShapes.ts`: dot positions taken from Figma.
- `ShieldLoader.module.css`: layout and the teal gradient (#4EB195 → #109B8E).
- `public/`: bezel, notch and dot images exported from Figma.
- `anim.ts` + `render.html`: used to export the GIF.

## Re-exporting the GIF after an edit

1. Rebuild `anim.ts` from `shieldLoaderShapes.ts` (with `export` removed) plus the code in
   `ShieldLoaderV2.tsx` from `const HOLD` down to the component, then add
   `(window as any).frameAt = frameAt; (window as any).toTransform = toTransform;`.
2. Put `anim.js` (compiled with `tsc --target es2020 --lib es2020,dom anim.ts`), `render.html`
   and the three images from `public/` in one folder.
3. Screenshot one frame per 40 ms of the loop:
   `google-chrome --headless=new --window-size=480,480 --screenshot=frames/f_0000.png "file://…/render.html#0"`
   (`#t` is the time in ms).
4. `ffmpeg -framerate 25 -i frames/f_%04d.png -vf palettegen palette.png`, then
   `ffmpeg -framerate 25 -i frames/f_%04d.png -i palette.png -lavfi paletteuse -loop 0 shield-loader-v2.gif`.
