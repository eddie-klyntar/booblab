# BoobLab 0.2 — Multi-model foundation

**Preview status:** 0.2.0-alpha.1 implements the first model gallery and switching workflow.

## Goal

Turn the single hardcoded model into a model catalogue powered by a shared browser runtime and a parameterized Blender pipeline.

## Scope

1. Preserve the existing Booboink model as the Classic reference/default model.
2. Introduce a model manifest describing id, display name, asset path, geometry preset, and physics profile.
3. Add selectable proportion presets; the initial preview applies size and lateral scale through the existing rig.
4. Keep appearance independent from geometry; complexion swatches can be changed without changing the selected model.
5. Keep rig bone names compatible (`breast_L`, `breast_R`, `tip_L`, `tip_R`) so the shared physics engine can attach to each asset.
6. Add a model gallery and switcher with loading feedback, error recovery, and a stable default. (Implemented in alpha.1.)
7. Reset rig, seasonal meshes, snow-surface references, and Studio-mode references during model switching; dispose replaced model resources.

## Proposed architecture

- `model/booblab/`: reusable geometry, appearance, clothing, and rig-generation modules.
- `model/presets/`: data-only model preset definitions.
- `site/models/`: generated GLB assets and thumbnails.
- `site/data/models.json`: browser-readable catalogue manifest.
- `site/js/models.js`: manifest loading, validation, asset lifecycle, and switching.
- `site/js/gallery.js`: selection UI.
- `site/js/main.js`: initialize selected model and keep the existing scene/physics lifecycle.

## Acceptance checks

- The original reference model still loads and behaves as before.
- At least three distinct model presets are selectable.
- Model shape and size are generated from documented parameters rather than post-export mesh scaling alone.
- Appearance selection is independent of geometry selection.
- All models expose the expected rig bones and load without console errors.
- Switching models repeatedly does not leak geometries, materials, textures, skeletons, or event listeners.
- Mouse, touch, device motion, counters, audio, zoom, and studio looks continue to work.
- The model catalogue has a sensible failure state when a GLB or thumbnail is missing.

## Not in 0.2

- Full arbitrary character creator.
- User-uploaded models.
- Cloud accounts or cloud saves.
- Replacing the spring physics engine wholesale.
- Replacing the Three.js renderer or Blender pipeline.


## Alpha.1 implementation notes

- Four model catalogue entries: Classic, Petite, Fuller, and Wide-set.
- Five independent complexion swatches.
- Each model entry has its own GLB path under `site/models/`; the initial four files share the original reference GLB data, with visible proportion changes applied through per-model rig scales.
- The next model-content step is to rebuild those asset slots as distinct Blender-generated meshes using parameterized geometry presets.
