# Baltic Drift

A 3D arcade racing game through a giant wood shop, where everything is a Baltic birch 3D puzzle.

Play or install: https://bclumber.github.io/balticdrift/

`world.js` is Plywood County, the open world for the cars, with exits to the race tracks and the demolition derby.

`snow.html` is Baltic Shred, the snowboard game opened from the same menu. Its code and art are in `snow/`.

`surf.html` is Baltic Surf, the surfing game. Its code and art are in `surf/`. The home screen pictures are in `home/`.

`pocket.html` and the files in `pk/` are Baltic Pocket, a pixel side-scroller on a plywood handheld, opened from the same menu.

`quest/` is Finn Dowel and the Lost Keystone, a third-person adventure through the shop in seven chapters, with its own copy of Three.js (r170, MIT). When its files change, run `bash quest-src/refresh-offline-list.sh`. `quest-src/` holds the scripts that build its 3D shop, light, textures and sound.

`kids/` holds the games in the Kids section. `kids/wipe/` is Wipe the Snow, a toddler game: wipe the falling snow away to find a hidden train or toy.

Plain static files, no build step. The 3D library (Three.js r128, MIT) is included so the game works offline.
When any file changes, also change the cache name at the top of `sw.js`.
