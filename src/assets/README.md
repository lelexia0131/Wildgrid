# Wildgrid art assets

Game art is loaded from the local package. Each menu has a real-time 3D camera view. Reduced motion freezes the scene. The original home panorama and journal landscapes, and baked views of the sandbox and trailhead, provide fallbacks during loading and when WebGL is unavailable. The flat board and blueprint use their own glyphs. The journal retains an illustration for each of the 60 days. The manual, navigation buttons and facility tray use model-derived artwork. Image lookup is in `art.ts` and `MenuVista.tsx`. CSS texture and nine-slice references are in `art.css`. Vite's `assetsInlineLimit` is zero, so small SVGs remain separate files in the build.

See [audio credits and playback](audio/README.md), [font sources and licenses](fonts/README.md), and the [survival panel provenance](panels/survival-facilities.md). These records and bundled license files are required resources, not disposable build notes.

Replace an existing image **at the same path**, keeping its viewBox, transparent margins, and layer alignment. Rebuild the game; no business TSX change is needed. Do not add device fonts, linked images, Base64 data, scripts, or remote URLs inside SVGs.

| Folder | Use |
| --- | --- |
| `3d` | Camp, alpine and survey equipment models, material textures, model icons, menu posters and the home panorama. Authoring files, sources, controls and QA are documented in [the camp art guide](../../docs/3d/README.md). |
| `branding` | `logo-zh.png` (2079×756), `logo-en.png` (1774×887), and the title flame displacement map |
| `backgrounds` | Diary and survival WebPs, three chapter landscapes, quiet washes and vignettes |
| `illustrations` | 45 `journal-01`–`journal-45` covers, chapter layers, hero island, two mode illustrations |
| `objects` | Single-cell facility/terrain artwork and separated tree/fire animation parts |
| `icons` | Illustrated menu and camp tool icons |
| `survival-badges` | Five source badges used by `scripts/build-survival-badges.mjs`; excluded from the runtime registry |
| `survival-ranks` | Fifteen bronze, silver and gold rank badges used in the game |
| `achievements` | Completion scenery, check medallion, difficulty and clear-count marks |
| `progress` | XP frame/fills, cursor leaf, generation stripe |
| `panels` | Reusable panel skins, notebook cover/edge and ruled paper |
| `ui-library` | Camp UI kit, editable-source index, state artwork and category atlases. Browse with the [development gallery](../../docs/ui-library/README.md). |
| `decorations` | Clouds, bird, sprigs, binding rings, ribbon, grass and completion animation layers |

Most panels use 96×96 SVGs with a **16-unit nine-slice margin**. Keep important corner/edge features within that margin; the plain center can stretch. `xp-frame.svg` uses 96×32 with a 12-unit slice. Ruled paper tiles at its natural 64×64 size. Icons, lettering and illustrations use `object-fit: contain`; backgrounds intentionally use `cover`.

The full-size animation overlays share their base's viewBox. Do not trim their transparent canvas. Tree trunks/logs remain still while crown/flame image layers animate. Water dashes, board geometry, tutorial focus, placement feedback, particles and XP growth remain in code because they respond to state or time.

Run `node scripts/audit-art.mjs` to decode every image, check SVG references and regenerate the ignored `.desktop-smoke/art-inventory.json`.
