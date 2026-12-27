"""Apply a user-authored body surface sculpt to optional 18+ GLB variants.

No anatomical geometry is generated here. The script reads a user-authored
Blender sculpt, converts its Z-up vertex deltas to glTF Y-up, then patches the
body POSITION and NORMAL accessors. It also rebuilds body COLOR_0 using natural
body-fold occlusion only, deliberately omitting the bikini-contact shade baked
into the standard model. Vertex Paint marks are ignored.

Run:
  blender -b --python model/tools/build_18plus_variants.py -- --repo-root .
"""
from __future__ import annotations
import argparse
import json
import math
import struct
import sys
from pathlib import Path
import bpy

MODEL_IDS = ("classic", "petite", "fuller", "wide", "narrow-frame", "broad-frame", "deep-frame", "tall-frame")
GLB_MAGIC = b"glTF"
JSON_CHUNK = 0x4E4F534A
BIN_CHUNK = 0x004E4942
FLOAT_COMPONENT = 5126
COMPONENT_FORMATS = {5121: ("B", 1), 5123: ("H", 2), 5125: ("I", 4)}

def arguments():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Apply user-authored surface sculpt to optional GLB variants.")
    parser.add_argument("--repo-root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--authoring-blend", type=Path, default=None)
    parser.add_argument("--models", nargs="+", choices=MODEL_IDS, default=list(MODEL_IDS))
    return parser.parse_args(argv)

def matrix_close(a, b, tolerance=1e-6):
    return all(abs(a[row][col] - b[row][col]) <= tolerance for row in range(4) for col in range(4))

def load_authored_deltas(path: Path):
    if not path.is_file():
        raise FileNotFoundError(
            "Missing authoring file: " + str(path) +
            ". Run build_18plus_variants.ps1 once; it creates and opens the sculpt workspace."
        )
    bpy.ops.wm.open_mainfile(filepath=str(path))
    base = bpy.data.objects.get("body")
    authored = bpy.data.objects.get("body_18plus")
    if base is None or authored is None or base.type != "MESH" or authored.type != "MESH":
        raise RuntimeError("The authoring file must contain both 'body' and 'body_18plus' mesh objects.")
    if len(base.data.vertices) != len(authored.data.vertices):
        raise RuntimeError(
            "Topology changed: body has " + str(len(base.data.vertices)) +
            " vertices but body_18plus has " + str(len(authored.data.vertices)) +
            ". Do not remesh, subdivide, decimate, use Dyntopo, or add/delete vertices. Recreate the template."
        )
    if not matrix_close(base.matrix_world, authored.matrix_world):
        raise RuntimeError("The body_18plus object transform changed. Undo object-level transforms; sculpt in Sculpt Mode.")

    deltas, max_distance, changed = [], 0.0, 0
    for original, sculpted in zip(base.data.vertices, authored.data.vertices):
        delta = sculpted.co - original.co
        distance = delta.length
        max_distance = max(max_distance, distance)
        if distance > 1e-7:
            changed += 1
        deltas.append((float(delta.x), float(delta.y), float(delta.z)))
    if changed < 12 or max_distance < 0.00005:
        raise RuntimeError(
            "No meaningful sculpt changes were found on body_18plus. Make your surface edits, press Ctrl+S, "
            "close Blender, and run the build helper again."
        )
    if max_distance > 0.04:
        raise RuntimeError(
            "The largest vertex displacement is " + f"{max_distance:.4f} m" +
            ". This is unusually large for a local surface edit; check for accidental whole-object movement."
        )
    print("Ignoring Vertex Paint edits; sculpt geometry is converted from Blender Z-up to glTF Y-up.")
    print("Read " + str(changed) + " sculpted vertices; max displacement " + f"{max_distance * 1000:.2f} mm")
    return deltas

def parse_glb(path: Path):
    raw = path.read_bytes()
    if len(raw) < 20:
        raise RuntimeError(path.name + " is too small to be a valid GLB.")
    magic, version, declared_length = struct.unpack_from("<4sII", raw, 0)
    if magic != GLB_MAGIC or version != 2 or declared_length != len(raw):
        raise RuntimeError(path.name + " has an invalid GLB header.")
    chunks, offset = [], 12
    while offset < len(raw):
        if offset + 8 > len(raw):
            raise RuntimeError(path.name + " has a truncated GLB chunk header.")
        length, chunk_type = struct.unpack_from("<II", raw, offset)
        start, end = offset + 8, offset + 8 + length
        if end > len(raw):
            raise RuntimeError(path.name + " has a truncated GLB chunk.")
        chunks.append((chunk_type, raw[start:end]))
        offset = end
    json_chunks = [chunk for kind, chunk in chunks if kind == JSON_CHUNK]
    bin_chunks = [chunk for kind, chunk in chunks if kind == BIN_CHUNK]
    if len(json_chunks) != 1 or len(bin_chunks) != 1:
        raise RuntimeError(path.name + " must contain exactly one JSON chunk and one BIN chunk.")
    gltf = json.loads(json_chunks[0].decode("utf-8").rstrip(" \t\r\n\0"))
    return version, chunks, gltf, bytearray(bin_chunks[0])

def accessor_location(gltf, binary, accessor_index, expected_type):
    accessor = gltf["accessors"][accessor_index]
    if accessor.get("componentType") != FLOAT_COMPONENT or accessor.get("type") != expected_type:
        raise RuntimeError("Expected a float " + expected_type + " accessor.")
    view = gltf["bufferViews"][accessor["bufferView"]]
    if view.get("buffer", 0) != 0:
        raise RuntimeError("Only the embedded GLB buffer is supported.")
    component_count = 3 if expected_type == "VEC3" else 1
    element_size = component_count * 4
    stride = int(view.get("byteStride", element_size))
    start = int(view.get("byteOffset", 0)) + int(accessor.get("byteOffset", 0))
    if stride < element_size:
        raise RuntimeError("Invalid accessor byte stride.")
    return accessor, start, stride

def read_vec3_accessor(gltf, binary, accessor_index):
    accessor, start, stride = accessor_location(gltf, binary, accessor_index, "VEC3")
    return [struct.unpack_from("<fff", binary, start + index * stride)
            for index in range(accessor["count"])]

def read_indices(gltf, binary, accessor_index):
    accessor = gltf["accessors"][accessor_index]
    if accessor.get("type") != "SCALAR":
        raise RuntimeError("Mesh index accessor must be SCALAR.")
    fmt, size = COMPONENT_FORMATS.get(accessor.get("componentType"), (None, None))
    if not fmt:
        raise RuntimeError("Unsupported mesh index component type.")
    view = gltf["bufferViews"][accessor["bufferView"]]
    if view.get("buffer", 0) != 0:
        raise RuntimeError("Only the embedded GLB buffer is supported.")
    stride = int(view.get("byteStride", size))
    start = int(view.get("byteOffset", 0)) + int(accessor.get("byteOffset", 0))
    return [struct.unpack_from("<" + fmt, binary, start + i * stride)[0]
            for i in range(accessor["count"])]

def recalculate_normals(positions, triangles, old_normals):
    accum = [[0.0, 0.0, 0.0] for _ in positions]
    for offset in range(0, len(triangles), 3):
        ia, ib, ic = triangles[offset:offset + 3]
        a, b, c = positions[ia], positions[ib], positions[ic]
        ab = (b[0]-a[0], b[1]-a[1], b[2]-a[2])
        ac = (c[0]-a[0], c[1]-a[1], c[2]-a[2])
        cross = (
            ab[1]*ac[2] - ab[2]*ac[1],
            ab[2]*ac[0] - ab[0]*ac[2],
            ab[0]*ac[1] - ab[1]*ac[0],
        )
        for vertex_index in (ia, ib, ic):
            accum[vertex_index][0] += cross[0]
            accum[vertex_index][1] += cross[1]
            accum[vertex_index][2] += cross[2]
    reference = [sum(v[i] for v in old_normals) for i in range(3)]
    orientation = sum(sum(accum[k][i] * old_normals[k][i] for i in range(3)) for k in range(len(accum)))
    flip = orientation < 0
    result = []
    for index, normal in enumerate(accum):
        if flip:
            normal = [-normal[0], -normal[1], -normal[2]]
        length = math.sqrt(normal[0]**2 + normal[1]**2 + normal[2]**2)
        result.append(old_normals[index] if length < 1e-12
                      else (normal[0]/length, normal[1]/length, normal[2]/length))
    return result



def rebuild_natural_skin_colours(gltf, binary, colour_accessor_index, positions_glb, label, model_id, repo_root):
    """Replace the bikini-contact vertex mask with natural body-fold occlusion only."""
    import numpy as np

    model_path = str((repo_root / "model").resolve())
    if model_path not in sys.path:
        sys.path.insert(0, model_path)
    from booboink import body as body_field
    from booblab.presets import get_preset

    body_field.configure(get_preset(model_id)["geometry"])
    # glTF Y-up -> Blender Z-up: (x, y, z)gltf -> (x, -z, y) Blender.
    positions_blender = np.asarray(
        [(point[0], -point[2], point[1]) for point in positions_glb],
        dtype=np.float64,
    )
    normals_blender = body_field.grad(positions_blender)
    natural_occlusion = body_field.occlusion(positions_blender, normals_blender)

    accessor = gltf["accessors"][colour_accessor_index]
    if accessor.get("type") != "VEC4" or accessor.get("count") != len(positions_glb):
        raise RuntimeError(label + " COLOR_0 accessor does not match the body topology.")
    view = gltf["bufferViews"][accessor["bufferView"]]
    if view.get("buffer", 0) != 0:
        raise RuntimeError("Only the embedded GLB buffer is supported.")
    component_type = accessor.get("componentType")
    stride = int(view.get("byteStride", 8 if component_type == 5123 else 16))
    start = int(view.get("byteOffset", 0)) + int(accessor.get("byteOffset", 0))

    if component_type == 5123 and accessor.get("normalized", False):
        for index, shade in enumerate(natural_occlusion):
            value = int(round(float(max(0.0, min(1.0, shade))) * 65535.0))
            struct.pack_into("<HHHH", binary, start + index * stride, value, value, value, 65535)
    elif component_type == FLOAT_COMPONENT:
        for index, shade in enumerate(natural_occlusion):
            value = float(max(0.0, min(1.0, shade)))
            struct.pack_into("<ffff", binary, start + index * stride, value, value, value, 1.0)
    else:
        raise RuntimeError(label + " COLOR_0 must be normalized unsigned-short or float VEC4 data.")

    print(
        "  " + label + ": rebuilt COLOR_0 from natural body occlusion "
        "(range " + f"{float(natural_occlusion.min()):.3f}-{float(natural_occlusion.max()):.3f}" + "); "
        "bikini contact shading removed."
    )

def patch_body(gltf, binary, deltas, label, model_id, repo_root):
    body_node = next((node for node in gltf.get("nodes", [])
                      if node.get("name") == "body" and "mesh" in node), None)
    if body_node is None:
        raise RuntimeError(label + " has no node named 'body'.")
    primitives = gltf["meshes"][body_node["mesh"]].get("primitives", [])
    if len(primitives) != 1:
        raise RuntimeError(label + " body mesh must have exactly one primitive.")
    primitive = primitives[0]
    if primitive.get("mode", 4) != 4:
        raise RuntimeError(label + " body primitive is not triangles.")
    position_accessor_index = primitive["attributes"]["POSITION"]
    normal_accessor_index = primitive["attributes"]["NORMAL"]
    old_positions = read_vec3_accessor(gltf, binary, position_accessor_index)
    old_normals = read_vec3_accessor(gltf, binary, normal_accessor_index)
    if len(old_positions) != len(deltas) or len(old_normals) != len(deltas):
        raise RuntimeError(
            label + " has " + str(len(old_positions)) + " body vertices; sculpt source has " +
            str(len(deltas)) + ". The source models no longer share matching topology."
        )
    # Blender is Z-up; the exported GLB stores Y-up coordinates.
    new_positions = [(p[0]+d[0], p[1]+d[2], p[2]-d[1]) for p, d in zip(old_positions, deltas)]
    triangles = read_indices(gltf, binary, primitive["indices"]) if "indices" in primitive else list(range(len(new_positions)))
    if len(triangles) % 3:
        raise RuntimeError(label + " body index count is not divisible by three.")
    new_normals = recalculate_normals(new_positions, triangles, old_normals)
    pos_accessor, pos_start, pos_stride = accessor_location(gltf, binary, position_accessor_index, "VEC3")
    nor_accessor, nor_start, nor_stride = accessor_location(gltf, binary, normal_accessor_index, "VEC3")
    for index, value in enumerate(new_positions):
        struct.pack_into("<fff", binary, pos_start + index * pos_stride, *value)
    for index, value in enumerate(new_normals):
        struct.pack_into("<fff", binary, nor_start + index * nor_stride, *value)
    pos_accessor["min"] = [min(v[axis] for v in new_positions) for axis in range(3)]
    pos_accessor["max"] = [max(v[axis] for v in new_positions) for axis in range(3)]
    nor_accessor["min"] = [min(v[axis] for v in new_normals) for axis in range(3)]
    nor_accessor["max"] = [max(v[axis] for v in new_normals) for axis in range(3)]
    colour_accessor_index = primitive["attributes"].get("COLOR_0")
    if colour_accessor_index is None:
        raise RuntimeError(label + " body mesh has no COLOR_0 skin-occlusion attribute.")
    rebuild_natural_skin_colours(gltf, binary, colour_accessor_index, new_positions, label, model_id, repo_root)
    return len(new_positions)

def write_glb(path, version, chunks, gltf, binary):
    json_data = json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    json_data += b" " * ((4 - len(json_data) % 4) % 4)
    output_chunks = []
    for chunk_type, old_data in chunks:
        if chunk_type == JSON_CHUNK:
            output_chunks.append((chunk_type, json_data))
        elif chunk_type == BIN_CHUNK:
            output_chunks.append((chunk_type, bytes(binary)))
        else:
            output_chunks.append((chunk_type, old_data))
    total_length = 12 + sum(8 + len(data) for _, data in output_chunks)
    output = bytearray(struct.pack("<4sII", GLB_MAGIC, version, total_length))
    for chunk_type, data in output_chunks:
        output.extend(struct.pack("<II", len(data), chunk_type))
        output.extend(data)
    path.write_bytes(output)

def process_model(model_id, models_dir, deltas, repo_root):
    source = models_dir / (model_id + ".glb")
    destination = models_dir / (model_id + "-18plus.glb")
    if not source.is_file():
        raise FileNotFoundError("Missing source model: " + str(source))
    version, chunks, gltf, binary = parse_glb(source)
    count = patch_body(gltf, binary, deltas, model_id, model_id, repo_root)
    write_glb(destination, version, chunks, gltf, binary)
    print("  " + model_id + ": patched " + str(count) +
          " body vertices; preserved all other GLB meshes/materials/nodes.")
    print("  wrote " + str(destination) + " (" +
          str(round(destination.stat().st_size / 1_000_000, 2)) + " MB)")

def main():
    args = arguments()
    root = args.repo_root.resolve()
    models_dir = root / "site" / "models"
    authoring = args.authoring_blend or (root / "model" / "work" / "18plus_surface_work.blend")
    authoring = authoring.resolve()
    print("BoobLab integrated 18+ surface build")
    print("Repository: " + str(root))
    print("Authoring file: " + str(authoring))
    deltas = load_authored_deltas(authoring)
    for model_id in args.models:
        print("\n=== " + model_id + " ===")
        process_model(model_id, models_dir, deltas, root)
    print("\nDone. No separate detail objects were generated.")
    print("Standard GLB files and all non-body GLB data remain untouched.")

if __name__ == "__main__":
    main()
