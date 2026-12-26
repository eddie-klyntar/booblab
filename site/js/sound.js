const TAU = Math.PI * 2;
const STORAGE_KEY = "booblab.sound.v1";
const SOUND_GAP = { boink: 0.095, jiggle: 0.16, drag: 0.26, voice: 2.8, bell: 0.36 };
const DEFAULTS = { master: 0.65, physics: 0.78, material: 0.55, voice: 0.55, profile: "rubber", voiceEnabled: false };
const button = document.getElementById("sound");
const settingsButton = document.getElementById("sound-settings");
const dialog = document.getElementById("sound-card");
const closeButton = document.getElementById("sound-close");
const statusLine = document.getElementById("voice-file-status");
const fileInput = document.getElementById("voice-files");
const voiceToggle = document.getElementById("voice-enabled");
const adultNote = document.getElementById("voice-adult-note");
const settings = { ...DEFAULTS, ...readSettings() };
let context = null;
let enabled = false;
let adultAccess = false;
let voiceBuffers = [];
let voiceNames = [];
let next = { boink: 0, jiggle: 0, drag: 0, voice: 0, bell: 0 };
let prepared = null;

function readSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      master: clampNumber(value.master, 0, 1, DEFAULTS.master),
      physics: clampNumber(value.physics, 0, 1, DEFAULTS.physics),
      material: clampNumber(value.material, 0, 1, DEFAULTS.material),
      voice: clampNumber(value.voice, 0, 1, DEFAULTS.voice),
      profile: ["rubber", "jelly", "liquid", "metal", "soft"].includes(value.profile) ? value.profile : DEFAULTS.profile,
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
  }
  return context;
}
async function activateFromGesture() {
  const audio = audioContext();
  if (!audio) return false;
  try {
    await audio.resume();
    enabled = audio.state === "running";
    button?.setAttribute("aria-pressed", String(enabled));
    if (button) button.title = enabled ? "Mute sound" : "Turn sound on";
    return enabled;
  } catch {
    enabled = false;
    button?.setAttribute("aria-pressed", "false");
    return false;
  }
}
function isAudible() {
  return enabled && context?.state === "running" && !document.hidden;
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
function makeRubber() {
  const step = TAU / audioContext().sampleRate;
  let body = 0, twang = 0;
  return sample(0.54, t => {
    const bounce = Math.cos(TAU * (7 * t + 4 * t * t) + 1.25) * Math.exp(-6.1 * t);
    const rise = 1 - Math.exp(-17 * t);
    const hz = 259 - 84 * (1 - rise) + 118 * bounce;
    body += step * hz;
    twang += step * (2.28 * hz + 309 * bounce);
    return (0.85 * Math.sin(body + 0.35 * Math.sin(body)) + 0.41 * rise * Math.sin(twang))
      * (1 - Math.exp(-163 * t)) * Math.exp(-5.2 * t);
  });
}
function makeJelly() {
  const step = TAU / audioContext().sampleRate;
  let phase = 0;
  return sample(0.48, t => {
    const wobble = Math.sin(TAU * 5.2 * t) * 22;
    phase += step * (172 - 142 * t + wobble);
    const envelope = Math.exp(-7.3 * t);
    return (Math.sin(phase) + 0.31 * Math.sin(phase * 2.04) + 0.12 * Math.sin(phase * 3.1)) * envelope;
  });
}
function makeLiquid() {
  const step = TAU / audioContext().sampleRate;
  let phase = 0;
  return sample(0.42, t => {
    phase += step * (118 - 54 * t);
    const bubble = Math.sin(phase + 0.2 * Math.sin(TAU * 8 * t)) * Math.exp(-8.5 * t);
    const ripple = Math.sin(phase * 2.7 + 0.4) * Math.exp(-14 * t);
    return bubble * 0.72 + ripple * 0.2;
  });
}
function makeMetal() {
  return sample(0.72, t =>
    Math.sin(TAU * 410 * t) * Math.exp(-5.4 * t)
    + 0.42 * Math.sin(TAU * 617 * t) * Math.exp(-8.5 * t)
    + 0.22 * Math.sin(TAU * 1032 * t) * Math.exp(-13 * t)
    + 0.11 * Math.sin(TAU * 1510 * t) * Math.exp(-19 * t)
  );
}
function makeSoft() {
  return sample(0.36, t =>
    (Math.sin(TAU * (105 - 22 * t) * t) + 0.18 * Math.sin(TAU * 210 * t))
    * Math.exp(-10 * t)
  );
}
function makeWobble() {
  const step = TAU / audioContext().sampleRate;
  let phase = 0;
  return sample(0.62, t => {
    phase += step * (5.4 + 2.8 * Math.sin(TAU * 2.1 * t));
    return (Math.sin(phase) + 0.23 * Math.sin(phase * 2.03)) * Math.exp(-4.2 * t);
  });
}
function makeDrag() {
  const step = TAU / audioContext().sampleRate;
  let phase = 0;
  return sample(0.16, t => {
    phase += step * (420 + 95 * Math.sin(TAU * 5 * t));
    return (Math.sin(phase) * 0.5 + Math.sin(phase * 1.51) * 0.12) * Math.exp(-18 * t);
  });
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
      rubber: makeRubber(), jelly: makeJelly(), liquid: makeLiquid(),
      metal: makeMetal(), soft: makeSoft(), wobble: makeWobble(),
      drag: makeDrag(), bell: makeBell()
    };
  }
  return prepared;
}
function play(buffer, gain, variation = 0, group = "physics", filterHz = 0) {
  if (!isAudible() || !buffer) return;
  const audio = context;
  const source = audio.createBufferSource();
  const level = audio.createGain();
  source.buffer = buffer;
  source.playbackRate.value = 1 + (Math.random() - 0.5) * variation;
  level.gain.value = Math.max(0, gain * settings.master * settings[group]);
  if (filterHz) {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterHz;
    source.connect(filter).connect(level);
  } else {
    source.connect(level);
  }
  level.connect(audio.destination);
  source.start();
  source.onended = () => {
    source.disconnect();
    level.disconnect();
  };
}
function canPlay(type) {
  if (!isAudible() || context.currentTime < next[type]) return false;
  next[type] = context.currentTime + SOUND_GAP[type];
  return true;
}
export function playBoink(speed = 0.5, hard = false) {
  if (!canPlay("boink")) return;
  const set = buffers();
  const chosen = set[settings.profile] || set.rubber;
  const intensity = Math.min(1, Math.max(0, speed / 1.1));
  play(chosen, (hard ? 0.22 : 0.12) + 0.15 * intensity, 0.11, "physics",
    settings.profile === "liquid" ? 1600 : 0);
}
export function playJiggle(speed = 0.2) {
  if (!canPlay("jiggle")) return;
  const intensity = Math.min(1, Math.max(0, speed / 1.4));
  const gain = 0.08 + intensity * 0.10;
  play(buffers().wobble, gain, 0.08, "material");
  playVoiceCue();
}
export function playDrag(distance = 0) {
  if (distance < 1.2 || !canPlay("drag")) return;
  play(buffers().drag, 0.035 + Math.min(0.045, distance / 700), 0.08, "material", 2200);
}
export function ringBell(spin = 1) {
  if (!canPlay("bell")) return;
  play(buffers().bell, 0.025 + 0.037 * Math.min(1, spin / 15), 0.014, "material");
}
function playVoiceCue() {
  if (!adultAccess || !settings.voiceEnabled || !voiceBuffers.length || !canPlay("voice")) return;
  const buffer = voiceBuffers[Math.floor(Math.random() * voiceBuffers.length)];
  play(buffer, 0.7, 0.025, "voice");
}
function updateVoiceControls() {
  if (voiceToggle) {
    voiceToggle.checked = settings.voiceEnabled;
    voiceToggle.disabled = !adultAccess;
    voiceToggle.setAttribute("aria-disabled", String(!adultAccess));
  }
  if (fileInput) fileInput.disabled = !adultAccess;
  if (adultNote) adultNote.textContent = adultAccess
    ? "18+ mode is active. Voice cues remain off until you enable them and load your own audio."
    : "Turn on 18+ Details to unlock this optional audio category. It stays off by default.";
}
export function setAdultSoundAccess(allowed) {
  adultAccess = Boolean(allowed);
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
    });
  };
  bindRange("sound-master", "master");
  bindRange("sound-physics", "physics");
  bindRange("sound-material", "material");
  bindRange("sound-voice", "voice");
  const profile = document.getElementById("sound-profile");
  if (profile) {
    profile.value = settings.profile;
    profile.addEventListener("change", () => {
      settings.profile = ["rubber", "jelly", "liquid", "metal", "soft"].includes(profile.value)
        ? profile.value : "rubber";
      persist();
    });
  }
  voiceToggle?.addEventListener("change", () => {
    settings.voiceEnabled = adultAccess && voiceToggle.checked;
    voiceToggle.checked = settings.voiceEnabled;
    persist();
  });
  document.getElementById("sound-preview-boink")?.addEventListener("click", async () => {
    if (!enabled) await activateFromGesture();
    playBoink(1.05, true);
  });
  document.getElementById("sound-preview-jiggle")?.addEventListener("click", async () => {
    if (!enabled) await activateFromGesture();
    playJiggle(0.9);
  });
  fileInput?.addEventListener("change", async () => {
    const files = Array.from(fileInput.files || []).slice(0, 8);
    if (!files.length) return;
    if (!adultAccess) {
      statusLine.textContent = "Enable 18+ Details before loading voice cues.";
      fileInput.value = "";
      return;
    }
    const audio = audioContext();
    if (!audio) return;
    statusLine.textContent = "Reading audio locally…";
    try {
      const accepted = files.filter(file => file.type.startsWith("audio/") && file.size <= 12 * 1024 * 1024);
      if (!accepted.length) throw new Error("Choose audio files up to 12 MB each.");
      const decoded = await Promise.all(accepted.map(async file =>
        audio.decodeAudioData(await file.arrayBuffer())
      ));
      voiceBuffers = decoded;
      voiceNames = accepted.map(file => file.name);
      statusLine.textContent = "Loaded " + voiceBuffers.length + " local clip(s): " + voiceNames.join(", ")
        + ". Files stay in this tab and must be selected again after reload.";
    } catch (error) {
      voiceBuffers = [];
      voiceNames = [];
      statusLine.textContent = error.message || "Those audio files could not be decoded.";
    } finally {
      fileInput.value = "";
    }
  });
  settingsButton.addEventListener("click", () => dialog.showModal());
  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  updateVoiceControls();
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
