# Credits and licences

This repository holds three kinds of material, each under its own licence.

| What | Files | Licence |
| --- | --- | --- |
| The app's code and lesson text | everything not listed below | [MIT](LICENSE) |
| The 3D body and pictures of it | `anatomy.json`, `anatomy-core.json`, `anatomy-extra.json`, `thumbs-a.webp`, `thumbs-p.webp`, `media/`, `tools/mesh/oldj.json` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) |
| Body tracking (Google MediaPipe) | `vendor/`, `models/` | [Apache 2.0](vendor/LICENSE.txt) |

If you reuse or change the 3D body, keep the credits below and share your version under CC BY-SA 4.0.

## Sources of the 3D body

- **Z-Anatomy, The libre 3D atlas of anatomy**, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Source: [Z-Anatomy/Models-of-human-anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy). Taken from the package [`@authorod/svitylo-3d-anatomy-data`](https://www.npmjs.com/package/@authorod/svitylo-3d-anatomy-data) 1.2.0, which adapted it. The structure names come from Z-Anatomy too. The cranial nerves may include material adapted from "Cranial Nerves and Foramina", University of Dundee, CAHID, CC BY 4.0.
- **Brain for Blender** by Anderson M. Winkler, [brainder.org](https://brainder.org/research/brain-for-blender/), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), as adapted in Z-Anatomy.
- **Human Reference Atlas, 3D reference organs** (HuBMAP), [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Kidneys and ureters by Kristen Browne and Heidi Schlehlein, and the female reproductive organs by way of [`open-anatomy-3d`](https://github.com/MervinR07/open-anatomy-3d) 0.1.0.
- **OpenEar "Delta"** by Sieber, Andersen, Sørensen and Mikkelsen, CC BY 4.0. Labyrinth, ossicles and eardrum.
- **BodyParts3D**, © The Database Center for Life Science, CC BY 4.0, by way of [`@dagno/anatomy-model`](https://www.npmjs.com/package/@dagno/anatomy-model) 0.1.2. A few parts.

**Changes made here:** the parts were simplified, renamed, coloured, grouped, moved to fit one body and attached to a skeleton that can move. About twenty small muscles, the phrenic nerves and the thoracic duct are simplified shapes made for this app, and their cards say so.

## Other

- Font: [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk), SIL Open Font License, loaded from Google Fonts.
- Body tracking: [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) and its pose and hand models, Google, Apache 2.0.
