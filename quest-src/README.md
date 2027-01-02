# Finn Dowel: how the game is made
The finished game is in `../quest/`. This folder rebuilds its parts. The game itself does not use anything here.

Start with `bash setup.sh`. Needs Python with `numpy scipy pillow bpy` (Blender as a module, 5.3), `ffmpeg`, and `playwright` for the tests. Run build scripts from inside `build/`.

| Part | Script | Writes |
|---|---|---|
| Shop, attic, clock models | `shop.py`, `attic.py`, `clock.py` (tools in `lib.py`, `props.py`) | `shop.bin`, `attic.bin`, `clock.bin`, and the saved models `*.pkl` |
| Modern shop: `wing` (router, laser, edgebander, robot cell) and `mill` (moulder, spray booth, bag house) | `wing.py`, `mill.py`, light with `bakeall.py wing 24` and `mill 24` | `wing.bin`, `mill.bin`, `wing.json`, `mill.json` |
| Scrap corner (Chapter 30) | `scrap.py`, light with `bakeall.py scrap 24`, `clean.py scrap`, `probe.py scrap` | `scrap.bin`, `scrap.json`, `lm_scrap.webp` |
| The mouse, and her sounds | `mouse.py`, `snd_mouse.py` | `mouse.bin`, `snd/` |
| Moving things | `dyn.py` | `dyn.bin` |
| Extra solid bodies | `mkcols.py`, `mkclock.py` (use `extras.py`) | `shop.json`, `clock.json` here; copy them to the game |
| Road pressed into the floor | `track.py` (route is `CAR`) | `shop.bin` |
| Where the car can drive | `floor.py` | `floor.bin` |
| Baked light | `bakeall.py room 28`, also `rack 28`, `bench 32`, `attic 32`, `clock 32`; then `clean.py` | `lm_*.webp`, and `*.npy` (not kept, about 5 to 20 minutes each) |
| Light for moving things | `probe.py` (needs all the `*.npy`) | `probes.json` |
| Textures | `tex_wood.py`, `tex_hard.py`, `tex_shade.py`, `tex_decor.py`; `tex.py` is the first version, and running it overwrites the new ones | `tex/` |
| Labels and floor marks placed | `decor_place.py` | `decor.bin` |
| Music and sounds | `snd.py`, and `snd_more.py` for the other nine tunes; `song()` in `play.js` picks one by chapter | `snd/` |

Order matters: models, then `track.py`, then `floor.py`, then `decor_place.py`. New shapes need the light baked again.

After changing the game, run `bash refresh-offline-list.sh`, or it will not open offline.

## Good to know
- 1.8 units is Finn's height; 1 inch is 0.6 units. y is up, the bench top is at 22.
- Lightmaps are saved with the first row at the top; `lightmap()` in `engine.js` flips them. Without that flip everything gets the wrong light.
- `play.js` has the chapters and story, `rides.js` the car, jet ski, surf and snow, `world.js` walking and climbing, `shim.js` Shim.

## Tests
Serve the game first: `cd quest && python3 -m http.server 8098`. Then from `tests/`: `m1.py`, `m2.py`, `m7.py` play the on-foot chapters, `g4.py` drives the car and checks it never enters anything, `st.py` rams crates on the water, wave and snow, `ex.py a` takes pictures. `drift.py` checks the whole app offline (serve the repo root on 8097). `clumsy/h.py 0 0 6` is a clumsy player on port 8101.

- Chapters 1 to 7 are in `play.js`, 5 and 8 to 11 and 14 to 20 in `part2.js`, 21 in `boots.js`, 12 and 13 in `mid.js`, 24 to 26 and 38 in `part3.js`, 27 to 29 (edge line, moulder, finishing) in `part8.js`, 30 and 31 (the mouse) in `part9.js`, 32 in `part4.js`, 22, 23 and 33 in `part5.js`, 34 and 35 in `part6.js`, 36 and 37 in `part7.js`. Bandits and Dot are in `people.js`.
- `tests/audit.py 21:0` plays a chapter (0-based number, checkpoint) and lists every frame where someone stands inside something. `tests/strip.py` makes a contact sheet.
- `tests/edge.py 26,27 3` runs the edge line and the moulder from each checkpoint, three times.
- `tests/booth.py` shuts the spray booth valves, and checks that standing behind any door is safe.
