import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const catalogue = JSON.parse(await readFile("site/data/models.json", "utf8"));
const modelsSource = await readFile("site/js/models.js", "utf8");
const modelsModule = await import(
  "data:text/javascript;base64," + Buffer.from(modelsSource, "utf8").toString("base64")
);

const wardrobeOriginal = await readFile("site/js/wardrobe.js", "utf8");
const wardrobeSource = wardrobeOriginal.replace(/^import \* as THREE from "three";\s*/m, "");
assert.notEqual(wardrobeSource, wardrobeOriginal, "The wardrobe module import stub must be applied.");
const wardrobeModule = await import(
  "data:text/javascript;base64," + Buffer.from(wardrobeSource, "utf8").toString("base64")
);

test("the shipped model catalogue passes the runtime validator", () => {
  assert.equal(modelsModule.validateModelCatalogue(catalogue), catalogue);
});

test("the runtime validator rejects duplicate model IDs", () => {
  const invalid = structuredClone(catalogue);
  invalid.models[1].id = invalid.models[0].id;
  assert.throws(() => modelsModule.validateModelCatalogue(invalid), /duplicate model id/i);
});

test("the runtime validator rejects unsafe or missing adult asset paths", () => {
  const invalid = structuredClone(catalogue);
  invalid.models[0].adultAsset = "../private.glb";
  assert.throws(() => modelsModule.validateModelCatalogue(invalid), /valid base\/adult GLB asset path/i);
});

test("the runtime validator rejects unsupported model geometry families", () => {
  const invalid = structuredClone(catalogue);
  invalid.models[0].geometry.shape = "unknown-shape";
  assert.throws(() => modelsModule.validateModelCatalogue(invalid), /unsupported geometry profile/i);
});

test("the runtime validator rejects non-finite physics and invalid appearance colours", () => {
  const invalidPhysics = structuredClone(catalogue);
  invalidPhysics.models[0].physics.frequencyScale = "NaN";
  assert.throws(() => modelsModule.validateModelCatalogue(invalidPhysics), /invalid physics value/i);

  const invalidAppearance = structuredClone(catalogue);
  invalidAppearance.appearances[0].skinColor = "transparent";
  assert.throws(() => modelsModule.validateModelCatalogue(invalidAppearance), /appearance entry/i);
});

test("saved geometry is clamped to the actual runtime limits and NaN falls back safely", () => {
  assert.deepEqual(
    modelsModule.normalizeGeometrySettings({
      size: -10,
      width: 99,
      projection: "not-a-number",
      spacing: null,
      fullness: 1.1,
      vertical: 1.2,
      asymmetry: 8,
    }),
    {
      size: 0.65,
      width: 1.35,
      projection: 1,
      spacing: 1,
      fullness: 1.1,
      vertical: 1.2,
      asymmetry: 0.08,
    },
  );
});

test("invalid old wardrobe values fall back to the supported default selections", () => {
  const normalized = wardrobeModule.normalizeWardrobeConfig({
    category: "clothing",
    style: "retired-style",
    garment: "removed-garment",
    fabric: "missing-fabric",
    colour: "not-a-colour",
    trim: "#xyz",
    opacity: "NaN",
    padding: "NaN",
    lift: 8,
    coverage: -3,
    strapWidth: 9,
    bandWidth: "invalid",
  }, true);

  assert.equal(normalized.category, "clothing");
  assert.equal(normalized.style, "triangle");
  assert.equal(normalized.garment, "sports-bra");
  assert.equal(normalized.fabric, "cotton");
  assert.equal(normalized.colour, "#8c0019");
  assert.equal(normalized.trim, "#f4e8e8");
  assert.equal(normalized.opacity, 0.68);
  assert.equal(normalized.padding, 0);
  assert.equal(normalized.lift, 1);
  assert.equal(normalized.coverage, 0);
  assert.equal(normalized.strapWidth, 1.7);
  assert.equal(normalized.bandWidth, 1);
});

test("the adult-only no-bra selection is gated and cannot leak into Clothing", () => {
  assert.equal(
    wardrobeModule.normalizeWardrobeConfig({ category: "bras", style: "no-bra" }, false).style,
    "triangle",
  );
  assert.equal(
    wardrobeModule.normalizeWardrobeConfig({ category: "bras", style: "no-bra" }, true).style,
    "no-bra",
  );
  assert.equal(
    wardrobeModule.normalizeWardrobeConfig({ category: "clothing", style: "no-bra" }, true).style,
    "triangle",
  );
});


test("saved-look normalization keeps valid legacy snapshots and removes unsafe entries", () => {
  const source = {
    id: "look-legacy",
    name: "  Studio look  ",
    snapshot: { modelId: "classic", geometry: { size: 1.1 } },
  };
  const normalized = wardrobeModule.normalizeSavedLooks([
    source,
    null,
    { id: "broken", name: "Missing snapshot" },
    { id: "empty", name: " ", snapshot: { modelId: "classic" } },
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].id, "look-legacy");
  assert.equal(normalized[0].name, "Studio look");
  assert.deepEqual(normalized[0].snapshot, source.snapshot);
  assert.notEqual(normalized[0].snapshot, source.snapshot);
});

test("saved-look IDs are unique and the library is bounded to forty items", () => {
  const values = Array.from({ length: 45 }, (_, index) => ({
    id: index < 2 ? "duplicate-id" : "look-" + index,
    name: "Look " + index,
    snapshot: { modelId: "classic" },
  }));
  const normalized = wardrobeModule.normalizeSavedLooks(values);
  assert.equal(normalized.length, 40);
  assert.equal(new Set(normalized.map(item => item.id)).size, 40);
});

test("saved-look JSON export round-trips through the versioned import format", () => {
  const looks = [{
    id: "look-portable",
    name: "Portable",
    snapshot: {
      modelId: "classic",
      appearanceId: "custom",
      appearance: { id: "custom", skinColor: "#a56a55" },
      wardrobe: { fabric: "cotton" },
      themeId: "studio",
      geometry: { size: 1 },
      adultDetails: false,
    },
  }];
  const exported = wardrobeModule.serializeSavedLooks(looks, "2026-12-27T00:00:00.000Z");
  const payload = JSON.parse(exported);
  assert.equal(payload.format, "booblab-saved-looks");
  assert.equal(payload.version, 1);
  assert.equal(payload.exportedAt, "2026-12-27T00:00:00.000Z");
  assert.deepEqual(wardrobeModule.parseSavedLooksImport(exported), looks);
});

test("saved-look import accepts the original local-storage array format", () => {
  const legacy = [{ id: "old-format", name: "Old format", snapshot: { modelId: "classic" } }];
  assert.deepEqual(wardrobeModule.parseSavedLooksImport(JSON.stringify(legacy)), legacy);
});

test("saved-look import rejects malformed, unsupported and empty payloads", () => {
  assert.throws(() => wardrobeModule.parseSavedLooksImport("{"), /valid JSON/i);
  assert.throws(() => wardrobeModule.parseSavedLooksImport(JSON.stringify({ format: "booblab-saved-looks", version: 2, looks: [] })), /supported/i);
  assert.throws(() => wardrobeModule.parseSavedLooksImport("[]"), /no valid saved looks/i);
  assert.throws(() => wardrobeModule.parseSavedLooksImport("x".repeat(2 * 1024 * 1024 + 1)), /2 MB/i);
});
