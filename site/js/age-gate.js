const ACK_KEY = "booblab.ageAcknowledgement.v1";
const ACK_VERSION = 1;

const gate = document.getElementById("age-gate");
const form = document.getElementById("age-gate-form");
const ageCheck = document.getElementById("age-confirm");
const optInCheck = document.getElementById("adult-opt-in");
const rightsCheck = document.getElementById("asset-rights-confirm");
const enterButton = document.getElementById("age-enter");
const leaveButton = document.getElementById("age-leave");
const status = document.getElementById("age-gate-status");
const resetButton = document.getElementById("reset-age-ack");

let appStarted = false;
const backgroundNodes = [...document.body.children].filter(node =>
  node !== gate && node.tagName !== "SCRIPT"
);

function lockBackground() {
  for (const node of backgroundNodes) {
    node.inert = true;
    node.setAttribute("aria-hidden", "true");
  }
}

function unlockBackground() {
  for (const node of backgroundNodes) {
    node.inert = false;
    node.removeAttribute("aria-hidden");
  }
}

function availableStorages() {
  const storages = [];
  try { storages.push(window.localStorage); } catch { /* Storage may be blocked. */ }
  try { storages.push(window.sessionStorage); } catch { /* Storage may be blocked. */ }
  return storages;
}

function readAcknowledgement() {
  for (const storage of availableStorages()) {
    try {
      const value = JSON.parse(storage.getItem(ACK_KEY) || "null");
      if (value?.version === ACK_VERSION &&
          value.ageConfirmed === true &&
          value.optIn === true &&
          value.assetRightsConfirmed === true) {
        return value;
      }
    } catch {
      // Ignore unavailable or malformed values and try the next storage type.
    }
  }
  return null;
}

function writeAcknowledgement() {
  const acknowledgement = {
    version: ACK_VERSION,
    ageConfirmed: true,
    optIn: true,
    assetRightsConfirmed: true,
    acceptedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(ACK_KEY, JSON.stringify(acknowledgement));
    return;
  } catch {
    // Keep the acknowledgement for this tab only when persistent storage is unavailable.
  }

  try {
    window.sessionStorage.setItem(ACK_KEY, JSON.stringify(acknowledgement));
  } catch {
    status.textContent = "Your browser blocked local storage. The application can still open for this tab, but your acknowledgement will not be remembered.";
  }
}

function updateButton() {
  enterButton.disabled = !(ageCheck.checked && optInCheck.checked && rightsCheck.checked);
}

async function startApplication() {
  if (appStarted) return;
  appStarted = true;
  gate.hidden = true;
  unlockBackground();
  document.body.classList.add("age-acknowledged");

  try {
    await import("./main.js?v=11");
  } catch (error) {
    appStarted = false;
    gate.hidden = false;
    status.textContent = `BoobLab could not start: ${error?.message || "application module failed to load"}.`;
  }
}

for (const input of [ageCheck, optInCheck, rightsCheck]) {
  input.addEventListener("change", updateButton);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (enterButton.disabled) return;
  writeAcknowledgement();
  await startApplication();
});

leaveButton.addEventListener("click", () => {
  form.hidden = true;
  status.textContent = "You have not entered BoobLab. Close this tab or window to leave.";
  gate.focus();
});

gate.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = [...gate.querySelectorAll('input:not(:disabled), button:not(:disabled)')];
  if (!focusable.length) {
    event.preventDefault();
    gate.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

resetButton?.addEventListener("click", () => {
  for (const storage of availableStorages()) {
    try { storage.removeItem(ACK_KEY); } catch { /* Ignore unavailable storage. */ }
  }
  window.location.reload();
});

updateButton();

if (readAcknowledgement()) {
  startApplication();
} else {
  lockBackground();
  gate.hidden = false;
  ageCheck.focus();
}
