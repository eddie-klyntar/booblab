# BoobLab

An interactive, browser-based 3D breast soft-body physics simulator for fictional adult models.

BoobLab begins from the working Booboink project by SlimeCodex. The original implementation is retained as the technical baseline while the project evolves toward a multi-model experience with configurable proportions, appearance, materials, and physics.

## Current baseline

- Three.js 0.170.0 renderer and bundled modules
- Blender-generated GLB model and armature
- Independent left/right spring simulation with soft contact
- Mouse, touch, and device-motion input
- Studio rendering modes, procedural audio, zoom, and adaptive quality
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

## Version 0.2.0-alpha.1 — Multi-model preview

The first BoobLab milestone focuses on:

- A working model gallery with Classic, Petite, Fuller, and Wide-set presets
- Separate complexion swatches independent of model proportions
- Per-preset rig scale and physics profiles
- A shared rig/physics engine with explicit reset when switching models
- Separate GLB asset paths for each preset, retaining the original GLB as the seed asset
- Preservation of the original appearance as the Classic reference preset

The first preview uses the same reference GLB bytes in four separate asset slots; size variation is applied through the existing rig. The slots are ready to be replaced with individually regenerated Blender meshes in a subsequent 0.2 patch. Existing rendering, interactions, and physics remain the baseline.

## Project structure

- `site/` — browser application and static assets
- `site/js/` — Three.js scene, physics, input, rendering, audio, and UI
- `site/data/models.json` — model and appearance catalogue
- `site/models/` — distinct rigged GLB models
- `model/booblab/presets.py` — canonical model and appearance profiles
- `model/` — Blender model-generation pipeline
- `serve.py` — optional HTTPS development server

## Attribution and licensing

BoobLab is derived from **Booboink** by **SlimeCodex**.

The original Booboink project is licensed under the MIT License. Its copyright and license notice are retained in `LICENSE`. The bundled Three.js distribution retains its own MIT license in `site/vendor/three/LICENSE`. Preserve these notices in redistributed copies and clearly document substantial modifications.

Original project: https://github.com/SlimeCodex/Booboink

## Build the model library

See [docs/BUILD_MODELS.md](docs/BUILD_MODELS.md) for Blender requirements and the command to regenerate every model asset.

## Development status

BoobLab 0.2.0-alpha.2 introduces distinct model geometry assets, live proportion controls, independent appearance presets, and a parameterized Blender pipeline. This is an alpha build; browser and Blender validation are still required before a stable release.
