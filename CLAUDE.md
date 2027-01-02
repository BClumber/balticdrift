# Baltic Drift

A home screen of phone games with a wood shop theme. Plain static files, no build step, no npm. GitHub Pages serves `main` at https://bclumber.github.io/balticdrift/. `README.md` lists every world. Most work now is on **Finn Dowel and the Lost Keystone** (`quest/`), a third-person adventure in 38 chapters. `quest-src/README.md` has its build scripts, chapter-to-file map, units and order of builds: read it before touching models, light or sound.

## The owner
- Runs a real cabinet and millwork shop. Not a programmer: make the technical choices, and report in plain words what changed in the game.
- Plays on an Android phone in portrait (384x832), and on a computer. Everything must work with touch, keyboard and gamepad.
- Sends numbered playtest notes from the in-game bug button. `"ch"` in a note's `spot` counts from 0, so `"ch":26` is Chapter 27.

## What he wants from the game
- Realism first. Machines, tools, hardware sizes and setup steps must be right, because he uses them every day. Nothing cartoonish.
- Puzzles use real shop reasoning (grain, tape width, knife fit, marks per inch, color and sheen), not just matching shapes. Hard is fine, feeling broken is not.
- Never fake a mechanic or have it finish by itself. If something says "hide", hiding has to work and be seen to work.
- Every obstacle is solid. Nothing passes through anything else. Check frame by frame, not one screenshot.
- It must always be clear what to do next, how close he is, and when a thing is done.
- The camera must never lose Finn: nothing between them, never inside an object.

## Rules that are easy to break
- After changing anything in `quest/` or the app, run `bash quest-src/refresh-offline-list.sh`. It rewrites the offline file list and cache names in `sw.js`. Without it, phones keep the old version.
- Keep `quest/` small enough for a phone: about 300k triangles and under 300 draw calls in the newer chapters. `fuse()` in `part8.js` merges parts that don't move.
- Never losing Finn is done in `play.js`, in this order: `clearView` turns moving set pieces between the lens and Finn to smoke (all chapters), then from Chapter 30 on the camera comes in to his side of a wall (`cam0.cap`) or rises out of a corner (`C.lift`), then `outline` glows him through whatever part of the building is left. `chalk` puts a ring under him when the camera is far back. Baked building parts need a solid in `W.cols` or a `W.veil` first; the rest is a safety net.
- `W.cols` are solid boxes. `tag: 'glass'` lets the camera through, `g: 0` means no ledge to grab. `W.veil` blocks only the camera.
- A hold needs room for his body: see `room()` in `world.js`.
- `S.view` sets the camera for each chapter. Returning `cam: { e, a, f }` takes full control (boards, the spray booth).
- `X.keep` survives a death and is cleared on a fresh start. Save puzzle progress there.
- Text on boards is drawn on a canvas. Give `text()` an `m` (max width) or it overflows when the web font is missing.

## Chapters 27 to 29 (`part8.js`)
The newest code, and the standard for quality. `board`, `dial`, `cursor`, `nav` and `sheet` make a readable work board. `works()` makes machine stations that hang from the back, so the open side faces the camera. Lamps mean the same everywhere: green is clear, blue is jump, amber arrow is roll, red is out.

## The mouse (`mouse.js`, `part9.js`), Chapters 30 and 31
`mouse.js` is the animal: one skin on 20 bones from `build/mouse.py`, with hair drawn as thin layers. Set `M.p`, `M.yaw`, `M.v` and `M.mode` and call `M.step(dt)`. Chapter 30 is its own baked place, `scrap` (`build/scrap.py`). Her hearing, sight and smell follow real mice: sharp ears and nose, poor eyes. Noise sizes are in `hear(...)`. `CAM` in `part9.js` lists the glimpses of her in other chapters. Put any animal's group in `S.beasts` so the camera code leaves it solid.

## Checking work
`bash quest-src/run-test.sh <test> [args]` works from a fresh clone.
- `smoke.py`: all 38 chapters start without errors. Run it after any change to shared files (`play.js`, `world.js`, `engine.js`, `part2.js`).
- `edge.py 26,27 2`: runs the edge line and the moulder. `booth.py`: the spray booth, and that every door is safe to hide behind.
- `lost.py 31:0:3 33:0:3` (chapter from 0 : checkpoint : grid): stands Finn on every floor near the route, looks from five directions, and lists where he can't be seen. Run two or three at a time.
- `push.py 37:0:6`: walks him into everything and lists where he vanishes. That finds scenery that is not solid.
- `mouse.py`: plays both mouse chapters, sneaking, walking and running, then the chase, the trap and the ride.
- `m1.py`, `m2.py`, `m7.py`: the climbing chapters. `drift.py`: the whole app, offline too.
- Some older tests still use old chapter numbers (`plat.py`, `audit.py`, `strip.py`). Check the number before trusting a failure.
- In the page, `__g.build(ch, checkpoint)` opens a chapter (counting from 0), `__g.sim(frames)` runs it, and `__g.bot` holds the controls. Look at pictures at 384x832 and sideways.
- Headless tests can't judge sound, feel or frame rate on a real phone. Say so.

## Shipping
He expects finished, tested work to go live without being asked each time: commit, then push to `main`. If the session can only push a branch, open a pull request and tell him it isn't live until it's merged. After a push, wait for the Pages deploy to finish, then remind him to close the app fully and reopen it.

There is also a private copy of Finn Dowel as a claude.ai artifact. GitHub is the real one; the artifact may fall behind.
