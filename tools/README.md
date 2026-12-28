# Tools

You only need these to rebuild the 3D body or the button pictures.

## The 3D body (`mesh/`)

These are the working scripts that made `anatomy*.json`. Run them from `tools/mesh/`, with Node, and with Python and `numpy`, `scipy` and `fast_simplification`.

1. Download these npm packages (`npm pack <name>`) and unpack each into the folder shown:

   | Package | Folder |
   | --- | --- |
   | `@authorod/svitylo-3d-anatomy-data@1.2.0` | `sources/authorod_svitylo-3d-anatomy-data/` |
   | `@dagno/anatomy-model@0.1.2` | `sources/_dagno_anatomy-model/` |
   | `open-anatomy-3d@0.1.0` | `sources/fem/open-anatomy-3d-0.1.0/` |
   | `meshoptimizer@1.3.0` | `sources/mo/` |

2. Unpack the source meshes: `mkdir z zr`, then `node zdec.mjs ./sources/mo/package/meshopt_decoder.mjs`, then `node zdec.mjs ./sources/mo/package/meshopt_decoder.mjs standard all zr`, then `node orgf.mjs`.
3. Build: `python zbake.py`, then `python zpack.py`.
4. Check that every part has a card: `node noinfo.mjs`.

## The button pictures

`python thumbs.py 1` draws layers, lessons and movements. `python thumbs.py 2` draws every body part. Both need the app running on port 8123 (see [the test notes](../tests/README.md)).
