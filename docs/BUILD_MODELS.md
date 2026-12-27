# Regenerating the BoobLab model library

The checked-in site/models/*.glb files are ready to use. You only need Blender when changing the procedural model geometry or generating additional presets.

## Requirements

- Blender 5.1 (the script uses Blender's Python API).
- NumPy available to Blender's bundled Python.
- The openvdb Python module available to Blender's bundled Python.
- A compatible glTF exporter (included with Blender).

The body generator uses OpenVDB for signed-distance-field meshing. A standard system Python installation is not sufficient; the modules must be importable by Blender's Python interpreter.

## Build every preset (Windows PowerShell)

From the repository root:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --factory-startup -P model/build.py -- --all-presets --no-render
```

This generates:

- site/models/classic.glb
- site/models/petite.glb
- site/models/fuller.glb
- site/models/wide.glb
- site/models/narrow-frame.glb
- site/models/broad-frame.glb
- site/models/deep-frame.glb
Local frame-axis convention: local **X** is lateral width, **Y** is vertical height and **Z** is forward depth. `Deep Frame` scales Z; `Tall Frame` scales Y. The transform is applied to the rig root so body, cups, straps, bands and skeleton remain aligned.

- site/models/tall-frame.glb
- site/data/models.json
- Editable Blender scenes under out/models/

Omit --no-render to also render front, three-quarter, and side reference stills.

## Build one preset

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --factory-startup -P model/build.py -- --preset fuller --no-render
```

## Adding a preset

Add an entry to PRESETS in model/booblab/presets.py. Geometry values are dimensionless multipliers around the Classic base profile:

- size: overall scale of the breast form.
- width: lateral width.
- projection: front-to-back projection.
- vertical: vertical scale.
- spacing: distance of the paired forms from the midline.
- fullness: vertical and central-volume shaping factor.
- shape: one of teardrop, compact, round, or wide.

The same preset also declares its runtime physics profile, fabric colour, GLB destination and optional three-axis `modelScale` applied to the rig root. The Alpha 28 frame variants use this root transform so the skinned body, garments and rig stay aligned. Rebuild all presets after changing shared geometry code so the model manifest and model files remain in sync.
