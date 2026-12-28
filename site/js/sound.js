import { createVoiceClipSequencer } from "./voice-sequencer.js?v=1";

const TAU = Math.PI * 2;
const STORAGE_KEY = "booblab.sound.v1";
const SOUND_GAP = {
  contact: 0.18,
  movement: 0.72,
  friction: 0.54,
  bell: 0.36
};
const VOICE_IDLE_RELEASE_MS = 620;
const VOICE_RELEASE_SECONDS = 0.18;
// Voice-on gently lowers background Foley; active voice playback ducks it further, then restores it smoothly.
const VOICE_FOLEY_ENABLED_GAIN = 0.52;
const VOICE_FOLEY_ACTIVE_GAIN = 0.42;
const MIX_RAMP_SECONDS = 0.11;
const DEFAULTS = {
  master: 0.55,
  physics: 0.64,
  material: 0.30,
  voice: 0.32,
  voiceEnabled: false
};

const FOLEY_ASSETS = {
  movement: [
    "foley/body-hands-01.mp3",
    "foley/body-hands-02.mp3",
    "foley/body-hands-03.mp3",
    "foley/body-hands-04.mp3"
  ],
  friction: [
    "foley/hands-caress-01.mp3",
    "foley/hands-caress-02.mp3",
    "foley/hands-caress-03.mp3",
    "foley/hands-caress-04.mp3",
    "foley/hands-caress-05.mp3"
  ]
};
const VOICE_ASSETS = {
  sustained: [
    "voice/sustained/longone.mp3",
    "voice/sustained/oh-ye-1.mp3",
    "voice/sustained/oh-ye-11.mp3",
    "voice/sustained/oh-ye-11154.mp3",
    "voice/sustained/voice.mp3",
    "voice/sustained/voice-1.mp3",
    "voice/sustained/magicalmysticva-700284.mp3"
  ],
  accent: [
    "voice/accent/moaned.mp3",
    "voice/accent/oh-ye.mp3",
    "voice/accent/oh-ye-111.mp3",
    "voice/accent/oh-ye-1115.mp3",
    "voice/accent/oh-yeah.mp3",
    "voice/accent/softone.mp3",
    "voice/accent/softone-2.mp3",
    "voice/accent/voice-11.mp3"
  ]
};

const button = document.getElementById("sound");
const settingsButton = document.getElementById("sound-settings");
const dialog = document.getElementById("sound-card");
const closeButton = document.getElementById("sound-close");
const contactStatus = document.getElementById("foley-contact-status");
const movementStatus = document.getElementById("foley-movement-status");
const frictionStatus = document.getElementById("foley-friction-status");
const contactPreview = document.getElementById("foley-contact-preview");
const movementPreview = document.getElementById("foley-movement-preview");
const frictionPreview = document.getElementById("foley-friction-preview");
const sustainedStatus = document.getElementById("voice-sustain-status");
const accentStatus = document.getElementById("voice-accent-status");
const previewSustainButton = document.getElementById("voice-preview-sustain");
const previewAccentButton = document.getElementById("voice-preview-accent");
const voiceToggle = document.getElementById("voice-enabled");
const adultNote = document.getElementById("voice-adult-note");
const settings = { ...DEFAULTS, ...readSettings() };

let context = null;
let masterBus = null, physicsBus = null, materialBus = null, voiceBus = null;
let enabled = false;
let adultAccess = false;
let foleyLoadPromise = null;
let voiceLoadGeneration = 0;
let voiceLoading = false;
let voiceLoaded = false;
let foleyLoaded = false;
const sustainedVoiceBuffers = [];
const accentVoiceBuffers = [];
const foleyBuffers = { contact: [], movement: [], friction: [] };
const activeVoiceSources = new Map();
const voiceCueBuffers = [];
const voiceSequencer = createVoiceClipSequencer({ resetAfterMs: 1400, buildSteps: 5 });
let voiceIdleTimer = null;
let voicePlaybackUntil = 0;
let pendingVoiceCue = null;
const lastChoice = { contact: -1, movement: -1, friction: -1, voiceSustain: -1, voiceAccent: -1 };
let next = { contact: 0, movement: 0, friction: 0, bell: 0 };
let prepared = null;

function readSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      master: clampNumber(value.master, 0, 1, DEFAULTS.master),
      physics: clampNumber(value.physics, 0, 1, DEFAULTS.physics),
      material: clampNumber(value.material, 0, 1, DEFAULTS.material),
      voice: clampNumber(value.voice, 0, 1, DEFAULTS.voice),
      voiceEnabled: value.voiceEnabled === true
    };
  } catch {
    return {};
  }
}
function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {}
}
function audioContext() {
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    context = new Audio();
    masterBus = context.createGain();
    physicsBus = context.createGain();
    materialBus = context.createGain();
    voiceBus = context.createGain();
    physicsBus.connect(masterBus);
    materialBus.connect(masterBus);
    voiceBus.connect(masterBus);
    masterBus.connect(context.destination);
    updateAudioMix(0);
  }
  return context;
}
function setBusLevel(param, value, seconds = MIX_RAMP_SECONDS) {
  if (!context || !param) return;
  const now = context.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(value, now, Math.max(0.01, seconds / 3));
}
function updateAudioMix(seconds = MIX_RAMP_SECONDS) {
  if (!context || !masterBus) return;
  const voiceEnabled = adultAccess && settings.voiceEnabled;
  const voiceActive = activeVoiceSources.size > 0;
  const foleyReduction = (voiceEnabled ? VOICE_FOLEY_ENABLED_GAIN : 1)
    * (voiceActive ? VOICE_FOLEY_ACTIVE_GAIN : 1);
  setBusLevel(masterBus.gain, settings.master, seconds);
  setBusLevel(physicsBus.gain, settings.physics * foleyReduction, seconds);
  setBusLevel(materialBus.gain, settings.material * foleyReduction, seconds);
  setBusLevel(voiceBus.gain, settings.voice, seconds);
}
function busFor(group) {
  if (group === "voice") return voiceBus;
  if (group === "physics") return physicsBus;
  return materialBus;
}
function isAudible() {
  return enabled && context?.state === "running" && !document.hidden;
}
async function decodeBundled(path) {
  const audio = audioContext();
  if (!audio) throw new Error("Web Audio is unavailable.");
  const url = new URL("../audio/" + path, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Missing audio asset: " + path);
  return audio.decodeAudioData(await response.arrayBuffer());
}
async function loadFoleyAssets() {
  if (foleyLoaded) return;
  if (foleyLoadPromise) return foleyLoadPromise;
  foleyLoadPromise = (async () => {
    const [movement, friction] = await Promise.all([
      Promise.all(FOLEY_ASSETS.movement.map(path => decodeBundled(path).catch(() => null))),
      Promise.all(FOLEY_ASSETS.friction.map(path => decodeBundled(path).catch(() => null)))
    ]);
    foleyBuffers.movement.splice(0, foleyBuffers.movement.length, ...movement.filter(Boolean));
    foleyBuffers.friction.splice(0, foleyBuffers.friction.length, ...friction.filter(Boolean));
    if (movementStatus) movementStatus.textContent = foleyBuffers.movement.length
      ? "Bundled gentle hand-movement clips loaded: " + foleyBuffers.movement.length + " variations. Random rotation is enabled."
      : "Bundled hand-movement clips were not found. Using the built-in soft movement fallback.";
    if (frictionStatus) frictionStatus.textContent = foleyBuffers.friction.length
      ? "Bundled soft skin-friction clips loaded: " + foleyBuffers.friction.length + " variations. Random rotation is enabled."
      : "Bundled skin-friction clips were not found. Using the built-in quiet friction fallback.";
    foleyLoaded = foleyBuffers.movement.length > 0 || foleyBuffers.friction.length > 0;
    if (contactStatus) contactStatus.textContent = "Using the built-in procedural soft-contact placeholder. It remains available as a fallback.";
  })().catch(error => {
    if (movementStatus) movementStatus.textContent = "Foley loading failed; built-in soft movement remains active.";
    if (frictionStatus) frictionStatus.textContent = "Foley loading failed; built-in gentle friction remains active.";
    return error;
  }).finally(() => {
    foleyLoadPromise = null;
  });
  return foleyLoadPromise;
}
async function loadVoiceAssets() {
  if (!adultAccess || voiceLoading || voiceLoaded) return;
  const generation = ++voiceLoadGeneration;
  voiceLoading = true;
  updateVoiceControls();
  try {
    const [sustained, accents] = await Promise.all([
      Promise.all(VOICE_ASSETS.sustained.map(path => decodeBundled(path).catch(() => null))),
      Promise.all(VOICE_ASSETS.accent.map(path => decodeBundled(path).catch(() => null)))
    ]);
    if (!adultAccess || generation !== voiceLoadGeneration) return;
    sustainedVoiceBuffers.splice(0, sustainedVoiceBuffers.length, ...sustained.filter(Boolean));
    accentVoiceBuffers.splice(0, accentVoiceBuffers.length, ...accents.filter(Boolean));
    voiceCueBuffers.splice(
      0,
      voiceCueBuffers.length,
      ...sustainedVoiceBuffers,
      ...accentVoiceBuffers
    );
    voiceCueBuffers.sort((a, b) => a.duration - b.duration);
    voiceSequencer.reset();
    pendingVoiceCue = null;
    voiceLoaded = voiceCueBuffers.length > 0;
    if (sustainedStatus) sustainedStatus.textContent = voiceCueBuffers.length
      ? "Loaded " + voiceCueBuffers.length + " voice clips. Automatic cues begin with the shortest clip and progress to longer ones during a continuous jiggle sequence."
      : "No bundled voice clips were found. Check that the audio asset bundle is installed.";
    if (accentStatus) accentStatus.textContent = accentVoiceBuffers.length
      ? "Shorter source clips are available for preview. Automatic cues use the full duration-sorted voice bank."
      : "No short preview clips were found. The automatic cue bank can still use longer clips.";
  } catch {
    if (sustainedStatus) sustainedStatus.textContent = "Voice clips could not be decoded in this browser.";
    if (accentStatus) accentStatus.textContent = "Voice clips could not be decoded in this browser.";
  } finally {
    voiceLoading = false;
    updateVoiceControls();
  }
}
function sample(seconds, wave, fade = 0.012) {
  const audio = audioContext();
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / audio.sampleRate;
    data[i] = wave(t) * Math.min(1, t / 0.002, (seconds - t) / fade);
  }
  return buffer;
}
// Kept as the built-in, non-recorded fallback for cushioned contact.
function makeSoftContact() {
  let low = 0, mid = 0;
  return sample(0.24, t => {
    const white = Math.random() * 2 - 1;
    low = low * 0.94 + white * 0.06;
    mid = mid * 0.72 + white * 0.28;
    const envelope = Math.exp(-24 * t) * (1 - Math.exp(-520 * t));
    return (0.8 * low + 0.2 * mid) * envelope;
  }, 0.035);
}
// Kept as a backup when bundled movement recordings cannot be loaded.
function makeBodyMovement() {
  let low = 0, grain = 0;
  return sample(0.34, t => {
    const white = Math.random() * 2 - 1;
    low = low * 0.91 + white * 0.09;
    grain = grain * 0.58 + white * 0.42;
    const envelope = Math.exp(-7.5 * t) * Math.min(1, t / 0.012);
    return (0.82 * low + 0.18 * grain) * envelope;
  }, 0.045);
}
// Kept as a backup when bundled friction recordings cannot be loaded.
function makeSkinFriction() {
  let low = 0, high = 0;
  return sample(0.26, t => {
    const white = Math.random() * 2 - 1;
    low = low * 0.86 + white * 0.14;
    high = high * 0.42 + white * 0.58;
    const swell = Math.exp(-6.8 * t) * (0.7 + 0.3 * Math.sin(TAU * (1.3 * t + 0.18 * Math.sin(TAU * 2.4 * t))));
    return (0.58 * low + 0.42 * high) * swell * Math.min(1, t / 0.008);
  }, 0.04);
}
function makeBell() {
  return sample(0.61, t => {
    const phase = TAU * 1850 * t;
    const rim = Math.sin(phase) + 0.38 * Math.sin(phase * 1.006);
    const ping = 0.47 * Math.sin(phase * 2.65) + 0.33 * Math.sin(phase * 4.46);
    return rim * Math.exp(-8 * t) + ping * Math.exp(-20 * t)
      + 0.46 * Math.sin(phase * 1.52) * Math.exp(-13 * t);
  });
}
function buffers() {
  if (!prepared) {
    prepared = {
      contact: makeSoftContact(),
      movement: makeBodyMovement(),
      friction: makeSkinFriction(),
      bell: makeBell()
    };
  }
  return prepared;
}
function play(buffer, gain, variation = 0, group = "physics", lowpassHz = 0, maxDuration = 0, randomOffset = false, highpassHz = 0, allowVoicePreview = false) {
  if (!isAudible() || !buffer) return;
  if (group === "voice" && (!adultAccess || (!settings.voiceEnabled && !allowVoicePreview))) return;
  const audio = context;
  const source = audio.createBufferSource();
  const level = audio.createGain();
  source.buffer = buffer;
  source.playbackRate.value = 1 + (Math.random() - 0.5) * variation;
  const targetGain = Math.max(0, gain);
  const outputBus = busFor(group);
  if (!outputBus) return;
  const duration = maxDuration > 0 ? Math.min(buffer.duration, maxDuration) : buffer.duration;
  const latestStart = Math.max(0, buffer.duration - duration);
  const offset = randomOffset && latestStart > 0 ? Math.random() * latestStart : 0;
  let chain = source;
  if (highpassHz > 0) {
    const highpass = audio.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = highpassHz;
    highpass.Q.value = 0.65;
    chain.connect(highpass);
    chain = highpass;
  }
  if (lowpassHz > 0) {
    const lowpass = audio.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = lowpassHz;
    lowpass.Q.value = 0.55;
    chain.connect(lowpass);
    chain = lowpass;
  }
  chain.connect(level);
  level.connect(outputBus);
  const now = audio.currentTime + 0.008;
  const fadeIn = Math.min(0.045, duration * 0.12);
  const fadeOut = Math.min(0.12, duration * 0.22);
  level.gain.setValueAtTime(0.0001, now);
  level.gain.linearRampToValueAtTime(targetGain, now + fadeIn);
  level.gain.setValueAtTime(targetGain, now + Math.max(fadeIn, duration - fadeOut));
  level.gain.linearRampToValueAtTime(0.0001, now + duration);
  if (group === "voice") {
    activeVoiceSources.set(source, level);
    voicePlaybackUntil = Math.max(voicePlaybackUntil, now + duration);
    updateAudioMix();
  }
  source.onended = () => {
    activeVoiceSources.delete(source);
    if (group === "voice") {
      updateAudioMix();
      if (!activeVoiceSources.size && pendingVoiceCue
        && adultAccess && settings.voiceEnabled && isAudible()) {
        const queuedCue = pendingVoiceCue;
        pendingVoiceCue = null;
        startVoiceCue(queuedCue);
      }
    }
    source.disconnect();
    level.disconnect();
  };
  source.start(now, offset, duration);
}
function clearVoiceIdleTimer() {
  if (voiceIdleTimer !== null) {
    clearTimeout(voiceIdleTimer);
    voiceIdleTimer = null;
  }
}
function scheduleVoiceIdleRelease() {
  if (!adultAccess || !settings.voiceEnabled) return;
  clearVoiceIdleTimer();
  const remainingPlaybackMs = context
    ? Math.max(0, (voicePlaybackUntil - context.currentTime) * 1000)
    : 0;
  const releaseAfterMs = Math.max(VOICE_IDLE_RELEASE_MS, remainingPlaybackMs + 90);
  voiceIdleTimer = window.setTimeout(() => {
    voiceIdleTimer = null;
    pendingVoiceCue = null;
    fadeOutVoicePlayback();
  }, releaseAfterMs);
}
function fadeOutVoicePlayback(seconds = VOICE_RELEASE_SECONDS) {
  pendingVoiceCue = null;
  voicePlaybackUntil = 0;
  const audio = context;
  if (!audio || !activeVoiceSources.size) return;
  const now = audio.currentTime;
  const fade = Math.max(0.06, seconds);
  for (const [source, level] of activeVoiceSources) {
    try {
      const gain = level.gain;
      const held = Math.max(0.0001, gain.value);
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(held, now);
      gain.exponentialRampToValueAtTime(0.0001, now + fade);
      source.stop(now + fade + 0.025);
    } catch {
      try { source.stop(); } catch {}
    }
  }
}
function noteVoiceActivity() {
  if (!adultAccess || !settings.voiceEnabled) return;
  scheduleVoiceIdleRelease();
}
function stopVoicePlayback() {
  clearVoiceIdleTimer();
  pendingVoiceCue = null;
  voicePlaybackUntil = 0;
  voiceSequencer.reset();
  for (const source of activeVoiceSources.keys()) {
    try { source.stop(); } catch {}
  }
  activeVoiceSources.clear();
  updateAudioMix();
}
function chooseNonRepeating(bank, key) {
  if (!bank.length) return null;
  let index = Math.floor(Math.random() * bank.length);
  if (bank.length > 1 && index === lastChoice[key]) {
    index = (index + 1 + Math.floor(Math.random() * (bank.length - 1))) % bank.length;
  }
  lastChoice[key] = index;
  return bank[index];
}
function chooseFoley(kind) {
  const bank = foleyBuffers[kind];
  if (bank.length) return chooseNonRepeating(bank, kind);
  return buffers()[kind];
}
function canPlay(type) {
  if (!isAudible() || context.currentTime < next[type]) return false;
  next[type] = context.currentTime + SOUND_GAP[type];
  return true;
}
function previewFoley(kind) {
  const bankReady = foleyBuffers[kind]?.length > 0;
  const gains = { contact: 0.16, movement: 0.18, friction: 0.15 };
  const filters = { contact: 1350, movement: 3800, friction: 3300 };
  const highpasses = { contact: 90, movement: 95, friction: 110 };
  const buffer = chooseFoley(kind);
  play(buffer, gains[kind], 0.012, kind === "contact" ? "physics" : "material",
    filters[kind], kind === "contact" ? 0.8 : (bankReady ? 1.0 : 0.34), bankReady, highpasses[kind]);
}
export function playContact(speed = 0.5, hard = false) {
  if (!canPlay("contact")) return;
  const intensity = Math.min(1, Math.max(0, speed / 1.15));
  const gain = (hard ? 0.16 : 0.12) + intensity * 0.035;
  // This deliberately remains procedural: gentle recorded friction is not used as an impact.
  play(buffers().contact, gain, 0.01, "physics", 1450, 0.24, false, 90);
}
export function playBodyMovement(speed = 0.2) {
  // Each physics jiggle event renews the voice activity window.
  noteVoiceActivity();
  if (canPlay("movement")) {
    const recorded = foleyBuffers.movement.length > 0;
    const intensity = Math.min(1, Math.max(0, speed / 1.2));
    const gain = recorded ? 0.18 + intensity * 0.025 : 0.085 + intensity * 0.03;
    play(chooseFoley("movement"), gain, recorded ? 0.018 : 0.01, "material",
      recorded ? 3900 : 1900, recorded ? 0.95 : 0.34, recorded, 100);
  }
  playVoiceCue(speed);
}
export function playSurfaceFriction(distance = 0) {
  if (distance < 1.2 || !canPlay("friction")) return;
  const recorded = foleyBuffers.friction.length > 0;
  const gain = recorded ? 0.145 : 0.045 + Math.min(0.02, distance / 1500);
  play(chooseFoley("friction"), gain, recorded ? 0.02 : 0.012, "material",
    recorded ? 3400 : 2400, recorded ? 0.9 : 0.26, recorded, 110);
}
export function ringBell(spin = 1) {
  if (!canPlay("bell")) return;
  play(buffers().bell, 0.025 + 0.037 * Math.min(1, spin / 15), 0.014, "material");
}
function startVoiceCue(cue) {
  if (!cue?.buffer) return;
  const maxDuration = Math.min(cue.buffer.duration, 4.2);
  play(
    cue.buffer,
    cue.gain,
    0.012,
    "voice",
    9400,
    maxDuration,
    cue.buffer.duration > maxDuration,
    100
  );
  scheduleVoiceIdleRelease();
}
function playVoiceCue(speed = 0.2) {
  if (!adultAccess || !settings.voiceEnabled || !voiceCueBuffers.length) return;
  const selection = voiceSequencer.next(voiceCueBuffers, performance.now());
  if (!selection) return;

  const intensity = Math.min(1, Math.max(0, speed / 1.15));
  const cue = {
    buffer: selection.buffer,
    gain: 0.22 + intensity * 0.045
  };

  // Keep one voice line at a time. While it plays, retain only the latest (longer)
  // cue from the current jiggle burst instead of layering several recordings.
  if (activeVoiceSources.size) {
    pendingVoiceCue = cue;
    return;
  }

  pendingVoiceCue = null;
  startVoiceCue(cue);
}
function previewVoiceClip(kind) {
  if (!adultAccess) return;
  const bank = kind === "accent" ? accentVoiceBuffers : sustainedVoiceBuffers;
  if (!bank.length) return;
  const key = kind === "accent" ? "voiceAccent" : "voiceSustain";
  const buffer = chooseNonRepeating(bank, key);
  play(buffer, kind === "accent" ? 0.25 : 0.22, 0.012, "voice", 9400,
    kind === "accent" ? 1.2 : 4.2, true, 100, true);
}
function updateVoiceControls() {
  const ready = voiceCueBuffers.length > 0;
  if (voiceToggle) {
    voiceToggle.checked = adultAccess && settings.voiceEnabled;
    voiceToggle.disabled = !adultAccess || !ready;
    voiceToggle.setAttribute("aria-disabled", String(!adultAccess || !ready));
  }
  if (previewSustainButton) previewSustainButton.disabled = !adultAccess || !sustainedVoiceBuffers.length;
  if (previewAccentButton) previewAccentButton.disabled = !adultAccess || !accentVoiceBuffers.length;
  if (adultNote) {
    if (!adultAccess) adultNote.textContent = "18+ Details is off. Voice clips are not loaded or played in Standard Mode.";
    else if (voiceLoading) adultNote.textContent = "Loading the optional 18+ voice bank…";
    else adultNote.textContent = "18+ Details is active. Automatic voice cues stay off until separately enabled; manual previews are available only while 18+ Details is on.";
  }
}
export function setAdultSoundAccess(allowed) {
  adultAccess = Boolean(allowed);
  if (!adultAccess) {
    voiceLoadGeneration++;
    voiceLoading = false;
    voiceLoaded = false;
    settings.voiceEnabled = false;
    persist();
    sustainedVoiceBuffers.length = 0;
    accentVoiceBuffers.length = 0;
    voiceCueBuffers.length = 0;
    stopVoicePlayback();
    updateAudioMix();
    if (sustainedStatus) sustainedStatus.textContent = "Locked while 18+ Details is off.";
    if (accentStatus) accentStatus.textContent = "Locked while 18+ Details is off.";
  } else {
    loadVoiceAssets();
  }
  updateAudioMix();
  updateVoiceControls();
}
function mountControls() {
  if (!dialog || !settingsButton) return;
  const bindRange = (id, key) => {
    const input = document.getElementById(id);
    const output = document.getElementById(id + "-value");
    if (!input || !output) return;
    input.value = String(settings[key]);
    output.value = Math.round(settings[key] * 100) + "%";
    input.addEventListener("input", () => {
      settings[key] = clampNumber(input.value, 0, 1, DEFAULTS[key]);
      output.value = Math.round(settings[key] * 100) + "%";
      persist();
      updateAudioMix();
    });
  };
  bindRange("sound-master", "master");
  bindRange("sound-physics", "physics");
  bindRange("sound-material", "material");
  bindRange("sound-voice", "voice");
  voiceToggle?.addEventListener("change", () => {
    settings.voiceEnabled = adultAccess && voiceToggle.checked;
    voiceToggle.checked = adultAccess && settings.voiceEnabled;
    persist();
    updateAudioMix();
    if (!settings.voiceEnabled) stopVoicePlayback();
  });
  contactPreview?.addEventListener("click", async () => {
    if (!enabled && !await activateFromGesture()) return;
    previewFoley("contact");
  });
  movementPreview?.addEventListener("click", async () => {
    if (!enabled && !await activateFromGesture()) return;
    previewFoley("movement");
  });
  frictionPreview?.addEventListener("click", async () => {
    if (!enabled && !await activateFromGesture()) return;
    previewFoley("friction");
  });
  previewSustainButton?.addEventListener("click", async () => {
    if (!adultAccess) return;
    if (!enabled && !await activateFromGesture()) return;
    previewVoiceClip("sustain");
  });
  previewAccentButton?.addEventListener("click", async () => {
    if (!adultAccess) return;
    if (!enabled && !await activateFromGesture()) return;
    previewVoiceClip("accent");
  });
  settingsButton.addEventListener("click", () => dialog.showModal());
  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  updateVoiceControls();
}
async function activateFromGesture() {
  const audio = audioContext();
  if (!audio) return false;
  try {
    await audio.resume();
    enabled = audio.state === "running";
    button?.setAttribute("aria-pressed", String(enabled));
    if (button) button.title = enabled ? "Mute sound" : "Turn sound on";
    if (enabled) await loadFoleyAssets();
    return enabled;
  } catch {
    enabled = false;
    button?.setAttribute("aria-pressed", "false");
    return false;
  }
}
button.hidden = !window.AudioContext && !window.webkitAudioContext;
if (settingsButton) settingsButton.hidden = button.hidden;
button?.addEventListener("click", async () => {
  if (enabled) {
    enabled = false;
    button.setAttribute("aria-pressed", "false");
    button.title = "Turn sound on";
    try { await context?.suspend(); } catch {}
    return;
  }
  await activateFromGesture();
});
mountControls();
