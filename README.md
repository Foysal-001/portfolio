# Foysal Ferdous: Spiral Portfolio

An immersive portfolio where six glass panels hang on a real 3D helix around a glowing particle axis.
Built with React, React Three Fiber (Three.js), GSAP and CSS.

## Run it (Windows)

1. Install Node.js LTS from https://nodejs.org (once).
2. Extract the ZIP, then double-click **START.bat**.
   The first run installs dependencies (internet needed), then your browser opens the site.
   Keep the black window open while browsing.

Manual alternative: `npm install` then `npm run dev`.
To make a static build: `npm run build` (output in `dist/`).

## Controls

- Scroll, drag (touch), or arrow keys / PageUp / PageDown: travel along the spiral. Home / End jump to the ends.
- Click a side panel to bring it to the front. Click the front panel to open it.
- Esc or "Back to the spiral" closes the detail view; the spiral stays exactly where you left it.
- Bottom-left index and top-right links jump to a panel.

## Structure

    src/lib/nav.js          shared navigation state, scroll/touch/keyboard input, GSAP transitions
    src/lib/textures.js     generative panel artwork, type textures, rounded glass geometry
    src/scene/Spiral.jsx    the helix: panels at (R sin a, i*rise, R cos a); the group rotates and rises with scroll
    src/scene/GlassPanel.jsx  one glass slab: art, glass, type, hover tilt, depth ordering
    src/scene/Core.jsx      particle sculpture on the axis, ambient dust
    src/scene/CameraRig.jsx camera perspective, pointer parallax, dolly-in for detail view
    src/scene/Experience.jsx canvas, lighting, environment, bloom
    src/ui/                 HUD and the expanded detail views
    src/data/content.js     ALL text content, taken from your CV. Edit here.

Tune the spiral in `src/scene/Spiral.jsx`: `RADIUS`, `STEP` (angle between panels), `RISE` (height per panel).

## Content notes

- Everything comes from your CV. Research is labelled ongoing pre-thesis with no results.
- FIRELINE 2.0 links to its demonstration video (the CV lists no repository for it).
- Project screens are wireframes until you add real images to `public/shots/` (see the note there).

## Troubleshooting

- Blank page or WebGL error: enable hardware acceleration in your browser.
- Slow on a laptop: lower the particle count (`COUNT` in `src/scene/Core.jsx`) or the `dpr` in `Experience.jsx`.

## Sound

- Click **Enter** at the start and a soft, looping ambient score fades in (kept quiet on purpose). The bars at the top right toggle it.
- The built-in music is generated live in the browser, an original space-organ piece, so there is no audio file.
- To use your own track, put it at `public/audio/ambient.mp3`. It will be used instead, looped at low volume.
  (I can't bundle the actual Interstellar soundtrack because it is copyrighted.)
