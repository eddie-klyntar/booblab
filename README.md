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

## Version 0.2 — Multi-model foundation

The first BoobLab milestone focuses on:

- A model catalogue and model switching
- Multiple independently generated adult model presets
- Parameterized model geometry (including size and shape)
- Appearance presets that are independent of geometry
- Compatible rig naming and a shared runtime physics engine
- Per-model configuration metadata
- Preservation of the original model as the baseline preset

The 0.2 implementation should be delivered incrementally and tested locally before expanding the feature set. Existing rendering, interactions, and physics are to be preserved unless a change is required for model compatibility.

## Project structure

- `site/` — browser application and static assets
- `site/js/` — Three.js scene, physics, input, rendering, audio, and UI
- `model/` — Blender model-generation pipeline
- `serve.py` — optional HTTPS development server

## Attribution and licensing

BoobLab is derived from **Booboink** by **SlimeCodex**.

The original Booboink project is licensed under the MIT License. Its copyright and license notice are retained in `LICENSE`. The bundled Three.js distribution retains its own MIT license in `site/vendor/three/LICENSE`. Preserve these notices in redistributed copies and clearly document substantial modifications.

Original project: https://github.com/SlimeCodex/Booboink

## Development status

The repository is being initialized. Version 0.2 features are planned and are not yet represented as completed functionality.
