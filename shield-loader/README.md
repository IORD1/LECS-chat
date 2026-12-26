# Shield loader

`shield-loader-v2.gif` / `shield-loader-v2.webp`: 480×480, 25 fps, one seamless 8.6 s loop,
transparent background. The WebP has smooth (soft-edged) transparency and is smaller; the GIF's
transparency is on/off per pixel, so its rounded corners are slightly harder-edged.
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
- `anim.ts` + `render.html`: draw any moment of the loop (`render.html#<ms>`) for export.
- `mkgif.py`: turns the frames into a small transparent GIF (needs Python with Pillow and numpy).

## Re-exporting the GIF after an edit

1. Rebuild `anim.ts` from `shieldLoaderShapes.ts` (with `export` removed) plus the code in
   `ShieldLoaderV2.tsx` from `const HOLD` down to the component, then add
   `(window as any).frameAt = frameAt; (window as any).toTransform = toTransform;`.
2. Put `anim.js` (compiled with `tsc --target es2020 --lib es2020,dom anim.ts`), `render.html`
   and the three images from `public/` in one folder.
3. Screenshot one frame per 40 ms of the loop on a transparent background (0 … 8560 ms, 215 frames):
   `google-chrome --headless=new --default-background-color=00000000 --window-size=480,480 --screenshot=frames/f_0000.png "file://…/render.html#0"`
   (`#t` is the time in ms; name frames f_0000.png, f_0001.png, …).
4. GIF: `python3 mkgif.py frames shield-loader-v2.gif 25`
   (ffmpeg's own GIF encoder makes a ~7.5 MB file once transparency is on; this script keeps it ~700 KB).
5. WebP: `ffmpeg -framerate 25 -i frames/f_%04d.png -c:v libwebp_anim -pix_fmt yuva420p -quality 85 -loop 0 shield-loader-v2.webp`
