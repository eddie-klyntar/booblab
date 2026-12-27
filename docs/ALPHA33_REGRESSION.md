# Alpha 33 — Regression Protection and Model/Wardrobe Compatibility

## Scope

Alpha 33 is the penultimate planned update. It protects the accepted Alpha 31/32 baseline and the existing eight-model, 18-profile and wardrobe catalogues from silent data drift and broken asset references.

## Runtime compatibility guards

- `validateModelCatalogue()` rejects unsupported catalogue schemas, missing/duplicate model IDs, duplicate or unsafe base/adult GLB paths, unsupported geometry families, non-finite/out-of-range generator parameters, invalid physics profiles, malformed model scales and invalid/duplicate complexion entries.
- `normalizeGeometrySettings()` clamps persisted or externally supplied geometry to the exact runtime range and replaces non-finite values with safe defaults.
- `normalizeWardrobeConfig()` validates category, bra style, garment style, fabric, hex colours and fit values before materials or mesh deformation are applied.
- Adult-only No Bra remains selectable only when 18+ Details is enabled and the active wardrobe category is Bras. Old or malformed snapshots cannot carry No Bra into Clothing.
- `loadLookSnapshot()` normalizes geometry before applying it to physics or the model gallery.

## Automated test coverage

### Catalogue and Blender-source parity

- Confirms `site/data/models.json` exactly matches `model/booblab/presets.py` for all eight model presets and 25 appearance presets.
- Confirms all base and adult model paths exist and are unique.
- Checks model geometry shapes/parameters against the Blender body generator and physics profiles.
- Checks all 18 live shape profiles against the seven runtime geometry controls and their limits.

### GLB asset integrity

- Parses each of the sixteen GLB files and validates its GLB v2 header, declared length, JSON/BIN chunks, embedded buffer and accessor/bufferView bounds.
- Checks every model variant carries the five expected rig bones: `root`, `breast_L`, `breast_R`, `tip_L` and `tip_R`.
- Checks `body`, both cups, `ties` and `bands` remain skinned meshes with position, normal, joint and weight attributes.
- Compares each standard/adult pair to ensure the adult sculpt retains rig and wardrobe topology, vertex counts and non-body accessory geometry.

### Wardrobe contracts

- Confirms 18 bra options (including the gated No Bra visibility option), 18 fabrics, three clothing-panel styles and 32 named colours have unique IDs.
- Confirms every fabric's shader surface and procedural texture pattern are implemented.
- Confirms every clothing style has a matching coverage profile.
- Confirms saved-look restore routes through wardrobe normalization.

### CI

`/.github/workflows/model-wardrobe-regression.yml` runs the Python contracts/GLB suite, Node runtime-normalization tests and syntax validation for all `site/js` modules on relevant pushes and pull requests to `main`. The checkout enables Git LFS in case model assets are stored as LFS objects in a future repository version.

## Manual validation matrix

1. Load and switch through all eight standard models.
2. Switch 18+ Details on/off for all eight adult variants; confirm the rig and garments remain aligned.
3. Apply all 18 shape profiles and move every geometry slider to its minimum and maximum.
4. Cycle all 18 bra/fabric options, all three clothing styles, trim/colour controls and transparent fabrics.
5. Save looks with each model/wardrobe combination, refresh, and restore them.
6. Try an older saved look with an unknown style/fabric and confirm it safely falls back rather than breaking the mesh.
7. Confirm No Bra cannot be restored while 18+ Details is off or while Clothing is selected.
8. Switch themes and visual modes while changing models/wardrobe; verify the active model and materials remain intact.
9. Re-run the test workflow and inspect the browser console for shader errors.

## Explicit non-goals

- No changes to the soft-body physics equations or model geometry.
- No new models, wardrobe types, fabrics, UI layouts or visual modes.
- No migration of existing saved-look storage keys; unsupported legacy values are normalized at restore time.
- The regression workflow passed before Alpha 33 was merged. The manual browser matrix remains part of final release validation and is recorded in `docs/PRE_ALPHA34_BASELINE.md`.