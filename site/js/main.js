// BoobLab entry point: model catalogue, shared rig/physics, rendering, sound, and model lifecycle.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { addBoink, addJiggle } from "./counter.js";
import { countFrame, loadFailed, showLoading } from "./hud.js";
import { dragging } from "./input.js";
import { materialFor } from "./look.js";
import { advance, attach, onBoink, onJiggle, setGeometrySettings } from "./physics.js";
import { CHRISTMAS, OFF, camera, easeZoom, renderer, scene } from "./stage.js";
import { dress, ornaments, swingBell } from "./christmas.js";
import { fall, shakeSnow, startSnow } from "./snow.js";
import { playBoink, ringBell } from "./sound.js";
import { loadModelCatalogue, mountModelGallery } from "./models.js";

const MAX_FRAME_S = 0.05, HAPTIC_MS = 12;
const loader = new GLTFLoader();
let modes = null;
let currentModel = null;
let currentEntry = null;
let currentAppearance = null;
let gallery = null;
let loadSequence = 0;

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

function paletteFor(entry, appearance) {
  return {
    skinColor: appearance?.skinColor,
    fabricColor: entry?.fabricColor,
  };
}

function applyAppearance(appearance) {
  currentAppearance = appearance;
  if (!currentModel) return true;

  // Return meshes from a Studio filter to their base materials before replacing those materials.
  modes?.resetModel();
  const replaced = [];
  currentModel.traverse(object => {
    if (!object.isMesh) return;
    const previous = object.material;
    object.material = materialFor(object, paletteFor(currentEntry, currentAppearance));
    replaced.push(previous);
  });
  for (const material of replaced) {
    const list = Array.isArray(material) ? material : material ? [material] : [];
    for (const item of list) item.dispose();
  }
  modes?.enableLooks(currentModel);
  return true;
}

function switchModel(entry) {
  const ticket = ++loadSequence;
  showLoading(0);
  return new Promise(resolve => {
    loader.load(entry.asset, gltf => {
      if (ticket !== loadSequence) {
        disposeTree(gltf.scene);
        resolve(false);
        return;
      }

      const next = gltf.scene;
      try {
        next.traverse(object => {
          if (!object.isMesh) return;
          object.material = materialFor(object, paletteFor(entry, currentAppearance));
          object.castShadow = object.receiveShadow = true;
          object.frustumCulled = false;
        });
        next.updateMatrixWorld(true);
        attach(next, entry);

        clearOrnaments();
        if (CHRISTMAS) {
          dress(next);
          if (!OFF.has("snow")) startSnow(next, ornaments);
          scene.add(ornaments);
        }

        scene.add(next);
        const previous = currentModel;
        currentModel = next;
        currentEntry = entry;
        if (modes) {
          modes.enableLooks(next);
        } else {
          import("./modes.js").then(module => {
            modes = module;
            // A second model may have been selected while the module was loading.
            if (currentModel) modes.enableLooks(currentModel);
          }).catch(error => console.warn("Studio looks unavailable", error));
        }
        if (previous) {
          scene.remove(previous);
          disposeTree(previous);
        }
        gallery?.setSelectedModel(entry.id);
        showLoading(1);
        resolve(true);
      } catch (error) {
        console.error("Could not activate model", error);
        scene.remove(next);
        clearOrnaments();
        disposeTree(next);
        if (!currentModel) loadFailed();
        else {
          const hint = document.getElementById("hint");
          hint.textContent = `Could not load ${entry.name}. The previous model is still available.`;
          hint.style.opacity = 1;
          showLoading(1);
        }
        resolve(false);
      }
    }, progress => {
      if (ticket === loadSequence && progress.total > 0) showLoading(progress.loaded / progress.total);
    }, error => {
      if (ticket !== loadSequence) return resolve(false);
      console.error("Model asset failed to load", entry.asset, error);
      if (!currentModel) loadFailed();
      else {
        const hint = document.getElementById("hint");
        hint.textContent = `Could not load ${entry.name}. The previous model is still available.`;
        hint.style.opacity = 1;
        showLoading(1);
      }
      resolve(false);
    });
  });
}

onBoink((hard, speed) => {
  modes?.flash(hard);
  addBoink(hard, dragging());
  playBoink(speed);
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(HAPTIC_MS);
});

onJiggle(() => {
  addJiggle();
  shakeSnow();
});

async function start() {
  const catalogue = await loadModelCatalogue();
  currentAppearance = catalogue.appearances[0];
  gallery = mountModelGallery(catalogue, {
    onSelectModel: switchModel,
    onSelectAppearance: applyAppearance,
    onGeometryChange: setGeometrySettings,
  });
  const first = catalogue.models[0];
  const loaded = await switchModel(first);
  if (!loaded) throw new Error(`The default model could not be loaded: ${first.asset}`);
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
  advance(dt);
  easeZoom(dt);
  if (ornaments.parent && ornaments.visible) {
    const strike = swingBell(dt);
    if (strike) ringBell(strike);
    fall(dt);
  }
  modes?.updateLook(elapsed);
  renderer.render(scene, camera);
  countFrame();
});
