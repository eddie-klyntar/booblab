// Environment presets alter the procedural backdrop, camera-space atmosphere and neutral-balanced stage lights.
// They deliberately do not run a colour filter over the model or rewrite its materials.
export const THEMES = [
  {
    id:"studio", name:"Default Studio", category:"Studio", environment:"studio",
    description:"A clean portrait stage with softbox reflections, a gentle floor bounce and neutral skin-friendly light.",
    background:"radial-gradient(ellipse 48% 60% at 50% 42%,#b6a0a0 0%,transparent 72%),linear-gradient(155deg,#33404b,#75616b 52%,#24242f)",
    accent:"#d7c3c6", decoration:"none",
    lighting:{keyColor:0xfff4e9,keyIntensity:3.15,fillColor:0xe5ecf7,fillIntensity:0.5,rimColor:0xffe2d4,rimIntensity:1.5,skyColor:0xfff4e9,groundColor:0x9b8d98,ambientIntensity:0.48,environmentIntensity:0.25}
  },
  {
    id:"christmas", name:"Christmas Wonderland", category:"Seasonal", environment:"christmas",
    description:"A snowy twilight scene with distant alpine silhouettes, soft warm moonlight, falling snow and the original bell.",
    background:"radial-gradient(circle at 76% 23%,#f2cdb4 0%,transparent 17%),linear-gradient(155deg,#17253b,#76505c 55%,#283044)",
    accent:"#f0cba9", decoration:"christmas",
    lighting:{keyColor:0xffeddf,keyIntensity:3.05,fillColor:0xdce9ff,fillIntensity:0.52,rimColor:0xffd9bc,rimIntensity:1.55,skyColor:0xe6f0ff,groundColor:0x776778,ambientIntensity:0.5,environmentIntensity:0.27}
  },
  {
    id:"halloween", name:"Haunted Hollow", category:"Fantasy", environment:"halloween",
    description:"A moonlit gothic skyline with bare tree silhouettes, drifting embers and restrained amber-violet lighting.",
    background:"radial-gradient(circle at 76% 24%,#dca67d 0%,transparent 17%),linear-gradient(155deg,#100f24,#452b55 58%,#171321)",
    accent:"#edaa70", decoration:"embers",
    lighting:{keyColor:0xffe4ca,keyIntensity:2.9,fillColor:0xa99bd0,fillIntensity:0.36,rimColor:0xffa56e,rimIntensity:1.2,skyColor:0xd9c7ec,groundColor:0x332b42,ambientIntensity:0.43,environmentIntensity:0.23}
  },
  {
    id:"valentine", name:"Rose Reverie", category:"Seasonal", environment:"valentine",
    description:"A softly illuminated rose-coloured setting with layered bokeh, delicate petals and warm portrait lighting.",
    background:"radial-gradient(ellipse 60% 65% at 50% 40%,#d99cac 0%,transparent 73%),linear-gradient(145deg,#573248,#b66c85 54%,#392338)",
    accent:"#ffc0d2", decoration:"petals",
    lighting:{keyColor:0xffeee5,keyIntensity:3.05,fillColor:0xf0dce8,fillIntensity:0.48,rimColor:0xffbfd0,rimIntensity:1.05,skyColor:0xffe7ed,groundColor:0x88586e,ambientIntensity:0.51,environmentIntensity:0.25}
  },
  {
    id:"summer", name:"Summer Escape", category:"Nature", environment:"summer",
    description:"A bright coastal horizon with a sunlit sea, distant islands, fine wave highlights and airy aqua fill.",
    background:"radial-gradient(circle at 75% 23%,#fff0be 0%,transparent 18%),linear-gradient(160deg,#81c5d5,#e8c89d 48%,#164e68)",
    accent:"#8ee5d7", decoration:"sparkles",
    lighting:{keyColor:0xfff0d9,keyIntensity:3.4,fillColor:0xc7eaf0,fillIntensity:0.56,rimColor:0xffe1be,rimIntensity:1.18,skyColor:0xd5f2ee,groundColor:0x648d92,ambientIntensity:0.56,environmentIntensity:0.28}
  },
  {
    id:"cyberpunk", name:"Neon District", category:"Futuristic", environment:"cyberpunk",
    description:"A layered neon city at night, with luminous architecture, a perspective grid and restrained cyan-magenta accents.",
    background:"radial-gradient(ellipse at 25% 40%,#54265f 0%,transparent 42%),radial-gradient(ellipse at 80% 46%,#155e78 0%,transparent 45%),linear-gradient(150deg,#0b1027,#281743 60%,#070c19)",
    accent:"#ed82e5", decoration:"neon",
    lighting:{keyColor:0xffe9df,keyIntensity:3.05,fillColor:0x9dc9e9,fillIntensity:0.45,rimColor:0xe88bd7,rimIntensity:1.42,skyColor:0xc5d2ec,groundColor:0x252039,ambientIntensity:0.42,environmentIntensity:0.25}
  },
  {
    id:"aurora", name:"Aurora Borealis", category:"Nature", environment:"aurora",
    description:"A deep polar night beneath layered teal and violet aurora ribbons, distant snowy peaks and crisp stars.",
    background:"radial-gradient(ellipse 65% 42% at 50% 23%,#398d83 0%,transparent 70%),linear-gradient(160deg,#071629,#17374a 56%,#111b31)",
    accent:"#8be4cc", decoration:"stars",
    lighting:{keyColor:0xf0f4ff,keyIntensity:3.0,fillColor:0xb9e2dd,fillIntensity:0.45,rimColor:0x9bdccf,rimIntensity:1.25,skyColor:0xdcecff,groundColor:0x283c4b,ambientIntensity:0.46,environmentIntensity:0.27}
  },
  {
    id:"sakura", name:"Sakura at Dusk", category:"Nature", environment:"sakura",
    description:"A Japanese garden at sunset with a glowing horizon, dark branch silhouettes and drifting cherry blossoms.",
    background:"radial-gradient(circle at 50% 36%,#f1c8bd 0%,transparent 19%),linear-gradient(155deg,#26324c,#a16c83 52%,#392b47)",
    accent:"#f2b7ca", decoration:"petals",
    lighting:{keyColor:0xffeee5,keyIntensity:3.05,fillColor:0xe7d9ee,fillIntensity:0.44,rimColor:0xf0b6c7,rimIntensity:1.08,skyColor:0xf5e1e5,groundColor:0x66536f,ambientIntensity:0.5,environmentIntensity:0.26}
  },
  {
    id:"desert", name:"Desert Dusk", category:"Landscape", environment:"desert",
    description:"A layered sandstone landscape with a low amber sun, long dune curves and fine drifting desert dust.",
    background:"radial-gradient(circle at 75% 30%,#ffd8a2 0%,transparent 20%),linear-gradient(155deg,#362c43,#c47769 54%,#472b38)",
    accent:"#e9ad7c", decoration:"dust",
    lighting:{keyColor:0xffebd5,keyIntensity:3.2,fillColor:0xbac7d9,fillIntensity:0.34,rimColor:0xffc18e,rimIntensity:1.38,skyColor:0xf1d8ca,groundColor:0x78535a,ambientIntensity:0.48,environmentIntensity:0.24}
  },
  {
    id:"greenhouse", name:"Glasshouse", category:"Nature", environment:"greenhouse",
    description:"A lush conservatory with arched glass ribs, filtered daylight, hanging foliage and floating pollen.",
    background:"radial-gradient(ellipse 60% 60% at 50% 28%,#a6cda4 0%,transparent 70%),linear-gradient(155deg,#102b2b,#345d4d 55%,#101d25)",
    accent:"#b7e0a7", decoration:"leaves",
    lighting:{keyColor:0xfff2df,keyIntensity:3.1,fillColor:0xc8e4c9,fillIntensity:0.43,rimColor:0xc5e4ae,rimIntensity:1.1,skyColor:0xe3f0d9,groundColor:0x3f6555,ambientIntensity:0.52,environmentIntensity:0.28}
  }
];

export function getTheme(id) {
  return THEMES.find(theme => theme.id === id) ?? THEMES[0];
}

export function mountThemeGallery(onSelect) {
  const dialog = document.getElementById("themes-card");
  const open = document.getElementById("themes-open");
  const close = document.getElementById("themes-close");
  const list = document.getElementById("theme-list");
  let selected = "studio";

  function render() {
    list.replaceChildren();
    for (const theme of THEMES) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "theme-option";
      button.setAttribute("aria-pressed", String(theme.id === selected));
      button.setAttribute("aria-label", `${theme.name}. ${theme.category}. ${theme.description}`);
      const swatch = document.createElement("span");
      swatch.className = "theme-swatch";
      swatch.style.background = theme.background;
      const title = document.createElement("strong");
      title.textContent = theme.name;
      const description = document.createElement("span");
      description.className = "theme-description";
      description.textContent = theme.description;
      const category = document.createElement("small");
      category.className = "theme-category";
      category.textContent = theme.category;
      button.append(swatch, title, description, category);
      button.addEventListener("click", () => {
        onSelect(theme);
        selected = theme.id;
        render();
        dialog.close();
      });
      list.append(button);
    }
  }

  open.addEventListener("click", () => dialog.showModal());
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  render();
  return { setSelected(id) { selected = id; render(); } };
}
