from __future__ import annotations

import json
import re
import runpy
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
MODEL_DATA = SITE / "data" / "models.json"
MODEL_JS = SITE / "js" / "models.js"
WARDROBE_JS = SITE / "js" / "wardrobe.js"
LOOK_JS = SITE / "js" / "look.js"
MAIN_JS = SITE / "js" / "main.js"
BODY_PY = ROOT / "model" / "booboink" / "body.py"
PRESETS_PY = ROOT / "model" / "booblab" / "presets.py"

GLB_MAGIC = b"glTF"
JSON_CHUNK = 0x4E4F534A
BIN_CHUNK = 0x004E4942
COMPONENT_BYTES = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
TYPE_COMPONENTS = {
    "SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4,
    "MAT2": 4, "MAT3": 9, "MAT4": 16,
}
RIG_BONES = {"root", "breast_L", "breast_R", "tip_L", "tip_R"}
RIGGED_MESHES = {"body", "cup_left", "cup_right", "ties", "bands"}


def read_glb(path: Path):
    raw = path.read_bytes()
    if raw.startswith(b"version https://git-lfs.github.com/spec/v1"):
        raise AssertionError(f"{path.name} is an unresolved Git LFS pointer; checkout must include LFS objects.")
    if len(raw) < 20:
        raise AssertionError(f"{path.name} is too small to be a valid GLB.")

    magic, version, declared_length = struct.unpack_from("<4sII", raw, 0)
    if magic != GLB_MAGIC or version != 2 or declared_length != len(raw):
        raise AssertionError(f"{path.name} has an invalid GLB v2 header or declared length.")

    chunks = []
    offset = 12
    while offset < len(raw):
        if offset + 8 > len(raw):
            raise AssertionError(f"{path.name} has a truncated chunk header.")
        length, chunk_type = struct.unpack_from("<II", raw, offset)
        offset += 8
        end = offset + length
        if length <= 0 or length % 4 or end > len(raw):
            raise AssertionError(f"{path.name} has an invalid or truncated chunk.")
        chunks.append((chunk_type, raw[offset:end]))
        offset = end

    if offset != len(raw) or not chunks or chunks[0][0] != JSON_CHUNK:
        raise AssertionError(f"{path.name} must start with one complete JSON chunk.")
    json_chunks = [payload for kind, payload in chunks if kind == JSON_CHUNK]
    bin_chunks = [payload for kind, payload in chunks if kind == BIN_CHUNK]
    if len(json_chunks) != 1 or len(bin_chunks) != 1:
        raise AssertionError(f"{path.name} must contain exactly one JSON and one BIN chunk.")

    try:
        document = json.loads(json_chunks[0].decode("utf-8").rstrip(" \t\r\n\x00"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise AssertionError(f"{path.name} contains malformed glTF JSON: {error}") from error
    return document, bin_chunks[0]


def validate_glb_structure(path: Path):
    document, binary = read_glb(path)
    if document.get("asset", {}).get("version") != "2.0":
        raise AssertionError(f"{path.name} is not glTF 2.0.")

    buffers = document.get("buffers", [])
    if len(buffers) != 1 or buffers[0].get("uri") is not None:
        raise AssertionError(f"{path.name} must use one embedded GLB buffer.")
    declared_buffer_length = int(buffers[0].get("byteLength", 0))
    if declared_buffer_length <= 0 or declared_buffer_length > len(binary):
        raise AssertionError(f"{path.name} has an invalid embedded buffer length.")

    buffer_views = document.get("bufferViews", [])
    accessors = document.get("accessors", [])
    for index, view in enumerate(buffer_views):
        if view.get("buffer", 0) != 0:
            raise AssertionError(f"{path.name} bufferView {index} references a missing buffer.")
        start = int(view.get("byteOffset", 0))
        length = int(view.get("byteLength", 0))
        if start < 0 or length <= 0 or start + length > declared_buffer_length:
            raise AssertionError(f"{path.name} bufferView {index} extends outside the embedded buffer.")

    for index, accessor in enumerate(accessors):
        component_size = COMPONENT_BYTES.get(accessor.get("componentType"))
        component_count = TYPE_COMPONENTS.get(accessor.get("type"))
        count = accessor.get("count")
        if component_size is None or component_count is None or not isinstance(count, int) or count <= 0:
            raise AssertionError(f"{path.name} accessor {index} has invalid component/type/count metadata.")
        view_index = accessor.get("bufferView")
        if view_index is None:
            if "sparse" not in accessor:
                raise AssertionError(f"{path.name} accessor {index} has no bufferView or sparse data.")
            continue
        if not isinstance(view_index, int) or not 0 <= view_index < len(buffer_views):
            raise AssertionError(f"{path.name} accessor {index} references a missing bufferView.")
        view = buffer_views[view_index]
        element_size = component_size * component_count
        stride = int(view.get("byteStride", element_size))
        local_offset = int(accessor.get("byteOffset", 0))
        required = local_offset + (count - 1) * stride + element_size
        if local_offset < 0 or stride < element_size or required > int(view["byteLength"]):
            raise AssertionError(f"{path.name} accessor {index} reads outside its bufferView.")

    nodes = document.get("nodes", [])
    meshes = document.get("meshes", [])
    skins = document.get("skins", [])
    node_names = {node.get("name") for node in nodes if node.get("name")}
    named_mesh_nodes = {
        node.get("name"): node for node in nodes
        if node.get("name") and isinstance(node.get("mesh"), int)
    }
    missing_meshes = RIGGED_MESHES - set(named_mesh_nodes)
    if missing_meshes:
        raise AssertionError(f"{path.name} is missing rigged mesh nodes: {sorted(missing_meshes)}")
    if not skins:
        raise AssertionError(f"{path.name} has no skin/armature.")
    if not RIG_BONES.issubset(node_names):
        raise AssertionError(f"{path.name} is missing rig bones: {sorted(RIG_BONES - node_names)}")

    for skin_index, skin in enumerate(skins):
        joints = skin.get("joints", [])
        if not joints or any(not isinstance(joint, int) or not 0 <= joint < len(nodes) for joint in joints):
            raise AssertionError(f"{path.name} skin {skin_index} has invalid joint references.")
        joint_names = {nodes[joint].get("name") for joint in joints}
        if not RIG_BONES.issubset(joint_names):
            raise AssertionError(f"{path.name} skin {skin_index} does not contain the full BoobLab jiggle rig.")

    for mesh_name in RIGGED_MESHES:
        node = named_mesh_nodes[mesh_name]
        mesh_index = node["mesh"]
        if not 0 <= mesh_index < len(meshes):
            raise AssertionError(f"{path.name} node {mesh_name} references a missing mesh.")
        skin_index = node.get("skin")
        if not isinstance(skin_index, int) or not 0 <= skin_index < len(skins):
            raise AssertionError(f"{path.name} mesh node {mesh_name} is not attached to a skin.")
        primitives = meshes[mesh_index].get("primitives", [])
        if not primitives:
            raise AssertionError(f"{path.name} mesh {mesh_name} contains no primitives.")
        for primitive in primitives:
            attributes = primitive.get("attributes", {})
            required_attributes = {"POSITION", "NORMAL", "JOINTS_0", "WEIGHTS_0"}
            if not required_attributes.issubset(attributes):
                raise AssertionError(
                    f"{path.name} mesh {mesh_name} is missing attributes "
                    f"{sorted(required_attributes - set(attributes))}."
                )
            counts = []
            for semantic in required_attributes:
                accessor_index = attributes[semantic]
                if not isinstance(accessor_index, int) or not 0 <= accessor_index < len(accessors):
                    raise AssertionError(f"{path.name} mesh {mesh_name} has an invalid {semantic} accessor.")
                accessor = accessors[accessor_index]
                counts.append(accessor["count"])
                if semantic in {"JOINTS_0", "WEIGHTS_0"} and accessor.get("type") != "VEC4":
                    raise AssertionError(f"{path.name} mesh {mesh_name} {semantic} must be VEC4.")
            if len(set(counts)) != 1:
                raise AssertionError(f"{path.name} mesh {mesh_name} has mismatched vertex attribute counts.")

    return document, binary


def accessor_payload(document, binary, accessor_index):
    accessor = document["accessors"][accessor_index]
    view = document["bufferViews"][accessor["bufferView"]]
    component_size = COMPONENT_BYTES[accessor["componentType"]]
    element_size = component_size * TYPE_COMPONENTS[accessor["type"]]
    stride = int(view.get("byteStride", element_size))
    view_start = int(view.get("byteOffset", 0))
    accessor_start = view_start + int(accessor.get("byteOffset", 0))
    count = int(accessor["count"])
    if stride == element_size:
        return binary[accessor_start:accessor_start + count * element_size]
    return b"".join(binary[accessor_start + i * stride:accessor_start + i * stride + element_size]
                    for i in range(count))


def extract_array_block(source: str, marker: str) -> str:
    start = source.find(marker)
    if start < 0:
        raise AssertionError(f"Could not find JavaScript catalogue declaration: {marker}")
    end = source.find("\n];", start)
    if end < 0:
        raise AssertionError(f"Could not find the end of JavaScript catalogue declaration: {marker}")
    return source[start:end + 3]


def extract_object_block(source: str, marker: str) -> str:
    start = source.find(marker)
    if start < 0:
        raise AssertionError(f"Could not find JavaScript object declaration: {marker}")
    end = source.find("\n};", start)
    if end < 0:
        raise AssertionError(f"Could not find the end of JavaScript object declaration: {marker}")
    return source[start:end + 3]


class ModelCatalogueTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalogue = json.loads(MODEL_DATA.read_text(encoding="utf-8"))
        cls.models_js = MODEL_JS.read_text(encoding="utf-8")
        cls.wardrobe_js = WARDROBE_JS.read_text(encoding="utf-8")
        cls.look_js = LOOK_JS.read_text(encoding="utf-8")
        cls.main_js = MAIN_JS.read_text(encoding="utf-8")

    def test_catalogue_matches_blender_builder_source(self):
        builder = runpy.run_path(str(PRESETS_PY))
        self.assertEqual(self.catalogue["schemaVersion"], 2)
        self.assertEqual(self.catalogue["version"], builder["CATALOGUE_VERSION"])
        self.assertEqual(self.catalogue["models"], builder["PRESETS"])
        self.assertEqual(self.catalogue["appearances"], builder["APPEARANCES"])

    def test_eight_models_and_twenty_five_appearances_are_unique(self):
        models = self.catalogue["models"]
        appearances = self.catalogue["appearances"]
        self.assertEqual(len(models), 8)
        self.assertEqual(len({item["id"] for item in models}), 8)
        self.assertEqual(len(appearances), 25)
        self.assertEqual(len({item["id"] for item in appearances}), 25)
        for appearance in appearances:
            self.assertRegex(appearance["skinColor"], r"^#[0-9a-fA-F]{6}$")
            self.assertTrue(appearance["undertone"])

    def test_all_base_and_adult_assets_exist_and_are_distinct(self):
        paths = []
        for model in self.catalogue["models"]:
            for field in ("asset", "adultAsset"):
                asset = model[field]
                self.assertRegex(asset, r"^models/[a-z0-9][a-z0-9-]*\.glb$")
                path = SITE / asset
                self.assertTrue(path.is_file(), f"Missing model asset: {asset}")
                paths.append(asset)
        self.assertEqual(len(paths), 16)
        self.assertEqual(len(set(paths)), 16)

    def test_model_geometry_and_physics_profiles_are_compatible_with_generator(self):
        body_source = BODY_PY.read_text(encoding="utf-8")
        shape_match = re.search(r"_SHAPES\s*=\s*\{(.*?)\n\}", body_source, re.DOTALL)
        self.assertIsNotNone(shape_match, "The Blender body generator must declare its supported shape families.")
        supported_shapes = set(re.findall(r'^\s*"([^"]+)":\s*\{', shape_match.group(1), re.MULTILINE))
        expected_geometry = {"size", "width", "projection", "vertical", "spacing", "fullness", "shape"}
        expected_physics = {"frequencyScale", "dampingScale", "contactRadiusScale"}
        for model in self.catalogue["models"]:
            self.assertEqual(expected_geometry, set(model["geometry"]))
            self.assertIn(model["geometry"]["shape"], supported_shapes)
            for key, value in model["geometry"].items():
                if key != "shape":
                    self.assertTrue(0.65 <= float(value) <= 1.4, (model["id"], key, value))
            self.assertEqual(expected_physics, set(model["physics"]))
            for key, value in model["physics"].items():
                self.assertTrue(0 < float(value) <= 3, (model["id"], key, value))

    def test_all_eighteen_runtime_shape_profiles_match_geometry_controls(self):
        block = extract_array_block(self.models_js, "const SHAPE_PROFILES = [")
        profile_ids = re.findall(r'\bid:\s*"([^"]+)"', block)
        self.assertEqual(len(profile_ids), 18)
        self.assertEqual(len(set(profile_ids)), 18)
        required = {"size", "width", "projection", "spacing", "fullness", "vertical", "asymmetry"}
        values_blocks = re.findall(r"values:\s*\{([^{}]+)\}", block)
        self.assertEqual(len(values_blocks), 18)
        for values_block in values_blocks:
            values = {key: float(value) for key, value in re.findall(r"(\w+):\s*([0-9.]+)", values_block)}
            self.assertEqual(set(values), required)
            for key, value in values.items():
                low, high = (0, 0.08) if key == "asymmetry" else (0.65, 1.35)
                self.assertTrue(low <= value <= high, (key, value))
        geometry_fields = set(re.findall(
            r'"([a-z]+)"', re.search(r"const GEOMETRY_FIELDS = \[([^\]]+)\]", self.models_js).group(1)
        ))
        self.assertEqual(geometry_fields, required)

    def test_runtime_catalogue_validation_and_geometry_normalization_are_wired(self):
        self.assertIn("export function validateModelCatalogue", self.models_js)
        self.assertIn("return validateModelCatalogue(catalogue);", self.models_js)
        self.assertIn("export function normalizeGeometrySettings", self.models_js)
        self.assertIn("normalizeGeometrySettings", self.main_js)
        self.assertIn("normalizeGeometrySettings({ ...currentGeometry, ...snapshot.geometry })", self.main_js)


class GlbCompatibilityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalogue = json.loads(MODEL_DATA.read_text(encoding="utf-8"))

    def test_every_base_and_adult_glb_has_valid_rigged_mesh_contracts(self):
        for model in self.catalogue["models"]:
            for field in ("asset", "adultAsset"):
                asset = model[field]
                with self.subTest(model=model["id"], asset=asset):
                    document, _ = validate_glb_structure(SITE / asset)
                    self.assertIn("body", {node.get("name") for node in document["nodes"]})

    def test_adult_variants_preserve_rig_and_wardrobe_mesh_topology(self):
        for model in self.catalogue["models"]:
            base_path = SITE / model["asset"]
            adult_path = SITE / model["adultAsset"]
            with self.subTest(model=model["id"]):
                base_doc, base_bin = validate_glb_structure(base_path)
                adult_doc, adult_bin = validate_glb_structure(adult_path)
                base_nodes = {node.get("name"): node for node in base_doc["nodes"] if node.get("name")}
                adult_nodes = {node.get("name"): node for node in adult_doc["nodes"] if node.get("name")}
                self.assertEqual(
                    {name for name in base_nodes if name in RIG_BONES},
                    {name for name in adult_nodes if name in RIG_BONES},
                )
                for mesh_name in RIGGED_MESHES:
                    base_node, adult_node = base_nodes[mesh_name], adult_nodes[mesh_name]
                    base_mesh = base_doc["meshes"][base_node["mesh"]]
                    adult_mesh = adult_doc["meshes"][adult_node["mesh"]]
                    self.assertEqual(len(base_mesh["primitives"]), len(adult_mesh["primitives"]))
                    for base_primitive, adult_primitive in zip(base_mesh["primitives"], adult_mesh["primitives"]):
                        for semantic in ("POSITION", "NORMAL", "JOINTS_0", "WEIGHTS_0"):
                            base_accessor = base_doc["accessors"][base_primitive["attributes"][semantic]]
                            adult_accessor = adult_doc["accessors"][adult_primitive["attributes"][semantic]]
                            self.assertEqual(base_accessor["count"], adult_accessor["count"],
                                             f"{model['id']}:{mesh_name}:{semantic}")
                        if mesh_name != "body":
                            base_payload = accessor_payload(
                                base_doc, base_bin, base_primitive["attributes"]["POSITION"]
                            )
                            adult_payload = accessor_payload(
                                adult_doc, adult_bin, adult_primitive["attributes"]["POSITION"]
                            )
                            self.assertEqual(base_payload, adult_payload,
                                             f"Adult variant unexpectedly changed {mesh_name} geometry.")


class WardrobeCatalogueTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.wardrobe = WARDROBE_JS.read_text(encoding="utf-8")
        cls.look = LOOK_JS.read_text(encoding="utf-8")

    def test_catalogue_counts_and_unique_ids(self):
        expected = {
            "BRA_STYLES": 18,
            "FABRICS": 18,
            "CLOTHING_STYLES": 3,
        }
        for name, count in expected.items():
            block = extract_array_block(self.wardrobe, f"export const {name} = [")
            ids = re.findall(r'\bid:\s*"([^"]+)"', block)
            self.assertEqual(len(ids), count, name)
            self.assertEqual(len(set(ids)), count, name)

        colours = extract_array_block(self.wardrobe, "export const COLOURS = [")
        colour_pairs = re.findall(r'\["([^"]+)","(#[0-9a-fA-F]{6})"\]', colours)
        self.assertEqual(len(colour_pairs), 32)
        self.assertEqual(len({name for name, _ in colour_pairs}), 32)

    def test_fabric_surface_and_pattern_ids_are_implemented(self):
        fabrics = extract_array_block(self.wardrobe, "export const FABRICS = [")
        fabric_entries = re.findall(
            r'\{id:"([^"]+)"[^}\n]*?surface:"([^"]+)"[^}\n]*?pattern:"([^"]+)"[^}\n]*?\}',
            fabrics,
        )
        self.assertEqual(len(fabric_entries), 18)
        surface_block = extract_object_block(self.look, "const FABRIC_SURFACE = {")
        surface_ids = set(re.findall(r'^\s*"([^"]+)":', surface_block, re.MULTILINE))
        pattern_cases = set(re.findall(r'kind\s*===\s*"([^"]+)"', self.wardrobe))
        for fabric_id, surface_id, pattern_id in fabric_entries:
            self.assertIn(surface_id, surface_ids, fabric_id)
            self.assertIn(pattern_id, pattern_cases, fabric_id)

    def test_clothing_styles_have_coverage_profiles(self):
        styles = extract_array_block(self.wardrobe, "export const CLOTHING_STYLES = [")
        style_ids = set(re.findall(r'\bid:\s*"([^"]+)"', styles))
        coverage = extract_object_block(self.wardrobe, "const CLOTHING_COVERAGE = {")
        coverage_ids = set(re.findall(r'^\s*"([^"]+)":\s*\{', coverage, re.MULTILINE))
        self.assertEqual(style_ids, coverage_ids)

    def test_default_wardrobe_references_real_catalogue_items(self):
        defaults = extract_object_block(self.wardrobe, "export const DEFAULT_WARDROBE = {")
        bra_ids = set(re.findall(r'\bid:\s*"([^"]+)"', extract_array_block(self.wardrobe, "export const BRA_STYLES = [")))
        fabric_ids = set(re.findall(r'\bid:\s*"([^"]+)"', extract_array_block(self.wardrobe, "export const FABRICS = [")))
        garment_ids = set(re.findall(r'\bid:\s*"([^"]+)"', extract_array_block(self.wardrobe, "export const CLOTHING_STYLES = [")))
        self.assertIn('style:"triangle"', defaults)
        self.assertIn('fabric:"cotton"', defaults)
        self.assertIn('garment:"sports-bra"', defaults)
        self.assertIn("triangle", bra_ids)
        self.assertIn("cotton", fabric_ids)
        self.assertIn("sports-bra", garment_ids)

    def test_wardrobe_restore_path_normalizes_saved_looks(self):
        self.assertIn("export function normalizeWardrobeConfig", self.wardrobe)
        self.assertIn("config = normalizeWardrobeConfig(config, adultDetailsEnabled);", self.wardrobe)
        self.assertIn("config=normalizeWardrobeConfig(next,adultMode);", self.wardrobe)
        self.assertIn('style.adultOnly && (!adultDetailsEnabled || config.category !== "bras")', self.wardrobe)
        self.assertIn('const SAVED_LOOKS_KEY = "booblab.savedLooks.v1";', self.wardrobe)
        self.assertIn("function getSavedLooksStorage()", self.wardrobe)
        self.assertIn('["localStorage", "device"]', self.wardrobe)
        self.assertIn('["sessionStorage", "tab"]', self.wardrobe)
        self.assertIn("storage.getItem(SAVED_LOOKS_KEY)", self.wardrobe)


if __name__ == "__main__":
    unittest.main()
