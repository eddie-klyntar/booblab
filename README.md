# BoobLab

An interactive, browser-based 3D soft-body physics simulator featuring a multi-model library of fictional adult forms.

BoobLab builds on the MIT-licensed Booboink project by SlimeCodex. The original implementation and attribution are retained as the technical foundation while the model system is expanded.

## Current baseline

- Three.js 0.170.0 renderer and bundled modules
- Four distinct, rig-compatible GLB model assets: Classic, Petite, Fuller, and Wide-set
- Blender signed-distance-field model generator with size, width, projection, vertical, spacing, fullness, and shape-family parameters
- Shared left/right spring simulation with per-model frequency, damping, and contact-radius profiles
- Mouse, touch, and device-motion input
- Studio rendering modes, procedural audio, zoom, snow effects, and adaptive quality
- Runtime controls for additional size, width, projection, spacing, and fullness adjustments
- Five appearance presets independent of geometry
- Local static-server workflow; the shared counter service is optional

## Run locally

Requires Python 3 and a browser with WebGL 2.

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8000/.

For device-motion testing over a trusted local network, use the HTTPS helper:

```powershell
py serve.py
```

The helper creates a self-signed certificate in `out/` using OpenSSL. Device-motion permission and secure-context requirements vary by browser.

## Version 0.2.0-alpha.2

The alpha.2 model-library update includes:

- Distinct skinned geometry assets for Classic, Petite, Fuller, and Wide-set.
- Geometry presets with independent size, width, projection, vertical, spacing, fullness, and shape-family parameters.
- Live runtime fine-tuning controls for size, width, projection, spacing, and fullness.
- Separate complexion presets that do not alter model proportions.
- Per-model spring frequency, damping, and contact-radius profiles.
- Safe model switching with rig-state resets and GPU-resource cleanup.

The Classic asset preserves the original reference model. The other checked-in assets have distinct baked vertex geometry and retain the same five-bone rig contract.

## Project structure

- `site/` — browser application and static assets
- `site/js/` — Three.js scene, physics, input, rendering, audio, and UI
- `site/data/models.json` — browser-readable model and appearance catalogue
- `site/models/` — distinct rigged GLB assets
- `model/booblab/presets.py` — canonical model and appearance definitions
- `model/booboink/` — procedural signed-distance-field body, clothing, appearance, and rig modules
- `model/build.py` — Blender model-library build command
- `serve.py` — optional HTTPS development server

## Regenerating the model library

See [docs/BUILD_MODELS.md](docs/BUILD_MODELS.md) for Blender and OpenVDB requirements and commands to regenerate one preset or the entire library.

## Attribution and licensing

BoobLab is derived from **Booboink** by **SlimeCodex**.

The original Booboink project is licensed under the MIT License. Its copyright and license notice are retained in `LICENSE`. The bundled Three.js distribution retains its own MIT license in `site/vendor/three/LICENSE`. Preserve these notices in redistributed copies and clearly document substantial modifications.

Original project: https://github.com/SlimeCodex/Booboink

## Development status

BoobLab 0.2.0-alpha.2 is an early multi-model preview. The repository-side JavaScript syntax, catalogue and GLB structure have been checked, but browser interaction and the Blender regeneration command still require local testing before a stable release.
