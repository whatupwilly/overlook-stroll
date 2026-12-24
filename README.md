# Overlook Stroll

Explore the garden, house and neighborhood in 3D. Walk freely or choose **Places → Walk to → Ridge overlook** for a guided route.

[Play the live game](https://whatupwilly.github.io/overlook-stroll/) · [Start at the ridge](https://whatupwilly.github.io/overlook-stroll/#ridge)

## Run locally

With Git and Python 3 installed, run these commands in a terminal.

```sh
git clone https://github.com/whatupwilly/overlook-stroll.git
cd overlook-stroll
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8000/) in a browser with WebGL 2 enabled. On Windows, use `py -3` in place of `python3`. Stop the server with Ctrl+C.

The hand-written source lives in `dist/`. Edit the files directly and refresh the page. No package install or build is needed. The browser loads JavaScript modules over HTTP, so use the server instead of double-clicking the HTML file.

## Find your way around

| To change | Start with |
| --- | --- |
| Menus, controls and game loop | [index.html](dist/index.html), [game.css](dist/game.css), [game.js](dist/game.js) |
| Rendering, movement and camera | [world.js](dist/world.js), [physics.js](dist/physics.js), [camera.js](dist/camera.js) |
| Characters | [cast.js](dist/cast.js), [portraits.js](dist/portraits.js) |
| Buildings and scenery | [house.js](dist/house.js), [garden.js](dist/garden.js), [neighborhood.js](dist/neighborhood.js) |
| Guided walks and map | [trail.js](dist/trail.js), [wayfinding.js](dist/wayfinding.js), [minimap.js](dist/minimap.js) |

Press **H** for controls. To check a specific area after an edit, open the [trailhead](http://127.0.0.1:8000/#trail), [ridge](http://127.0.0.1:8000/#ridge) or [tennis courts](http://127.0.0.1:8000/#tennis) directly.

## Working together

1. Update your local copy with `git switch main` and `git pull --ff-only`.
2. Create a branch for your change, for example `git switch -c improve-trail-signs`.
3. Test locally. Try walking with **WASD**, switching the camera with **V**, and starting a guided walk from **Places**.
4. Commit your edits, run `git push -u origin HEAD`, and open a pull request for the other person to review. Include a screenshot for visual changes.

## Publishing

Every push or merge to `main` runs the [GitHub Pages workflow](https://github.com/whatupwilly/overlook-stroll/actions/workflows/pages.yml). It checks for `dist/index.html`, checks JavaScript syntax, then publishes the contents of `dist/` to [Overlook Stroll](https://whatupwilly.github.io/overlook-stroll/). Changes on other branches stay off the live site until merged.

If the checks fail, the previous version stays live. Open the failed run in Actions to see which check failed. To undo a release, revert the change on `main` and let the workflow publish again.

The original [ChatGPT Sites copy](https://overlook-stroll.whatupwilly.chatgpt.site/) is separate and does not update from GitHub.

The bundled [Three.js](dist/three.js) library is distributed under its [MIT license](dist/three-license.txt).
