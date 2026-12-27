// BoobLab interface layouts. The existing toolbar remains the Classic layout;
// the Signature layout only changes presentation and never touches the 3D scene.
const STORAGE_KEY = "booblab.interface.v1";
const VALID = new Set(["signature", "classic"]);

function readLayout() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return VALID.has(stored) ? stored : "signature";
  } catch {
    return "signature";
  }
}

let activeLayout = readLayout();

function applyLayout(layout, persist = true) {
  activeLayout = VALID.has(layout) ? layout : "signature";
  document.body.dataset.interface = activeLayout;
  const currentName = activeLayout === "signature" ? "Signature UI" : "Classic UI";
  const nextName = activeLayout === "signature" ? "Classic UI" : "Signature UI";
  const button = document.getElementById("ui-layout-switch");
  const inline = document.getElementById("ui-layout-switch-inline");
  const status = document.getElementById("ui-layout-status");
  if (button) {
    button.textContent = currentName;
    button.title = "Switch to " + nextName;
    button.setAttribute("aria-label", "Switch to " + nextName);
  }
  if (inline) inline.textContent = "Switch to " + nextName;
  if (status) status.textContent = activeLayout === "signature" ? "BoobLab Signature" : "Classic";
  if (persist) {
    try { window.localStorage.setItem(STORAGE_KEY, activeLayout); }
    catch { /* The selected layout remains active for this page view. */ }
  }
}

document.body.dataset.interface = activeLayout;

export function mountInterface() {
  const toggle = () => applyLayout(activeLayout === "signature" ? "classic" : "signature");
  document.getElementById("ui-layout-switch")?.addEventListener("click", toggle);
  document.getElementById("ui-layout-switch-inline")?.addEventListener("click", toggle);
  applyLayout(activeLayout, false);
  return {
    getLayout: () => activeLayout,
    setLayout: layout => applyLayout(layout),
    toggle,
  };
}
