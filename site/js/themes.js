export const THEMES = [
  {
    id:"studio",name:"Default Studio",description:"Clean studio background with neutral lighting.",
    background:"radial-gradient(ellipse 75% 65% at 52% 43%, #a9a0a4 0%, transparent 76%), linear-gradient(155deg,#4d4149,#211c25)",
    accent:"#c9c0c8",decoration:"none",
    lighting:{keyColor:0xfff2ea,keyIntensity:3.0,fillColor:0xdee8ff,fillIntensity:0.38,rimColor:0xffded7,rimIntensity:2.05,skyColor:0xfff4ec,groundColor:0xb4a3aa,ambientIntensity:0.46}
  },
  {
    id:"christmas",name:"Christmas Wonderland",description:"The original winter presentation, snow, fur trim and golden bell.",
    background:"radial-gradient(ellipse 78% 72% at 50% 46%, transparent 38%, #180b14bb 100%), radial-gradient(ellipse 72% 54% at 65% 40%, #b28483 0%, transparent 78%), linear-gradient(155deg,#754a56,#52333f 55%,#301e2a)",
    accent:"#efc7a8",decoration:"christmas",
    lighting:{keyColor:0xffead8,keyIntensity:3.1,fillColor:0xffe6df,fillIntensity:0.46,rimColor:0xffd5ae,rimIntensity:2.2,skyColor:0xfff0e5,groundColor:0xb4767c,ambientIntensity:0.5}
  },
  {
    id:"halloween",name:"Halloween",description:"Dark violet ambience with warm amber highlights.",
    background:"radial-gradient(ellipse 65% 65% at 50% 42%,#633b75 0%,transparent 72%),linear-gradient(150deg,#24162f,#100d1c 70%,#2b1721)",
    accent:"#e59b55",decoration:"embers",
    lighting:{keyColor:0xffb76b,keyIntensity:2.8,fillColor:0x7d58bc,fillIntensity:0.48,rimColor:0xff6a3d,rimIntensity:2.1,skyColor:0xc2a5e8,groundColor:0x302039,ambientIntensity:0.5}
  },
  {
    id:"valentine",name:"Valentine",description:"Rose and pink lighting with a soft romantic palette.",
    background:"radial-gradient(ellipse 70% 65% at 60% 40%,#d98ca6 0%,transparent 74%),linear-gradient(145deg,#77384f,#3c1f37 70%,#241727)",
    accent:"#ffb6cc",decoration:"hearts",
    lighting:{keyColor:0xffd2df,keyIntensity:3.1,fillColor:0xf0a9c5,fillIntensity:0.52,rimColor:0xff9fbe,rimIntensity:2.2,skyColor:0xffd9e7,groundColor:0x8e536d,ambientIntensity:0.52}
  },
  {
    id:"summer",name:"Summer Escape",description:"Warm sunlight, aqua fill and a bright coastal palette.",
    background:"radial-gradient(ellipse 75% 62% at 60% 40%,#f1c48f 0%,transparent 70%),linear-gradient(155deg,#4b8290,#315663 58%,#253b4c)",
    accent:"#7fe0d5",decoration:"sparkles",
    lighting:{keyColor:0xffdfb5,keyIntensity:3.5,fillColor:0x8bd8df,fillIntensity:0.62,rimColor:0xffc88b,rimIntensity:2.35,skyColor:0xc9f0e8,groundColor:0x5c8790,ambientIntensity:0.56}
  },
  {
    id:"cyberpunk",name:"Cyberpunk",description:"Neon magenta and electric-blue lighting.",
    background:"radial-gradient(ellipse 70% 60% at 25% 38%,#602b8d 0%,transparent 70%),radial-gradient(ellipse 70% 60% at 80% 58%,#145e83 0%,transparent 72%),linear-gradient(150deg,#160f2c,#090d1e)",
    accent:"#ed7cff",decoration:"neon",
    lighting:{keyColor:0xff78d3,keyIntensity:3.2,fillColor:0x54b8ff,fillIntensity:0.7,rimColor:0x7b73ff,rimIntensity:2.5,skyColor:0x877bdb,groundColor:0x181632,ambientIntensity:0.44}
  }
];
export function getTheme(id){return THEMES.find(theme=>theme.id===id)??THEMES[0];}

export function mountThemeGallery(onSelect) {
  const dialog=document.getElementById("themes-card");
  const open=document.getElementById("themes-open");
  const close=document.getElementById("themes-close");
  const list=document.getElementById("theme-list");
  let selected="studio";
  function render(){
    list.replaceChildren();
    for(const theme of THEMES){
      const button=document.createElement("button");
      button.type="button";button.className="theme-option";
      button.setAttribute("aria-pressed",String(theme.id===selected));
      const swatch=document.createElement("span");swatch.className="theme-swatch";
      swatch.style.background=theme.background;
      const title=document.createElement("strong");title.textContent=theme.name;
      const description=document.createElement("span");description.textContent=theme.description;
      button.append(swatch,title,description);
      button.addEventListener("click",()=>{
        onSelect(theme);
        selected=theme.id;
        render();
        dialog.close();
      });
      list.append(button);
    }
  }
  open.addEventListener("click",()=>dialog.showModal());
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  render();
  return {setSelected(id){selected=id;render();}};
}
