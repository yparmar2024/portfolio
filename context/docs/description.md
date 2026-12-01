# After Hours project notes

## Current experience

After Hours is Yash Parmar’s interactive portfolio. It uses a continuous Three.js scene, starting on a moonlit fire escape and moving through the window into a Blender-authored bedroom. The scene combines modeled ironwork, brick, and room furnishings with real-time shadows and restrained halftone, chromatic-edge, and vignette effects. The name tag and action prompts are drawn in code. [Exterior references](../assets/building) · [Room references](../assets/room) · [Artwork provenance](../models/room/art-provenance.json)

- The name tag arrives on a gust of wind. Three inputs peel it away, and five inputs raise the window. Progress drains after a pause. The camera travels through the window into the room as the model loads in the background. Visitors can skip or replay the introduction.
- The room has four destinations. The whiteboard introduces Yash and includes LinkedIn and GitHub icons plus his email address. The notebook turns along its top binding through Morf, Graphos, and SleepyU, with project stacks and GitHub links. The pinboard shows all five résumé entries as pinned notes in chronological order. The bedroom door holds a letter-sized résumé sheet taped at all four corners. Its close-up frames the paper straight on and scales to the viewport. Its texture is a 2040-pixel-wide render of the single-page PDF in `public/resume`. When updating the résumé, also regenerate its page texture and update the in-room screen-reader transcript in `src/content/resume.html`. The record player is scenery.
- Visitors can use the objects, their triangle prompts, or the navigation wheel to open a close-up. Camera framing adapts to the shape of each printed surface and the viewport. Drag and swipe move the camera within a limited range. The red circle and Escape close an inspection.
- The control guide explains the prompts. Focusable controls and links, arrow-key navigation in the wheel, and screen-reader transcripts support the canvas experience. Reduced motion simplifies repeated actions and shortens transitions. WebGL and model-load failures offer a retry and a readable introduction.

Experience logos include the supplied Quantum Pulse Consulting mark and marks from [Stevens](https://web.stevens.edu/news/newspoints/brand-logos/2020/Primary/), [Stevens Blueprint](https://sitblueprint.com/assets/logos/logo.webp), and [KION Group](https://www.kiongroup.com/Administration/SVG/kion_group_logo_pos_svg.svg). The displayed education, projects, and roles are drawn from Yash’s résumé and public profiles. [GitHub](https://github.com/yparmar2024) · [LinkedIn](https://www.linkedin.com/in/yparmar)

## Implementation and authoring

The exterior and the room share world coordinates. The camera moves from the exterior (+Z), through the window (Z=0), into the room (−Z). Three.js animates the name tag, sash, camera, and notebook. The room GLB provides the static interior, inspection anchors, and UV-mapped surfaces. Runtime canvas textures paint the portfolio content on those surfaces. Link hit testing follows the printed icons in 3D, with focusable DOM links in close-ups.

Edit the introduction in `content.js` and the notebook and experience entries in `portfolio-pages.js`. Those modules supply the browser’s copy. [Introduction source](../../src/content/content.js) · [Project and experience source](../../src/content/portfolio-pages.js) To synchronize the artwork packed in Blender, run the Vite dev server on port 5173 and run `node scripts/build-scene-prints.mjs` with Google Chrome installed. Then run `add_reading_surfaces.py` and export the room. The migration replaces the reading surface geometry and textures, so save any manual work on those meshes before running it. Preserve the `contentSurface` and `keep_separate` metadata, the named `View_*` and `Target_*` anchors, and the clear window aperture.

For ordinary furniture, material, or lighting edits, open and save the [editable Blender room](../models/room/room-draft.blend), then export it:

```sh
blender --background context/models/room/room-draft.blend --python-exit-code 1 --python scripts/blender/export_room.py
npm run validate:room
```

Run the commands from the repository root. On macOS, use `/Applications/Blender.app/Contents/MacOS/Blender` if Blender is unavailable on your shell path. The source keeps the furnishings and settled cloth editable. The export batches static meshes, bakes short-range contact shading into vertex colors, and compresses geometry with Meshopt. The runtime uses a local decoder and the GLB embeds its maps and artwork. [Room model sources and review images](../models/room)

Use `review_room.py` with the same Blender flags to regenerate the seven offline compositions from the saved draft. It supports `-- --quick` for smaller previews or `-- --metal` on supported Apple hardware. `audit_room.py` checks the camera-anchor contract, window corridor, and bedding contact. `build_room.py` creates a fresh draft and overwrites the saved file. To rebuild the authored geometry from scripts, run `build_room.py` in factory startup, `polish_room.py -- --settle` against the new draft, `add_reading_surfaces.py`, and then the normal export and validation.

For repository checks, run `npm run check` and `npm run test:e2e`. The first runs lint, formatting, unit tests, model validation, and the production build. The browser suite uses locally installed Google Chrome and starts or reuses Vite. Use `npm run preview` to serve the production build locally. The GitHub workflow runs quality checks on pull requests and pushes to `main`. Vercel manages deployment through its GitHub integration.

## Performance backlog

1. **Measure on physical devices.** Run the production build on iOS Safari, Android Chrome, and a representative desktop browser. For cold and warm loads, record time to first usable intro control, time until **Enter room** becomes available, GLB transfer and decode time, and frame times during entry, panning, and notebook turns. Record the device, browser, viewport, and network conditions with each trace. Check desktop Firefox and mobile orientation changes for rendering and input regressions.
2. **Reduce first-visit payload where traces show a bottleneck.** The current room GLB is about 12.9 MB on disk. Compare smaller texture encodings and resolutions, then inspect the whiteboard, notebook, and pinboard in portrait and landscape before adopting a change. Evaluate splitting assets only if fetching or decoding still delays room entry. [Export validation report](../models/room/export-validation.json)
3. **Isolate rendering costs before changing quality.** The app caps device pixel ratio at 1.5, batches static meshes, instances exterior brickwork, caches directional shadows between changes, and pauses rendering in hidden tabs. Profile pixel ratio, shadows, postprocessing, and draw calls independently. If sustained load remains high, test a lower-cost rendering configuration and verify visual legibility and interaction responsiveness on the same devices.

## Feature backlog

1. **Expand project spreads.** Add a diagram or screenshot and a short outcome for each featured project. Keep the GitHub link and review the layouts on narrow screens and with the keyboard.
2. **Improve access to portfolio content.** Evaluate adding all four destinations to the readable fallback. Verify reading order, focus return, and link access with VoiceOver and a desktop screen reader.
3. **Prototype one optional room interaction.** Try a zoom into the desk computer for a hands-on project demo, such as stepping through a SleepyU instruction. Other candidates are small notes for unfinished projects and a basketball hoop for tossing in ideas. Pick one after checking that its touch target works in the room overview.
4. **Decide what belongs at the record corner.** Evaluate a career-related use of the space once there is content to publish. Audio and a small optional room minigame remain separate design ideas.
