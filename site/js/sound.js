const TAU = Math.PI * 2;
const STORAGE_KEY = "booblab.sound.v1";
const SOUND_GAP = { contact: 0.18, movement: 0.48, friction: 0.3, voiceSustain: 5.0, voiceAccent: 1.65, bell: 0.36 };
const MAX_CLIPS_PER_BANK = 4;
const MAX_CLIP_BYTES = 12 * 1024 * 1024;
const DEFAULTS = { master: 0.55, physics: 0.72, material: 0.42, voice: 0.55, voiceEnabled: false };
const button = document.getElementById("sound");
const settingsButton = document.getElementById("sound-settings");
const dialog = document.getElementById("sound-card");
const closeButton = document.getElementById("sound-close");
const contactInput = document.getElementById("foley-contact-files");
const movementInput = document.getElementById("foley-movement-files");
const frictionInput = document.getElementById("foley-friction-files");
const contactStatus = document.getElementById("foley-contact-status");
const movementStatus = document.getElementById("foley-movement-status");
const frictionStatus = document.getElementById("foley-friction-status");
const contactPreview = document.getElementById("foley-contact-preview");
const movementPreview = document.getElementById("foley-movement-preview");
const frictionPreview = document.getElementById("foley-friction-preview");
const sustainedInput = document.getElementById("voice-sustain-files");
const accentInput = document.getElementById("voice-accent-files");
const sustainedStatus = document.getElementById("voice-sustain-status");
const accentStatus = document.getElementById("voice-accent-status");
const previewSustainButton = document.getElementById("voice-preview-sustain");
const previewAccentButton = document.getElementById("voice-preview-accent");
const voiceToggle = document.getElementById("voice-enabled");
const adultNote = document.getElementById("voice-adult-note");
const settings = { ...DEFAULTS, ...readSettings() };
let context = null;
let enabled = false;
let adultAccess = false;
const sustainedVoiceBuffers = [];
const accentVoiceBuffers = [];
const foleyBuffers = { contact: [], movement: [], friction: [] };
let next = { contact: 0, movement: 0, friction: 0, voiceSustain: 0, voiceAccent: 0, bell: 0 };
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
// Foley fallback: filtered, irregular noise transients rather than pitched rubber/jelly oscillators.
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
function play(buffer, gain, variation = 0, group = "physics", filterHz = 0, maxDuration = 0, randomOffset = false) {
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
  if (maxDuration > 0) {
    const duration = Math.min(buffer.duration, maxDuration);
    const latestStart = Math.max(0, buffer.duration - duration);
    const offset = randomOffset && latestStart > 0 ? Math.random() * latestStart : 0;
    source.start(0, offset, duration);
  } else source.start();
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
function chooseFoley(kind) {
  const bank = foleyBuffers[kind];
  return bank.length ? bank[Math.floor(Math.random() * bank.length)] : buffers()[kind];
}
function previewFoley(kind) {
  const levels = { contact: 0.22, movement: 0.13, friction: 0.075 };
  const filters = { contact: 1250, movement: 1850, friction: 2500 };
  play(chooseFoley(kind), levels[kind], 0.01, kind === "contact" ? "physics" : "material", filters[kind],
    kind === "contact" ? 0.8 : 0.9, foleyBuffers[kind].length > 0);
}
export function playContact(speed = 0.5, hard = false) {
  if (!canPlay("contact")) return;
  const intensity = Math.min(1, Math.max(0, speed / 1.15));
  const recorded = foleyBuffers.contact.length > 0;
  const gain = recorded ? 0.22 + intensity * 0.08 : (hard ? 0.20 : 0.13) + intensity * 0.06;
  play(chooseFoley("contact"), gain, recorded ? 0.025 : 0.01, "physics", 1350,
    recorded ? 0.85 : 0.24, recorded);
}
export function playBodyMovement(speed = 0.2) {
  if (canPlay("movement")) {
    const recorded = foleyBuffers.movement.length > 0;
    const intensity = Math.min(1, Math.max(0, speed / 1.2));
    play(chooseFoley("movement"), recorded ? 0.17 : 0.095 + intensity * 0.035,
      recorded ? 0.025 : 0.01, "material", 1900, recorded ? 1.0 : 0.34, recorded);
  }
  playVoiceCue(speed);
}
export function playSurfaceFriction(distance = 0) {
  if (distance < 1.2 || !canPlay("friction")) return;
  const recorded = foleyBuffers.friction.length > 0;
  play(chooseFoley("friction"), recorded ? 0.12 : 0.052 + Math.min(0.025, distance / 1200),
    recorded ? 0.035 : 0.015, "material", 2500, recorded ? 0.7 : 0.26, recorded);
}
export function ringBell(spin = 1) {
  if (!canPlay("bell")) return;
  play(buffers().bell, 0.025 + 0.037 * Math.min(1, spin / 15), 0.014, "material");
}
function playVoiceCue(speed = 0.2) {
  if (!adultAccess || !settings.voiceEnabled) return;
  const intensity = Math.min(1, Math.max(0, speed / 1.15));
  const useAccent = intensity >= 0.62 && accentVoiceBuffers.length > 0;
  const bank = useAccent ? accentVoiceBuffers : sustainedVoiceBuffers;
  const cooldown = useAccent ? "voiceAccent" : "voiceSustain";
  if (!bank.length || !canPlay(cooldown)) return;
  const buffer = bank[Math.floor(Math.random() * bank.length)];
  const gain = useAccent ? 0.46 + intensity * 0.12 : 0.48 + intensity * 0.10;
  play(buffer, gain, 0.025, "voice", 0, useAccent ? 1.45 : 4.8);
}
function bindFoleyBank(input, bank, status, label) {
  input?.addEventListener("change", async () => {
    const selected = Array.from(input.files || []);
    if (!selected.length) return;
    const audio = audioContext();
    if (!audio) {
      status.textContent = "This browser does not support local audio decoding.";
      input.value = "";
      return;
    }
    const files = selected.slice(0, MAX_CLIPS_PER_BANK);
    status.textContent = "Reading " + label + " Foley locally…";
    try {
      const accepted = files.filter(file => file.type.startsWith("audio/") && file.size <= MAX_CLIP_BYTES);
      if (!accepted.length) throw new Error("Choose audio files up to 12 MB each.");
      const decoded = await Promise.all(accepted.map(async file =>
        audio.decodeAudioData(await file.arrayBuffer())
      ));
      bank.splice(0, bank.length, ...decoded);
      const ignored = selected.length - accepted.length;
      status.textContent = "Loaded " + decoded.length + " " + label.toLowerCase() + " clip(s): "
        + accepted.map(file => file.name).join(", ")
        + (ignored ? " (" + ignored + " file(s) ignored; maximum four audio files, 12 MB each)." : ".")
        + " Stored in this tab only; select again after reload.";
    } catch (error) {
      bank.length = 0;
      status.textContent = error.message || "Those audio files could not be decoded.";
    } finally {
      input.value = "";
    }
  });
}
function previewVoiceClip(kind) {
  if (!adultAccess) return;
  const bank = kind === "accent" ? accentVoiceBuffers : sustainedVoiceBuffers;
  if (!bank.length) return;
  const buffer = bank[Math.floor(Math.random() * bank.length)];
  play(buffer, 0.62, 0.015, "voice");
}
function updateVoiceControls() {
  if (voiceToggle) {
    voiceToggle.checked = settings.voiceEnabled;
    voiceToggle.disabled = !adultAccess;
    voiceToggle.setAttribute("aria-disabled", String(!adultAccess));
  }
  if (sustainedInput) sustainedInput.disabled = !adultAccess;
  if (accentInput) accentInput.disabled = !adultAccess;
  if (previewSustainButton) previewSustainButton.disabled = !adultAccess || !sustainedVoiceBuffers.length;
  if (previewAccentButton) previewAccentButton.disabled = !adultAccess || !accentVoiceBuffers.length;
  if (adultNote) adultNote.textContent = adultAccess
    ? "18+ Details is active. Voice cues stay off until enabled. Moderate movement uses sustained clips; stronger events use short accents."
    : "Turn on 18+ Details to unlock these optional audio banks. They stay off by default.";
}
function bindClipBank(input, bank, status, label) {
  input?.addEventListener("change", async () => {
    const selected = Array.from(input.files || []);
    if (!selected.length) return;
    if (!adultAccess) {
      status.textContent = "Enable 18+ Details before loading voice clips.";
      input.value = "";
      return;
    }
    const audio = audioContext();
    if (!audio) {
      status.textContent = "This browser does not support local audio decoding.";
      input.value = "";
      return;
    }
    const files = selected.slice(0, MAX_CLIPS_PER_BANK);
    status.textContent = "Reading " + label + " locally…";
    try {
      const accepted = files.filter(file => file.type.startsWith("audio/") && file.size <= MAX_CLIP_BYTES);
      if (!accepted.length) throw new Error("Choose audio files up to 12 MB each.");
      const decoded = await Promise.all(accepted.map(async file =>
        audio.decodeAudioData(await file.arrayBuffer())
      ));
      bank.splice(0, bank.length, ...decoded);
      const ignored = selected.length - accepted.length;
      status.textContent = "Loaded " + decoded.length + " " + label.toLowerCase() + " clip(s): "
        + accepted.map(file => file.name).join(", ")
        + (ignored ? " (" + ignored + " file(s) ignored; maximum four clips, audio format and 12 MB limit apply)." : ".")
        + " Available in this tab only; select again after reload.";
    } catch (error) {
      bank.length = 0;
      status.textContent = error.message || "Those audio files could not be decoded.";
    } finally {
      input.value = "";
      updateVoiceControls();
    }
  });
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
  voiceToggle?.addEventListener("change", () => {
    settings.voiceEnabled = adultAccess && voiceToggle.checked;
    voiceToggle.checked = settings.voiceEnabled;
    persist();
  });
  bindFoleyBank(contactInput, foleyBuffers.contact, contactStatus, "Contact");
  bindFoleyBank(movementInput, foleyBuffers.movement, movementStatus, "Movement");
  bindFoleyBank(frictionInput, foleyBuffers.friction, frictionStatus, "Friction");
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
  bindClipBank(sustainedInput, sustainedVoiceBuffers, sustainedStatus, "Sustained");
  bindClipBank(accentInput, accentVoiceBuffers, accentStatus, "Short accent");
  previewSustainButton?.addEventListener("click", async () => {
    if (!enabled && !await activateFromGesture()) return;
    previewVoiceClip("sustain");
  });
  previewAccentButton?.addEventListener("click", async () => {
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
