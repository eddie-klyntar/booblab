"""Build optional 18+ detail GLBs from the existing BoobLab model assets.

This script does not edit the source GLBs. It imports each one, adds small surface
patches and raised detail meshes at the existing tip_L / tip_R rest positions,
weights them to those existing bones, then exports a sibling *-18plus.glb file.

Run from the repository root (Blender 5.3+):
  blender -b --python model/tools/build_18plus_variants.py -- --repo-root .

The generated files are:
  site/models/classic-18plus.glb
  site/models/petite-18plus.glb
  site/models/fuller-18plus.glb
  site/models/wide-18plus.glb
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import bpy
from mathutils import Vector

MODEL_IDS = ("classic", "petite", "fuller", "wide")
AREOLA_RADIUS = 0.010
NIPPLE_RADIUS = 0.0032
NIPPLE_HEIGHT = 0.0022
AREOLA_SEGMENTS = 48
AREOLA_RINGS = 6
NIPPLE_SEGMENTS = 32
NIPPLE_RINGS = 8
SURFACE_OFFSET = 0.00035


def arguments():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Build optional BoobLab 18+ detail model variants.")
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--models", nargs="+", choices=MODEL_IDS, default=list(MODEL_IDS))
    parser.add_argument("--areola-radius", type=float, default=AREOLA_RADIUS)
    parser.add_argument("--nipple-radius", type=float, default=NIPPLE_RADIUS)
    parser.add_argument("--nipple-height", type=float, default=NIPPLE_HEIGHT)
    return parser.parse_args(argv)


def _ray_cast(body, origin, direction, distance, depsgraph):
    try:
        return body.ray_cast(origin, direction, distance=distance, depsgraph=depsgraph)
    except TypeError:
        return body.ray_cast(origin, direction, distance=distance)


def _closest(body, point, distance, depsgraph):
    try:
        return body.closest_point_on_mesh(point, distance=distance, depsgraph=depsgraph)
    except TypeError:
        return body.closest_point_on_mesh(point, distance=distance)


def find_surface(body, armature, bone_name, depsgraph):
    """Cast inward from beyond a tip bone to find the body surface at its apex."""
    bone = armature.data.bones.get(bone_name)
    if bone is None:
        raise RuntimeError("The rig is missing bone " + bone_name)

    arm_to_body = body.matrix_world.inverted_safe() @ armature.matrix_world
    head = arm_to_body @ bone.head_local
    tail = arm_to_body @ bone.tail_local
    axis = (tail - head).normalized()
    if axis.length_squared < 1e-10:
        raise RuntimeError("Bone " + bone_name + " has a zero-length direction.")

    # The tip bone starts inside the surface. Starting farther along its own
    # axis and ray-casting inward makes the front-surface intersection stable.
    ray_origin = head + axis * 0.10
    hit, location, normal, _face = _ray_cast(body, ray_origin, -axis, 0.25, depsgraph)
    if not hit:
        # Fallback for Blender builds whose ray cast handles an inside origin differently.
        probe = head + axis * 0.025
        hit, location, normal, _face = _closest(body, probe, 0.10, depsgraph)
    if not hit:
        probe = head + axis * 0.05
        hit, location, normal, _face = _closest(body, probe, 0.15, depsgraph)
    if not hit:
        raise RuntimeError("Could not locate the surface for " + bone_name)

    normal.normalize()
    if normal.dot(axis) < 0:
        normal.negate()
    return location.copy(), normal.copy()


def surface_sample(body, point, reference_normal, depsgraph):
    hit, location, normal, _face = _closest(body, point, 0.05, depsgraph)
    if not hit:
        return point.copy(), reference_normal.copy()
    normal.normalize()
    if normal.dot(reference_normal) < 0:
        normal.negate()
    return location.copy() + normal * SURFACE_OFFSET, normal


def make_material(name, rgba):
    material = bpy.data.materials.get(name)
    if material is None:
        material = bpy.data.materials.new(name)
    material.diffuse_color = rgba
    material.use_nodes = True
    bsdf = next((node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED"), None)
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = 0.48
        bsdf.inputs["Subsurface Weight"].default_value = 0.08
    return material


def make_mesh_object(name, vertices, faces, material, body, armature, bone_name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(vertex) for vertex in vertices], [], faces)
    mesh.update()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    mesh.materials.append(material)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = armature
    obj.matrix_parent_inverse = armature.matrix_world.inverted_safe()
    obj.matrix_world = body.matrix_world.copy()

    group = obj.vertex_groups.new(name=bone_name)
    group.add(list(range(len(vertices))), 1.0, "REPLACE")
    modifier = obj.modifiers.new("BoobLab detail rig", "ARMATURE")
    modifier.object = armature
    modifier.use_deform_preserve_volume = False
    obj["booblab_optional_detail"] = True
    obj["booblab_bone"] = bone_name
    return obj


def make_areola(body, armature, bone_name, centre, normal, radius, material, depsgraph):
    import math

    up = Vector((0.0, 0.0, 1.0))
    tangent_u = up.cross(normal)
    if tangent_u.length_squared < 1e-8:
        tangent_u = Vector((1.0, 0.0, 0.0))
    tangent_u.normalize()
    tangent_v = normal.cross(tangent_u).normalized()

    vertices = [centre + normal * SURFACE_OFFSET]
    faces = []
    rings = []
    for ring in range(1, AREOLA_RINGS + 1):
        ring_indices = []
        ring_radius = radius * ring / AREOLA_RINGS
        for segment in range(AREOLA_SEGMENTS):
            angle = 2.0 * math.pi * segment / AREOLA_SEGMENTS
            point = centre + tangent_u * (ring_radius * math.cos(angle))
            point += tangent_v * (ring_radius * math.sin(angle))
            projected, _surface_normal = surface_sample(body, point, normal, depsgraph)
            ring_indices.append(len(vertices))
            vertices.append(projected)
        rings.append(ring_indices)

    first = rings[0]
    for segment in range(AREOLA_SEGMENTS):
        faces.append((0, first[segment], first[(segment + 1) % AREOLA_SEGMENTS]))
    for ring_index in range(1, len(rings)):
        inner, outer = rings[ring_index - 1], rings[ring_index]
        for segment in range(AREOLA_SEGMENTS):
            nxt = (segment + 1) % AREOLA_SEGMENTS
            faces.append((inner[segment], outer[segment], outer[nxt], inner[nxt]))

    return make_mesh_object("adult_areola_" + bone_name[-1], vertices, faces, material,
                            body, armature, bone_name)


def make_nipple(body, armature, bone_name, centre, normal, radius, height, material, depsgraph):
    import math

    up = Vector((0.0, 0.0, 1.0))
    tangent_u = up.cross(normal)
    if tangent_u.length_squared < 1e-8:
        tangent_u = Vector((1.0, 0.0, 0.0))
    tangent_u.normalize()
    tangent_v = normal.cross(tangent_u).normalized()

    vertices = [centre + normal * (SURFACE_OFFSET + height)]
    faces = []
    rings = []
    for ring in range(1, NIPPLE_RINGS + 1):
        fraction = ring / NIPPLE_RINGS
        ring_radius = radius * fraction
        dome_height = height * max(0.0, 1.0 - fraction * fraction) ** 1.15
        indices = []
        for segment in range(NIPPLE_SEGMENTS):
            angle = 2.0 * math.pi * segment / NIPPLE_SEGMENTS
            point = centre + tangent_u * (ring_radius * math.cos(angle))
            point += tangent_v * (ring_radius * math.sin(angle))
            projected, _surface_normal = surface_sample(body, point, normal, depsgraph)
            indices.append(len(vertices))
            vertices.append(projected + normal * dome_height)
        rings.append(indices)

    for segment in range(NIPPLE_SEGMENTS):
        faces.append((0, rings[0][segment], rings[0][(segment + 1) % NIPPLE_SEGMENTS]))
    for ring_index in range(1, len(rings)):
        inner, outer = rings[ring_index - 1], rings[ring_index]
        for segment in range(NIPPLE_SEGMENTS):
            nxt = (segment + 1) % NIPPLE_SEGMENTS
            faces.append((inner[segment], outer[segment], outer[nxt], inner[nxt]))

    return make_mesh_object("adult_nipple_" + bone_name[-1], vertices, faces, material,
                            body, armature, bone_name)


def process_model(model_id, models_dir, args):
    source = models_dir / (model_id + ".glb")
    destination = models_dir / (model_id + "-18plus.glb")
    if not source.is_file():
        raise FileNotFoundError("Missing source model: " + str(source))

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))

    body = next((obj for obj in bpy.context.scene.objects
                 if obj.type == "MESH" and obj.name == "body"), None)
    armature = next((obj for obj in bpy.context.scene.objects
                     if obj.type == "ARMATURE" and obj.name == "rig"), None)
    if body is None or armature is None:
        raise RuntimeError(source.name + " does not contain the expected body mesh and rig armature.")

    # Blender's importer may create a second datablock named fabric.001 for
    # the cups. Reuse the canonical fabric datablock so exported variants stay
    # consistent with the wardrobe and Studio material classifiers.
    canonical_fabric = bpy.data.materials.get("fabric")
    if canonical_fabric is None:
        raise RuntimeError(source.name + " is missing the canonical fabric material.")
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH" or obj.name not in {"cup_left", "cup_right", "bands", "ties"}:
            continue
        for slot in obj.material_slots:
            if slot.material and slot.material.name.startswith("fabric"):
                slot.material = canonical_fabric

    depsgraph = bpy.context.evaluated_depsgraph_get()
    areola_material = make_material("adult_areola_material", (0.30, 0.13, 0.14, 1.0))
    nipple_material = make_material("adult_nipple_material", (0.34, 0.16, 0.16, 1.0))

    for side_name, bone_name in (("L", "tip_L"), ("R", "tip_R")):
        centre, normal = find_surface(body, armature, bone_name, depsgraph)
        make_areola(body, armature, bone_name, centre, normal,
                    args.areola_radius, areola_material, depsgraph)
        make_nipple(body, armature, bone_name, centre, normal,
                    args.nipple_radius, args.nipple_height, nipple_material, depsgraph)
        print("  " + side_name + ": surface centre " + ", ".join(f"{value:.5f}" for value in centre))

    bpy.context.view_layer.update()
    destination.parent.mkdir(parents=True, exist_ok=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(destination),
        export_format="GLB",
        export_apply=True,
        export_skins=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_vertex_color="ACTIVE",
        export_active_vertex_color_when_no_material=True,
    )
    if "FINISHED" not in result or not destination.is_file():
        raise RuntimeError("Blender did not export " + str(destination))
    print("  wrote " + str(destination) + " (" + str(round(destination.stat().st_size / 1_000_000, 2)) + " MB)")


def main():
    args = arguments()
    root = args.repo_root.resolve()
    models_dir = root / "site" / "models"
    if args.areola_radius <= 0 or args.nipple_radius <= 0 or args.nipple_height <= 0:
        raise SystemExit("Detail dimensions must all be positive.")
    if args.nipple_radius >= args.areola_radius:
        raise SystemExit("Nipple radius must be smaller than areola radius.")

    print("BoobLab optional detail asset builder")
    print("Repository: " + str(root))
    for model_id in args.models:
        print("\n=== " + model_id + " ===")
        process_model(model_id, models_dir, args)
    print("\nDone. Standard model GLBs were not modified.")


if __name__ == "__main__":
    main()
