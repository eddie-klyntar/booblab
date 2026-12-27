// Environment presets alter the procedural backdrop, camera-space atmosphere and neutral-balanced stage lights.
// They deliberately do not run a colour filter over the model or rewrite its materials.
export const THEMES = [
  {
    id:"studio", name:"Default Studio", category:"Studio", environment:"studio",
    description:"A clean portrait stage with softbox reflections, a gentle floor bounce and neutral skin-friendly light.",
    background:"radial-gradient(ellipse 48% 60% at 50% 42%,#b6a0a0 0%,transparent 72%),linear-gradient(155deg,#33404b,#75616b 52%,#24242f)",
    accent:"#d7c3c6", decoration:"none",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.15,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.25}
  },
  {
    id:"christmas", name:"Christmas Wonderland", category:"Seasonal", environment:"christmas",
    description:"A snowy twilight scene with distant alpine silhouettes, soft warm moonlight, falling snow and the original bell.",
    background:"radial-gradient(circle at 76% 23%,#f2cdb4 0%,transparent 17%),linear-gradient(155deg,#17253b,#76505c 55%,#283044)",
    accent:"#f0cba9", decoration:"christmas",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.05,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.26}
  },
  {
    id:"halloween", name:"Halloween", category:"Fantasy", environment:"halloween",
    description:"A moonlit gothic skyline with bare tree silhouettes, drifting embers and restrained amber-violet lighting.",
    background:"radial-gradient(circle at 76% 24%,#dca67d 0%,transparent 17%),linear-gradient(155deg,#100f24,#452b55 58%,#171321)",
    accent:"#edaa70", decoration:"embers",
    lighting:{keyColor:0xfff4ed,keyIntensity:2.90,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.23}
  },
  {
    id:"valentine", name:"Valentine", category:"Seasonal", environment:"valentine",
    description:"A softly illuminated rose-coloured setting with layered bokeh, delicate petals and warm portrait lighting.",
    background:"radial-gradient(ellipse 60% 65% at 50% 40%,#d99cac 0%,transparent 73%),linear-gradient(145deg,#573248,#b66c85 54%,#392338)",
    accent:"#ffc0d2", decoration:"petals",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.05,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.25}
  },
  {
    id:"summer", name:"Summer Escape", category:"Nature", environment:"summer",
    description:"A bright coastal horizon with a sunlit sea, distant islands, fine wave highlights and airy aqua fill.",
    background:"radial-gradient(circle at 75% 23%,#fff0be 0%,transparent 18%),linear-gradient(160deg,#81c5d5,#e8c89d 48%,#164e68)",
    accent:"#8ee5d7", decoration:"sparkles",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.40,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.26}
  },
  {
    id:"cyberpunk", name:"Cyberpunk", category:"Futuristic", environment:"cyberpunk",
    description:"A layered neon city at night, with luminous architecture, a perspective grid and restrained cyan-magenta accents.",
    background:"radial-gradient(ellipse at 25% 40%,#54265f 0%,transparent 42%),radial-gradient(ellipse at 80% 46%,#155e78 0%,transparent 45%),linear-gradient(150deg,#0b1027,#281743 60%,#070c19)",
    accent:"#ed82e5", decoration:"neon",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.05,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.25}
  },
  {
    id:"aurora", name:"Aurora Borealis", category:"Nature", environment:"aurora",
    description:"A deep polar night with restrained high-sky aurora, distant snowy silhouettes and crisp stars.",
    background:"radial-gradient(ellipse 65% 42% at 50% 23%,#398d83 0%,transparent 70%),linear-gradient(160deg,#071629,#17374a 56%,#111b31)",
    accent:"#8be4cc", decoration:"stars",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.00,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.26}
  },
  {
    id:"sakura", name:"Sakura at Dusk", category:"Nature", environment:"sakura",
    description:"A Japanese garden at sunset with a glowing horizon, dark branch silhouettes and drifting cherry blossoms.",
    background:"radial-gradient(circle at 50% 36%,#f1c8bd 0%,transparent 19%),linear-gradient(155deg,#26324c,#a16c83 52%,#392b47)",
    accent:"#f2b7ca", decoration:"petals",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.05,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.26}
  },
  {
    id:"desert", name:"Desert Dusk", category:"Landscape", environment:"desert",
    description:"A layered sandstone landscape with a low amber sun, long dune curves and fine drifting desert dust.",
    background:"radial-gradient(circle at 75% 30%,#ffd8a2 0%,transparent 20%),linear-gradient(155deg,#362c43,#c47769 54%,#472b38)",
    accent:"#e9ad7c", decoration:"dust",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.20,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.24}
  },
  {
    id:"greenhouse", name:"Glasshouse", category:"Nature", environment:"greenhouse",
    description:"A lush conservatory with arched glass ribs, filtered daylight, hanging foliage and floating pollen.",
    background:"radial-gradient(ellipse 60% 60% at 50% 28%,#a6cda4 0%,transparent 70%),linear-gradient(155deg,#102b2b,#345d4d 55%,#101d25)",
    accent:"#b7e0a7", decoration:"leaves",
    lighting:{keyColor:0xfff4ed,keyIntensity:3.10,fillColor:0xdfe7f0,fillIntensity:0.42,rimColor:0xffe5d9,rimIntensity:1.08,skyColor:0xf3f3f5,groundColor:0x85838a,ambientIntensity:0.48,environmentIntensity:0.26}

  },
  {
    id:"rainy-window", name:"Rainy Window", category:"Atmosphere", environment:"rainy-window",
    description:"A quiet rain-streaked city window with distant cool lights and warm reflections kept to the outer edges.",
    background:"radial-gradient(ellipse 30% 44% at 12% 34%,#567b99 0%,transparent 76%),radial-gradient(ellipse 28% 42% at 88% 30%,#b17e69 0%,transparent 76%),linear-gradient(155deg,#111b2b,#293b4c 52%,#111a28)",
    accent:"#9bc5dc", decoration:"rain",
    lighting:{keyColor:0xfff3e9,keyIntensity:3.05,fillColor:0xd8e6f3,fillIntensity:0.40,rimColor:0xe7d9d5,rimIntensity:1.04,skyColor:0xe2edf4,groundColor:0x6b7180,ambientIntensity:0.46,environmentIntensity:0.24}
  },
  {
    id:"midnight-gallery", name:"Midnight Gallery", category:"Studio", environment:"midnight-gallery",
    description:"A dark architectural gallery with quiet picture frames, soft warm sconces and subtle floating dust.",
    background:"radial-gradient(ellipse 28% 45% at 12% 27%,#6c5a49 0%,transparent 75%),radial-gradient(ellipse 28% 45% at 88% 27%,#52627b 0%,transparent 75%),linear-gradient(155deg,#0c101a,#202634 52%,#0b1019)",
    accent:"#d4c2a7", decoration:"dust",
    lighting:{keyColor:0xfff1e4,keyIntensity:3.10,fillColor:0xd9e3f1,fillIntensity:0.38,rimColor:0xf0dfce,rimIntensity:1.10,skyColor:0xe9e7e5,groundColor:0x64636b,ambientIntensity:0.44,environmentIntensity:0.23}
  },
  {
    id:"golden-hour-loft", name:"Golden Hour Loft", category:"Warmth", environment:"golden-hour-loft",
    description:"An amber-lit loft with tall window ribs, soft sunbeams and warm architectural reflections along the sides.",
    background:"radial-gradient(ellipse 28% 46% at 86% 23%,#f4c68d 0%,transparent 72%),linear-gradient(155deg,#3b2c32,#9c6c55 48%,#2a2026)",
    accent:"#f0c28b", decoration:"sunlight",
    lighting:{keyColor:0xfff1df,keyIntensity:3.25,fillColor:0xe5d8c9,fillIntensity:0.40,rimColor:0xffd9b4,rimIntensity:1.12,skyColor:0xf4e5d1,groundColor:0x7a6459,ambientIntensity:0.47,environmentIntensity:0.25}
  },
  {
    id:"autumn-conservatory", name:"Autumn Conservatory", category:"Nature", environment:"autumn-conservatory",
    description:"A copper and amber glasshouse with distant foliage, curved ribs and slow drifting leaves kept to the margins.",
    background:"radial-gradient(ellipse 32% 45% at 87% 26%,#bd8054 0%,transparent 76%),linear-gradient(155deg,#1c2930,#665044 52%,#191f27)",
    accent:"#d69a64", decoration:"leaves",
    lighting:{keyColor:0xfff0dc,keyIntensity:3.12,fillColor:0xd8e0d9,fillIntensity:0.38,rimColor:0xf5c99b,rimIntensity:1.08,skyColor:0xe8e1d4,groundColor:0x65544b,ambientIntensity:0.46,environmentIntensity:0.24}
  },
  {
    id:"deep-ocean", name:"Deep Ocean", category:"Atmosphere", environment:"deep-ocean",
    description:"A deep blue underwater atmosphere with gentle caustic light, distant reef silhouettes and rising bubbles at the edges.",
    background:"radial-gradient(ellipse 30% 50% at 10% 20%,#1d718c 0%,transparent 76%),radial-gradient(ellipse 30% 48% at 90% 20%,#176b7e 0%,transparent 76%),linear-gradient(160deg,#061525,#0c3550 52%,#061421)",
    accent:"#82d3df", decoration:"bubbles",
    lighting:{keyColor:0xe9f8ff,keyIntensity:3.0,fillColor:0xbfe8f2,fillIntensity:0.44,rimColor:0xa7e1e8,rimIntensity:1.13,skyColor:0xcfeaf0,groundColor:0x274b5c,ambientIntensity:0.45,environmentIntensity:0.25}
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
