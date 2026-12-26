// Skin and fabric materials: standard three.js materials with detail code added to their shaders.
import * as THREE from "three";
import { OFF, fade } from "./stage.js?v=5";

const LOOK = {
  skin: { color: 0xa56a55, roughness: 0.5, sheen: 0.22, sheenColor: 0xffc6a7, sheenRoughness: 0.62 },
  fabric: { name: "fabric", color: 0xa00821, roughness: 0.72, sheen: 0.24, sheenColor: 0xece8e2, sheenRoughness: 0.72 },
  velvet: { name: "fabric", color: 0x8c0019, roughness: 0.76, sheen: 1, sheenColor: 0xff7986, sheenRoughness: 0.47 },
};
// The side bands run behind the mass, so they get almost no lift, or they would show through it.
const CUP_LIFT = 0.0025, CORD_LIFT = 0.008, BAND_LIFT = 0.0015;
const VELVET_RISE = 0.00105, VELVET_SPREAD = 0.0045;
// Same as TRIM_RANGE in model/booboink/bikini.py, as GLSL floats.
const TRIM_RANGE = ["0.02", "0.04"];

// Skin detail from 3D noise on the rest position, so it needs no image files and sticks to the skin as it moves.
// The noise is a small repeating texture, where computing it per pixel made phones lag. It is a flat texture
// read as a stack of layers, not a 3D one: an iPad showed a 3D texture with mipmaps as static and then lost its
// graphics altogether.
const NOISE_SIZE = 256, NOISE_SHIFT = "37.0, 17.0";
function noiseTexture() {
  const data = new Uint8Array(NOISE_SIZE ** 2 * 4);
  for (let i = 0, seed = 12345; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const texture = new THREE.DataTexture(data, NOISE_SIZE, NOISE_SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
let noise = null;

export function noiseMap() {
  return noise ??= noiseTexture();
}

// Shared by every material: the noise lookup, and a bump from a height in metres that does not depend on resolution.
const DETAIL = `
varying vec3 vRest;
varying vec2 vCloth;
varying vec3 vTrim;
uniform sampler2D uNoise;
// Each layer in depth is the same picture moved sideways by NOISE_SHIFT, and two layers are blended. textureGrad,
// because the jump from one layer to the next would otherwise pick the smallest mipmap along the seam.
vec4 lattice(vec3 p) {
  float layer = floor(p.z);
  vec2 here = (p.xy + layer * vec2(${NOISE_SHIFT})) / ${NOISE_SIZE}.0, next = vec2(${NOISE_SHIFT}) / ${NOISE_SIZE}.0;
  vec2 dx = dFdx(p.xy) / ${NOISE_SIZE}.0, dy = dFdy(p.xy) / ${NOISE_SIZE}.0;
  return mix(textureGrad(uNoise, here, dx, dy), textureGrad(uNoise, here + next, dx, dy), p.z - layer);
}
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float spots(vec3 p, float keep, float radius) {
  vec3 i = floor(p), c = 0.25 + 0.5 * vec3(hash13(i + 1.7), hash13(i + 5.3), hash13(i + 9.1));
  float size = radius * (0.5 + 0.5 * hash13(i + 2.1));
  return step(keep, hash13(i + 3.3)) * (1.0 - smoothstep(0.15 * size, size, length(fract(p) - c)));
}
vec3 bumped(vec3 n, float height, float strength) {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec3 sx = normalize(px), sy = normalize(py), r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1);
  vec3 slope = dFdx(height) / length(px) * r1 + dFdy(height) / length(py) * r2;
  return normalize(abs(det) * n - sign(det) * strength * slope);
}`;
// Blend the stitches and ribs into the base cloth before the spacing falls below a pixel.
const CUP_COLOR = `
float edge = vTrim.r * ${TRIM_RANGE[0]}, low = vTrim.g * ${TRIM_RANGE[1]};
vec2 uv = vec2(vCloth.x, 1.0 - vCloth.y);
float aa = clamp(fwidth(edge), 0.0001, 0.0018);
float hem = 1.0 - smoothstep(0.0046, 0.0056, edge);
float seam = 1.0 - smoothstep(0.00015, 0.0007 + 0.4 * aa, abs(edge - 0.0053));
float along = low < edge + 0.0003 ? uv.x : uv.y * 1.1;
float dash = smoothstep(-0.8, -0.1, cos(along * 2250.0));
float thread = (1.0 - smoothstep(0.00010, 0.00036 + 0.4 * aa, abs(edge - 0.0038)))
             * mix(dash, 0.60, smoothstep(0.00065, 0.0016, fwidth(along)));
vec2 fibre = texture2D(uNoise, uv * vec2(8.0, 3.5)).rg - 0.5;
float wale = dot(uv, vec2(6400.0, 420.0));
float rib = cos(wale + fibre.g) * (1.0 - smoothstep(1.3, 2.9, fwidth(wale)));
diffuseColor.rgb *= 1.0 - 0.11 * hem - 0.22 * seam + 0.025 * rib + 0.055 * fibre.r;
diffuseColor.rgb += vec3(0.16, 0.018, 0.024) * thread;
// UNDERWIRE_DETAIL
float groove = 1.0 - smoothstep(0.00015, 0.00085, abs(edge - 0.0053));
float clothHeight = 0.000028 * fibre.g - 0.000105 * groove;
float strength = 1.0 - smoothstep(0.0006, 0.0018, aa);`;
const VELVET = `
vec2 pile = texture2D(uNoise, uv * vec2(2.8, 1.3)).rg - 0.5;
float nap = lattice(vRest * 115.0 + pile.g * 0.18).b - 0.5;
float grain = texture2D(uNoise, uv * vec2(15.0, 8.0)).b - 0.5;
float grazing = max(0.0, 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))));
float stroke = smoothstep(-0.4, 0.9, normalize(vNormal).y + 0.27 * nap);
float binding = 1.0 - smoothstep(0.005, 0.013, edge);
float shade = 1.0 - 0.48 * binding * smoothstep(edge, edge + 0.006, low);
diffuseColor.rgb *= (0.59 + 0.65 * stroke + 0.17 * nap + 0.17 * grain) * shade;
diffuseColor.rgb += vec3(0.33, 0.007, 0.025) * pow(grazing, 1.85) * (1.0 + 0.27 * nap + 0.29 * grain);
clothHeight += 0.000018 * grain;
vec2 offset = uv / ${VELVET_SPREAD};
clothHeight += ${VELVET_RISE} * exp(-dot(offset, offset));
`;
const CORD_COLOR = `
float braid = dot(vRest, vec3(3200.0, 3600.0, 1900.0)) + vCloth.y * 12.566;
float strength = 1.0 - smoothstep(1.6, 3.2, fwidth(braid));
float twist = sin(braid);
diffuseColor.rgb *= 0.89 + 0.055 * twist * strength;
float clothHeight = 0.000032 * twist;`;
const PANEL_COLOR = `
float fibreA = lattice(vRest * 920.0).r - 0.5;
float fibreB = lattice(vRest.yzx * 1460.0 + 7.0).g - 0.5;
float warp = sin(vCloth.x * 2100.0 + fibreA * 1.7);
float weft = cos(vCloth.y * 1650.0 + fibreB * 1.9);
float weave = (warp + weft) * 0.5;
diffuseColor.rgb *= 0.992 + 0.018 * weave + 0.016 * fibreA;
// Sports-bra construction is exclusive to the support-panel silhouette.
float bandStitch = 0.0;
if (uSportsBand > 0.5) {
  float underband = 1.0 - smoothstep(0.12, 0.18, vCloth.y);
  diffuseColor.rgb *= mix(1.0, 0.72, underband);
  bandStitch = 1.0 - smoothstep(0.002, 0.006, abs(vCloth.y - 0.15));
  diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, bandStitch * 0.48);
  float centreSeam = 1.0 - smoothstep(0.002, 0.006, abs(vCloth.x - 0.5));
  float leftSeam = 1.0 - smoothstep(0.002, 0.006, abs(vCloth.x - 0.435));
  float rightSeam = 1.0 - smoothstep(0.002, 0.006, abs(vCloth.x - 0.565));
  diffuseColor.rgb *= 1.0 - centreSeam * 0.10 - max(leftSeam, rightSeam) * 0.075;
}
float edgeDistance = min(vCloth.y, 1.0 - vCloth.y);
float hem = 1.0 - smoothstep(0.008, 0.024, edgeDistance);
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, hem * 0.30);
float clothHeight = 0.000018 * weave + 0.000012 * fibreB + 0.000008 * hem + 0.000006 * bandStitch;
float strength = 0.55;
`;


const GARMENT_SURFACE = {
  "crew-neck-top": `
float neckBinding = 1.0 - smoothstep(0.012, 0.026, abs(vCloth.y - 0.975));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, neckBinding * 0.42);
clothHeight += neckBinding * 0.000010;
`,
  "scoop-neck-top": `
float scoopBinding = 1.0 - smoothstep(0.010, 0.024, abs(vCloth.y - (0.90 + 0.075 * abs(vCloth.x - 0.5) * 2.0)));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, scoopBinding * 0.46);
clothHeight += scoopBinding * 0.000012;
`,
  "v-neck-blouse": `
float vLeft = 1.0 - smoothstep(0.008, 0.018, abs(vCloth.x - (0.5 - max(0.0, vCloth.y - 0.72) * 0.52)));
float vRight = 1.0 - smoothstep(0.008, 0.018, abs(vCloth.x - (0.5 + max(0.0, vCloth.y - 0.72) * 0.52)));
float vBinding = max(vLeft, vRight);
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, vBinding * 0.52);
clothHeight += vBinding * 0.000016;
`,
  "square-neck-blouse": `
float squareTop = 1.0 - smoothstep(0.010, 0.022, abs(vCloth.y - 0.94));
float squareSide = max(1.0 - smoothstep(0.008, 0.018, abs(vCloth.x - 0.29)),1.0 - smoothstep(0.008, 0.018, abs(vCloth.x - 0.71)));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, max(squareTop, squareSide * smoothstep(0.72, 0.92, vCloth.y)) * 0.34);
clothHeight += squareTop * 0.000010;
`,
  "button-front-blouse": `
float placket = 1.0 - smoothstep(0.008, 0.018, abs(vCloth.x - 0.5));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, placket * 0.30);
float buttonPhase = fract(vCloth.y * 8.5);
float buttonDistance = length(vec2((vCloth.x - 0.5) * 3.8, buttonPhase - 0.5));
float buttons = 1.0 - smoothstep(0.035, 0.060, buttonDistance);
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, buttons * 0.78);
clothHeight += buttons * 0.000030 + placket * 0.000008;
`,
  "wrap-blouse": `
float wrapLeft = 1.0 - smoothstep(0.008, 0.020, abs(vCloth.x - (0.22 + vCloth.y * 0.28)));
float wrapRight = 1.0 - smoothstep(0.008, 0.020, abs(vCloth.x - (0.78 - vCloth.y * 0.28)));
float wrapSeam = max(wrapLeft, wrapRight);
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, wrapSeam * 0.48);
diffuseColor.rgb *= 1.0 - wrapSeam * 0.06;
clothHeight += wrapSeam * 0.000020;
`,
  "high-neck-top": `
float neckRib = 1.0 - smoothstep(0.82, 0.88, vCloth.y);
float neckEdge = 1.0 - smoothstep(0.010, 0.022, abs(vCloth.y - 0.94));
float ribs = cos(vCloth.x * 410.0);
diffuseColor.rgb *= 1.0 + neckRib * ribs * 0.045;
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, neckEdge * 0.30);
clothHeight += neckRib * ribs * 0.000012;
`,
  "sweater-top": `
float sweaterHem = 1.0 - smoothstep(0.10, 0.18, vCloth.y);
float sweaterRib = cos(vCloth.x * 280.0);
diffuseColor.rgb *= 1.0 + sweaterHem * sweaterRib * 0.055;
clothHeight += sweaterHem * sweaterRib * 0.000028;
`,
  "hoodie-top": `
float pocketX = max(abs(vCloth.x - 0.5) - 0.19, 0.0);
float pocketY = max(max(0.16 - vCloth.y, vCloth.y - 0.36), 0.0);
float pocketEdge = 1.0 - smoothstep(0.008, 0.020, min(pocketX, pocketY));
float drawLeft = 1.0 - smoothstep(0.004, 0.012, abs(vCloth.x - (0.46 - (0.94 - vCloth.y) * 0.05)));
float drawRight = 1.0 - smoothstep(0.004, 0.012, abs(vCloth.x - (0.54 + (0.94 - vCloth.y) * 0.05)));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, max(pocketEdge * 0.30, max(drawLeft, drawRight) * 0.42));
clothHeight += pocketEdge * 0.000026;
`,
  "jacket-top": `
float jacketOpen = 1.0 - smoothstep(0.010, 0.024, abs(vCloth.x - 0.5));
float lapelLeft = 1.0 - smoothstep(0.008, 0.020, abs(vCloth.x - (0.30 + (0.94 - vCloth.y) * 0.22)));
float lapelRight = 1.0 - smoothstep(0.008, 0.020, abs(vCloth.x - (0.70 - (0.94 - vCloth.y) * 0.22)));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, max(jacketOpen * 0.24, max(lapelLeft, lapelRight) * 0.45));
clothHeight += max(lapelLeft, lapelRight) * 0.000020;
`,
  "blazer-top": `
float lapelLeft = 1.0 - smoothstep(0.007, 0.018, abs(vCloth.x - (0.27 + max(0.0, 0.94 - vCloth.y) * 0.32)));
float lapelRight = 1.0 - smoothstep(0.007, 0.018, abs(vCloth.x - (0.73 - max(0.0, 0.94 - vCloth.y) * 0.32)));
float blazerEdge = max(lapelLeft, lapelRight);
float blazerButtonPhase = fract(vCloth.y * 5.0);
float blazerButtons = 1.0 - smoothstep(0.026, 0.050, length(vec2((vCloth.x - 0.57) * 4.5, blazerButtonPhase - 0.5)));
diffuseColor.rgb = mix(diffuseColor.rgb, uPanelTrim, max(blazerEdge * 0.45, blazerButtons * 0.70));
clothHeight += blazerEdge * 0.000022 + blazerButtons * 0.000025;
`,
  "formal-draped-top": `
float drapeFold = sin(vCloth.y * 48.0 + sin(vCloth.x * 18.0) * 2.2);
float drapeGather = exp(-pow((vCloth.x - 0.56) * 10.0, 2.0)) * smoothstep(0.35, 0.90, vCloth.y);
diffuseColor.rgb *= 0.975 + drapeFold * 0.025 - drapeGather * 0.06;
clothHeight += drapeFold * 0.000014 + drapeGather * 0.000040;
`,
};

// Each textile adds its own physical surface signature on top of the shared garment construction.
const FABRIC_SURFACE = {
  "cotton": "float cottonCross = sin(vCloth.x * 780.0) * sin(vCloth.y * 780.0);\nfloat cottonSlub = lattice(vRest * 540.0 + 3.0).r - 0.5;\ndiffuseColor.rgb *= 0.985 + cottonCross * 0.018 + cottonSlub * 0.045;\nclothHeight += cottonCross * 0.000010 + cottonSlub * 0.000012;\nstrength = max(strength, 0.78);",
  "satin": "float satinWarp = sin(vCloth.x * 980.0 + sin(vCloth.y * 13.0) * 0.22);\nfloat satinFold = sin(vCloth.y * 34.0 + lattice(vRest * 44.0).g * 0.6);\ndiffuseColor.rgb *= 0.985 + pow(max(0.0, satinWarp), 10.0) * 0.045 + satinFold * 0.012;\nclothHeight += satinFold * 0.000006;\nstrength = max(strength, 0.38);",
  "silk": "float silkFilament = sin(vCloth.x * 1680.0 + lattice(vRest * 310.0).b * 0.75);\nfloat silkSlub = lattice(vRest * 210.0 + 11.0).r - 0.5;\ndiffuseColor.rgb *= 0.992 + silkFilament * 0.012 + silkSlub * 0.025;\nclothHeight += silkFilament * 0.000003 + silkSlub * 0.000006;\nstrength = max(strength, 0.28);",
  "velvet": "float velvetPile = lattice(vRest * 125.0 + 5.0).b - 0.5;\nfloat velvetNap = sin(vCloth.y * 92.0 + velvetPile * 2.1);\nfloat velvetDirection = smoothstep(-0.65, 0.65, velvetNap + velvetPile * 0.8);\ndiffuseColor.rgb *= 0.82 + velvetDirection * 0.20 + velvetPile * 0.07;\nclothHeight += velvetNap * 0.000018 + velvetPile * 0.000012;\nstrength = max(strength, 0.82);",
  "lace": "float laceThread = sin(vCloth.x * 480.0) * sin(vCloth.y * 480.0);\nfloat laceRelief = smoothstep(0.15, 0.65, laceThread);\ndiffuseColor.rgb *= 0.94 + laceRelief * 0.10;\nclothHeight += laceThread * 0.000022;\nstrength = max(strength, 0.90);",
  "mesh": "float meshGrid = max(abs(sin(vCloth.x * 520.0)), abs(sin(vCloth.y * 520.0)));\ndiffuseColor.rgb *= 0.94 + smoothstep(0.68, 0.96, meshGrid) * 0.08;\nclothHeight += meshGrid * 0.000010;\nstrength = max(strength, 0.74);",
  "sheer": "float sheerFilament = max(abs(sin(vCloth.x * 900.0)), abs(sin(vCloth.y * 900.0)));\ndiffuseColor.rgb *= 0.99 + smoothstep(0.88, 0.99, sheerFilament) * 0.045;\nclothHeight += sheerFilament * 0.000004;\nstrength = max(strength, 0.32);",
  "metallic": "float metalBrush = sin(vCloth.y * 2350.0 + lattice(vRest * 90.0).r * 0.6);\nfloat metalMicro = lattice(vRest * 760.0).g - 0.5;\ndiffuseColor.rgb *= 0.97 + metalBrush * 0.018 + metalMicro * 0.025;\nclothHeight += metalBrush * 0.000002 + metalMicro * 0.000004;\nstrength = max(strength, 0.24);",
  "ribbed": "float ribChannel = cos(vCloth.x * 390.0);\nfloat ribShade = smoothstep(-0.35, 0.85, ribChannel);\ndiffuseColor.rgb *= 0.76 + ribShade * 0.32;\nclothHeight += ribChannel * 0.000045;\nstrength = max(strength, 1.0);",
  "glitter": "float glitterCell = hash13(floor(vec3(vCloth * 780.0, vRest.z * 460.0)));\nfloat glitterFlash = smoothstep(0.986, 0.999, glitterCell);\nfloat glitterDust = hash13(floor(vRest * 1250.0));\ndiffuseColor.rgb += vec3(0.42, 0.38, 0.34) * glitterFlash * 0.62;\ndiffuseColor.rgb *= 0.97 + glitterDust * 0.045;\nclothHeight += glitterFlash * 0.000020;\nstrength = max(strength, 0.55);",
  "denim": "float denimTwill = sin((vCloth.x + vCloth.y * 0.72) * 1120.0);\nfloat denimCross = sin(vCloth.y * 1180.0);\nfloat denimFade = lattice(vRest * 170.0 + 19.0).r - 0.5;\ndiffuseColor.rgb *= 0.96 + denimTwill * 0.026 + denimCross * 0.009 + denimFade * 0.035;\nclothHeight += denimTwill * 0.000020 + denimCross * 0.000008;\nstrength = max(strength, 0.92);",
  "leather": "float leatherPore = lattice(vRest * 1380.0 + 29.0).r - 0.5;\nfloat leatherGrain = lattice(vRest * 230.0).g - 0.5;\nfloat leatherCrease = sin(vCloth.y * 62.0 + leatherGrain * 2.0);\ndiffuseColor.rgb *= 0.98 + leatherPore * 0.055 + leatherGrain * 0.035 + leatherCrease * 0.012;\nclothHeight += leatherPore * 0.000012 + leatherGrain * 0.000022;\nstrength = max(strength, 0.68);",
  "chiffon": "float chiffonThread = sin((vCloth.x + vCloth.y) * 720.0);\nfloat chiffonFine = lattice(vRest * 420.0).b - 0.5;\ndiffuseColor.rgb *= 0.995 + chiffonThread * 0.014 + chiffonFine * 0.018;\nclothHeight += chiffonThread * 0.000003 + chiffonFine * 0.000005;\nstrength = max(strength, 0.28);",
  "jersey": "float jerseyLoop = sin(vCloth.x * 540.0 + cos(vCloth.y * 260.0) * 0.8);\nfloat jerseyRow = sin(vCloth.y * 270.0);\ndiffuseColor.rgb *= 0.975 + jerseyLoop * 0.022 + jerseyRow * 0.012;\nclothHeight += jerseyLoop * 0.000014 + jerseyRow * 0.000008;\nstrength = max(strength, 0.76);",
  "wool": "float woolFibre = lattice(vRest * 680.0 + 37.0).g - 0.5;\nfloat woolLoop = sin(vCloth.x * 310.0 + sin(vCloth.y * 245.0));\ndiffuseColor.rgb *= 0.965 + woolFibre * 0.055 + woolLoop * 0.025;\nclothHeight += woolFibre * 0.000035 + woolLoop * 0.000022;\nstrength = max(strength, 1.0);",
  "organza": "float organzaWarp = sin(vCloth.x * 840.0);\nfloat organzaWeft = sin(vCloth.y * 840.0);\nfloat organzaCross = organzaWarp * organzaWeft;\ndiffuseColor.rgb *= 0.985 + abs(organzaCross) * 0.035;\nclothHeight += organzaCross * 0.000008;\nstrength = max(strength, 0.36);",
  "suede": "float suedeNap = lattice(vRest * 180.0 + 43.0).r - 0.5;\nfloat suedeStroke = sin(vCloth.y * 145.0 + suedeNap * 2.4);\ndiffuseColor.rgb *= 0.90 + suedeStroke * 0.045 + suedeNap * 0.08;\nclothHeight += suedeStroke * 0.000018 + suedeNap * 0.000025;\nstrength = max(strength, 0.94);",
  "embroidered": "float embroideryWarp = sin(vCloth.x * 230.0) * sin(vCloth.y * 230.0);\nfloat embroideryThread = smoothstep(0.42, 0.90, embroideryWarp);\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.76 + vec3(0.10), embroideryThread * 0.23);\nclothHeight += embroideryThread * 0.000055;\nstrength = max(strength, 0.95);"
};

const SKIN_COLOR = `
float tone = 0.58 * lattice(vRest * 34.0).r + 0.42 * lattice(vRest.yzx * 96.0 + 5.0).g;
float grain = 0.55 * lattice(vRest.yzx * 280.0 + 11.0).r + 0.45 * lattice(vRest.zxy * 640.0 + 23.0).g;
float freckles = 0.34 * spots(vRest * 135.0, 0.68, 0.21) + 0.63 * spots(vRest * 54.0, 0.84, 0.12);
diffuseColor.rgb *= mix(vec3(1.05, 0.88, 0.85), vec3(0.96, 1.08, 1.09), tone) * (0.93 + 0.14 * grain);
diffuseColor.rgb *= 1.0 - vec3(0.58, 0.75, 0.82) * freckles;
#ifdef USE_COLOR
  diffuseColor.rgb *= pow(vec3(vColor.r), vec3(0.82, 1.13, 1.25)) / max(vColor.r, 0.001);
#endif`;
const SKIN_ROUGHNESS = "roughnessFactor += 0.15 * (grain - 0.5) + 0.06 * (tone - 0.5);";
const SKIN_PORES = `
vec3 pores = lattice(vRest * 1850.0).rgb - 0.5;
normal = normalize(normal + 0.085 * pores);`;
// Approximate light scattering in skin by softening the transition into shade more for red than blue.
const SKIN_LIGHT = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",
  `vec3 width = vec3(0.54, 0.32, 0.26);
   vec3 falloff = max(width - abs(dot(geometryNormal, directLight.direction)), 0.0);
   vec3 soft = dotNL + 0.25 * falloff * falloff / width;
   reflectedLight.directDiffuse += directLight.color * soft * BRDF_Lambert(material.diffuseColor);`);
const CLOTH_BUMP = "normal = bumped(normal, clothHeight, strength);";

// A restrained edge vignette shades the model toward the frame edges. It must only affect RGB: multiplying
// alpha made the backdrop bleed through the skin and falsely made the figure look translucent. Garment opacity
// remains controlled exclusively by its wardrobe material settings.
export const FADE = OFF.has("fade") ? "" :
  "gl_FragColor.rgb *= mix(1.0, 0.94, smoothstep(0.50, 1.0, length((gl_FragCoord.xy - uFade.xy) / uFade.zw)));";

// Finishes a standard material: the edge fade, and the detail code when there is any. trim: the mesh carries cup
// trim distances in its colour attribute. lift: metres the surface is drawn closer in depth only, so skin that
// bulges up around cloth cannot cover it.
function finished(material, detail) {
  const { color = "", roughness = "", normal = "", trim = false, lift = 0, panelTrim = null, sportsBand = false } = detail ?? {};
  // three.js shares one compiled program between materials whose onBeforeCompile source is the same text.
  material.customProgramCacheKey = () => (detail ? color + roughness + lift + (panelTrim ? "panel-trim" : "") + (sportsBand ? "sports-band" : "") : "plain");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec4 uFade;" + (detail ? "\n" + DETAIL : "") + (panelTrim ? "\nuniform vec3 uPanelTrim;\nuniform float uSportsBand;" : ""))
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + FADE);
    if (!detail) return;
    if (color === SKIN_COLOR) {
      shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_pars_fragment>", SKIN_LIGHT);
    }
    shader.uniforms.uNoise = { value: noiseMap() };
    if(panelTrim){shader.uniforms.uPanelTrim={value:panelTrim};shader.uniforms.uSportsBand={value:sportsBand?1:0};}
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRest;\nvarying vec2 vCloth;\nvarying vec3 vTrim;"
        + (trim ? "\nattribute vec4 color;" : ""))
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position;\nvCloth = uv;\nvTrim = "
        + (trim ? "color.rgb;" : "vec3(0.0);"))
      .replace("#include <project_vertex>", "#include <project_vertex>\n"
        + `vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${lift.toFixed(4)}, 0.0));\n`
        + "gl_Position.z = nearer.z / nearer.w * gl_Position.w;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + color)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + roughness)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + normal);
  };
  return material;
}

// The material before it is finished: without its sheen layer under ?off=sheen.
function base(look, more) {
  if (!OFF.has("sheen")) return new THREE.MeshPhysicalMaterial({ ...look, ...more });
  const { sheen, sheenColor, sheenRoughness, clearcoat, clearcoatRoughness, ...rest } = look;
  return new THREE.MeshStandardMaterial({ ...rest, ...more });
}

// Keep the exported fabric name in Studio so the other looks can use the same depth offsets.
const GARMENT_MESHES = new Set(["cup_left", "cup_right", "bands", "ties"]);
const isGarmentPanel = mesh => mesh.name?.startsWith("garment_");

export function surface(mesh) {
  // Blender's glTF exporter can duplicate a shared material as "fabric.001".
  // Mesh identity is authoritative: wardrobe and Studio shading must not depend
  // on a fragile material datablock name.
  const panel = isGarmentPanel(mesh);
  const fabric = panel || GARMENT_MESHES.has(mesh.name) || mesh.material?.name?.startsWith("fabric");
  if (!fabric) return { fabric: false, cup: false, panel: false, lift: 0 };
  const cup = mesh.name === "cup_left" || mesh.name === "cup_right"
    || (!panel && Boolean(mesh.geometry.attributes.color));
  return { fabric: true, cup, panel, lift: cup ? CUP_LIFT : panel ? CUP_LIFT : mesh.name === "bands" ? BAND_LIFT : CORD_LIFT };
}

// GLB skin colours occasionally arrive as RGBA. Strip only the unused alpha component so a
// stray vertex alpha can never make the WebGL canvas composite the backdrop through the skin.
function keepSkinVertexColourOpaque(mesh) {
  const colour = mesh.geometry.attributes.color;
  if (!colour || colour.itemSize !== 4) return;
  const rgb = new Float32Array(colour.count * 3);
  for (let i = 0; i < colour.count; i++) {
    rgb[i * 3] = colour.getX(i);
    rgb[i * 3 + 1] = colour.getY(i);
    rgb[i * 3 + 2] = colour.getZ(i);
  }
  const replacement = new THREE.BufferAttribute(rgb, 3);
  replacement.setUsage(colour.usage ?? colour.data?.usage ?? THREE.StaticDrawUsage);
  mesh.geometry.setAttribute("color", replacement);
}

// Under ?off=shader every mesh gets its material with no detail code and no noise texture.
export function materialFor(mesh, appearance = {}, wardrobe = {}) {
  const { fabric, cup, panel, lift } = surface(mesh);
  if (!fabric) keepSkinVertexColourOpaque(mesh);
  const attributes = mesh.geometry.attributes, plain = OFF.has("shader");
  if (!fabric) {
    const detailKind = mesh.name.startsWith("adult_areola_") ? "areola" :
      mesh.name.startsWith("adult_nipple_") ? "nipple" : null;
    let skinColour = new THREE.Color(appearance.skinColor ?? LOOK.skin.color);
    if (detailKind === "areola") {
      skinColour.multiplyScalar(0.66).lerp(new THREE.Color(0x7b3d46), 0.16);
    } else if (detailKind === "nipple") {
      skinColour.multiplyScalar(0.76).lerp(new THREE.Color(0x76404a), 0.12);
    }
    const skin = base({ ...LOOK.skin, color: detailKind ? skinColour.getHex() :
      (appearance.skinColor ?? LOOK.skin.color) },
      { vertexColors: !detailKind && Boolean(attributes.color) && !plain, transparent: false, opacity: 1, depthWrite: true, alphaTest: 0 });
    return finished(skin, plain ? null : { color: SKIN_COLOR, roughness: SKIN_ROUGHNESS, normal: SKIN_PORES });
  }
  const textile = wardrobe.fabric ?? { roughness: LOOK.fabric.roughness, sheen: LOOK.fabric.sheen, opacity: 1, metalness: 0 };
  const colour = wardrobe.colour ?? appearance.fabricColor ?? LOOK.fabric.color;
  const opacity = wardrobe.opacity ?? textile.opacity ?? 1;
  const transparent = opacity < 0.999 || Boolean(textile.transparent) || Boolean(wardrobe.alphaMap);
  const trim = new THREE.Color(wardrobe.trimColor ?? "#f4e8e8");
  const trimRgb = "vec3(" + trim.r.toFixed(3) + ", " + trim.g.toFixed(3) + ", " + trim.b.toFixed(3) + ")";
  let cloth = CUP_COLOR.replace("vec3(0.16, 0.018, 0.024)", trimRgb);
  const underwireShader = wardrobe.underwire
    ? "float underwireLine = 1.0 - smoothstep(0.0011, 0.0032, low);\ndiffuseColor.rgb = mix(diffuseColor.rgb, " + trimRgb + ", underwireLine * 0.66);"
    : "";
  cloth = cloth.replace("// UNDERWIRE_DETAIL", underwireShader);
  const fabricDetail=FABRIC_SURFACE[textile.surface??textile.id]??"";
  const garmentDetail=panel?(GARMENT_SURFACE[wardrobe.panelType]??""):"";
  const baseColor=panel?PANEL_COLOR:cup?cloth:CORD_COLOR;
  const fabricColor=baseColor+"\n"+garmentDetail+"\n"+fabricDetail;
  const fabricRoughness="roughnessFactor = clamp(roughnessFactor * "+Number(textile.roughnessScale??1).toFixed(3)+", 0.04, 1.0);";
  const detail = { color:fabricColor, roughness:fabricRoughness, normal:CLOTH_BUMP, trim:cup, lift,
    panelTrim:panel?new THREE.Color(wardrobe.trimColor??"#f4e8e8"):null,
    sportsBand:panel&&wardrobe.panelType==="sports-bra" };
  const outfit = {
    ...LOOK.fabric,
    color: colour,
    roughness: textile.roughness ?? LOOK.fabric.roughness,
    sheen: textile.sheen ?? LOOK.fabric.sheen,
    sheenColor: new THREE.Color(textile.sheenColor??0xece8e2),
    sheenRoughness: textile.sheenRoughness ?? 0.72,
    metalness: textile.metalness ?? 0,
    opacity,
    transparent,
    depthWrite: !transparent,
    alphaTest: transparent ? 0.018 : 0,
    side: THREE.DoubleSide,
    alphaMap: wardrobe.alphaMap ?? null,
    bumpMap: wardrobe.bumpMap ?? null,
    bumpScale: wardrobe.bumpMap ? (textile.bumpScale ?? 0.00022) : 1,
    roughnessMap:wardrobe.roughnessMap??null,
    clearcoat: textile.clearcoat ?? 0,
    clearcoatRoughness: textile.clearcoatRoughness ?? 0.62,
  };
  return finished(base(outfit, cup ? { shadowSide: THREE.DoubleSide } : {}), plain ? null : detail);
}
