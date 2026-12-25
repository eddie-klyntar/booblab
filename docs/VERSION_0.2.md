# BoobLab 0.2 — Multi-model foundation

**Current preview:** 0.2.0-alpha.3 — Wardrobe & Theme Studio

## Implemented in alpha.1

- Preserve the original Booboink geometry as the Classic reference model.
- Add the model gallery and switching workflow.
- Add independent complexion presets.
- Reset rig, seasonal meshes, snow-surface references, and Studio-mode references during model switching.

## Implemented in alpha.2

- Four distinct rigged GLB assets: Classic, Petite, Fuller, and Wide-set.
- Geometry presets with independent size, width, projection, vertical, spacing, fullness, and shape-family parameters.
- Live browser fine-tuning controls.
- Per-model spring frequency, damping, and contact-radius profiles.
- Canonical Python presets shared by the Blender generator and browser catalogue output.
- A multi-preset Blender build command.

## Implemented in alpha.3

- Twelve garment silhouette profiles.
- Thirty-two named garment colours plus a custom colour picker.
- Ten fabric and material finishes, including adjustable sheer/transparent fabric.
- Independent fabric, colour, garment and theme selection.
- Six environment themes: Default Studio, Christmas, Halloween, Valentine, Summer and Cyberpunk.
- Dynamic stage lighting and theme backgrounds.
- Retained Christmas snow, fur trim and animated bell as a selectable theme.
- Local saved looks with save, load, duplicate and delete operations.
- Saved looks include model, complexion, wardrobe, theme and geometry settings.
- Theme attachments are rebuilt after model and garment geometry changes.

## Architecture

- `model/booblab/presets.py`: canonical geometry, physics, appearance and display definitions.
- `model/booboink/body.py`: signed-distance-field model generator.
- `model/build.py`: Blender build orchestration.
- `site/models/`: distinct, rig-compatible GLB assets.
- `site/data/models.json`: browser-readable model catalogue.
- `site/js/models.js`: model gallery and geometry controls.
- `site/js/wardrobe.js`: garment profiles, colours, fabric finishes, transparency and saved-look UI.
- `site/js/themes.js`: theme catalogue and theme picker.
- `site/js/stage.js`: dynamic theme lighting and background.
- `site/js/look.js`: skin and fabric material pipeline.
- `site/js/main.js`: model, wardrobe and theme lifecycle.

## Acceptance checks

- The Classic model loads with the original reference geometry.
- All model assets retain the expected rig bones.
- Appearance, garment style, colour, fabric and theme can be selected independently.
- All twelve garment style profiles produce repeatable geometry changes.
- Sheer opacity is adjustable and displays the underlying rigged model through the fabric.
- Theme switching changes the environment without reloading the application.
- Christmas remains available and its accessories are correctly rebuilt after garment changes.
- Saved looks restore model, complexion, wardrobe, theme and geometry configuration.
- Saved looks remain local to the browser.
- Repeated model/wardrobe/theme changes do not create duplicate animation loops or stale geometry references.
- Mouse, touch, device motion, counters, audio, zoom and Studio looks continue working.

## Not in 0.2

- Cloud accounts, cloud saves or community sharing.
- User-uploaded models or user-authored garment meshes.
- Arbitrary vertex sculpting.
- Replacing the spring physics engine wholesale.
- Replacing Three.js or the Blender pipeline.

## Validation status

Repository-side syntax and source wiring are checked. Actual browser rendering and interaction must still be tested locally, particularly the garment silhouettes, sheer material, theme transitions and saved-look workflow.
