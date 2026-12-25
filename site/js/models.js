export async function loadModelCatalogue() {
  const response = await fetch("./data/models.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`Model catalogue could not be loaded (${response.status}).`);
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
  const geometryControls = document.getElementById("geometry-controls");
  const geometryReset = document.getElementById("geometry-reset");
  const geometryFields = ["size", "width", "projection", "spacing", "fullness"];
  let selectedModelId = catalogue.models[0].id;
  let selectedAppearanceId = catalogue.appearances[0].id;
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
          openButton.textContent = `Models · ${model.name}`;
          resetGeometry();
          dialog.close();
        }
        renderModels();
      });
      modelList.append(button);
    }
  }

  function geometryValues() {
    return Object.fromEntries(geometryFields.map(name => {
      const input = geometryControls.querySelector(`[data-geometry="${name}"]`);
      return [name, Number(input.value)];
    }));
  }

  function updateGeometryReadouts() {
    for (const name of geometryFields) {
      const input = geometryControls.querySelector(`[data-geometry="${name}"]`);
      const output = geometryControls.querySelector(`[data-value="${name}"]`);
      output.textContent = `${Math.round(Number(input.value) * 100)}%`;
    }
  }

  function resetGeometry() {
    for (const name of geometryFields) {
      geometryControls.querySelector(`[data-geometry="${name}"]`).value = "1";
    }
    updateGeometryReadouts();
    onGeometryChange?.(geometryValues());
  }

  for (const input of geometryControls.querySelectorAll("[data-geometry]")) {
    input.addEventListener("input", () => {
      updateGeometryReadouts();
      onGeometryChange?.(geometryValues());
    });
  }
  geometryReset.addEventListener("click", resetGeometry);
  updateGeometryReadouts();

  function renderAppearances() {
    appearanceList.replaceChildren();
    for (const appearance of catalogue.appearances) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "appearance-option";
      button.setAttribute("aria-pressed", String(appearance.id === selectedAppearanceId));
      button.setAttribute("aria-label", `Complexion: ${appearance.name}`);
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
          renderAppearances();
        }
      });
      appearanceList.append(button);
    }
  }

  openButton.addEventListener("click", () => dialog.showModal());
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  renderModels();
  renderAppearances();

  return {
    setSelectedModel(id) {
      const model = catalogue.models.find(item => item.id === id);
      if (!model) return;
      selectedModelId = id;
      openButton.textContent = `Models · ${model.name}`;
      renderModels();
    },
    setSelectedAppearance(id) {
      selectedAppearanceId = id;
      renderAppearances();
    },
    setGeometry(values) {
      for (const name of geometryFields) {
        const input = geometryControls.querySelector(`[data-geometry="${name}"]`);
        if (input && values[name] !== undefined) input.value = String(values[name]);
      }
      updateGeometryReadouts();
    },
  };
}
