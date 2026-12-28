# VisualEyes

**See inside the human body.** An interactive 3D anatomy atlas that runs in the browser and can also draw itself on you through your camera.

[**Open the app**](https://cvree.github.io/VisualEyes/)

[![The VisualEyes opening: a scan line reveals the blood vessels and nerves under the muscles](media/preview.jpg)](https://cvree.github.io/VisualEyes/)

## What it does

- **Explore** 3,093 named parts: all 206 adult bones, plus muscles, organs, vessels, nerves, lymph nodes, joints and glands. Turn the body, pull parts out, peel layers away, pose it, explode it or slice through it.
- **See it on you.** With a camera or a photo, the app finds your joints and draws your anatomy in place. Point at a muscle to learn it.
- **Learn and play** with guided lessons, quizzes, 3D puzzles and movements that light up the muscles doing the work.

![Four phone screens: the whole body, the biceps card, the lessons and the heart](media/screens.jpg)

## Run it yourself

There is nothing to install or build. Serve the folder and open it:

```sh
git clone https://github.com/cvree/VisualEyes.git
cd VisualEyes
python3 -m http.server 8000
```

Then go to <http://localhost:8000>. The browser needs WebGL 2. The camera works on `localhost` or over HTTPS.

## Privacy

Body tracking runs on your device. Camera pictures and photos are never uploaded. Your progress is kept in your browser. The page only lets scripts connect to its own address, which also blocks the usage statistics that MediaPipe would otherwise send to Google. The font comes from Google Fonts.

## How the code is laid out

| File | What it holds |
| --- | --- |
| `app.js` | Screens, camera and photo modes, lessons, quizzes, the opening |
| `lab.js` | Hands-on tools and puzzles |
| `gl.js` | The WebGL 2 renderer |
| `rig.js` | The moving skeleton |
| `vision.js` | Body and hand tracking |
| `data.js`, `data2.js`, `data3.js` | Names, facts, lessons and movements |
| `anatomy*.json` | The 3D body |
| `thumbs*` | Pictures used on the buttons |
| `tools/` | Scripts that made the 3D body and the pictures ([notes](tools/README.md)) |
| `tests/` | Browser checks ([notes](tests/README.md)) |

## Good to know

VisualEyes is for learning only and is not medical advice. No clinician has reviewed it. It uses one adult reference body, so what it draws on you is approximate, and muscle activity is estimated from your joint angles.

Found a mistake in the anatomy, or want to help? [Open an issue](https://github.com/cvree/VisualEyes/issues).

## Licence

The code is under the [MIT licence](LICENSE). The 3D body is under [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt), because it builds on Z-Anatomy and other open models. [CREDITS.md](CREDITS.md) lists every source.
