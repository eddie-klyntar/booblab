// BoobLab entry point: model catalogue, shared rig/physics, rendering, sound, and model lifecycle.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { addBoink, addJiggle } from "./counter.js";
import { countFrame, loadFailed, showLoading } from "./hud.js";
import { dragging, onDrag } from "./input.js?v=6";
import { materialFor } from "./look.js?v=17";
import { advance, attach, getPhysicsDiagnostics, onBoink, onJiggle, setGeometrySettings } from "./physics.js?v=7";
import { OFF, camera, easeZoom, quality, renderer, scene, setStageTheme, updateStageTheme } from "./stage.js?v=6";
import { mountStatsPanel, recordAdultModeChange, recordAppearanceChange, recordBoink, recordJiggle, recordModelChange, recordPhysicsSample, recordRenderFrame, recordShapeChange, recordThemeChange, recordWardrobeChange } from "./stats.js?v=1";
import { dress, ornaments, swingBell } from "./christmas.js";
import { fall, shakeSnow, startSnow } from "./snow.js";
import { playContact, playBodyMovement, playSurfaceFriction, ringBell, setAdultSoundAccess } from "./sound.js?v=8";
import { loadModelCatalogue, mountModelGallery } from "./models.js";
import { applyWardrobe, DEFAULT_WARDROBE, mountWardrobe } from "./wardrobe.js?v=11";
import { getTheme, mountThemeGallery } from "./themes.js?v=3";

const MAX_FRAME_S = 0.05, HAPTIC_MS = 12;
const loader = new GLTFLoader();
let modes = null;
let currentModel = null;
let currentEntry = null;
let currentAppearance = null;
let gallery = null;
let wardrobePanel = null;
let themeGallery = null;
let currentWardrobe = { ...DEFAULT_WARDROBE };
let currentTheme = getTheme("studio");
let currentGeometry = { size: 1, width: 1, projection: 1, spacing: 1, fullness: 1, vertical: 1, asymmetry: 0 };
let modelCatalogue = null;
let loadSequence = 0;
let adultDetailsEnabled = false;
const adultDetailsButton = document.getElementById("adult-details");

// Analytics are optional instrumentation: a storage or telemetry fault must never interrupt simulation.
function recordSafely(callback, ...values) {
  try { callback(...values); }
  catch (error) { console.warn("BoobLab analytics event could not be recorded", error); }
}

function resolveModelAsset(asset) {
  const value = String(asset || "");
  if (/^(?:https?:|blob:|data:)/i.test(value)) return value;
  return new URL("../" + value.replace(/^\/+/, ""), import.meta.url).href;
}

function syncAdultDetailsButton() {
  adultDetailsButton.textContent = "18+ Details: " + (adultDetailsEnabled ? "On" : "Off");
  adultDetailsButton.setAttribute("aria-pressed", String(adultDetailsEnabled));
  adultDetailsButton.disabled = !currentEntry;
  const seeThrough = ["sheer", "mesh", "lace"].includes(currentWardrobe.fabric);
  adultDetailsButton.title = adultDetailsEnabled && !seeThrough
    ? "Details are beneath the garment and covered by opaque fabric. Choose Sheer, Mesh or Lace to reveal them through the wardrobe."
    : "Toggle optional detail meshes. Standard Mode remains unchanged.";
}

function disposeTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
    for (const material of list) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}

function clearOrnaments() {
  for (const child of [...ornaments.children]) {
    ornaments.remove(child);
    // snow is a module-level mesh reused by startSnow; its geometry and material must survive model switches.
    if (child.name !== "snow") disposeTree(child);
  }
  if (ornaments.parent) ornaments.parent.remove(ornaments);
}

function rebuildThemeEffects(model = currentModel) {
  clearOrnaments();
  if (model && currentTheme.decoration === "christmas") {
    dress(model);
    if (!OFF.has("snow")) startSnow(model, ornaments);
    scene.add(ornaments);
  }
}

function refreshModelMaterials(model = currentModel) {
  if (!model) return;
  modes?.resetModel();
  applyWardrobe(model, currentWardrobe, currentAppearance, materialFor, adultDetailsEnabled);
  // Re-render the shadow map after wardrobe visibility/caster changes.
  renderer.shadowMap.needsUpdate = true;
  modes?.enableLooks(model);
  rebuildThemeEffects(model);
}

function applyAppearance(appearance) {
  if (currentAppearance?.id !== appearance?.id || currentAppearance?.skinColor !== appearance?.skinColor) recordSafely(recordAppearanceChange);
  currentAppearance = appearance;
  refreshModelMaterials();
  return true;
}

function applyTheme(theme) {
  if (currentTheme?.id !== theme?.id) recordSafely(recordThemeChange);
  currentTheme = theme;
  setStageTheme(theme);
  themeGallery?.setSelected(theme.id);
  rebuildThemeEffects();
  return true;
}

function getLookSnapshot() {
  return {
    modelId: currentEntry?.id ?? modelCatalogue?.models?.[0]?.id,
    appearanceId: currentAppearance?.id ?? modelCatalogue?.appearances?.[0]?.id,
    appearance: currentAppearance ? { ...currentAppearance } : null,
    wardrobe: { ...currentWardrobe },
    themeId: currentTheme.id,
    geometry: { ...currentGeometry },
    adultDetails: adultDetailsEnabled,
  };
}

async function loadLookSnapshot(snapshot) {
  if (!snapshot) return;
  const entry = modelCatalogue.models.find(item => item.id === snapshot.modelId);
  const wantedAdultDetails = typeof snapshot.adultDetails === "boolean"
    ? snapshot.adultDetails : adultDetailsEnabled;
  if (entry && (entry.id !== currentEntry?.id || wantedAdultDetails !== adultDetailsEnabled)) {
    const loaded = await switchModel(entry, wantedAdultDetails);
    if (!loaded) return;
  }
  const savedAppearance = snapshot.appearance && /^#[0-9a-f]{6}$/i.test(snapshot.appearance.skinColor ?? "")
    ? snapshot.appearance : null;
  const appearance = savedAppearance ?? modelCatalogue.appearances.find(item => item.id === snapshot.appearanceId);
  if (appearance) {
    applyAppearance(appearance);
    gallery?.setSelectedAppearance(appearance);
  }
  if (snapshot.wardrobe) wardrobePanel?.setConfig(snapshot.wardrobe);
  if (snapshot.geometry) {
    currentGeometry = { ...currentGeometry, ...snapshot.geometry };
    setGeometrySettings(currentGeometry);
    gallery?.setGeometry(currentGeometry);
  }
  applyTheme(getTheme(snapshot.themeId));
}
function switchModel(entry, adultDetails = adultDetailsEnabled) {
  const asset = adultDetails ? entry.adultAsset : entry.asset;
  if (!asset) {
    const hint = document.getElementById("hint");
    hint.textContent = "Optional 18+ detail assets have not been generated for this model yet.";
    hint.style.opacity = 1;
    return Promise.resolve(false);
  }

  const assetUrl = resolveModelAsset(asset);
  const ticket = ++loadSequence;
  const hint = document.getElementById("hint");
  showLoading(0);
  hint.textContent = "Loading " + entry.name + " model…";
  hint.style.opacity = 1;

  return new Promise(resolve => {
    let settled = false;
    const finish = value => {
      if (settled) return false;
      settled = true;
      clearTimeout(timeout);
      resolve(value);
      return true;
    };
    const timeout = setTimeout(() => {
      if (ticket !== loadSequence || settled) return;
      const message = "Model loading timed out after 20 seconds: " + assetUrl;
      console.error("[BoobLab] " + message);
      showLoading(1);
      loadFailed(message);
      finish(false);
    }, 20000);

    loader.load(assetUrl, gltf => {
      if (settled || ticket !== loadSequence) {
        disposeTree(gltf.scene);
        finish(false);
        return;
      }

      const next = gltf.scene;
      const previous = currentModel;
      const previousEntry = currentEntry;
      const previousAdultDetails = adultDetailsEnabled;
      try {
        let meshCount = 0;
        next.traverse(object => { if (object.isMesh) meshCount++; });
        if (meshCount === 0) throw new Error("The GLB loaded, but contains no renderable meshes.");
        next.updateMatrixWorld(true);
        attach(next, entry);
        setGeometrySettings(currentGeometry);
        applyWardrobe(next, currentWardrobe, currentAppearance, materialFor, adultDetails);

        scene.add(next);
        renderer.shadowMap.needsUpdate = true;
        currentModel = next;
        currentEntry = entry;
        if (previousEntry?.id !== entry.id) recordSafely(recordModelChange, entry.id, entry.name);
        if (previousAdultDetails !== adultDetails) recordSafely(recordAdultModeChange);
        adultDetailsEnabled = adultDetails;
        setAdultSoundAccess(adultDetailsEnabled);
        wardrobePanel?.setAdultMode(adultDetailsEnabled);
        syncAdultDetailsButton();
        rebuildThemeEffects(next);

        if (modes) {
          modes.enableLooks(next);
        } else {
          import("./modes.js?v=10").then(module => {
            modes = module;
            if (currentModel) modes.enableLooks(currentModel);
          }).catch(error => console.warn("Studio looks unavailable", error));
        }

        if (previous) {
          scene.remove(previous);
          disposeTree(previous);
        }
        gallery?.setSelectedModel(entry.id);
        console.info("[BoobLab] Model rendered", { name: entry.name, asset: assetUrl, meshes: meshCount });
        hint.textContent = "Shake the phone, or drag";
        hint.style.opacity = 0.55;
        showLoading(1);
        finish(true);
      } catch (error) {
        console.error("Could not activate model", error);
        scene.remove(next);
        clearOrnaments();
        disposeTree(next);
        currentModel = previous;
        currentEntry = previousEntry;
        adultDetailsEnabled = previousAdultDetails;
        setAdultSoundAccess(previousAdultDetails);
        wardrobePanel?.setAdultMode(previousAdultDetails);
        syncAdultDetailsButton();
        if (previous) {
          scene.add(previous);
          rebuildThemeEffects(previous);
          if (modes) {
            try { modes.enableLooks(previous); } catch (restoreError) {
              console.warn("Previous visual mode could not be restored", restoreError);
            }
          }
          hint.textContent = "Could not activate " + entry.name + ": " + (error?.message || "unknown activation error");
          hint.style.opacity = 1;
          showLoading(1);
        } else {
          loadFailed("Could not activate " + entry.name + ": " + (error?.message || "unknown activation error"));
        }
        finish(false);
      }
    }, progress => {
      if (settled || ticket !== loadSequence) return;
      if (progress.total > 0) {
        const percent = Math.round(progress.loaded / progress.total * 100);
        showLoading(progress.loaded / progress.total);
        hint.textContent = "Loading " + entry.name + "… " + percent + "%";
      } else {
        hint.textContent = "Downloading " + entry.name + " model… " +
          (progress.loaded / (1024 * 1024)).toFixed(1) + " MB";
      }
      hint.style.opacity = 1;
    }, error => {
      if (settled) return;
      if (ticket !== loadSequence) { finish(false); return; }
      const reason = error?.message || error?.target?.statusText || "network or GLB decode error";
      console.error("[BoobLab] Model asset failed", { name: entry.name, asset, resolvedUrl: assetUrl, error });
      showLoading(1);
      if (!currentModel) loadFailed("Could not load " + entry.name + ": " + reason + " · " + assetUrl);
      else {
        hint.textContent = "Could not load " + entry.name + ": " + reason;
        hint.style.opacity = 1;
      }
      finish(false);
    });
  });
}

onDrag((pointerId, x, y, nextX, nextY) => {
  playSurfaceFriction(Math.hypot(nextX - x, nextY - y));
});

onBoink((hard, speed) => {
  recordSafely(recordBoink, hard, dragging(), speed);
  modes?.flash(hard);
  addBoink(hard, dragging());
  playContact(speed, hard);
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(HAPTIC_MS);
});

onJiggle(speed => {
  recordSafely(recordJiggle, speed);
  addJiggle();
  shakeSnow();
  playBodyMovement(speed);
});

adultDetailsButton.addEventListener("click", async () => {
  if (!currentEntry || adultDetailsButton.disabled) return;
  const wanted = !adultDetailsEnabled;
  if (!wanted) setAdultSoundAccess(false);
  adultDetailsButton.disabled = true;
  try {
    await switchModel(currentEntry, wanted);
  } finally {
    syncAdultDetailsButton();
  }
});

async function start() {
  recordSafely(mountStatsPanel, () => ({ model: currentEntry?.name ?? "Loading model", mode: modes?.getActiveMode?.() ?? "Studio",
    quality, width: renderer.domElement.width, height: renderer.domElement.height, pixelRatio: renderer.getPixelRatio() }));
  const hint = document.getElementById("hint");
  hint.textContent = "Loading model catalogue…";
  hint.style.opacity = 1;
  const catalogue = await loadModelCatalogue();
  modelCatalogue = catalogue;
  currentAppearance = catalogue.appearances[0];
  gallery = mountModelGallery(catalogue, {
    onSelectModel: switchModel,
    onSelectAppearance: applyAppearance,
    onGeometryChange: values => {
      recordSafely(recordShapeChange);
      currentGeometry = { ...values };
      setGeometrySettings(currentGeometry);
    },
  });
  wardrobePanel = mountWardrobe({
    onChange: config => {
      recordSafely(recordWardrobeChange);
      currentWardrobe = { ...config };
      refreshModelMaterials();
    },
    getSnapshot: getLookSnapshot,
    onLoadSnapshot: loadLookSnapshot,
    isAdultMode: () => adultDetailsEnabled,
  });
  themeGallery = mountThemeGallery(applyTheme);
  applyTheme(currentTheme);
  const first = catalogue.models[0];
  hint.textContent = "Preparing " + first.name + " model…";
  hint.style.opacity = 1;
  const loaded = await switchModel(first);
  if (!loaded) {
    if (!hint.textContent || hint.textContent === "Shake the phone, or drag") {
      hint.textContent = "The default model could not be loaded: " + first.asset;
    }
    hint.style.opacity = 1;
    return;
  }
  gallery.setSelectedModel(first.id);
  gallery.setSelectedAppearance(currentAppearance.id);
}

start().catch(error => {
  console.error("BoobLab could not start", error);
  const hint = document.getElementById("hint");
  hint.textContent = error.message || "BoobLab could not start. Check the browser console.";
  hint.style.opacity = 1;
});

let last = performance.now();
renderer.setAnimationLoop(now => {
  const elapsed = Math.max(0, (now - last) / 1000), dt = Math.min(elapsed, MAX_FRAME_S);
  last = now;
  advance(elapsed);
  easeZoom(dt);
  if (ornaments.parent && ornaments.visible) {
    const strike = swingBell(dt);
    if (strike) ringBell(strike);
    fall(dt);
  }
  modes?.updateLook(dt);
  updateStageTheme(dt);
  renderer.render(scene, camera);
  countFrame();
  // Draw first; a telemetry failure must not prevent the next animation frame from being presented.
  try {
    recordSafely(recordPhysicsSample, getPhysicsDiagnostics());
    if (document.visibilityState === "visible") recordSafely(recordRenderFrame, elapsed * 1000);
  } catch (error) {
    console.warn("BoobLab frame analytics could not be sampled", error);
  }
});
