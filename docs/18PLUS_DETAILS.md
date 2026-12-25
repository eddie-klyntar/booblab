# Optional 18+ detail variants

BoobLab keeps its existing standard GLBs unchanged. The optional detail presentation uses separate generated model assets, selected only after the local 18+ acknowledgement and only when the user turns the detail switch on.

## What the generator does

The script at model/tools/build_18plus_variants.py imports the four existing files in site/models/, finds the existing rig, body, tip_L, and tip_R, and adds separate surface-detail meshes. The meshes are weighted to the existing tip bones, so they follow the current soft-body rig rather than introducing new bones or changing the main body mesh. The runtime identifies garment meshes by their object roles, not by exact material datablock names, because Blender may export duplicate names such as fabric.001. Optional body details remain beneath opaque garments and are revealed only by the Sheer, Mesh, or Lace wardrobe finishes.

The generated files are separate siblings:

- classic-18plus.glb
- petite-18plus.glb
- fuller-18plus.glb
- wide-18plus.glb

The original standard assets are never overwritten.

## One-command Windows build and push

From the repository checkout, run:

    powershell -ExecutionPolicy Bypass -File .\model\tools\build_18plus_variants.ps1

The helper fast-forwards main, locates Blender 5.3+, runs the generator in background mode, stages only the four generated GLBs, commits them, and pushes to origin/main. It deliberately does not stage the user's .blend working file or other local files.

If Blender is installed outside the usual Windows locations and is not on PATH, set the executable path first:

    $env:BLENDER_EXE = "C:\full\path\to\blender.exe"

Then run the helper again. Git credentials and permission to push to the repository are required for the final push step.

## In the app

The entry page continues to start in Standard Mode. The "18+ Details: Off" switch loads the corresponding adultAsset from the model catalogue. Turning it off returns to the untouched standard asset. Complexion changes recolour the optional surface details in step with the selected appearance. Saved looks also remember whether optional details were enabled.

The existing age gate is a local self-attestation; it is not identity verification or formal age assurance.
