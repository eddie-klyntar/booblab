"""Create a topology-preserving 18+ surface authoring workspace.

This only duplicates the existing body mesh. It does NOT create anatomy or
change geometry. The user authors their own surface sculpt on body_18plus.

Run:
  blender -b --python model/tools/prepare_18plus_surface_work.py -- --repo-root .
"""
from __future__ import annotations
import argparse
import sys
from pathlib import Path
import bpy

def arguments():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--output", type=Path, default=None)
    return parser.parse_args(argv)

def main():
    args = arguments()
    root = args.repo_root.resolve()
    source = root / "site" / "models" / "classic.glb"
    output = args.output.resolve() if args.output else root / "model" / "work" / "18plus_surface_work.blend"
    if not source.is_file():
        raise FileNotFoundError("Could not find " + str(source))
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))

    body = bpy.data.objects.get("body")
    rig = bpy.data.objects.get("rig")
    if body is None or body.type != "MESH":
        raise RuntimeError("The Classic GLB did not import a mesh named 'body'.")
    if rig is None or rig.type != "ARMATURE":
        raise RuntimeError("The Classic GLB did not import an armature named 'rig'.")
    if bpy.data.objects.get("body_18plus"):
        raise RuntimeError("A body_18plus object already exists. Use a fresh template.")

    authored = body.copy()
    authored.data = body.data.copy()
    authored.name = "body_18plus"
    authored.data.name = "body_18plus_mesh"
    collection = body.users_collection[0] if body.users_collection else bpy.context.scene.collection
    collection.objects.link(authored)
    authored.matrix_world = body.matrix_world.copy()
    authored.hide_set(False)
    authored.hide_render = False

    # Independent material datablocks protect Standard Mode.
    for slot in authored.material_slots:
        if slot.material:
            slot.material = slot.material.copy()
            if slot.material.name.lower().startswith("skin"):
                slot.material.name = "skin_18plus"
    for modifier in authored.modifiers:
        if modifier.type == "ARMATURE":
            modifier.object = rig

    authored["booblab_optional_surface_authoring"] = True
    authored["booblab_topology_rule"] = (
        "Preserve vertex count and order. Do not use Dyntopo, remesh, decimate, "
        "subdivide, or add/delete vertices. Sculpt only."
    )
    authored["booblab_source_vertex_count"] = len(body.data.vertices)

    # Make the imported point-domain vertex-colour layer active for optional
    # Vertex Paint edits. The build helper transfers only the colour delta.
    try:
        colour_attributes = authored.data.color_attributes
        if len(colour_attributes):
            active_index = next(
                (index for index, attribute in enumerate(colour_attributes)
                 if attribute.domain == "POINT"),
                0,
            )
            colour_attributes.active_color_index = active_index
    except (AttributeError, TypeError):
        pass

    # Keep the authoring duplicate visible and hide the original body/outfit.
    for obj in bpy.context.scene.objects:
        obj.hide_set(obj != authored)
    bpy.ops.object.select_all(action="DESELECT")
    authored.hide_set(False)
    authored.select_set(True)
    bpy.context.view_layer.objects.active = authored

    scene = bpy.context.scene
    scene["booblab_surface_authoring"] = "body_18plus"
    scene["booblab_surface_source"] = "site/models/classic.glb"
    scene["booblab_surface_vertex_count"] = len(body.data.vertices)
    scene["booblab_surface_instructions"] = (
        "Sculpt body_18plus only. Keep vertex count and order unchanged. "
        "Save before running build_18plus_variants.ps1."
    )
    bpy.ops.wm.save_as_mainfile(filepath=str(output))
    print("Created authoring workspace: " + str(output))
    print("Selected object: body_18plus")
    print("Vertex count: " + str(len(authored.data.vertices)))
    print("The original body and standard GLB have not been modified.")
    print("In Blender, use Sculpt Mode on body_18plus, preserve topology, then Ctrl+S.")

if __name__ == "__main__":
    main()
