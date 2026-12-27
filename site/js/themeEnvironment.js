// High-resolution procedural theme backdrops and lightweight camera-space atmosphere.
// All scenery is generated in the browser; the model and its material pipeline stay untouched.
import * as THREE from "three";

const WIDTH = 1920, HEIGHT = 1080;
const backdrop = document.createElement("canvas");
backdrop.id = "theme-backdrop";
backdrop.setAttribute("aria-hidden", "true");
document.body.prepend(backdrop);
const ctx = backdrop.getContext("2d", { alpha: false });

// A second, transparent layer adds actual environmental motion while remaining behind the WebGL portrait.
const motionCanvas = document.createElement("canvas");
motionCanvas.id = "theme-motion";
motionCanvas.setAttribute("aria-hidden", "true");
document.body.append(motionCanvas);
const motionCtx = motionCanvas.getContext("2d", { alpha: true });
let activeTheme = null, activeCamera = null, activeScene = null, particles = null, particleMaterial = null;
let particleStates = [], motionStates = [], resizeQueued = false;
let motionTime = 0, motionAccumulator = 0, motionFade = 0;
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let reducedMotion = Boolean(motionQuery?.matches);

function resizeMotionCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.35);
  motionCanvas.width = Math.min(2592, Math.round(window.innerWidth * ratio));
  motionCanvas.height = Math.min(1458, Math.round(window.innerHeight * ratio));
  motionCtx.setTransform(motionCanvas.width / WIDTH, 0, 0, motionCanvas.height / HEIGHT, 0, 0);
}
resizeMotionCanvas();

motionQuery?.addEventListener?.("change", event => {
  reducedMotion = event.matches;
  motionAccumulator = 0;
  if (reducedMotion) motionCtx.clearRect(0, 0, WIDTH, HEIGHT);
  else if (activeTheme) resetThemeMotion(activeTheme);
});

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
function fillGradient(stops) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}
function glow(x, y, radius, inner, outer = "transparent") {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function vignette(strength = 0.42) {
  const gradient = ctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.44, 150, WIDTH * 0.5, HEIGHT * 0.48, 1120);
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(0.65, "rgba(0,0,0,0.08)");
  gradient.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}
function stars(random, count, color = "#ffffff") {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = random() * WIDTH, y = random() * HEIGHT * 0.7, r = 0.5 + random() * 1.6;
    ctx.globalAlpha = 0.22 + random() * 0.58;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function mountain(points, color) {
  ctx.beginPath(); ctx.moveTo(0, HEIGHT);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(WIDTH, HEIGHT); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function drawStudio() {
  fillGradient([[0, "#27313e"], [0.48, "#78616b"], [1, "#24242f"]]);
  glow(960, 430, 650, "rgba(255,225,210,0.75)");
  const boxes = [[220, 210, 120, 470], [1580, 170, 100, 520]];
  for (const [x, y, w, h] of boxes) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "rgba(255,245,235,0)"); g.addColorStop(.5, "rgba(255,245,235,.18)");
    g.addColorStop(1, "rgba(255,245,235,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = "rgba(255,232,222,.18)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(WIDTH, 820); ctx.stroke();
  const floor = ctx.createLinearGradient(0, 820, 0, HEIGHT);
  floor.addColorStop(0, "rgba(240,207,194,.14)"); floor.addColorStop(1, "rgba(15,17,25,.26)");
  ctx.fillStyle = floor; ctx.fillRect(0, 820, WIDTH, 260);
}
function drawWinter(random) {
  fillGradient([[0, "#111c32"], [.52, "#76505c"], [1, "#261b31"]]);
  glow(1450, 235, 185, "rgba(255,220,190,.44)");
  stars(random, 95, "#f8e8e3");
  mountain([[0,720],[180,560],[360,685],[560,500],[770,700],[980,550],[1180,690],[1430,510],[1640,680],[1830,560],[1920,640]], "#293348");
  mountain([[0,820],[230,695],[410,810],[680,650],[910,825],[1160,680],[1360,820],[1610,675],[1800,790],[1920,720]], "#46505e");
  const snow = ctx.createLinearGradient(0, 760, 0, 1080);
  snow.addColorStop(0, "#d9c6c9"); snow.addColorStop(1, "#766071");
  ctx.fillStyle = snow; ctx.fillRect(0, 800, WIDTH, 280);
  ctx.strokeStyle = "rgba(255,244,238,.45)"; ctx.lineWidth = 3;
  for (let i = 0; i < 11; i++) {
    const x = i * 205 + 60, y = 730 + (i % 3) * 35;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 48, y - 125); ctx.moveTo(x, y); ctx.lineTo(x + 58, y - 150); ctx.stroke();
  }
}
function drawHaunted(random) {
  fillGradient([[0, "#100f24"], [.6, "#452b55"], [1, "#171321"]]);
  glow(1470, 260, 230, "rgba(255,180,112,.42)");
  ctx.fillStyle = "#e8d3c6"; ctx.globalAlpha = .62;
  ctx.beginPath(); ctx.arc(1470, 260, 88, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  stars(random, 90, "#d6bbf0");
  mountain([[0,760],[160,670],[280,755],[420,625],[560,760],[700,650],[850,760],[1020,670],[1160,760],[1320,640],[1480,755],[1640,660],[1800,750],[1920,690]], "#171426");
  ctx.fillStyle = "#100e1b";
  for (let i = 0; i < 13; i++) {
    const x = i * 165 + 20, w = 35 + random() * 54, h = 70 + random() * 130;
    ctx.fillRect(x, 850 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 8, 850 - h); ctx.lineTo(x + w / 2, 810 - h - 45); ctx.lineTo(x + w + 8, 850 - h); ctx.fill();
  }
  ctx.strokeStyle = "#100e1b"; ctx.lineWidth = 13; ctx.lineCap = "round";
  for (const side of [0, WIDTH]) {
    ctx.beginPath(); ctx.moveTo(side, 920); ctx.bezierCurveTo(side + (side ? -140 : 140), 700, side + (side ? -60 : 60), 510, side + (side ? -175 : 175), 330); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(side + (side ? -100 : 100), 610); ctx.lineTo(side + (side ? -220 : 220), 485); ctx.stroke();
  }
}
function drawValentine(random) {
  fillGradient([[0, "#573248"], [.5, "#9b6076"], [1, "#392338"]]);
  glow(940, 380, 650, "rgba(255,209,220,.26)");
  // Quiet bokeh stays in the side margins rather than competing with the portrait.
  for (let i = 0; i < 26; i++) {
    const x = random() < .5 ? random() * 330 : 1590 + random() * 330;
    const y = 100 + random() * 860;
    const r = 6 + random() * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,221,229,.13)");
    g.addColorStop(1, "rgba(255,190,210,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(76,25,49,.42)"; ctx.lineWidth = 7;
  for (const side of [0, WIDTH]) {
    ctx.beginPath();
    ctx.moveTo(side, 1080);
    ctx.bezierCurveTo(side + (side ? -135 : 135), 790, side + (side ? -24 : 24), 540,
      side + (side ? -155 : 155), 320);
    ctx.stroke();
  }
}
function drawSummer() {
  fillGradient([[0, "#81c5d5"], [.48, "#e8c89d"], [1, "#3f8291"]]);
  glow(1450, 255, 230, "rgba(255,246,202,.9)");
  const sea = ctx.createLinearGradient(0, 610, 0, 1080);
  sea.addColorStop(0, "#6cb6b8"); sea.addColorStop(1, "#164e68");
  ctx.fillStyle = sea; ctx.fillRect(0, 620, WIDTH, 460);
  mountain([[0,650],[190,540],[360,610],[540,510],[710,650],[910,575],[1110,660],[1330,560],[1540,650],[1730,550],[1920,640]], "rgba(53,111,117,.7)");
  ctx.strokeStyle = "rgba(224,249,237,.34)"; ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const y = 680 + i * 23, x = 500 + (i % 5) * 190;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 70, y - 8, x + 130, y + 8, x + 210, y); ctx.stroke();
  }
}
function drawCyberpunk(random) {
  fillGradient([[0, "#0b1027"], [.56, "#281743"], [1, "#070c19"]]);
  glow(500, 480, 500, "rgba(215,43,165,.26)");
  glow(1460, 480, 560, "rgba(30,180,235,.24)");
  stars(random, 100, "#b6d8ff");
  ctx.fillStyle = "#0b1020";
  for (let x = 0; x < WIDTH;) {
    const w = 48 + random() * 90, h = 190 + random() * 430;
    ctx.fillRect(x, 850 - h, w, h);
    ctx.strokeStyle = random() > .5 ? "rgba(255,69,190,.7)" : "rgba(52,219,255,.65)";
    ctx.lineWidth = 3; ctx.strokeRect(x + 3, 850 - h + 4, w - 6, h - 8);
    for (let wy = 850 - h + 24; wy < 825; wy += 34) for (let wx = x + 12; wx < x + w - 8; wx += 24) {
      ctx.fillStyle = random() > .5 ? "rgba(63,219,255,.42)" : "rgba(255,78,189,.34)";
      ctx.fillRect(wx, wy, 7, 13);
    }
    x += w + 12;
  }
  ctx.strokeStyle = "rgba(73,210,255,.24)"; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const y = 850 + i * i * 0.55;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
  }
}
function drawAurora(random) {
  fillGradient([[0, "#071629"], [.55, "#173244"], [1, "#111b31"]]);
  stars(random, 92, "#dcebf5");
  // Soft aurora ribbons stay in the upper sky; no bright bands cross the portrait area.
  for (let i = 0; i < 4; i++) {
    const y = 34 + i * 34;
    const gradient = ctx.createLinearGradient(0, y, WIDTH, y + 105);
    gradient.addColorStop(0, "rgba(64,207,174,0)");
    gradient.addColorStop(.35, "rgba(70,220,177,.12)");
    gradient.addColorStop(.7, "rgba(119,155,255,.10)");
    gradient.addColorStop(1, "rgba(95,214,202,0)");
    ctx.strokeStyle = gradient; ctx.lineWidth = 22 - i * 3;
    ctx.beginPath();
    ctx.moveTo(-80, y + 45);
    ctx.bezierCurveTo(420, y - 30, 1120, y + 90, 2020, y + 8);
    ctx.stroke();
  }
  mountain([[0,820],[180,700],[370,800],[590,650],[800,810],[1010,690],[1240,820],[1480,660],[1680,800],[1870,680],[1920,720]], "#101d31");
}
function drawSakura(random) {
  fillGradient([[0, "#26324c"], [.5, "#795b73"], [1, "#302a43"]]);
  glow(970, 340, 320, "rgba(255,214,209,.34)");
  mountain([[0,790],[240,700],[470,790],[690,680],[930,795],[1170,710],[1400,790],[1610,690],[1810,795],[1920,750]], "#353248");
  // Keep the recognizable blossom-tree silhouettes in the far side margins, leaving the portrait centre quiet.
  ctx.save();
  ctx.strokeStyle = "rgba(32,29,42,.48)";
  ctx.lineCap = "round";
  for (const side of [0, WIDTH]) {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(side, 1010);
    ctx.bezierCurveTo(side + (side ? -95 : 95), 820, side + (side ? -55 : 55), 650, side + (side ? -145 : 145), 440);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const x = side + (side ? -1 : 1) * (42 + i * 18), y = 720 - i * 45;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (side ? -55 : 55), y - 45, x + (side ? -95 : 95), y - 86);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Blossoms stay near the outer thirds; none are placed over the central figure.
  for (let i = 0; i < 76; i++) {
    const side = random() < .5 ? 0 : 1;
    const x = side ? 1600 + random() * 320 : random() * 320;
    const y = 150 + random() * 690;
    ctx.fillStyle = `rgba(255,190,211,${0.10 + random() * 0.18})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + random() * 5, 2 + random() * 3, random(), 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawDesert(random) {
  fillGradient([[0, "#362c43"], [.46, "#c47769"], [1, "#472b38"]]);
  glow(1430, 315, 280, "rgba(255,216,161,.82)");
  ctx.fillStyle = "rgba(255,222,174,.86)"; ctx.beginPath(); ctx.arc(1430, 315, 104, 0, Math.PI * 2); ctx.fill();
  mountain([[0,720],[170,520],[290,560],[450,420],[600,690],[780,580],[960,710],[1150,530],[1320,690],[1520,500],[1740,700],[1920,590]], "#76505a");
  ctx.fillStyle = "#bd806d"; ctx.beginPath(); ctx.moveTo(0,810); ctx.bezierCurveTo(460,640,720,920,1150,760); ctx.bezierCurveTo(1500,650,1700,760,1920,680); ctx.lineTo(1920,1080); ctx.lineTo(0,1080); ctx.fill();
  ctx.fillStyle = "#e3a47c"; ctx.beginPath(); ctx.moveTo(0,920); ctx.bezierCurveTo(520,760,950,1020,1390,870); ctx.bezierCurveTo(1640,800,1770,850,1920,800); ctx.lineTo(1920,1080); ctx.lineTo(0,1080); ctx.fill();
  stars(random, 55, "#ffe5c4");
}
function drawGreenhouse(random) {
  fillGradient([[0, "#142b2b"], [.52, "#294b42"], [1, "#101c25"]]);
  glow(960, 300, 650, "rgba(196,225,181,.22)");
  // Glasshouse ribs are deliberately confined to the far margins, not drawn across the portrait area.
  ctx.save();
  ctx.strokeStyle = "rgba(199,237,214,.12)";
  ctx.lineWidth = 5;
  for (const side of [0, WIDTH]) {
    for (let i = 0; i < 3; i++) {
      const sign = side ? -1 : 1;
      const x = side + sign * (26 + i * 72);
      ctx.beginPath();
      ctx.moveTo(x, -30);
      ctx.bezierCurveTo(x + sign * 55, 250, x + sign * 65, 730, x + sign * 12, 1110);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(201,237,208,.09)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 115); ctx.quadraticCurveTo(120, 5, 245, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(WIDTH, 115); ctx.quadraticCurveTo(WIDTH - 120, 5, WIDTH - 245, 0); ctx.stroke();
  // Foliage sits in the lower corners, away from the model silhouette.
  for (const side of [0, WIDTH]) {
    const sign = side ? -1 : 1;
    for (let i = 0; i < 13; i++) {
      const x = side + sign * (28 + random() * 180);
      const y = 680 + random() * 340;
      const radius = 17 + random() * 18;
      ctx.fillStyle = `rgba(114,164,119,${0.10 + random() * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.65, radius * .48, sign * (-.35 + random() * .7), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRainyWindow(random) {
  fillGradient([[0,"#111b2b"],[.48,"#293b4c"],[1,"#111a28"]]);
  glow(190,330,360,"rgba(111,169,205,.18)");
  glow(1710,305,330,"rgba(255,188,133,.16)");
  for (const side of [0,1]) {
    const sign=side?-1:1, root=side?WIDTH:0;
    ctx.fillStyle="rgba(8,15,26,.22)";ctx.fillRect(side?WIDTH-330:0,0,330,HEIGHT);
    ctx.strokeStyle="rgba(183,210,229,.13)";ctx.lineWidth=5;
    for(let i=0;i<3;i++){const x=root+sign*(34+i*92);ctx.beginPath();ctx.moveTo(x,-20);ctx.lineTo(x+sign*16,HEIGHT+20);ctx.stroke();}
    ctx.strokeStyle="rgba(190,219,239,.11)";ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(root,320);ctx.lineTo(root+sign*330,300);ctx.stroke();
    for(let i=0;i<18;i++){
      const x=root+sign*(18+random()*300),y=130+random()*820,r=3+random()*12;
      glow(x,y,r*3,random()>.5?"rgba(255,190,130,.17)":"rgba(119,193,231,.16)");
    }
  }
  edgeStars(random,24,"#d8eafa");
}
function drawMidnightGallery(random) {
  fillGradient([[0,"#0c101a"],[.52,"#202634"],[1,"#0b1019"]]);
  glow(175,260,310,"rgba(238,204,159,.12)");glow(1740,260,330,"rgba(184,203,235,.12)");
  for(const side of [0,1]){
    const x=side?WIDTH-360:0;
    ctx.fillStyle="rgba(5,8,14,.28)";ctx.fillRect(x,0,360,HEIGHT);
    for(let i=0;i<3;i++){
      const left=side?WIDTH-305+i*96:26+i*96,top=170+(i%2)*110;
      ctx.strokeStyle="rgba(211,193,164,.22)";ctx.lineWidth=5;ctx.strokeRect(left,top,70,112);
      ctx.fillStyle="rgba(186,174,159,.055)";ctx.fillRect(left+6,top+6,58,100);
      glow(left+35,top+10,90,"rgba(255,220,177,.08)");
    }
  }
  edgeStars(random,34,"#e4d6c1");
}
function drawGoldenLoft(random) {
  fillGradient([[0,"#3b2c32"],[.48,"#9c6c55"],[1,"#2a2026"]]);
  glow(1640,235,420,"rgba(255,216,161,.28)");
  for(const side of [0,1]){
    const x=side?WIDTH-365:0,sign=side?-1:1;
    ctx.fillStyle="rgba(20,17,22,.22)";ctx.fillRect(x,0,365,HEIGHT);
    ctx.strokeStyle="rgba(255,222,180,.16)";ctx.lineWidth=7;
    for(let i=0;i<3;i++){const rail=x+26+i*104;ctx.beginPath();ctx.moveTo(rail,0);ctx.lineTo(rail+sign*18,HEIGHT);ctx.stroke();}
    const beam=ctx.createLinearGradient(x,0,x+sign*360,HEIGHT);
    beam.addColorStop(0,"rgba(255,220,164,.11)");beam.addColorStop(1,"rgba(255,220,164,0)");
    ctx.fillStyle=beam;ctx.fillRect(x,0,sign*360,HEIGHT);
  }
  ctx.strokeStyle="rgba(255,231,196,.13)";ctx.lineWidth=3;
  for(let i=0;i<5;i++){const y=760+i*56;ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(WIDTH*.5,y-18,WIDTH,y);ctx.stroke();}
  edgeStars(random,18,"#ffe2b5");
}
function drawAutumnConservatory(random) {
  fillGradient([[0,"#1c2930"],[.5,"#665044"],[1,"#191f27"]]);
  glow(1640,245,360,"rgba(239,169,104,.23)");
  for(const side of [0,1]){
    const root=side?WIDTH:0,sign=side?-1:1;
    ctx.strokeStyle="rgba(216,190,151,.13)";ctx.lineWidth=5;
    for(let i=0;i<3;i++){const x=root+sign*(24+i*84);ctx.beginPath();ctx.moveTo(x,-30);ctx.quadraticCurveTo(x+sign*90,390,x+sign*22,1080);ctx.stroke();}
    for(let i=0;i<24;i++){
      const x=root+sign*(20+random()*320),y=380+random()*650,size=9+random()*18;
      ctx.fillStyle=["rgba(185,91,48,.14)","rgba(213,145,70,.13)","rgba(117,129,76,.12)"][i%3];
      ctx.beginPath();ctx.ellipse(x,y,size*1.35,size*.48,sign*(-.7+random()*1.4),0,Math.PI*2);ctx.fill();
    }
  }
  edgeStars(random,18,"#f2d0a7");
}
function drawDeepOcean(random) {
  fillGradient([[0,"#061525"],[.48,"#0c3550"],[1,"#061421"]]);
  glow(180,200,370,"rgba(47,154,194,.19)");glow(1740,190,390,"rgba(59,183,201,.15)");
  for(const side of [0,1]){
    const root=side?WIDTH:0,sign=side?-1:1;
    const ray=ctx.createLinearGradient(root,0,root+sign*430,HEIGHT);
    ray.addColorStop(0,"rgba(122,220,230,.14)");ray.addColorStop(1,"rgba(73,182,220,0)");
    ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(root,0);ctx.lineTo(root+sign*90,0);
    ctx.lineTo(root+sign*430,HEIGHT);ctx.lineTo(root+sign*285,HEIGHT);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(98,206,221,.14)";ctx.lineWidth=3;
    for(let i=0;i<6;i++){const y=740+i*54;ctx.beginPath();ctx.moveTo(root,y);ctx.bezierCurveTo(root+sign*90,y-20,root+sign*220,y+18,root+sign*390,y-4);ctx.stroke();}
    ctx.fillStyle="rgba(15,57,73,.78)";
    for(let i=0;i<10;i++){const x=root+sign*(22+i*37),height=80+(i*31)%155;ctx.fillRect(x-7,HEIGHT-height,14,height);}
  }
  edgeStars(random,42,"#bcebf1");
}

const DRAWERS = {
  studio: drawStudio, christmas: drawWinter, halloween: drawHaunted, valentine: drawValentine,
  summer: drawSummer, cyberpunk: drawCyberpunk, aurora: drawAurora, sakura: drawSakura,
  desert: drawDesert, greenhouse: drawGreenhouse, "rainy-window": drawRainyWindow,
  "midnight-gallery": drawMidnightGallery, "golden-hour-loft": drawGoldenLoft,
  "autumn-conservatory": drawAutumnConservatory, "deep-ocean": drawDeepOcean,
};

// Shared edge treatment for the quieter portrait-first environments.
function edgeStars(random, count, color = "#ffffff") {
  for (let i = 0; i < count; i++) {
    const x = random() < .5 ? random() * 390 : WIDTH - random() * 390;
    const y = 38 + random() * 650, radius = .45 + random() * 1.25;
    ctx.globalAlpha = .14 + random() * .32;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function edgeMass(side, points, color) {
  ctx.beginPath();
  ctx.moveTo(side ? WIDTH : 0, HEIGHT);
  for (const [x, y] of points) ctx.lineTo(side ? WIDTH - x : x, y);
  ctx.lineTo(side ? WIDTH - points[points.length - 1][0] : points[points.length - 1][0], HEIGHT);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function drawWinterPortrait(random) {
  fillGradient([[0,"#111b2d"],[.54,"#25374a"],[1,"#101a29"]]);
  glow(255,220,205,"rgba(195,220,237,.20)");
  glow(1655,185,160,"rgba(221,229,238,.13)");
  edgeStars(random,58,"#e6f1ff");
  edgeMass(0,[[0,730],[40,650],[100,680],[165,525],[220,630],[285,590],[360,770]],"#25364a");
  edgeMass(1,[[0,760],[65,660],[125,690],[190,545],[255,650],[315,620],[390,790]],"#26384b");
  ctx.strokeStyle="rgba(224,239,248,.20)"; ctx.lineWidth=2;
  for (const side of [0,1]) {
    const x=side?WIDTH-250:250;
    ctx.beginPath(); ctx.moveTo(x,HEIGHT); ctx.quadraticCurveTo(x+(side?-95:95),875,x+(side?-35:35),790); ctx.stroke();
  }
}
function drawHauntedPortrait(random) {
  fillGradient([[0,"#100f22"],[.55,"#27213b"],[1,"#10111e"]]);
  glow(1645,235,175,"rgba(255,177,124,.28)");
  edgeStars(random,52,"#d6c8f1");
  ctx.fillStyle="#e5d5c8"; ctx.globalAlpha=.36;
  ctx.beginPath(); ctx.arc(1645,235,63,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  for (const side of [0,1]) {
    for (let i=0;i<5;i++) {
      const x=side?WIDTH-390+i*68:i*70, w=34+(i%3)*9, h=110+((i*47)%150);
      ctx.fillStyle="#121321"; ctx.fillRect(x,820-h,w,h);
      ctx.fillStyle="rgba(236,162,117,.24)";
      for(let wy=820-h+22;wy<800;wy+=32) for(let wx=x+9;wx<x+w-7;wx+=18) ctx.fillRect(wx,wy,5,9);
    }
    ctx.strokeStyle="rgba(10,12,20,.82)"; ctx.lineWidth=9; ctx.lineCap="round";
    const root=side?WIDTH:0, sign=side?-1:1;
    ctx.beginPath(); ctx.moveTo(root,980); ctx.bezierCurveTo(root+sign*125,790,root+sign*58,620,root+sign*165,430); ctx.stroke();
    ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(root+sign*95,690); ctx.lineTo(root+sign*205,590); ctx.stroke();
  }
}
function drawSummerPortrait(random) {
  fillGradient([[0,"#21475c"],[.47,"#397b86"],[1,"#102e43"]]);
  glow(1640,305,205,"rgba(255,229,175,.40)");
  ctx.fillStyle="rgba(255,226,177,.62)"; ctx.beginPath(); ctx.arc(1640,305,68,0,Math.PI*2); ctx.fill();
  edgeMass(0,[[0,700],[85,615],[170,650],[255,590],[350,730]],"rgba(20,66,77,.70)");
  edgeMass(1,[[0,735],[85,650],[170,680],[260,610],[390,760]],"rgba(18,62,77,.68)");
  ctx.strokeStyle="rgba(190,235,226,.20)"; ctx.lineWidth=2;
  for(const side of [0,1]) for(let i=0;i<7;i++) {
    const start=side?WIDTH-330:0, end=side?WIDTH:330, y=755+i*37;
    ctx.beginPath(); ctx.moveTo(start,y);
    ctx.quadraticCurveTo((start+end)/2,y-8,end,y+2); ctx.stroke();
  }
  edgeStars(random,20,"#e6f5ed");
}
function drawCyberpunkPortrait(random) {
  fillGradient([[0,"#0b1022"],[.54,"#17162e"],[1,"#080d19"]]);
  glow(145,540,350,"rgba(227,56,167,.17)");
  glow(1780,495,370,"rgba(38,181,223,.18)");
  edgeStars(random,44,"#b8d8f2");
  for(const side of [0,1]) {
    const base=side?WIDTH-375:0;
    for(let i=0;i<5;i++) {
      const x=base+i*side*-1 + (side?0:i*3), w=42+(i%2)*24, h=170+((i*83)%300);
      const left=side?WIDTH-18-i*72:18+i*72;
      ctx.fillStyle="#0a1020"; ctx.fillRect(left,850-h,w,h);
      ctx.strokeStyle=i%2?"rgba(67,222,255,.27)":"rgba(255,73,190,.25)";
      ctx.lineWidth=2; ctx.strokeRect(left+4,850-h+5,w-8,h-10);
      ctx.fillStyle=i%2?"rgba(66,205,239,.22)":"rgba(244,87,190,.18)";
      for(let wy=850-h+22;wy<830;wy+=30) ctx.fillRect(left+11,wy,6,11);
    }
  }
}
function drawAuroraPortrait(random) {
  fillGradient([[0,"#071627"],[.58,"#112c40"],[1,"#0d182c"]]);
  edgeStars(random,78,"#dcebf5");
  for(const side of [0,1]) for(let i=0;i<3;i++) {
    const x0=side?WIDTH-20:20, x1=side?WIDTH-710:710, y=65+i*48;
    const gradient=ctx.createLinearGradient(x0,y,x1,y+70);
    gradient.addColorStop(0,"rgba(70,215,178,0)");
    gradient.addColorStop(.45,"rgba(70,215,178,.11)");
    gradient.addColorStop(1,"rgba(113,159,246,0)");
    ctx.strokeStyle=gradient; ctx.lineWidth=17-i*3;
    ctx.beginPath(); ctx.moveTo(x0,y+35);
    ctx.bezierCurveTo(side?WIDTH-240:240,y-26,side?WIDTH-430:430,y+75,x1,y+10);
    ctx.stroke();
  }
  edgeMass(0,[[0,890],[95,800],[180,850],[260,770],[360,930]],"rgba(17,37,54,.86)");
  edgeMass(1,[[0,925],[95,830],[185,880],[275,790],[390,940]],"rgba(17,37,54,.86)");
}
function drawDesertPortrait(random) {
  fillGradient([[0,"#28243a"],[.48,"#6d4b58"],[1,"#251d2d"]]);
  glow(1660,310,210,"rgba(255,208,148,.34)");
  ctx.fillStyle="rgba(255,219,166,.60)"; ctx.beginPath(); ctx.arc(1660,310,59,0,Math.PI*2); ctx.fill();
  edgeMass(0,[[0,825],[90,690],[170,735],[255,640],[350,820]],"#57404b");
  edgeMass(1,[[0,845],[85,715],[175,750],[265,660],[395,850]],"#5b4049");
  ctx.strokeStyle="rgba(238,177,132,.22)"; ctx.lineWidth=3;
  for(const side of [0,1]) {
    const sign=side?-1:1, x=side?WIDTH:0;
    ctx.beginPath(); ctx.moveTo(x,1010);
    ctx.bezierCurveTo(x+sign*110,925,x+sign*220,1000,x+sign*355,875); ctx.stroke();
  }
  edgeStars(random,28,"#f5d5b5");
}
function drawGreenhousePortrait(random) {
  fillGradient([[0,"#102625"],[.52,"#1d3e37"],[1,"#0d1d24"]]);
  glow(230,240,280,"rgba(155,201,150,.16)");
  glow(1690,255,300,"rgba(177,219,164,.13)");
  ctx.save(); ctx.strokeStyle="rgba(197,232,202,.095)"; ctx.lineWidth=4;
  for(const side of [0,1]) {
    const sign=side?-1:1, root=side?WIDTH:0;
    for(let i=0;i<3;i++) {
      const x=root+sign*(22+i*78);
      ctx.beginPath(); ctx.moveTo(x,-30);
      ctx.quadraticCurveTo(x+sign*95,380,x+sign*20,1080); ctx.stroke();
    }
  }
  ctx.restore();
  for(const side of [0,1]) {
    const sign=side?-1:1, root=side?WIDTH:0;
    for(let i=0;i<15;i++) {
      const x=root+sign*(25+random()*185), y=740+random()*330, r=9+random()*15;
      ctx.fillStyle="rgba(119,167,118,.13)";
      ctx.beginPath(); ctx.ellipse(x,y,r*1.5,r*.48,sign*(-.4+random()*.8),0,Math.PI*2); ctx.fill();
    }
  }
}

DRAWERS.christmas = drawWinterPortrait;
DRAWERS.halloween = drawHauntedPortrait;
DRAWERS.summer = drawSummerPortrait;
DRAWERS.cyberpunk = drawCyberpunkPortrait;
DRAWERS.aurora = drawAuroraPortrait;
DRAWERS.desert = drawDesertPortrait;
DRAWERS.greenhouse = drawGreenhousePortrait;

// Individual themes use different motion languages rather than sharing one generic particle effect.
const MOTION_COUNTS = {
  studio: 8, christmas: 46, halloween: 28, valentine: 24, summer: 22,
  cyberpunk: 24, aurora: 0, sakura: 30, desert: 34, greenhouse: 28,
  "rainy-window": 34, "midnight-gallery": 16, "golden-hour-loft": 18,
  "autumn-conservatory": 30, "deep-ocean": 24,
};
function resetThemeMotion(theme) {
  const id = theme.environment ?? theme.id;
  const random = seeded(0xA18F00D + id.length * 719);
  motionStates = [];
  motionTime = 0;
  motionAccumulator = 0;
  motionFade = 0;
  for (let i = 0; i < (MOTION_COUNTS[id] ?? 12); i++) {
    const side = random() < .5 ? -1 : 1;
    const edgeX = side < 0 ? random() * 470 : WIDTH - random() * 470;
    const lower = id === "desert" || id === "summer" || id === "autumn-conservatory";
    const y = id === "deep-ocean" ? 430 + random() * 650 : lower ? 610 + random() * 460 : random() * HEIGHT;
    motionStates.push({
      x: id === "christmas" ? random() * WIDTH : edgeX,
      y,
      side,
      size: 1.1 + random() * (id === "christmas" ? 2.8 : 4.8),
      alpha: .16 + random() * .38,
      vx: (random() - .5) * (id === "cyberpunk" ? 180 : id === "summer" ? 34 : 19),
      vy: id === "christmas" ? 24 + random() * 56
        : id === "halloween" ? -(18 + random() * 48)
        : id === "desert" ? -(2 + random() * 9)
        : id === "summer" ? (random() - .5) * 5
        : id === "greenhouse" ? -(4 + random() * 13)
        : id === "rainy-window" ? 72 + random() * 118
        : id === "deep-ocean" ? -(12 + random() * 22)
        : id === "autumn-conservatory" ? 12 + random() * 25
        : 5 + random() * 20,
      rotation: random() * Math.PI * 2,
      spin: (random() - .5) * (id === "sakura" ? 1.2 : .75),
      phase: random() * Math.PI * 2,
      sway: 8 + random() * 28,
    });
  }
}
function motionGlow(x, y, radius, colour, strength = 1) {
  const gradient = motionCtx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  const previousAlpha = motionCtx.globalAlpha;
  motionCtx.globalAlpha = previousAlpha * strength;
  motionCtx.fillStyle = gradient;
  motionCtx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  motionCtx.globalAlpha = previousAlpha;
}
function drawMotionPetal(p, blossoms = false) {
  motionCtx.save();
  motionCtx.translate(p.x, p.y);
  motionCtx.rotate(p.rotation);
  if (blossoms) {
    motionCtx.fillStyle = "rgba(255,206,222,.72)";
    for (let i = 0; i < 5; i++) {
      motionCtx.save();
      motionCtx.rotate(i * Math.PI * 2 / 5);
      motionCtx.beginPath();
      motionCtx.ellipse(0, -p.size * 1.25, p.size * .68, p.size * 1.25, 0, 0, Math.PI * 2);
      motionCtx.fill();
      motionCtx.restore();
    }
    motionCtx.fillStyle = "rgba(255,239,194,.8)";
    motionCtx.beginPath(); motionCtx.arc(0, 0, Math.max(1.2, p.size * .28), 0, Math.PI * 2); motionCtx.fill();
  } else {
    motionCtx.fillStyle = "rgba(255,177,204,.82)";
    motionCtx.beginPath();
    motionCtx.moveTo(0, -p.size * 1.7);
    motionCtx.bezierCurveTo(p.size * 1.4, -p.size * .5, p.size * 1.05, p.size * 1.1, 0, p.size * 1.55);
    motionCtx.bezierCurveTo(-p.size * 1.05, p.size * 1.1, -p.size * 1.4, -p.size * .5, 0, -p.size * 1.7);
    motionCtx.fill();
  }
  motionCtx.restore();
}
function drawThemeMotion(id, dt) {
  if (reducedMotion || document.hidden) {
    motionCtx.clearRect(0, 0, WIDTH, HEIGHT);
    return;
  }
  motionTime += dt;
  motionFade = Math.min(1, motionFade + dt * 1.8);
  const t = motionTime;
  motionCtx.clearRect(0, 0, WIDTH, HEIGHT);
  motionCtx.save();
  motionCtx.globalAlpha = motionFade;

  if (id === "studio") {
    // Slow studio softbox sweeps and a faint floor reflection keep the default scene from feeling dead.
    for (const base of [250, 1670]) {
      const x = base + Math.sin(t * .22 + base) * 26;
      const gradient = motionCtx.createLinearGradient(x - 105, 0, x + 105, 0);
      gradient.addColorStop(0, "rgba(255,244,235,0)");
      gradient.addColorStop(.5, "rgba(255,240,226,.085)");
      gradient.addColorStop(1, "rgba(255,244,235,0)");
      motionCtx.fillStyle = gradient; motionCtx.fillRect(x - 105, 120, 210, 760);
    }
    motionGlow(960, 900, 420, "rgba(255,219,202,.06)", .55 + .15 * Math.sin(t * .35));
  } else if (id === "christmas") {
    const pulse = .75 + .12 * Math.sin(t * .32);
    motionGlow(255, 220, 245, "rgba(222,238,255,.15)", pulse);
    motionGlow(1655, 185, 205, "rgba(255,220,194,.12)", pulse);
    const fog = motionCtx.createLinearGradient(0, 790, 0, 1080);
    fog.addColorStop(0, "rgba(211,229,242,0)");
    fog.addColorStop(1, "rgba(211,229,242,.055)");
    motionCtx.fillStyle = fog; motionCtx.fillRect(0, 790, WIDTH, 290);
  } else if (id === "halloween") {
    const pulse = .78 + .17 * Math.sin(t * .5);
    motionGlow(1645, 235, 235, "rgba(255,190,146,.16)", pulse);
    // Fog rolls in short banks at the far edges; it never sweeps across the portrait centre.
    for (let side = 0; side < 2; side++) {
      const sign = side ? -1 : 1;
      const edge = side ? WIDTH : 0;
      for (let i = 0; i < 3; i++) {
        const drift = (t * 13 + i * 145) % 440;
        const x = edge + sign * drift;
        motionGlow(x, 1010 + Math.sin(t * .32 + i + side) * 18, 155, "rgba(158,133,190,.05)", .7);
      }
    }
  } else if (id === "valentine") {
    for (let i = 0; i < 9; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side < 0 ? 70 + (i * 37) % 280 : WIDTH - 70 - (i * 43) % 280;
      const y = 110 + (i * 113) % 780;
      const pulse = .35 + .25 * (1 + Math.sin(t * .52 + i * 1.7));
      motionGlow(x, y, 28 + (i % 3) * 12, "rgba(255,194,216,.11)", pulse);
    }
  } else if (id === "summer") {
    const sunPulse = .78 + .16 * Math.sin(t * .42);
    motionGlow(1640, 305, 270, "rgba(255,226,173,.20)", sunPulse);
    motionCtx.save();
    motionCtx.strokeStyle = "rgba(220,245,233,.19)";
    motionCtx.lineWidth = 2;
    for (let side = 0; side < 2; side++) {
      const left = side ? WIDTH - 420 : 0;
      const right = side ? WIDTH : 420;
      for (let row = 0; row < 7; row++) {
        const y = 745 + row * 42;
        const drift = (t * (12 + row * 1.7)) % 90;
        motionCtx.beginPath();
        motionCtx.moveTo(left - drift, y);
        motionCtx.bezierCurveTo(left + 95, y - 8 + Math.sin(t + row) * 3, right - 80, y + 8, right + drift, y - 2);
        motionCtx.stroke();
      }
    }
    motionCtx.restore();
  } else if (id === "cyberpunk") {
    const pulse = .55 + .25 * (1 + Math.sin(t * 1.8));
    for (const side of [0, 1]) {
      const origin = side ? WIDTH - 390 : 25;
      for (let i = 0; i < 5; i++) {
        const x = origin + i * 72;
        const y = 400 + ((i * 97) % 330);
        motionGlow(x + 22, y + 20, 52, i % 2 ? "rgba(62,221,255,.16)" : "rgba(255,75,190,.15)", pulse * (.5 + .1 * i));
        motionCtx.fillStyle = i % 2 ? "rgba(73,228,255,.28)" : "rgba(255,88,196,.24)";
        motionCtx.globalAlpha = motionFade * (.35 + .18 * Math.sin(t * 2.1 + i));
        motionCtx.fillRect(x, y, 42, 3);
      }
    }
    motionCtx.globalAlpha = motionFade;
    for (let side = 0; side < 2; side++) {
      const x = side ? WIDTH - 420 + ((t * 145) % 420) : ((t * 145) % 420);
      const y = 280 + ((t * 75 + side * 190) % 570);
      const gradient = motionCtx.createLinearGradient(x - 70, y, x + 70, y);
      gradient.addColorStop(0, "rgba(73,228,255,0)");
      gradient.addColorStop(.5, "rgba(73,228,255,.18)");
      gradient.addColorStop(1, "rgba(73,228,255,0)");
      motionCtx.fillStyle = gradient; motionCtx.fillRect(x - 70, y, 140, 2);
    }
  } else if (id === "aurora") {
    // The aurora now breathes and undulates in the sky instead of reading as a frozen painted stripe.
    for (let ribbon = 0; ribbon < 4; ribbon++) {
      const baseY = 70 + ribbon * 35;
      const wave = Math.sin(t * .23 + ribbon * 1.1) * 24;
      const gradient = motionCtx.createLinearGradient(0, baseY, WIDTH, baseY + 90);
      gradient.addColorStop(0, "rgba(91,232,189,0)");
      gradient.addColorStop(.24, "rgba(91,232,189,.085)");
      gradient.addColorStop(.55, "rgba(115,181,255,.09)");
      gradient.addColorStop(1, "rgba(91,232,189,0)");
      motionCtx.strokeStyle = gradient;
      motionCtx.lineWidth = 22 - ribbon * 3;
      motionCtx.beginPath();
      motionCtx.moveTo(-30, baseY + wave);
      motionCtx.bezierCurveTo(420, baseY - 42 - wave, 1100, baseY + 78 + wave, WIDTH + 30, baseY + 10 - wave);
      motionCtx.stroke();
    }
  } else if (id === "sakura") {
    motionGlow(960, 230, 420, "rgba(255,211,216,.055)", .65 + .1 * Math.sin(t * .22));
  } else if (id === "desert") {
    // Heat shimmer is suggested by slow, broken air-ripple lines along the lower side dunes.
    motionCtx.lineWidth = 2;
    for (let side = 0; side < 2; side++) {
      const left = side ? WIDTH - 440 : 0;
      const direction = side ? -1 : 1;
      for (let row = 0; row < 8; row++) {
        const y = 760 + row * 34;
        motionCtx.strokeStyle = "rgba(255,207,157,.075)";
        motionCtx.beginPath();
        motionCtx.moveTo(left, y);
        motionCtx.bezierCurveTo(left + direction * 120, y + Math.sin(t * .7 + row) * 7,
          left + direction * 260, y - Math.sin(t * .55 + row * 1.4) * 8, left + direction * 420, y + 2);
        motionCtx.stroke();
      }
    }
    motionGlow(1660, 310, 260, "rgba(255,205,144,.13)", .72 + .12 * Math.sin(t * .26));
  } else if (id === "rainy-window") {
    const pulse=.72+.16*Math.sin(t*.38);motionGlow(180,320,245,"rgba(121,181,220,.17)",pulse);motionGlow(1740,285,230,"rgba(255,184,132,.14)",pulse);
    motionCtx.strokeStyle="rgba(186,220,239,.11)";motionCtx.lineWidth=2;
    for(const side of [0,1])for(let i=0;i<10;i++){const x=side?WIDTH-28-i*34:28+i*34,y=(t*115+i*113)%HEIGHT;motionCtx.beginPath();motionCtx.moveTo(x,y);motionCtx.lineTo(x-5,y+34);motionCtx.stroke();}
  } else if (id === "midnight-gallery") {
    motionGlow(175,265,220,"rgba(255,220,177,.10)",.7+.18*Math.sin(t*.35));motionGlow(1740,270,230,"rgba(187,207,239,.10)",.7+.18*Math.sin(t*.31));
  } else if (id === "golden-hour-loft") {
    const glow=.72+.16*Math.sin(t*.28);motionGlow(1640,240,290,"rgba(255,217,159,.18)",glow);
    for(const side of [0,1]){const x=side?WIDTH-360:0,sign=side?-1:1,beam=motionCtx.createLinearGradient(x,100,x+sign*330,760);beam.addColorStop(0,"rgba(255,226,177,0)");beam.addColorStop(.5,"rgba(255,226,177,.065)");beam.addColorStop(1,"rgba(255,226,177,0)");motionCtx.fillStyle=beam;motionCtx.fillRect(x,80,sign*330,720);}
  } else if (id === "autumn-conservatory") {
    motionGlow(1640,235,280,"rgba(236,167,104,.13)",.7+.17*Math.sin(t*.24));
  } else if (id === "deep-ocean") {
    for(let side=0;side<2;side++){const x=side?WIDTH-230:230,beam=motionCtx.createLinearGradient(x,0,x+(side?-170:170),720);beam.addColorStop(0,"rgba(110,221,231,.10)");beam.addColorStop(1,"rgba(110,221,231,0)");motionCtx.fillStyle=beam;motionCtx.fillRect(x-100,0,200,760);}
    motionGlow(180,340,250,"rgba(50,166,201,.09)",.75+.12*Math.sin(t*.4));motionGlow(1740,365,260,"rgba(59,193,206,.08)",.75+.12*Math.sin(t*.36));
  } else if (id === "greenhouse") {
    // Sunbeams drift slowly through the glass ribs, with a soft leaf-shadow movement at the sides.
    for (let side = 0; side < 2; side++) {
      const base = side ? WIDTH - 180 : 180;
      const x = base + Math.sin(t * .16 + side) * 34;
      const beam = motionCtx.createLinearGradient(x - 160, 100, x + 180, 760);
      beam.addColorStop(0, "rgba(223,246,194,0)");
      beam.addColorStop(.5, "rgba(223,246,194,.075)");
      beam.addColorStop(1, "rgba(223,246,194,0)");
      motionCtx.fillStyle = beam;
      motionCtx.beginPath(); motionCtx.moveTo(x - 120, 80); motionCtx.lineTo(x + 90, 80);
      motionCtx.lineTo(x + 300, 820); motionCtx.lineTo(x + 120, 820); motionCtx.closePath(); motionCtx.fill();
    }
  }

  for (const p of motionStates) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.spin * dt;
    if (id === "christmas") {
      if (p.y > HEIGHT + 14) { p.y = -14; p.x = Math.random() * WIDTH; }
      if (p.x < -12) p.x = WIDTH + 12;
      if (p.x > WIDTH + 12) p.x = -12;
      motionCtx.globalAlpha = motionFade * p.alpha * .72;
      motionCtx.fillStyle = "#eff7ff";
      motionCtx.beginPath(); motionCtx.arc(p.x, p.y, p.size * .58, 0, Math.PI * 2); motionCtx.fill();
      if (p.size > 2.7) {
        motionCtx.strokeStyle = "rgba(225,240,255,.18)"; motionCtx.lineWidth = 1;
        motionCtx.beginPath(); motionCtx.moveTo(p.x, p.y - p.size * 2); motionCtx.lineTo(p.x - p.vx * .045, p.y - p.size * 4); motionCtx.stroke();
      }
    } else if (id === "halloween") {
      if (p.y < 250) { p.y = 1080 + Math.random() * 100; p.x = p.side < 0 ? Math.random() * 400 : WIDTH - Math.random() * 400; }
      motionCtx.globalAlpha = motionFade * p.alpha;
      motionGlow(p.x, p.y, p.size * 5, "rgba(255,145,76,.22)", .75);
      motionCtx.fillStyle = "#ffbf83";
      motionCtx.beginPath(); motionCtx.arc(p.x, p.y, Math.max(1, p.size * .42), 0, Math.PI * 2); motionCtx.fill();
    } else if (id === "valentine" || id === "sakura") {
      const leftEdge = p.side < 0 ? 0 : WIDTH - 450;
      const rightEdge = p.side < 0 ? 450 : WIDTH;
      if (p.y > HEIGHT + 26) { p.y = -24; p.x = p.side < 0 ? Math.random() * 420 : WIDTH - Math.random() * 420; }
      p.x += Math.sin(t * .42 + p.phase) * p.sway * dt;
      if (p.x < leftEdge - 24 || p.x > rightEdge + 24) p.x = p.side < 0 ? Math.random() * 60 : WIDTH - Math.random() * 60;
      motionCtx.globalAlpha = motionFade * p.alpha * .74;
      drawMotionPetal(p, id === "sakura");
    } else if (id === "summer") {
      const leftEdge = p.side < 0 ? 0 : WIDTH - 460;
      const rightEdge = p.side < 0 ? 460 : WIDTH;
      if (p.x < leftEdge - 30 || p.x > rightEdge + 30) {
        p.x = p.side < 0 ? 0 : WIDTH;
        p.y = 640 + Math.random() * 400;
      }
      motionCtx.globalAlpha = motionFade * p.alpha * .8;
      motionCtx.strokeStyle = "rgba(255,247,213,.75)";
      motionCtx.lineWidth = p.size * .5;
      motionCtx.beginPath(); motionCtx.moveTo(p.x - p.size * 2.4, p.y);
      motionCtx.lineTo(p.x + p.size * 2.4, p.y - 1); motionCtx.stroke();
    } else if (id === "cyberpunk") {
      const leftEdge = p.side < 0 ? 0 : WIDTH - 440;
      const rightEdge = p.side < 0 ? 440 : WIDTH;
      if (p.x < leftEdge - 30 || p.x > rightEdge + 30) {
        p.x = p.side < 0 ? 0 : WIDTH;
        p.y = 260 + Math.random() * 620;
      }
      motionCtx.globalAlpha = motionFade * p.alpha * .68;
      motionCtx.fillStyle = p.phase > Math.PI ? "#60eaff" : "#ff6ac7";
      motionCtx.fillRect(p.x, p.y, p.size * 2.8, Math.max(1, p.size * .65));
    } else if (id === "desert") {
      const leftEdge = p.side < 0 ? 0 : WIDTH - 450;
      const rightEdge = p.side < 0 ? 450 : WIDTH;
      if (p.x < leftEdge - 24 || p.x > rightEdge + 24) {
        p.x = p.side < 0 ? Math.random() * 35 : WIDTH - Math.random() * 35;
        p.y = 650 + Math.random() * 430;
      }
      motionCtx.globalAlpha = motionFade * p.alpha * .48;
      motionCtx.fillStyle = "#e8b98d";
      motionCtx.beginPath(); motionCtx.ellipse(p.x, p.y, p.size * 2.4, p.size * .42, p.rotation * .16, 0, Math.PI * 2); motionCtx.fill();
    } else if (id === "rainy-window") {
      if(p.y>HEIGHT+20){p.y=-20;p.x=p.side<0?Math.random()*430:WIDTH-Math.random()*430;}
      motionCtx.globalAlpha=motionFade*p.alpha*.62;motionCtx.strokeStyle="rgba(201,229,244,.62)";motionCtx.lineWidth=Math.max(1,p.size*.28);
      motionCtx.beginPath();motionCtx.moveTo(p.x,p.y);motionCtx.lineTo(p.x-4,p.y+24+p.size*3);motionCtx.stroke();
    } else if (id === "autumn-conservatory") {
      if(p.y>HEIGHT+30){p.y=-30;p.x=p.side<0?Math.random()*430:WIDTH-Math.random()*430;}
      p.x+=Math.sin(t*.38+p.phase)*p.sway*dt;motionCtx.save();motionCtx.translate(p.x,p.y);motionCtx.rotate(p.rotation);
      motionCtx.globalAlpha=motionFade*p.alpha*.58;motionCtx.fillStyle=p.phase>Math.PI?"#b66a43":"#d89a50";
      motionCtx.beginPath();motionCtx.ellipse(0,0,p.size*1.7,p.size*.72,.3,0,Math.PI*2);motionCtx.fill();
      motionCtx.strokeStyle="rgba(255,224,170,.55)";motionCtx.lineWidth=1;motionCtx.beginPath();motionCtx.moveTo(-p.size,0);motionCtx.lineTo(p.size,0);motionCtx.stroke();motionCtx.restore();
    } else if (id === "deep-ocean") {
      if(p.y<120){p.y=HEIGHT+Math.random()*80;p.x=p.side<0?Math.random()*430:WIDTH-Math.random()*430;}
      motionCtx.globalAlpha=motionFade*p.alpha*.52;motionCtx.strokeStyle="rgba(166,231,238,.64)";motionCtx.lineWidth=Math.max(1,p.size*.32);
      motionCtx.beginPath();motionCtx.arc(p.x,p.y,p.size*1.55,0,Math.PI*2);motionCtx.stroke();
      motionCtx.beginPath();motionCtx.arc(p.x-p.size*.55,p.y-p.size*.62,p.size*.32,0,Math.PI*2);motionCtx.stroke();
    } else if (id === "greenhouse") {
      const leftEdge = p.side < 0 ? 0 : WIDTH - 440;
      const rightEdge = p.side < 0 ? 440 : WIDTH;
      if (p.y < -80) { p.y = 1080 + Math.random() * 80; p.x = p.side < 0 ? Math.random() * 430 : WIDTH - Math.random() * 430; }
      if (p.x < leftEdge - 20 || p.x > rightEdge + 20) p.x = p.side < 0 ? Math.random() * 50 : WIDTH - Math.random() * 50;
      motionCtx.globalAlpha = motionFade * p.alpha * .45;
      motionGlow(p.x, p.y, p.size * 3.2, "rgba(224,246,174,.20)", .85);
      motionCtx.fillStyle = "rgba(233,245,192,.85)";
      motionCtx.beginPath(); motionCtx.arc(p.x, p.y, Math.max(1, p.size * .28), 0, Math.PI * 2); motionCtx.fill();
    } else {
      if (p.y > HEIGHT + 18) { p.y = -18; p.x = p.side < 0 ? Math.random() * 420 : WIDTH - Math.random() * 420; }
      if (p.x < -18) p.x = WIDTH + 18;
      if (p.x > WIDTH + 18) p.x = -18;
      motionCtx.globalAlpha = motionFade * p.alpha * .4;
      motionCtx.fillStyle = "#fff1df";
      motionCtx.beginPath(); motionCtx.arc(p.x, p.y, p.size * .35, 0, Math.PI * 2); motionCtx.fill();
    }
  }
  motionCtx.restore();
}

function paintBackdrop(theme) {
  backdrop.style.opacity = "0.72";
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  backdrop.width = Math.min(2880, Math.round(window.innerWidth * ratio));
  backdrop.height = Math.min(1620, Math.round(window.innerHeight * ratio));
  ctx.setTransform(backdrop.width / WIDTH, 0, 0, backdrop.height / HEIGHT, 0, 0);
  const random = seeded(0xB00B1AB + (theme.id.length * 131));
  (DRAWERS[theme.environment ?? theme.id] ?? drawStudio)(random);
  // A stronger low-contrast centre veil protects negative space behind the portrait.
  const veil = ctx.createRadialGradient(WIDTH * .5, HEIGHT * .49, 95, WIDTH * .5, HEIGHT * .49, 900);
  veil.addColorStop(0, "rgba(9,13,20,.30)");
  veil.addColorStop(.52, "rgba(9,13,20,.22)");
  veil.addColorStop(.84, "rgba(9,13,20,.08)");
  veil.addColorStop(1, "rgba(9,13,20,0)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  vignette(theme.environment === "studio" || theme.id === "studio" ? .28 : .42);
  requestAnimationFrame(() => { if (activeTheme?.id === theme.id) backdrop.style.opacity = "1"; });
}

function particleKind(theme) {
  return ({
    studio: "dust", christmas: "snow", halloween: "ember", valentine: "petal",
    summer: "spark", cyberpunk: "square", aurora: "star", sakura: "petal",
    desert: "dust", greenhouse: "leaf", "rainy-window": "rain",
    "midnight-gallery": "dust", "golden-hour-loft": "spark",
    "autumn-conservatory": "leaf", "deep-ocean": "bubble",
  })[theme.environment ?? theme.id] ?? "dust";
}
function makeParticleTexture(kind) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const c = canvas.getContext("2d");
  if (kind === "petal") {
    const g = c.createLinearGradient(24, 10, 70, 86);
    g.addColorStop(0, "rgba(255,250,246,.95)"); g.addColorStop(.45, "rgba(255,175,207,.9)"); g.addColorStop(1, "rgba(210,93,146,.08)");
    c.fillStyle = g; c.beginPath(); c.moveTo(48, 5); c.bezierCurveTo(88, 28, 82, 74, 48, 91);
    c.bezierCurveTo(14, 74, 8, 28, 48, 5); c.fill();
    c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(48, 14); c.quadraticCurveTo(51, 50, 48, 84); c.stroke();
  } else if (kind === "leaf") {
    c.fillStyle = "rgba(199,245,178,.9)"; c.beginPath(); c.moveTo(48, 5); c.bezierCurveTo(92, 24, 80, 80, 48, 91);
    c.bezierCurveTo(16, 80, 4, 24, 48, 5); c.fill();
    c.strokeStyle = "rgba(244,255,228,.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(48, 12); c.lineTo(48, 84); c.stroke();
  } else if (kind === "rain") {
    const g=c.createLinearGradient(48,8,48,88);g.addColorStop(0,"rgba(203,232,248,0)");g.addColorStop(1,"rgba(203,232,248,.9)");c.strokeStyle=g;c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(60,8);c.lineTo(36,88);c.stroke();
  } else if (kind === "bubble") {
    const g=c.createRadialGradient(31,25,2,48,48,42);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.72,"rgba(142,228,240,.05)");g.addColorStop(1,"rgba(177,239,246,.72)");c.fillStyle=g;c.beginPath();c.arc(48,48,40,0,Math.PI*2);c.fill();c.strokeStyle="rgba(224,250,255,.78)";c.lineWidth=3;c.beginPath();c.arc(48,48,36,0,Math.PI*2);c.stroke();
  } else if (kind === "square") {
    c.translate(48, 48); c.rotate(Math.PI / 4); c.fillStyle = "#fff"; c.fillRect(-25, -25, 50, 50);
  } else if (kind === "star" || kind === "spark") {
    const g = c.createRadialGradient(48, 48, 2, 48, 48, 45);
    g.addColorStop(0, "#fff"); g.addColorStop(.25, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    if (kind === "star") { c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(46, 8, 4, 80); c.fillRect(8, 46, 80, 4); }
  } else {
    const g = c.createRadialGradient(48, 48, 1, 48, 48, 45);
    if (kind === "ember") { g.addColorStop(0, "rgba(255,255,218,1)"); g.addColorStop(.3, "rgba(255,160,75,.8)"); }
    else { g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(.4, "rgba(255,255,255,.3)"); }
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
const PARTICLE_PALETTES = {
  studio: ["#ffffff"], christmas: ["#ffffff", "#dcecff"], halloween: ["#ffac65", "#c28bff"],
  valentine: ["#ffc0d2", "#fff0f3"], summer: ["#fff0bd", "#a8f5e8"],
  cyberpunk: ["#65f1ff", "#ff57c9"], aurora: ["#9af3d7", "#c0d7ff"],
  sakura: ["#ffc2d7", "#fff0f3"], desert: ["#f9d7a2"], greenhouse: ["#c8f1b7", "#f3e8a5"],
  "rainy-window": ["#bfe3f4", "#edf6ff"], "midnight-gallery": ["#e5d6bd"],
  "golden-hour-loft": ["#ffe0ad", "#f6bf86"], "autumn-conservatory": ["#c77848", "#e6b364"],
  "deep-ocean": ["#8adce8", "#c0f2f4"],
};

function clearParticles() {
  if (!activeCamera || !particles) return;
  activeCamera.remove(particles);
  particles.geometry.dispose();
  particles.material.map?.dispose();
  particles.material.dispose();
  particles = null;
  particleMaterial = null;
  particleStates = [];
}
function buildParticles(theme) {
  clearParticles();
  const kind = particleKind(theme), texture = makeParticleTexture(kind);
  const id = theme.environment ?? theme.id, palette = PARTICLE_PALETTES[id] ?? ["#ffffff"];
  const count = id === "studio" ? 3 : 8;
  particleMaterial = new THREE.MeshBasicMaterial({
    map: texture, color: 0xffffff, transparent: true, opacity: id === "studio" ? .07 : .12,
    depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.NormalBlending,
  });
  const geometry = new THREE.PlaneGeometry(1, 1);
  particles = new THREE.InstancedMesh(geometry, particleMaterial, count);
  particles.name = "theme-atmosphere";
  particles.frustumCulled = false;
  particles.renderOrder = -1;
  const random = seeded(0x71EA + id.length * 97);
  const dummy = new THREE.Object3D();
  particleStates = [];
  for (let i = 0; i < count; i++) {
    const edge = i % 4;
    const side = edge < 2;
    const x = side ? (edge === 0 ? -.78 - random() * .28 : .78 + random() * .28) : (random() < .5 ? -.82 - random() * .14 : .82 + random() * .14);
    const y = side ? (random() - .5) * .76 : (edge === 2 ? .43 + random() * .13 : -.43 - random() * .13);
    const size = (kind === "petal" || kind === "leaf" ? .006 : .004) + random() * .006;
    const state = {
      x, y, z: -4.2 - random() * .25, size, rotation: random() * Math.PI * 2,
      vx: (random() - .5) * .012, vy: -(kind === "snow" ? .009 : .002 + random() * .004),
      spin: (random() - .5) * .24,
    };
    particleStates.push(state);
    dummy.position.set(state.x, state.y, state.z);
    dummy.rotation.z = state.rotation;
    dummy.scale.set(size * (kind === "petal" ? 1.65 : 1), size, 1);
    dummy.updateMatrix();
    particles.setMatrixAt(i, dummy.matrix);
    particles.setColorAt(i, new THREE.Color(palette[i % palette.length]));
  }
  particles.instanceMatrix.needsUpdate = true;
  if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
  activeCamera.add(particles);
}

export function applyThemeEnvironment(theme, camera, scene) {
  activeTheme = theme;
  activeCamera = camera;
  activeScene = scene;
  if (!scene.children.includes(camera)) scene.add(camera);
  paintBackdrop(theme);
  buildParticles(theme);
  resetThemeMotion(theme);
  document.body.dataset.theme = theme.id;
  document.documentElement.style.setProperty("--theme-accent", theme.accent ?? "#d9c1d0");
}

export function updateThemeEnvironment(dt) {
  if (dt <= 0) return;
  if (document.hidden) {
    motionAccumulator = 0;
    return;
  }
  if (activeTheme) {
    motionAccumulator += dt;
    if (motionAccumulator >= 1 / 30) {
      const motionStep = Math.min(.08, motionAccumulator);
      motionAccumulator = 0;
      drawThemeMotion(activeTheme.environment ?? activeTheme.id, motionStep);
    }
  }
  if (!particles || reducedMotion) return;
  const id = activeTheme?.environment ?? activeTheme?.id;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < particleStates.length; i++) {
    const p = particleStates[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.spin * dt;
    if (id === "rainy-window" && p.y > .57) {
      p.y = -.52;
      p.x = p.x < 0 ? -.82 - Math.random() * .16 : .82 + Math.random() * .16;
    } else if (id === "autumn-conservatory" && p.y > .57) {
      p.y = -.52;
      p.x = p.x < 0 ? -.82 - Math.random() * .16 : .82 + Math.random() * .16;
    } else if (p.y < -.57) {
      p.y = .50 + Math.random() * .08;
      p.x = Math.random() < .5 ? -.84 - Math.random() * .18 : .84 + Math.random() * .18;
    }
    if (p.x < -1.08) p.x = 1.08;
    if (p.x > 1.08) p.x = -1.08;
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.z = p.rotation;
    const pulse = id === "cyberpunk" || id === "halloween" ? .94 + .1 * Math.sin(p.rotation * 2) : 1;
    dummy.scale.set(p.size * pulse * (particleKind(activeTheme) === "petal" ? 1.65 : 1), p.size * pulse, 1);
    dummy.updateMatrix();
    particles.setMatrixAt(i, dummy.matrix);
  }
  particles.instanceMatrix.needsUpdate = true;
}

function queueBackdropResize() {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    resizeMotionCanvas();
    if (activeTheme) paintBackdrop(activeTheme);
  });
}
addEventListener("resize", queueBackdropResize, { passive: true });
