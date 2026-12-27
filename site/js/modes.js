import * as THREE from "three";
import { ornaments, swingBell } from "./christmas.js";
import { studioMap } from "./finishes.js";
import { enableHeat, heat, heatScale, updateHeat } from "./heat.js?v=3";
import { film, warmth } from "./imaging.js?v=2";
import { noiseMap, surface } from "./look.js?v=18";
import { springs } from "./physics.js?v=7";
import { diagnosticFragmentShader, diagnosticVertexShader, fragmentShader, vertexShader } from "./shaders.js?v=14";
import { fade, thermalCamera } from "./stage.js?v=7";
import { recordModeChange } from "./stats.js?v=1";
import { strainGeometry } from "./strain.js";

const LOOKS = [
  ["STUDIO", "Studio", ""],
  ["THERMAL", "Thermal", "#210f46"],
  ["MESH", "Mesh", "#37404b"],
  ["XRAY", "X-ray", "#020608"],
  ["METAL", "Liquid metal", "#454955"],
  ["BUBBLE", "Soap bubble", "#09091a"],
  ["JELLY", "Jelly", "#6b1225"],
  ["STRESS", "Stress map", "#273344"],
  ["TOUCH", "Touch heat", "#172631"],
  ["PEARL", "Pearlescent", "#6f617f"],
  ["AURORA", "Aurora", "#153d43"],
  ["LAVA", "Molten", "#5b1b0b"],
  ["FROST", "Frost", "#17465c"],
  ["HOLO", "Hologram", "#3c2760"],
  ["NEON", "Neon pulse", "#30134b"],
  ["PORCELAIN", "Porcelain", "#666d80"],
  ["CARBON", "Carbon weave", "#26313b"],
  ["CLAY", "Clay", "#70483f"],
  ["NORMALS", "Surface normals", "#24445e"],
  ["DEPTH", "Depth map", "#28335c"],
  ["CURVATURE", "Curvature", "#28454d"],
  ["SILHOUETTE", "Silhouette", "#101925"],
  ["MOTION", "Motion field", "#122e4c"],
  ["CONTOUR", "Topographic Contours", "#263e5a"],
  ["CINEMA", "Cinematic", "#48323d"],
];
const MODE = Object.fromEntries(LOOKS.map(([name], i) => [name, i]));
// Keep GLSL preprocessor symbols limited to the original, well-tested mode constants.
// Alpha 31 additions use numeric enum branches in the fragment shader so they cannot
// collide with platform/Three.js shader macros on stricter WebGL drivers.
const BASE_DEFINES = Object.fromEntries(LOOKS.slice(0, 17).map(([name], i) => [name, i]));
const HOT_SPEED = 0.45, WARM_RATE = 6, COOL_RATE = 1.2, FLASH_RATE = 5;
const button = document.getElementById("look"), parts = [];
const modeDialog = document.getElementById("modes-card");
const modeList = document.getElementById("mode-groups");
const modeCurrent = document.getElementById("mode-current");
const MODE_INFO = {
  STUDIO: ["Studio looks", "Original neutral stage lighting and authored materials."],
  CLAY: ["Studio looks", "Matte terracotta clay with sculptural shading and fine surface grain."],
  CINEMA: ["Studio looks", "Warm filmic grade, soft specular highlights and cool rim separation."],
  PORCELAIN: ["Studio looks", "Ivory ceramic finish with a cool edge reflection."],
  PEARL: ["Studio looks", "Subtle iridescence that shifts with the viewing angle."],
  JELLY: ["Studio looks", "Translucent-looking, softly coloured surface treatment."],
  THERMAL: ["Analysis", "Infrared-style heat distribution and impact response."],
  XRAY: ["Analysis", "A high-contrast radiographic density view."],
  MESH: ["Analysis", "Triangle topology and mesh-edge inspection."],
  STRESS: ["Analysis", "Compression and strain contours across the surface."],
  TOUCH: ["Analysis", "Touch heat and contact-response visualization."],
  NORMALS: ["Analysis", "View-space normal vectors with a subtle grazing-angle accent."],
  DEPTH: ["Analysis", "Perceptual depth ramp with fine distance isolines."],
  CURVATURE: ["Analysis", "Curvature heatmap with ridge bands and high-curvature accents."],
  MOTION: ["Analysis", "Animated, warped flow ribbons driven by live rig velocity."],
  CONTOUR: ["Analysis", "Warped elevation field with minor and major terrain-style isolines."],
  SILHOUETTE: ["Analysis", "Deep silhouette shading with a controlled cyan rim light."],
  METAL: ["Effects", "Reflective liquid-metal environment response."],
  BUBBLE: ["Effects", "Thin-film soap-bubble colour and reflections."],
  AURORA: ["Effects", "Slow-moving green, violet and cyan ribbons."],
  LAVA: ["Effects", "Molten colour with glowing surface fissures."],
  FROST: ["Effects", "Cool faceted ice and crystalline rim lighting."],
  HOLO: ["Effects", "Iridescent hologram bands and scan lines."],
  NEON: ["Effects", "Pulsing electric-blue and magenta highlights."],
  CARBON: ["Effects", "Dark woven carbon-fibre pattern."],
};
let currentMode = MODE.STUDIO;
let legacyShaderFailed = false;
let diagnosticShaderFailed = false;
function renderModeSelector() {
  if (!modeList) return;
  modeList.replaceChildren();
  const groups = ["Studio looks", "Analysis", "Effects"];
  for (const groupName of groups) {
    const group = document.createElement("section");
    group.className = "mode-group";
    const heading = document.createElement("h2");
    heading.textContent = groupName;
    const grid = document.createElement("div");
    grid.className = "mode-grid";
    LOOKS.forEach(([key, name, glow], index) => {
      const [category, description] = MODE_INFO[key];
      if (category !== groupName) return;
      const option = document.createElement("button");
      option.type = "button";
      option.className = "mode-option";
      option.setAttribute("aria-pressed", String(index === currentMode));
      option.disabled = index > 0 && (index >= 17 ? diagnosticShaderFailed : legacyShaderFailed);
      if (option.disabled) option.title = "This shader family failed to compile on the current graphics device.";
      option.setAttribute("aria-label", `${name}. ${description}`);
      const swatch = document.createElement("span");
      swatch.className = "mode-swatch";
      swatch.style.setProperty("--mode-glow", glow || "#d9c1d0");
      const copy = document.createElement("span");
      copy.className = "mode-copy";
      const title = document.createElement("strong");
      title.textContent = name;
      const detail = document.createElement("small");
      detail.textContent = description;
      copy.append(title, detail);
      const check = document.createElement("span");
      check.className = "mode-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      option.append(swatch, copy, check);
      option.addEventListener("click", () => {
        show(index);
        modeDialog?.close();
      });
      grid.append(option);
    });
    if (grid.childElementCount) {
      group.append(heading, grid);
      modeList.append(group);
    }
  }
  if (modeCurrent) modeCurrent.textContent = `Current mode · ${LOOKS[currentMode][1]}`;
}
modeDialog?.addEventListener("click", event => {
  if (event.target === modeDialog) modeDialog.close();
});
document.getElementById("modes-close")?.addEventListener("click", () => modeDialog?.close());
button.addEventListener("click", () => modeDialog?.showModal());
let radiograph, temperature, studioLights;
const uniforms = {
  uFade: fade, uMode: { value: MODE.STUDIO }, uTime: { value: 0 },
  uSpeed: { value: new THREE.Vector2() }, uFlash: { value: 0 }, uMotion: { value: 0 },
  uHeat: { value: heat }, uHeatScale: { value: heatScale },
  uMap: { value: null }, uNoise: { value: null },
};

function filter({ fabric, cup, lift }, diagnostic = false) {
  return new THREE.ShaderMaterial({
    vertexShader: diagnostic ? diagnosticVertexShader : vertexShader,
    fragmentShader: diagnostic ? diagnosticFragmentShader : fragmentShader,
    defines: diagnostic ? {} : BASE_DEFINES, toneMapped: false,
    transparent: false, opacity: 1, depthWrite: true, depthTest: true, blending: THREE.NormalBlending,
    uniforms: { ...uniforms, uCloth: { value: fabric }, uCup: { value: cup }, uLift: { value: lift } },
  });
}

function clearParts() {
  for (const part of parts) {
    part.mesh.geometry = part.geometry;
    part.mesh.material = part.studio;
    part.mesh.castShadow = part.mesh.receiveShadow = true;
    part.filter?.dispose();
    part.diagnostic?.dispose();
  }
  parts.length = 0;
}

export function resetModel() {
  clearParts();
  show(MODE.STUDIO);
}

export function enableLooks(model) {
  // Rebind the currently selected look to the new GLB without forcing a detour through
  // Studio. Model switches and 18+ detail toggles therefore preserve the user's mode.
  clearParts();
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    parts.push({ mesh, surface: surface(mesh), geometry: mesh.geometry, studio: mesh.material });
  });
  button.disabled = false;
  show(currentMode);
}

function show(mode) {
  const requestedMode = THREE.MathUtils.clamp(Math.round(mode), 0, LOOKS.length - 1);
  if ((requestedMode >= 17 && diagnosticShaderFailed) ||
      (requestedMode > 0 && requestedMode < 17 && legacyShaderFailed)) {
    const hint = document.getElementById("hint");
    if (hint) {
      hint.textContent = "That shader family failed to compile on this graphics device. Studio remains available; see the browser console for the compiler log.";
      hint.style.opacity = 1;
    }
    return;
  }
  const previousMode = currentMode;
  currentMode = requestedMode;
  mode = currentMode;
  const [, name, glow] = LOOKS[mode];
  if (previousMode !== currentMode) recordModeChange(name);
  const studio = mode === MODE.STUDIO;
  ornaments.visible = studio;
  if (studio && ornaments.parent) swingBell(0);
  uniforms.uMode.value = mode;
  uniforms.uFlash.value = 0;
  uniforms.uMotion.value = 0;
  uniforms.uSpeed.value.set(0, 0);
  const thermal = mode === MODE.THERMAL;
  thermalCamera(thermal);
  enableHeat(thermal || mode === MODE.TOUCH, thermal);
  if (!studio) uniforms.uNoise.value = noiseMap();
  if (thermal || mode === MODE.XRAY) {
    uniforms.uMap.value = thermal ? (temperature ??= warmth()) : (radiograph ??= film());
  } else if (mode === MODE.METAL || mode === MODE.BUBBLE || mode === MODE.JELLY) {
    uniforms.uMap.value = studioLights ??= studioMap();
  }
  for (const part of parts) {
    const { mesh, geometry } = part;
    // Separate triangle corners only when the mesh viewer needs barycentric coordinates.
    if (mode === MODE.MESH) mesh.geometry = part.triangles ??= geometry.toNonIndexed();
    else if (mode === MODE.STRESS) mesh.geometry = part.strain ??= strainGeometry(geometry);
    else mesh.geometry = geometry;
    mesh.material = studio ? part.studio : mode >= 17
      ? (part.diagnostic ??= filter(part.surface, true))
      : (part.filter ??= filter(part.surface));
    mesh.castShadow = mesh.receiveShadow = studio;
  }
  document.body.style.setProperty("--glow", glow);
  document.body.classList.toggle("filtered", !studio);
  button.querySelector("span").textContent = name;
  button.title = `Choose a visual mode · ${LOOKS.length} available · Current: ${name}`;
  button.setAttribute("aria-label", `Open visual mode library. Current mode: ${name}`);
  renderModeSelector();
}

// A shader compile failure is isolated to its shader family. Recovery runs after the
// current renderer call, releases the failed cached program, and keeps the model visible.
document.addEventListener("booblab:mode-shader-error", () => {
  if (currentMode === MODE.STUDIO) return;
  const failedMode = currentMode;
  const diagnostic = failedMode >= 17;
  if (diagnostic) diagnosticShaderFailed = true;
  else legacyShaderFailed = true;

  queueMicrotask(() => {
    for (const part of parts) {
      part.mesh.geometry = part.geometry;
      part.mesh.material = part.studio;
      part.mesh.castShadow = part.mesh.receiveShadow = true;
      if (diagnostic) {
        part.diagnostic?.dispose();
        part.diagnostic = null;
      } else {
        part.filter?.dispose();
        part.filter = null;
      }
    }
    currentMode = MODE.STUDIO;
    uniforms.uMode.value = MODE.STUDIO;
    uniforms.uFlash.value = 0;
    uniforms.uMotion.value = 0;
    uniforms.uSpeed.value.set(0, 0);
    ornaments.visible = true;
    thermalCamera(false);
    enableHeat(false, false);
    document.body.style.removeProperty("--glow");
    document.body.classList.remove("filtered");
    button.querySelector("span").textContent = "Studio";
    button.title = `Choose a visual mode · ${LOOKS.length} available · Current: Studio`;
    button.setAttribute("aria-label", "Open visual mode library. Current mode: Studio");
    const hint = document.getElementById("hint");
    if (hint) {
      const family = diagnostic ? "Alpha 31 diagnostic modes" : "original visual modes";
      hint.textContent = `${LOOKS[failedMode][1]} failed to compile (${family}). The failed shader cache was cleared and the original Studio materials were restored. See the browser console for the GLSL compiler log.`;
      hint.style.opacity = 1;
    }
    renderModeSelector();
  });
});

export function getActiveMode() {
  return LOOKS[uniforms.uMode.value]?.[1] ?? "Studio";
}

export function flash(hard) {
  if (uniforms.uMode.value === MODE.THERMAL) uniforms.uFlash.value = hard ? 1 : 0.76;
}

export function updateLook(dt) {
  const mode = uniforms.uMode.value;
  if (mode === MODE.STUDIO) return;
  uniforms.uTime.value += dt;
  if (mode === MODE.METAL) {
    const moving = Math.min(1, (springs[0].v.length() + springs[1].v.length()) / HOT_SPEED);
    uniforms.uMotion.value = THREE.MathUtils.damp(uniforms.uMotion.value, moving, WARM_RATE, dt);
  }
  if (mode === MODE.MOTION) {
    const speed = uniforms.uSpeed.value;
    for (let i = 0; i < springs.length; i++) {
      const current = speed.getComponent(i);
      const target = Math.min(1, springs[i].v.length() / HOT_SPEED);
      speed.setComponent(i, THREE.MathUtils.damp(current, target, target > current ? WARM_RATE : COOL_RATE, dt));
    }
  }
  if (mode === MODE.THERMAL) {
    uniforms.uFlash.value *= Math.exp(-FLASH_RATE * dt);
    const speed = uniforms.uSpeed.value;
    for (let i = 0; i < springs.length; i++) {
      const current = speed.getComponent(i), target = Math.min(1, springs[i].v.length() / HOT_SPEED);
      speed.setComponent(i, THREE.MathUtils.damp(current, target, target > current ? WARM_RATE : COOL_RATE, dt));
    }
  }
  updateHeat(dt, parts);
}
