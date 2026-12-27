// Local, version-stable session analytics for BoobLab.
// This module deliberately has no network access: session records stay in browser storage.
const STORAGE_KEY = "booblab.analytics.v1";
const TAB_KEY = "booblab.analytics.tab.v1";
const SCHEMA = 1;
const MAX_SESSIONS = 60;
const MAX_BUCKETS = 60;
const RESUME_WINDOW_MS = 8 * 60 * 60 * 1000;
const SAVE_EVERY_MS = 2000;

const blankStats = () => ({
  durationMs: 0, interactions: 0, dragGestures: 0, pointerTravelPx: 0, maxDragPx: 0, dragTimeMs: 0,
  boinks: 0, hardBoinks: 0, gentleBoinks: 0, touchBoinks: 0, jiggles: 0, collisionEvents: 0,
  impactSpeedSum: 0, impactSpeedCount: 0, peakImpactSpeed: 0,
  jiggleSpeedSum: 0, jiggleSpeedCount: 0, peakJiggleSpeed: 0,
  sensorRawEvents: 0, sensorValidEvents: 0, sensorActiveSeconds: 0,
  modelSwitches: 0, modeSwitches: 0, wardrobeChanges: 0, shapeChanges: 0, themeChanges: 0,
  appearanceChanges: 0, adultModeChanges: 0, zoomAdjustments: 0,
  physicsSteps: 0, droppedSimulationSeconds: 0, activeMotionSeconds: 0,
  oscillationEvents: 0, motionEnergy: 0, peakDisplacementPct: 0, peakSpringSpeed: 0, peakCompressionPct: 0,
  frameCount: 0, frameTimeTotalMs: 0, frameTimeMaxMs: 0, slowFrames: 0, stutterFrames: 0,
  fpsSum: 0, fpsSamples: 0, minFps: null, maxFps: 0, latestFps: 0,
  renderSamples: 0, drawCallsSum: 0, peakDrawCalls: 0, trianglesSum: 0, peakTriangles: 0,
  geometryPeak: 0, texturePeak: 0, programPeak: 0,
  contextLosses: 0, qualityTransitions: 0,
  modelUsage: {}, modeUsage: {}, modelTimeMs: {}, modeTimeMs: {},
});

function normaliseStats(value) {
  return { ...blankStats(), ...(value && typeof value === "object" ? value : {}),
    modelUsage: { ...(value?.modelUsage ?? {}) }, modeUsage: { ...(value?.modeUsage ?? {}) },
    modelTimeMs: { ...(value?.modelTimeMs ?? {}) }, modeTimeMs: { ...(value?.modeTimeMs ?? {}) } };
}
function blankStore() {
  return { schema: SCHEMA, sessions: [], lifetimeSessions: 0, lifetime: blankStats() };
}
function parseStore(raw) {
  try {
    const value = JSON.parse(raw || "null");
    if (!value || value.schema !== SCHEMA || !Array.isArray(value.sessions)) return blankStore();
    return {
      schema: SCHEMA,
      sessions: value.sessions.filter(item => item && typeof item.id === "string").map(item => ({
        ...item, stats: normaliseStats(item.stats), timeline: Array.isArray(item.timeline) ? item.timeline.slice(-MAX_BUCKETS) : [],
      })),
      lifetimeSessions: Math.max(0, Number(value.lifetimeSessions) || 0),
      lifetime: normaliseStats(value.lifetime),
    };
  } catch {
    return blankStore();
  }
}
function chooseStorage() {
  try {
    const storage = window.localStorage;
    const test = STORAGE_KEY + ".test";
    storage.setItem(test, "1");
    storage.removeItem(test);
    return { storage, mode: "Persistent local storage" };
  } catch { /* Try tab storage next. */ }
  try {
    const storage = window.sessionStorage;
    const test = STORAGE_KEY + ".test";
    storage.setItem(test, "1");
    storage.removeItem(test);
    return { storage, mode: "Tab-only storage (browser blocked persistent storage)" };
  } catch { /* In-memory fallback still lets the app run. */ }
  return { storage: null, mode: "Memory only (browser blocked storage)" };
}
const selectedStorage = chooseStorage();
const storage = selectedStorage.storage;
let storageMode = selectedStorage.mode;
let store = parseStore(storage?.getItem(STORAGE_KEY));
let session;
let lastTick = Date.now();
let lastPhysics = null;
let lastQuality = null;
let dirty = false;

let currentModel = "Not loaded";
let currentMode = null;
const liveEnvironment = { quality: null, width: 0, height: 0, pixelRatio: 1, drawCalls: 0, triangles: 0 };

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 11);
}
function readTabId() {
  try { return window.sessionStorage.getItem(TAB_KEY); } catch { return null; }
}
function writeTabId(id) {
  try { window.sessionStorage.setItem(TAB_KEY, id); } catch { /* Current session remains in memory. */ }
}
function makeSession(id = makeId()) {
  const now = new Date().toISOString();
  return {
    id, startedAt: now, updatedAt: now, lastSeenAt: now, endedAt: null,
    model: currentModel, mode: currentMode, stats: blankStats(), timeline: [],
  };
}

const savedTabId = readTabId();
if (savedTabId) {
  session = store.sessions.find(item => item.id === savedTabId) ?? null;
  if (session && Date.now() - Date.parse(session.lastSeenAt || session.updatedAt || session.startedAt) <= RESUME_WINDOW_MS) {
    // Same browser tab after a hard refresh/update: resume, do not discard or duplicate its session.
    session.endedAt = null;
  } else {
    if (session && !session.endedAt) session.endedAt = session.lastSeenAt || new Date().toISOString();
    session = null;
  }
}
if (!session) {
  session = makeSession();
  store.sessions.unshift(session);
  store.lifetimeSessions++;
  writeTabId(session.id);
}
session.stats = normaliseStats(session.stats);
session.timeline = Array.isArray(session.timeline) ? session.timeline.slice(-MAX_BUCKETS) : [];
session.model = session.model || currentModel;
session.mode = session.mode || currentMode;
lastTick = Date.now();

function persist() {
  if (!dirty) return;
  const now = new Date().toISOString();
  session.updatedAt = now;
  session.lastSeenAt = now;
  const index = store.sessions.findIndex(item => item.id === session.id);
  if (index >= 0) store.sessions[index] = session;
  else store.sessions.unshift(session);
  store.sessions.sort((a, b) => Date.parse(b.updatedAt || b.startedAt) - Date.parse(a.updatedAt || a.startedAt));
  store.sessions = store.sessions.slice(0, MAX_SESSIONS);
  if (!storage) { dirty = false; return; }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
    dirty = false;
  } catch {
    // If persistent storage fills up, retain a smaller history before falling back to tab storage.
    try {
      store.sessions = store.sessions.slice(0, 20).map(item => ({ ...item, timeline: item.timeline.slice(-30) }));
      storage.setItem(STORAGE_KEY, JSON.stringify(store));
      dirty = false;
    } catch {
      storageMode = "Memory only (browser storage is unavailable or full)";
    }
  }
}
function markDirty() {
  dirty = true;
}
function add(key, amount = 1) {
  if (!Number.isFinite(amount) || amount === 0) return;
  session.stats[key] = (Number(session.stats[key]) || 0) + amount;
  store.lifetime[key] = (Number(store.lifetime[key]) || 0) + amount;
  markDirty();
}
function peak(key, value) {
  if (!Number.isFinite(value)) return;
  session.stats[key] = Math.max(Number(session.stats[key]) || 0, value);
  store.lifetime[key] = Math.max(Number(store.lifetime[key]) || 0, value);
  markDirty();
}
function updateMap(key, name, amount = 1) {
  const label = String(name || "Unknown").slice(0, 80);
  session.stats[key][label] = (Number(session.stats[key][label]) || 0) + amount;
  store.lifetime[key][label] = (Number(store.lifetime[key][label]) || 0) + amount;
  markDirty();
}
function bucket() {
  const minute = Math.floor(Date.now() / 60000) * 60000;
  let item = session.timeline[session.timeline.length - 1];
  if (!item || item.minute !== minute) {
    item = { minute, drags: 0, boinks: 0, jiggles: 0, motionPeak: 0, fpsSum: 0, fpsSamples: 0 };
    session.timeline.push(item);
    if (session.timeline.length > MAX_BUCKETS) session.timeline.splice(0, session.timeline.length - MAX_BUCKETS);
  }
  return item;
}
function eventBucket(key, amount = 1) {
  const item = bucket();
  item[key] = (Number(item[key]) || 0) + amount;
}
function durationLabel(ms) {
  const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const hours = Math.floor(total / 3600), minutes = Math.floor((total % 3600) / 60), seconds = total % 60;
  return hours ? hours + "h " + String(minutes).padStart(2, "0") + "m" : minutes + "m " + String(seconds).padStart(2, "0") + "s";
}
function number(value, digits = 0) {
  return Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-US", { maximumFractionDigits: digits }) : "—";
}
function average(sum, count, digits = 1) {
  return count > 0 ? number(sum / count, digits) : "—";
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
function tick() {
  const now = Date.now();
  const elapsed = Math.max(0, Math.min(5000, now - lastTick));
  if (document.visibilityState === "visible") {
    add("durationMs", elapsed);
    const modeMap = currentMode || session.mode || "Studio";
    const modelMap = currentModel || session.model || "Not loaded";
    updateMap("modeTimeMs", modeMap, elapsed);
    updateMap("modelTimeMs", modelMap, elapsed);
    session.mode = modeMap;
    session.model = modelMap;
  }
  lastTick = now;
  session.lastSeenAt = new Date(now).toISOString();
}
function snapshot() {
  const current = session.stats;
  const stats = { ...current, durationMs: current.durationMs +
    (document.visibilityState === "visible" ? Math.max(0, Math.min(5000, Date.now() - lastTick)) : 0) };
  return {
    schema: SCHEMA, storageMode, session: { ...session, stats }, lifetime: store.lifetime,
    lifetimeSessions: store.lifetimeSessions, history: store.sessions.slice(),
    environment: { ...liveEnvironment, model: currentModel, mode: currentMode },
  };
}
function redrawIfOpen() {
  const dialog = document.getElementById("stats-card");
  if (dialog?.open) renderPanel();
}

export function recordBoink(hard, touch, speed) {
  add("boinks"); add("collisionEvents"); add("interactions");
  add(hard ? "hardBoinks" : "gentleBoinks");
  if (touch) add("touchBoinks");
  if (Number.isFinite(speed)) {
    add("impactSpeedSum", speed); add("impactSpeedCount");
    peak("peakImpactSpeed", speed);
  }
  eventBucket("boinks");
}
export function recordJiggle(speed) {
  add("jiggles"); add("interactions");
  if (Number.isFinite(speed)) {
    add("jiggleSpeedSum", speed); add("jiggleSpeedCount");
    peak("peakJiggleSpeed", speed);
  }
  eventBucket("jiggles");
}
export function recordDragStart() {
  add("dragGestures"); add("interactions");
  eventBucket("drags");
}
export function recordDragMove(distancePx) {
  if (!Number.isFinite(distancePx) || distancePx <= 0) return;
  add("pointerTravelPx", distancePx);
}
export function recordDragEnd(durationMs, distancePx) {
  if (Number.isFinite(durationMs) && durationMs > 0) add("dragTimeMs", durationMs);
  if (Number.isFinite(distancePx)) peak("maxDragPx", distancePx);
}
export function recordSensorSample(valid) {
  add("sensorRawEvents");
  if (valid) add("sensorValidEvents");
}
export function recordModelChange(id, name) {
  const next = String(name || id || "Unknown");
  if (currentModel === next) return;
  if (currentModel !== "Not loaded") add("modelSwitches");
  currentModel = next;
  session.model = next;
  updateMap("modelUsage", next);
}
export function recordModeChange(name) {
  const next = String(name || "Studio");
  if (currentMode === next) return;
  if (currentMode !== null) add("modeSwitches");
  currentMode = next;
  session.mode = next;
  updateMap("modeUsage", next);
}
export function recordWardrobeChange() { add("wardrobeChanges"); }
export function recordShapeChange() { add("shapeChanges"); }
export function recordThemeChange() { add("themeChanges"); }
export function recordAppearanceChange() { add("appearanceChanges"); }
export function recordAdultModeChange() { add("adultModeChanges"); }
export function recordZoomAdjustment() { add("zoomAdjustments"); }
export function recordContextLoss() { add("contextLosses"); }

export function recordRenderFrame(frameTimeMs) {
  if (!Number.isFinite(frameTimeMs) || frameTimeMs < 0) return;
  add("frameCount");
  add("frameTimeTotalMs", frameTimeMs);
  peak("frameTimeMaxMs", frameTimeMs);
  if (frameTimeMs > 25) add("slowFrames");
  if (frameTimeMs > 50) add("stutterFrames");
}
export function recordPhysicsSample(diagnostic) {
  if (!diagnostic || typeof diagnostic !== "object") return;
  if (lastPhysics) {
    const steps = Math.max(0, Number(diagnostic.totalSteps) - lastPhysics.totalSteps);
    const dropped = Math.max(0, Number(diagnostic.droppedTime) - lastPhysics.droppedTime);
    const active = Math.max(0, Number(diagnostic.activeMotionSeconds) - lastPhysics.activeMotionSeconds);
    const cycles = Math.max(0, Number(diagnostic.oscillationCycles) - lastPhysics.oscillationCycles);
    const energy = Math.max(0, Number(diagnostic.motionEnergy) - lastPhysics.motionEnergy);
    add("physicsSteps", steps);
    add("droppedSimulationSeconds", dropped);
    add("activeMotionSeconds", active);
    add("oscillationEvents", cycles);
    add("motionEnergy", energy);
  }
  const limit = Number(diagnostic.maximumTravel) || 0.0455;
  peak("peakDisplacementPct", Math.max(0, Number(diagnostic.peakTravel) || 0) / limit * 100);
  peak("peakSpringSpeed", Number(diagnostic.peakSpeed) || 0);
  peak("peakCompressionPct", Math.max(0, Number(diagnostic.peakCompression) || 0) * 100);
  const activeDelta = lastPhysics ? Math.max(0, Number(diagnostic.activeMotionSeconds) - lastPhysics.activeMotionSeconds) : 0;
  if (activeDelta > 0 && Number(diagnostic.driveMagnitude) > 1.25) add("sensorActiveSeconds", activeDelta);
  const item = bucket();
  item.motionPeak = Math.max(item.motionPeak || 0, Number(diagnostic.currentTravel) / limit * 100 || 0);
  lastPhysics = {
    totalSteps: Number(diagnostic.totalSteps) || 0,
    droppedTime: Number(diagnostic.droppedTime) || 0,
    activeMotionSeconds: Number(diagnostic.activeMotionSeconds) || 0,
    oscillationCycles: Number(diagnostic.oscillationCycles) || 0,
    motionEnergy: Number(diagnostic.motionEnergy) || 0,
  };
}
export function recordPerformanceSample(sample = {}) {
  const fps = Number(sample.fps) || 0;
  if (fps > 0) {
    add("fpsSum", fps); add("fpsSamples");
    if (session.stats.minFps === null) session.stats.minFps = fps;
    else session.stats.minFps = Math.min(session.stats.minFps, fps);
    store.lifetime.minFps = store.lifetime.minFps === null ? fps : Math.min(store.lifetime.minFps, fps);
    peak("maxFps", fps);
    session.stats.latestFps = fps;
    bucket().fpsSum += fps;
    bucket().fpsSamples++;
  }
  add("renderSamples");
  const calls = Math.max(0, Number(sample.drawCalls) || 0);
  const triangles = Math.max(0, Number(sample.triangles) || 0);
  add("drawCallsSum", calls); peak("peakDrawCalls", calls);
  add("trianglesSum", triangles); peak("peakTriangles", triangles);
  peak("geometryPeak", Number(sample.geometries) || 0);
  peak("texturePeak", Number(sample.textures) || 0);
  peak("programPeak", Number(sample.programs) || 0);
  liveEnvironment.quality = sample.quality ?? liveEnvironment.quality;
  liveEnvironment.width = Number(sample.width) || liveEnvironment.width;
  liveEnvironment.height = Number(sample.height) || liveEnvironment.height;
  liveEnvironment.pixelRatio = Number(sample.pixelRatio) || liveEnvironment.pixelRatio;
  liveEnvironment.drawCalls = calls;
  liveEnvironment.triangles = triangles;
  if (lastQuality !== null && sample.quality !== lastQuality) add("qualityTransitions");
  if (sample.quality !== undefined) lastQuality = sample.quality;
}
function newSession() {
  const now = new Date().toISOString();
  session = {
    id: makeId(), startedAt: now, updatedAt: now, lastSeenAt: now, endedAt: null,
    model: currentModel, mode: currentMode, stats: blankStats(), timeline: [],
  };
  store.sessions.unshift(session);
  store.lifetimeSessions++;
  store.sessions = store.sessions.slice(0, MAX_SESSIONS);
  writeTabId(session.id);
  lastTick = Date.now();
  lastPhysics = null;
  markDirty();
  persist();
  return session;
}
export function resetCurrentSession() {
  session.endedAt = new Date().toISOString();
  markDirty(); persist();
  newSession();
  redrawIfOpen();
}
export function clearHistory() {
  store.sessions = [session];
  markDirty(); persist();
  redrawIfOpen();
}
export function deleteHistorySession(id) {
  if (id === session.id) return false;
  store.sessions = store.sessions.filter(item => item.id !== id);
  markDirty(); persist();
  redrawIfOpen();
  return true;
}
export function clearAllAnalytics() {
  store.sessions = [];
  store.lifetimeSessions = 0;
  store.lifetime = blankStats();
  session = null;
  newSession();
  redrawIfOpen();
}
export function exportAnalyticsJSON() {
  downloadFile("booblab-analytics-" + new Date().toISOString().slice(0, 10) + ".json",
    JSON.stringify({ exportedAt: new Date().toISOString(), app: "BoobLab", schema: SCHEMA,
      storage: storageMode, lifetimeSessions: store.lifetimeSessions, lifetime: store.lifetime,
      sessions: store.sessions }, null, 2), "application/json");
}
function csvCell(value) {
  const text = String(value ?? "");
  return '"' + text.replace(/"/g, '""') + '"';
}
export function exportAnalyticsCSV() {
  const columns = [
    "sessionId","startedAt","endedAt","durationSeconds","interactions","dragGestures","pointerTravelPx",
    "boinks","hardBoinks","gentleBoinks","touchBoinks","jiggles","averageImpactSpeed","peakImpactSpeed",
    "averageJiggleSpeed","peakJiggleSpeed","peakDisplacementPct","peakSpringSpeed","peakCompressionPct",
    "activeMotionSeconds","oscillationEvents","physicsSteps","droppedSimulationSeconds","averageFPS","minimumFPS",
    "maximumFPS","averageFrameTimeMs","slowFrames","stutterFrames","averageDrawCalls","peakDrawCalls",
    "averageTriangles","peakTriangles","sensorRawEvents","sensorValidEvents","sensorActiveSeconds",
    "modelSwitches","modeSwitches","wardrobeChanges","shapeChanges","themeChanges","appearanceChanges","adultModeChanges","zoomAdjustments","contextLosses","lastModel","lastMode"
  ];
  const rows = store.sessions.map(item => {
    const s = item.stats, avg = (sum,count) => count ? sum / count : "";
    return [
      item.id,item.startedAt,item.endedAt,Math.round((s.durationMs || 0)/1000),s.interactions,s.dragGestures,
      Math.round(s.pointerTravelPx),s.boinks,s.hardBoinks,s.gentleBoinks,s.touchBoinks,s.jiggles,
      avg(s.impactSpeedSum,s.impactSpeedCount),s.peakImpactSpeed,avg(s.jiggleSpeedSum,s.jiggleSpeedCount),
      s.peakJiggleSpeed,s.peakDisplacementPct,s.peakSpringSpeed,s.peakCompressionPct,s.activeMotionSeconds,
      s.oscillationEvents,s.physicsSteps,s.droppedSimulationSeconds,avg(s.fpsSum,s.fpsSamples),s.minFps,s.maxFps,
      avg(s.frameTimeTotalMs,s.frameCount),s.slowFrames,s.stutterFrames,avg(s.drawCallsSum,s.renderSamples),
      s.peakDrawCalls,avg(s.trianglesSum,s.renderSamples),s.peakTriangles,s.sensorRawEvents,s.sensorValidEvents,
      s.sensorActiveSeconds,s.modelSwitches,s.modeSwitches,s.wardrobeChanges,s.shapeChanges,s.themeChanges,s.appearanceChanges,
      s.adultModeChanges,s.zoomAdjustments,s.contextLosses,item.model,item.mode
    ];
  });
  const csv = [columns, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n");
  downloadFile("booblab-session-history-" + new Date().toISOString().slice(0, 10) + ".csv", csv, "text/csv;charset=utf-8");
}
function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.hidden = true;
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function metric(title, value, note = "") {
  return '<div class="stats-metric"><span>' + escapeHTML(title) + '</span><strong>' + escapeHTML(value) +
    '</strong>' + (note ? '<small>' + escapeHTML(note) + '</small>' : "") + '</div>';
}
function drawChart(canvas, timeline, kind) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
  const width = Math.max(280, Math.floor(rect.width || 640)), height = 150;
  canvas.width = Math.floor(width * ratio); canvas.height = Math.floor(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#b9aec6"; ctx.font = "12px system-ui";
  if (!timeline.length) { ctx.fillText("Activity will appear here as you use the simulator.", 10, 24); return; }
  const left = 28, right = width - 12, top = 12, bottom = height - 24, plotW = right - left, plotH = bottom - top;
  ctx.strokeStyle = "#ffffff22"; ctx.lineWidth = 1;
  for (let n = 0; n < 4; n++) {
    const y = top + plotH * n / 3;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }
  const points = timeline.slice(-50), maxValue = Math.max(1, ...points.map(item =>
    kind === "performance" ? (item.fpsSamples ? item.fpsSum / item.fpsSamples : 0) :
      item.drags + item.boinks + item.jiggles));
  const step = plotW / Math.max(1, points.length);
  const values = points.map(item => kind === "performance"
    ? (item.fpsSamples ? item.fpsSum / item.fpsSamples : 0)
    : item.drags + item.boinks + item.jiggles);
  ctx.strokeStyle = kind === "performance" ? "#83c7ed" : "#e8a7bd";
  ctx.fillStyle = kind === "performance" ? "#83c7ed22" : "#e8a7bd22";
  ctx.lineWidth = 2; ctx.beginPath();
  values.forEach((value, i) => {
    const x = left + step * (i + 0.5), y = bottom - (value / maxValue) * plotH;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  values.forEach((value, i) => {
    const bar = kind === "performance" ? 3 : Math.max(2, step * 0.42);
    const x = left + step * (i + 0.5), y = bottom - (value / maxValue) * plotH;
    ctx.fillRect(x - bar / 2, y, bar, Math.max(1, bottom - y));
  });
  ctx.fillStyle = "#b9aec6"; ctx.textAlign = "left";
  ctx.fillText(kind === "performance" ? "FPS" : "Events / minute", 8, 11);
  ctx.textAlign = "right"; ctx.fillText(number(maxValue, 0), right, top + 10);
}
function renderPanel() {
  const dialog = document.getElementById("stats-card");
  if (!dialog?.open) return;
  const data = snapshot(), s = data.session.stats, life = data.lifetime;
  const avgFps = average(s.fpsSum, s.fpsSamples, 1);
  const avgFrame = average(s.frameTimeTotalMs, s.frameCount, 2);
  const avgDraw = average(s.drawCallsSum, s.renderSamples, 1);
  const avgTriangles = average(s.trianglesSum, s.renderSamples, 0);
  const active = durationLabel(s.durationMs);
  const set = (id, html) => { const node = document.getElementById(id); if (node) node.innerHTML = html; };
  set("stats-status", escapeHTML(data.storageMode) + " · Session resumes after hard refreshes on this tab · Last saved " +
    escapeHTML(new Date(data.session.updatedAt).toLocaleTimeString()));
  set("stats-session-metrics", [
    metric("Session duration", active, "Foreground time"),
    metric("Interactions", number(s.interactions), "Drag gestures + impact/motion events"),
    metric("Drag gestures", number(s.dragGestures), number(s.pointerTravelPx, 0) + " CSS px travelled"),
    metric("Boinks", number(s.boinks), number(s.hardBoinks) + " hard · " + number(s.gentleBoinks) + " gentle"),
    metric("Jiggles", number(s.jiggles), number(s.touchBoinks) + " touch-driven boinks"),
    metric("Peak displacement", number(s.peakDisplacementPct, 1) + "%", "Of the solver's allowed travel"),
    metric("Peak spring speed", number(s.peakSpringSpeed, 3), "Simulation units / second"),
    metric("Active motion", durationLabel(s.activeMotionSeconds * 1000), "Physics-simulated motion"),
    metric("Average impact speed", average(s.impactSpeedSum, s.impactSpeedCount, 3), "Simulation units / second"),
    metric("Average jiggle speed", average(s.jiggleSpeedSum, s.jiggleSpeedCount, 3), "Detected motion cycles"),
  ].join(""));
  set("stats-performance-metrics", [
    metric("Average FPS", avgFps), metric("Minimum FPS", s.minFps === null ? "—" : number(s.minFps)),
    metric("Peak FPS", number(s.maxFps)), metric("Average frame time", avgFrame === "—" ? "—" : avgFrame + " ms"),
    metric("Slow frames", number(s.slowFrames), "Over 25 ms"), metric("Frame spikes", number(s.stutterFrames), "Over 50 ms"),
    metric("Draw calls / frame", avgDraw), metric("Peak draw calls", number(s.peakDrawCalls)),
    metric("Triangles / frame", avgTriangles), metric("Peak triangles", number(s.peakTriangles)),
    metric("Canvas", data.environment.width + " × " + data.environment.height, "Drawing-buffer pixels"),
    metric("Device pixel ratio", number(data.environment.pixelRatio, 2), "Active render scale"),
    metric("WebGL geometries", number(s.geometryPeak)), metric("WebGL textures", number(s.texturePeak)),
    metric("Dropped simulation time", number(s.droppedSimulationSeconds, 3) + " s"),
    metric("Physics solver steps", number(s.physicsSteps), "Fixed 240 Hz solver"),
  ].join(""));
  set("stats-activity-metrics", [
    metric("Raw sensor events", number(s.sensorRawEvents)),
    metric("Valid sensor events", number(s.sensorValidEvents)),
    metric("Sensor-driven motion", durationLabel(s.sensorActiveSeconds * 1000)),
    metric("Oscillation events", number(s.oscillationEvents)),
    metric("Peak contact compression", number(s.peakCompressionPct, 1) + "%"),
    metric("Context losses", number(s.contextLosses)),
    metric("Model switches", number(s.modelSwitches)),
    metric("Visual-mode switches", number(s.modeSwitches)),
    metric("Wardrobe changes", number(s.wardrobeChanges)),
    metric("Shape changes", number(s.shapeChanges)),
    metric("Complexion changes", number(s.appearanceChanges)),
    metric("Theme changes", number(s.themeChanges)),
    metric("Adult detail toggles", number(s.adultModeChanges)),
    metric("Zoom adjustments", number(s.zoomAdjustments)),
    metric("Quality transitions", number(s.qualityTransitions)),
  ].join(""));
  set("stats-lifetime-metrics", [
    metric("Recorded sessions", number(data.lifetimeSessions)),
    metric("Lifetime interactions", number(life.interactions)),
    metric("Lifetime boinks", number(life.boinks)),
    metric("Lifetime jiggles", number(life.jiggles)),
    metric("Lifetime active time", durationLabel(life.durationMs)),
    metric("Lifetime drag distance", number(life.pointerTravelPx, 0) + " px"),
  ].join(""));
  const usage = (title, map) => {
    const entries = Object.entries(map || {}).sort((a,b) => b[1]-a[1]).slice(0,8);
    return '<div class="stats-usage"><h3>' + escapeHTML(title) + '</h3>' +
      (entries.length ? entries.map(([name,count]) => '<div><span>' + escapeHTML(name) + '</span><b>' + number(count) + '</b></div>').join("") :
        '<p>No selections recorded yet.</p>') + '</div>';
  };
  set("stats-usage", usage("Models used",s.modelUsage) + usage("Visual modes used",s.modeUsage));
  drawChart(document.getElementById("stats-activity-chart"), s.timeline, "activity");
  drawChart(document.getElementById("stats-performance-chart"), s.timeline, "performance");
  const history = data.history.slice(0,12);
  set("stats-history-list", history.map(item => {
    const a = item.stats, isCurrent = item.id === data.session.id;
    const date = new Date(item.startedAt).toLocaleString();
    return '<div class="stats-history-row"><div><strong>' + escapeHTML(date) + (isCurrent ? ' <em>Current</em>' : '') +
      '</strong><small>' + durationLabel(a.durationMs) + ' · ' + number(a.boinks) + ' boinks · ' +
      number(a.jiggles) + ' jiggles · Avg ' + average(a.fpsSum,a.fpsSamples,0) + ' FPS</small></div>' +
      (isCurrent ? '' : '<button class="chip" type="button" data-delete-session="' + escapeHTML(item.id) + '">Delete</button>') +
      '</div>';
  }).join("") || '<p>No sessions have been recorded yet.</p>');
}
export function mountStatsPanel(getEnvironment = () => ({})) {
  const dialog = document.getElementById("stats-card");
  const open = document.getElementById("stats-open");
  const close = document.getElementById("stats-close");
  if (!dialog || !open || !close) return;
  open.addEventListener("click", () => {
    dialog.showModal();
    const environment = getEnvironment() || {};
    liveEnvironment.model = environment.model || currentModel;
    liveEnvironment.mode = environment.mode || currentMode;
    liveEnvironment.quality = environment.quality ?? liveEnvironment.quality;
    liveEnvironment.width = environment.width || liveEnvironment.width;
    liveEnvironment.height = environment.height || liveEnvironment.height;
    liveEnvironment.pixelRatio = environment.pixelRatio || liveEnvironment.pixelRatio;
    renderPanel();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  document.getElementById("stats-export-json")?.addEventListener("click", exportAnalyticsJSON);
  document.getElementById("stats-export-csv")?.addEventListener("click", exportAnalyticsCSV);
  document.getElementById("stats-reset-session")?.addEventListener("click", () => {
    if (confirm("Start a new session? The current session will be saved in history.")) resetCurrentSession();
  });
  document.getElementById("stats-clear-history")?.addEventListener("click", () => {
    if (confirm("Clear the saved session history? Lifetime totals and the current session will remain.")) clearHistory();
  });
  document.getElementById("stats-clear-all")?.addEventListener("click", () => {
    if (confirm("Delete all local analytics, lifetime totals and session history? This cannot be undone.")) clearAllAnalytics();
  });
  document.getElementById("stats-history-list")?.addEventListener("click", event => {
    const button = event.target.closest?.("[data-delete-session]");
    if (button && confirm("Delete this session from history? Lifetime totals will remain unchanged.")) {
      deleteHistorySession(button.dataset.deleteSession);
    }
  });
  setInterval(() => { if (dialog.open) renderPanel(); }, 1000);
  addEventListener("pagehide", () => { tick(); session.endedAt = new Date().toISOString(); markDirty(); persist(); });
  addEventListener("pageshow", () => { session.endedAt = null; lastTick = Date.now(); markDirty(); persist(); });
  document.addEventListener("visibilitychange", () => {
    tick(); persist(); lastTick = Date.now();
    if (dialog.open) renderPanel();
  });
  addEventListener("resize", () => { if (dialog.open) renderPanel(); });
  tick(); persist();
}

setInterval(() => { tick(); persist(); }, SAVE_EVERY_MS);
