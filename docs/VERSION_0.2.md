# BoobLab 0.2 — Multi-model foundation

**Current preview:** 0.2.0-alpha.2

## Goal

Turn the single hardcoded model into a real model library powered by a shared browser runtime and a parameterized Blender pipeline.

## Implemented in alpha.1

- Preserve the original Booboink geometry as the Classic reference model.
- Add the model gallery and switching workflow.
- Add separate appearance presets that are not coupled to geometry.
- Reset rig, seasonal meshes, snow-surface references, and Studio-mode references during model switching.

## Implemented in alpha.2

- Replace duplicate model slots with distinct rigged GLB assets for Classic, Petite, Fuller, and Wide-set.
- Define geometry with independent parameters: size, width, projection, vertical fullness, spacing, and shape family.
- Add live browser fine-tuning for size, width, projection, spacing, and fullness.
- Keep per-model spring frequency, damping, and contact radius profiles.
- Add a canonical Python preset module shared by the Blender generator and browser catalogue output.
- Add a multi-preset Blender build command.

## Architecture

- `model/booblab/presets.py`: canonical geometry, physics, appearance and display definitions.
- `model/booboink/body.py`: signed-distance-field body generator with profile configuration.
- `model/build.py`: Blender build orchestration for one or all model presets.
- `site/models/`: distinct, rig-compatible GLB assets.
- `site/data/models.json`: browser-readable model catalogue.
- `site/js/models.js`: catalogue loading, gallery, appearance selection, and geometry controls.
- `site/js/physics.js`: shared spring simulation and live geometry modifiers.
- `site/js/main.js`: model asset lifecycle, switching, and resource disposal.

## Acceptance checks

- The Classic model loads with the original baseline geometry.
- Every catalogue entry points to a different GLB asset with the expected rig bones.
- Each GLB has distinct baked mesh positions, not merely a different filename.
- Model shape and size are generated from documented geometry parameters.
- Appearance can be changed independently of geometry.
- Live geometry controls update the current model without reloading.
- Model switching resets spring state and does not create multiple render loops.
- Repeated switching does not leak geometries, materials, textures, or skeleton references.
- Mouse, touch, device motion, counters, audio, zoom, snow, and Studio looks continue to work.
- A missing GLB leaves the current model active and reports a useful error.
- The Blender pipeline can regenerate all four assets and the browser catalogue.

## Not in 0.2

- User-uploaded models.
- Cloud accounts or cloud saves.
- Arbitrary sculpting or vertex-level editing.
- Replacing the spring physics engine wholesale.
- Replacing Three.js or the Blender pipeline.
