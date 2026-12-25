# Optional 18+ surface variants

BoobLab's optional adult-detail variants use a user-authored sculpt integrated into the existing body surface. The build process does not create separate circular patches or floating detail objects.

## How it works

1. The prepare script imports the Classic GLB and creates an independent duplicate named body_18plus.
2. You author your surface changes on that duplicate in Blender Sculpt Mode. The original body stays hidden and untouched.
3. The builder reads the vertex displacement between the original and authored body.
4. It patches only the body POSITION and NORMAL data, plus any user-painted COLOR_0 deltas, in the four existing GLBs. Each model keeps its own original base vertex colours. Their clothing meshes, materials, rig, skin weights, nodes and other binary data are preserved.
5. All four body assets have the same 11,176-vertex topology, allowing the same authored displacement to be transferred by vertex index.

The authoring mesh must retain its original topology and object transform. The template activates the existing point-domain vertex-colour layer when one is available; optional Vertex Paint edits to that layer are transferred as colour deltas, so each preset keeps its own base colours. Do not use Dyntopo, remesh, decimate, subdivide, or add/delete vertices. Use topology-preserving sculpt tools only. The builder refuses to continue if the vertex counts differ or if no meaningful sculpt edits were saved.

## One-command Windows workflow

From the repository checkout, run:

    powershell -ExecutionPolicy Bypass -File .\model\tools\build_18plus_variants.ps1

On the first run, the helper creates model/work/18plus_surface_work.blend and opens it in Blender. Sculpt body_18plus only, press Ctrl+S, then close Blender. PowerShell automatically continues, builds all four variants, commits only the generated GLBs, and pushes to origin/main.

On later runs, the existing authoring file is reused. It is local and ignored by Git.

If Blender is not on PATH and is installed outside the usual Windows locations, set:

    $env:BLENDER_EXE = "C:\full\path\to\blender.exe"

The helper requires Git credentials and permission to push to the repository.

## Preservation

- Standard GLB files are never modified.
- The authoring .blend file is never staged or uploaded.
- The 18+ output GLBs begin as exact copies of the standard GLBs; only the body POSITION and NORMAL accessors, plus optional authored COLOR_0 vertex-colour data, are changed.
- Garment meshes, wardrobe materials, rig joints, skin weights, and all non-body mesh data remain unchanged.
- The app starts in Standard Mode with optional 18+ Details Off.
- The age gate is a local self-attestation, not identity verification or formal age assurance.

## Wardrobe and visual modes

The Wardrobe Studio exposes a No Bra · 18+ option only while the optional adult body asset is active. It hides the existing cup, band, and tie meshes; it does not create or modify anatomical geometry. Turning the 18+ Details switch Off restores the default Triangle outfit.

Saved looks continue to store both the adult-detail setting and wardrobe configuration. Visual shader modes are independent of the wardrobe choice and apply to whichever model asset is currently loaded.
