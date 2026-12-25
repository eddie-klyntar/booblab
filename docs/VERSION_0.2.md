# BoobLab 0.2 — Multi-model foundation

## Goal

Turn the single hardcoded model into a model catalogue powered by a shared browser runtime and a parameterized Blender pipeline.

## Scope

1. Preserve the existing Booboink model as the reference/default model.
2. Introduce a model manifest describing id, display name, asset path, thumbnail, geometry preset, appearance preset, and physics profile.
3. Generate additional fictional-adult model variants from explicit geometry parameters.
4. Keep appearance independent from geometry; complexion and material presets must not imply or lock body proportions.
5. Keep rig bone names compatible (`breast_L`, `breast_R`, `tip_L`, `tip_R`) so the shared physics engine can attach to each asset.
6. Add a model gallery and switcher with loading feedback, error recovery, and a stable default.
7. Validate that model switching disposes old GPU resources and does not duplicate animation loops or event handlers.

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
