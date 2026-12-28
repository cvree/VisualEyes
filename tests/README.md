# Browser checks

These drive the app in Chromium with [Playwright for Python](https://playwright.dev/python/) and save screenshots.

```sh
pip install playwright && playwright install chromium
python3 -m http.server 8123   # from the top folder, in another terminal
cd tests
```

| Command | What it checks |
| --- | --- |
| `python screens.py m` | Every screen at phone size (`d` for desktop) |
| `python next_button.py m` | The Next button reaches every part of every layer |
| `python zoom.py m` | The view keeps your zoom while it follows each part |
| `python tools.py` | Pull, peel, pose, explode, slice, a quiz and a puzzle |
| `python systems.py a` | Body systems, three lessons and the hormone quiz |
