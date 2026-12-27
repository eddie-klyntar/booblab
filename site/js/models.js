const GEOMETRY_FIELDS = ["size", "width", "projection", "spacing", "fullness", "vertical", "asymmetry"];
const GEOMETRY_DEFAULTS = { size: 1, width: 1, projection: 1, spacing: 1, fullness: 1, vertical: 1, asymmetry: 0 };
const MODEL_GEOMETRY_FIELDS = ["size", "width", "projection", "vertical", "spacing", "fullness"];
const MODEL_SHAPES = new Set(["teardrop", "compact", "round", "wide"]);
const MODEL_PHYSICS_FIELDS = ["frequencyScale", "dampingScale", "contactRadiusScale"];
const HEX_COLOUR = /^#[0-9a-f]{6}$/i;
const MODEL_ASSET_PATH = /^models\/[a-z0-9][a-z0-9-]*\.glb$/i;

function finiteNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function normalizeGeometrySettings(values = {}) {
  const source = values && typeof values === "object" && !Array.isArray(values) ? values : {};
  const normalized = {};
  for (const key of GEOMETRY_FIELDS) {
    const fallback = GEOMETRY_DEFAULTS[key];
    const number = finiteNumber(source[key] ?? fallback, fallback);
    const min = key === "asymmetry" ? 0 : 0.65;
    const max = key === "asymmetry" ? 0.08 : 1.35;
    normalized[key] = Math.min(max, Math.max(min, number));
  }
  return normalized;
}

export function validateModelCatalogue(catalogue) {
  if (!catalogue || typeof catalogue !== "object" || catalogue.schemaVersion !== 2) {
    throw new Error("The model catalogue has an unsupported or missing schema version.");
  }
  if (!Array.isArray(catalogue.models) || catalogue.models.length !== 8
      || !Array.isArray(catalogue.appearances) || !catalogue.appearances.length) {
    throw new Error("The model catalogue must contain eight models and at least one appearance.");
  }

  const modelIds = new Set(), assetPaths = new Set();
  for (const model of catalogue.models) {
    if (!model || typeof model !== "object" || !model.id || !model.name
        || !MODEL_ASSET_PATH.test(model.asset ?? "")
        || !MODEL_ASSET_PATH.test(model.adultAsset ?? "")) {
      throw new Error("A model entry is missing its identity or a valid base/adult GLB asset path.");
    }
    if (modelIds.has(model.id)) throw new Error("The model catalogue contains a duplicate model id: " + model.id);
    modelIds.add(model.id);
    for (const path of [model.asset, model.adultAsset]) {
      if (assetPaths.has(path)) throw new Error("The model catalogue reuses a GLB asset path: " + path);
      assetPaths.add(path);
    }

    const geometry = model.geometry;
    if (!geometry || typeof geometry !== "object" || !MODEL_SHAPES.has(geometry.shape)) {
      throw new Error("Model " + model.id + " has a missing or unsupported geometry profile.");
    }
    for (const key of MODEL_GEOMETRY_FIELDS) {
      const value = Number(geometry[key]);
      if (!Number.isFinite(value) || value < 0.65 || value > 1.4) {
        throw new Error("Model " + model.id + " has an invalid geometry value for " + key + ".");
      }
    }

    const physics = model.physics;
    if (!physics || typeof physics !== "object") {
      throw new Error("Model " + model.id + " has no physics profile.");
    }
    for (const key of MODEL_PHYSICS_FIELDS) {
      const value = Number(physics[key]);
      if (!Number.isFinite(value) || value <= 0 || value > 3) {
        throw new Error("Model " + model.id + " has an invalid physics value for " + key + ".");
      }
    }
    if (model.modelScale !== undefined && (!Array.isArray(model.modelScale) || model.modelScale.length !== 3
        || model.modelScale.some(value => !Number.isFinite(Number(value)) || Number(value) <= 0))) {
      throw new Error("Model " + model.id + " has an invalid three-axis model scale.");
    }
  }

  const appearanceIds = new Set();
  for (const appearance of catalogue.appearances) {
    if (!appearance || !appearance.id || !appearance.name || !HEX_COLOUR.test(appearance.skinColor ?? "")
        || !appearance.undertone) {
      throw new Error("An appearance entry is missing its identity, skin colour, or undertone.");
    }
    if (appearanceIds.has(appearance.id)) throw new Error("The appearance catalogue contains a duplicate id: " + appearance.id);
    appearanceIds.add(appearance.id);
  }
  return catalogue;
}

// Live rig profiles layered over the selected GLB. They are not separate sculpted model assets.
const SHAPE_PROFILES = [
  { id: "balanced", name: "Balanced", description: "Even reference proportions.", values: { size: 1, width: 1, projection: 1, spacing: 1, fullness: 1, vertical: 1, asymmetry: 0 } },
  { id: "compact", name: "Compact", description: "Smaller, closer, softer proportions.", values: { size: 0.87, width: 0.94, projection: 0.88, spacing: 1.02, fullness: 0.90, vertical: 0.90, asymmetry: 0.01 } },
  { id: "broad", name: "Broad", description: "Wider proportions with moderate depth.", values: { size: 1.02, width: 1.18, projection: 0.96, spacing: 1.05, fullness: 1.04, vertical: 1.0, asymmetry: 0.01 } },
  { id: "rounded", name: "Rounded", description: "More fullness across the profile.", values: { size: 1.06, width: 1.08, projection: 1.08, spacing: 1.0, fullness: 1.12, vertical: 1.02, asymmetry: 0.02 } },
  { id: "shallow", name: "Shallow", description: "Reduced forward projection.", values: { size: 0.96, width: 1.04, projection: 0.82, spacing: 1.0, fullness: 0.98, vertical: 1.0, asymmetry: 0 } },
  { id: "projected", name: "Projected", description: "More forward depth.", values: { size: 1.0, width: 1.0, projection: 1.22, spacing: 1.0, fullness: 1.02, vertical: 1.0, asymmetry: 0.01 } },
  { id: "close-set", name: "Close-set", description: "Reduced spacing between sides.", values: { size: 1.0, width: 1.0, projection: 1.0, spacing: 0.84, fullness: 1.0, vertical: 1.0, asymmetry: 0 } },
  { id: "wide-set", name: "Wide-set", description: "Increased spacing between sides.", values: { size: 1.0, width: 1.0, projection: 0.96, spacing: 1.18, fullness: 0.98, vertical: 1.0, asymmetry: 0 } },
  { id: "tall", name: "Taller profile", description: "More vertical distribution.", values: { size: 1.0, width: 0.98, projection: 1.0, spacing: 1.0, fullness: 1.02, vertical: 1.17, asymmetry: 0 } },
  { id: "soft-low", name: "Soft / low", description: "A lower, gently distributed profile.", values: { size: 1.0, width: 1.03, projection: 1.01, spacing: 1.0, fullness: 1.05, vertical: 0.88, asymmetry: 0.01 } },
  { id: "petite-rounded", name: "Petite rounded", description: "Compact scale with a little more central fullness.", values: { size: 0.88, width: 0.96, projection: 0.98, spacing: 1.0, fullness: 1.05, vertical: 0.96, asymmetry: 0 } },
  { id: "full-rounded", name: "Full rounded", description: "More overall volume with a balanced rounded profile.", values: { size: 1.20, width: 1.14, projection: 1.16, spacing: 1.0, fullness: 1.18, vertical: 1.04, asymmetry: 0.01 } },
  { id: "wide-shallow", name: "Wide shallow", description: "Broader lateral distribution with reduced forward projection.", values: { size: 1.0, width: 1.24, projection: 0.78, spacing: 1.12, fullness: 1.02, vertical: 0.95, asymmetry: 0 } },
  { id: "narrow-projected", name: "Narrow projected", description: "A closer-set profile with more forward projection.", values: { size: 1.02, width: 0.92, projection: 1.22, spacing: 0.90, fullness: 1.02, vertical: 1.0, asymmetry: 0 } },
  { id: "tall-tapered", name: "Tall tapered", description: "More vertical distribution with a narrower upper profile.", values: { size: 1.0, width: 0.98, projection: 1.0, spacing: 1.0, fullness: 0.98, vertical: 1.26, asymmetry: 0 } },
  { id: "low-full", name: "Low-set full", description: "A lower vertical profile with a fuller overall volume.", values: { size: 1.08, width: 1.08, projection: 1.08, spacing: 1.04, fullness: 1.14, vertical: 0.84, asymmetry: 0.02 } },
  { id: "wide-rounded", name: "Wide rounded", description: "More lateral spacing and a softly rounded profile.", values: { size: 1.04, width: 1.14, projection: 1.04, spacing: 1.22, fullness: 1.08, vertical: 1.0, asymmetry: 0.01 } },
  { id: "natural-asymmetric", name: "Natural asymmetry", description: "A subtle left-to-right difference over balanced proportions.", values: { size: 1.0, width: 1.02, projection: 1.0, spacing: 1.0, fullness: 1.02, vertical: 1.0, asymmetry: 0.06 } },
];

export async function loadModelCatalogue() {
  const catalogueUrl = new URL("../data/models.json", import.meta.url);
  const response = await fetch(catalogueUrl, { cache: "no-store" });
  if (!response.ok) throw new Error("Model catalogue could not be loaded (" + response.status + ").");
  const catalogue = await response.json();
  if (!Array.isArray(catalogue.models) || !catalogue.models.length
      || !Array.isArray(catalogue.appearances) || !catalogue.appearances.length) {
    throw new Error("The model catalogue is empty or invalid.");
  }
  for (const model of catalogue.models) {
    if (!model.id || !model.name || !model.asset) throw new Error("A model entry is missing its id, name, or asset.");
  }
  return catalogue;
}

export function mountModelGallery(catalogue, { onSelectModel, onSelectAppearance, onGeometryChange }) {
  const openButton = document.getElementById("models");
  const dialog = document.getElementById("models-card");
  const closeButton = document.getElementById("models-close");
  const modelList = document.getElementById("model-list");
  const appearanceList = document.getElementById("appearance-list");
  const customSkinTools = document.getElementById("custom-skin-tools");
  const customSkinInput = document.getElementById("custom-skin-colour");
  const customSkinHex = document.getElementById("custom-skin-hex");
  const geometryControls = document.getElementById("geometry-controls");
  const geometryReset = document.getElementById("geometry-reset");
  const profileList = document.getElementById("shape-profile-list");
  let selectedModelId = catalogue.models[0].id;
  let selectedAppearanceId = catalogue.appearances[0].id;
  let selectedProfileId = "balanced";
  let busyModelId = null;

  function renderModels() {
    modelList.replaceChildren();
    for (const model of catalogue.models) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "model-option";
      button.setAttribute("aria-pressed", String(model.id === selectedModelId));
      button.disabled = busyModelId !== null;
      const title = document.createElement("strong");
      title.textContent = model.name;
      const description = document.createElement("span");
      description.className = "model-description";
      description.textContent = model.description;
      const detail = document.createElement("span");
      detail.className = "model-detail";
      detail.textContent = model.detail;
      const status = document.createElement("span");
      status.className = "model-status";
      status.textContent = busyModelId === model.id ? "Loading…" :
        model.id === selectedModelId ? "Selected" : "Select model";
      button.append(title, description, detail, status);
      button.addEventListener("click", async () => {
        if (busyModelId !== null || model.id === selectedModelId) {
          if (model.id === selectedModelId) dialog.close();
          return;
        }
        busyModelId = model.id;
        renderModels();
        let succeeded = false;
        try {
          succeeded = await onSelectModel(model);
        } finally {
          busyModelId = null;
        }
        if (succeeded) {
          selectedModelId = model.id;
          openButton.textContent = "Models · " + model.name;
          resetGeometry();
          dialog.close();
        }
        renderModels();
      });
      modelList.append(button);
    }
  }

  function geometryValues() {
    return Object.fromEntries(GEOMETRY_FIELDS.map(name => {
      const input = geometryControls.querySelector('[data-geometry="' + name + '"]');
      return [name, Number(input.value)];
    }));
  }

  function updateGeometryReadouts() {
    for (const name of GEOMETRY_FIELDS) {
      const input = geometryControls.querySelector('[data-geometry="' + name + '"]');
      const output = geometryControls.querySelector('[data-value="' + name + '"]');
      output.textContent = Math.round(Number(input.value) * 100) + "%";
    }
  }

  function setGeometryInputs(values) {
    for (const name of GEOMETRY_FIELDS) {
      const input = geometryControls.querySelector('[data-geometry="' + name + '"]');
      if (input && values[name] !== undefined) input.value = String(values[name]);
    }
    updateGeometryReadouts();
  }

  function renderProfiles() {
    profileList.replaceChildren();
    for (const profile of SHAPE_PROFILES) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shape-profile-option";
      button.setAttribute("aria-pressed", String(profile.id === selectedProfileId));
      const title = document.createElement("strong");
      title.textContent = profile.name;
      const description = document.createElement("span");
      description.textContent = profile.description;
      button.append(title, description);
      button.addEventListener("click", () => {
        selectedProfileId = profile.id;
        setGeometryInputs(profile.values);
        onGeometryChange?.(geometryValues());
        renderProfiles();
      });
      profileList.append(button);
    }
  }

  function resetGeometry() {
    selectedProfileId = "balanced";
    setGeometryInputs(GEOMETRY_DEFAULTS);
    onGeometryChange?.(geometryValues());
    renderProfiles();
  }

  for (const input of geometryControls.querySelectorAll("[data-geometry]")) {
    input.addEventListener("input", () => {
      selectedProfileId = null;
      updateGeometryReadouts();
      onGeometryChange?.(geometryValues());
      renderProfiles();
    });
  }
  geometryReset.addEventListener("click", resetGeometry);
  setGeometryInputs(GEOMETRY_DEFAULTS);

  function renderAppearances() {
    appearanceList.replaceChildren();
    for (const appearance of catalogue.appearances) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "appearance-option";
      button.setAttribute("aria-pressed", String(appearance.id === selectedAppearanceId));
      button.setAttribute("aria-label", "Complexion: " + appearance.name);
      button.title = appearance.undertone ? appearance.name + " · " + appearance.undertone + " undertone" : appearance.name;
      const swatch = document.createElement("span");
      swatch.className = "appearance-swatch";
      swatch.style.backgroundColor = appearance.skinColor;
      const name = document.createElement("span");
      name.textContent = appearance.name;
      button.append(swatch, name);
      button.addEventListener("click", async () => {
        const succeeded = await onSelectAppearance(appearance);
        if (succeeded !== false) {
          selectedAppearanceId = appearance.id;
          customSkinTools.dataset.selected = "false";
          renderAppearances();
        }
      });
      appearanceList.append(button);
    }
    customSkinTools.dataset.selected = String(selectedAppearanceId === "custom");
  }

  customSkinInput.addEventListener("input", () => {
    customSkinHex.textContent = customSkinInput.value.toUpperCase();
  });
  customSkinInput.addEventListener("change", async () => {
    const appearance = { id: "custom", name: "Custom", skinColor: customSkinInput.value.toUpperCase() };
    const succeeded = await onSelectAppearance(appearance);
    if (succeeded !== false) {
      selectedAppearanceId = "custom";
      renderAppearances();
    }
  });

  openButton.addEventListener("click", () => dialog.showModal());
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  renderModels();
  renderAppearances();
  renderProfiles();

  return {
    setSelectedModel(id) {
      const model = catalogue.models.find(item => item.id === id);
      if (!model) return;
      selectedModelId = id;
      openButton.textContent = "Models · " + model.name;
      renderModels();
    },
    setSelectedAppearance(value) {
      const appearance = typeof value === "object" && value ? value : catalogue.appearances.find(item => item.id === value);
      selectedAppearanceId = typeof value === "string" ? value : (value && value.id) ? value.id : "custom";
      if (appearance && appearance.skinColor && /^#[0-9a-f]{6}$/i.test(appearance.skinColor)) {
        customSkinInput.value = appearance.skinColor;
        customSkinHex.textContent = appearance.skinColor.toUpperCase();
      }
      renderAppearances();
    },
    setGeometry(values) {
      setGeometryInputs({ ...GEOMETRY_DEFAULTS, ...values });
      selectedProfileId = null;
      renderProfiles();
    },
  };
}
