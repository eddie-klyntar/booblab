# Optional 18+ surface variants

BoobLab's optional adult-detail variants use a user-authored sculpt integrated into the existing body surface. The build process does not create separate overlay objects.

## Build behaviour

1. The authoring workspace contains the original Classic body and a separate duplicate named \`body_18plus\`.
2. The user authors surface changes on that duplicate while preserving vertex count and order.
3. The builder reads the vertex displacement between the original and authored body.
4. Sculpt deltas are converted from Blender's Z-up coordinates to glTF's Y-up coordinate system before transfer.
5. The builder patches body POSITION and NORMAL data in all eight GLBs, then regenerates the body's COLOR_0 mask using natural body-fold occlusion only.
6. Bikini-contact shading is deliberately omitted from 18+ COLOR_0, so hiding the separate bra meshes does not leave cup-shaped outlines on the skin.
7. Garment meshes, fabric materials, rig, skin weights, nodes and all non-body mesh data remain unchanged.

The authoring mesh must retain its original topology and object transform. Do not use Dyntopo, remesh, decimate, subdivide, or add/delete vertices. Use topology-preserving sculpt tools only. Vertex Paint edits in the authoring file are intentionally ignored.

## One-command Windows workflow

From the repository checkout, run:

    powershell -ExecutionPolicy Bypass -File .\model\tools\build_18plus_variants.ps1

The helper reuses \`model/work/18plus_surface_work.blend\`, builds all eight variants, commits only the generated GLBs, and pushes to \`origin/main\`.

The authoring \`.blend\` file stays local and is ignored by Git. The helper requires Blender, Git credentials and permission to push to the repository.

## Preservation

- Standard GLB files are never modified.
- The authoring .blend file is never staged or uploaded.
- The 18+ output GLBs retain the existing rig joints, skin weights, clothing meshes, wardrobe materials and non-body data.
- Only body POSITION, NORMAL and COLOR_0 are updated in 18+ assets.
- The body COLOR_0 attribute contains natural body-fold shading, not bra-contact shading.
- The app starts in Standard Mode with optional 18+ Details Off.
- The age gate is a local self-attestation, not identity verification or formal age assurance.
