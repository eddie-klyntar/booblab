import { finishes } from "./finishes.js";
import { FADE } from "./look.js?v=18";
import { SPAN } from "./imaging.js";
import { FADE_W } from "./stage.js?v=7";
import { areaChange } from "./strain.js";

const VARYINGS = `
varying vec3 vNormal, vEye, vRest, vCorner;
varying float vMask, vDepth, vStrain;
`;

export const vertexShader = `
${VARYINGS}
uniform float uLift;
uniform int uMode;
attribute vec4 color, slopeX, slopeY;
#include <skinning_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vStrain = 0.0;
  if (uMode == STRESS) {
    ${areaChange}
  }
  #include <project_vertex>
  vRest = position;
  vDepth = transformed.z;
  vNormal = normalMatrix * objectNormal;
  vEye = -mvPosition.xyz;
  vMask = color.r;
  int corner = gl_VertexID % 3;
  vCorner = vec3(corner == 0, corner == 1, corner == 2);
  vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, uLift, 0.0));
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}`;

export const fragmentShader = `
${VARYINGS}
uniform int uMode;
uniform bool uCloth, uCup;
uniform float uTime, uFlash, uHeatScale, uMotion;
uniform vec2 uSpeed;
uniform vec4 uFade;
uniform sampler2D uHeat, uMap, uNoise;
const float mapScale = ${1000 / SPAN};

float sensorNoise() {
  return texture2D(uNoise, gl_FragCoord.xy / 256.0).r - 0.5;
}

vec3 variation(vec2 p) {
  vec3 broad = texture2D(uNoise, p * 0.10).rgb;
  vec3 fine = texture2D(uNoise, p * 0.32 + broad.rg * 0.006).gbr;
  vec3 small = texture2D(uNoise, p * 0.92).brg;
  return 0.70 * broad + 0.24 * fine + 0.06 * small - 0.5;
}

vec3 infrared(float t) {
  vec3 col = mix(vec3(0.01, 0.005, 0.065), vec3(0.19, 0.015, 0.54), smoothstep(0.01, 0.22, t));
  col = mix(col, vec3(0.62, 0.01, 0.59), smoothstep(0.15, 0.40, t));
  col = mix(col, vec3(0.94, 0.12, 0.28), smoothstep(0.33, 0.56, t));
  col = mix(col, vec3(1.0, 0.54, 0.035), smoothstep(0.51, 0.72, t));
  col = mix(col, vec3(1.0, 0.94, 0.26), smoothstep(0.66, 0.88, t));
  return mix(col, vec3(1.0, 1.0, 0.99), smoothstep(0.82, 1.0, t));
}

float touch() {
  return texture2D(uHeat, vRest.xy * uHeatScale + 0.5).r;
}

vec3 thermal(float hem) {
  vec2 p = vRest.xy;
  vec3 noise = variation(p + vRest.z * vec2(0.47, 0.29));
  float warm = texture2D(uMap, 0.5 + (p + noise.gb * 0.0035) * mapScale, 0.65).r;
  float outer = smoothstep(0.095, 0.16, abs(p.x));
  float depth = smoothstep(0.04, 0.15, vRest.z);
  float t = 0.7 + 0.61 * warm - 0.18 * outer - 0.29 * depth + 0.10 * noise.r;
  t += 0.25 * (1.0 - vMask);
  if (uCloth) {
    float contact = smoothstep(0.085, 0.17, vRest.z + noise.g * 0.008);
    float edge = uCup ? 1.0 - smoothstep(0.08, 0.6, vMask) : 1.0;
    t = 0.18 + 0.23 * warm + 0.32 * contact - 0.14 * outer - 0.07 * edge - 0.05 * hem + 0.07 * noise.g;
  }
  float speed = mix(uSpeed.y, uSpeed.x, smoothstep(-0.03, 0.03, vRest.x));
  float impact = uFlash * (1.0 - smoothstep(0.0, 0.095, length(p * vec2(0.88, 1.5))));
  t += (0.23 + 0.04 * noise.b) * speed * depth + 0.27 * impact;
  t += (1.0 - t) * touch() * 0.93;
  return infrared(t + sensorNoise() * 0.008);
}

vec3 wire(float face, float light, float hem) {
  vec3 dx = dFdx(vCorner), dy = dFdy(vCorner);
  vec3 altitude = inversesqrt(max(dx * dx + dy * dy, vec3(1e-8)));
  vec3 edges = 1.0 - smoothstep(vec3(0.0), vec3(0.93), vCorner * altitude);
  edges *= smoothstep(vec3(0.5), vec3(4.5), altitude);
  float line = max(edges.x, max(edges.y, edges.z));
  vec3 clay = uCloth ? vec3(1.0, 0.54, 0.21) : vec3(0.74, 0.83, 0.91);
  vec3 ink = uCloth ? vec3(0.34, 0.105, 0.035) : vec3(0.06, 0.095, 0.135);
  vec3 col = mix(clay, ink, 0.88 * line) * (0.24 + 0.81 * light) * (1.0 - 0.24 * hem);
  return col + 0.15 * pow(1.0 - face, 3.0);
}

vec3 radiograph(float hem) {
  vec2 p = (gl_FragCoord.xy - uFade.xy) * (${FADE_W} / uFade.z);
  vec3 noise = variation(p);
  vec2 uv = 0.5 + (p + noise.gb * 0.00065) * mapScale;
  vec2 fine = texture2D(uMap, uv, 0.12).rg;
  vec2 broad = texture2D(uMap, uv, 2.2).rg;
  float organs = mix(fine.r, broad.r, 0.4);
  float tissue = smoothstep(0.0, 0.16, vDepth);
  float bone = mix(fine.g, broad.g, 0.13) * (1.0 + 0.24 * noise.g + 0.05 * sensorNoise());
  float density = organs * 1.06 + bone * (0.64 - 0.63 * organs) + 0.145 * tissue;
  if (uCloth) density += 0.032 + 0.059 * hem;
  density += 0.035 * noise.r + 0.012 * sensorNoise();
  return vec3(0.91, 0.97, 1.0) * density;
}

${finishes}

vec3 stress(float face, float light, float hem) {
  float strain = abs(vStrain);
  vec3 base = uCloth ? vec3(0.48, 0.57, 0.67) : vec3(0.85, 0.9, 0.95);
  vec3 hot = mix(vec3(1.0, 0.77, 0.155), vec3(0.98, 0.075, 0.035), smoothstep(0.04, 0.22, strain));
  vec3 cold = mix(vec3(0.1, 0.8, 1.0), vec3(0.08, 0.19, 0.96), smoothstep(0.04, 0.22, strain));
  vec3 map = mix(base, vStrain < 0.0 ? cold : hot, smoothstep(0.005, 0.08, strain));
  float bands = strain * 20.0, aa = max(0.008, fwidth(bands));
  float contour = 1.0 - smoothstep(0.0, aa, abs(fract(bands + 0.5) - 0.5));
  contour *= smoothstep(0.5, 0.95, bands) * (1.0 - smoothstep(0.24, 0.68, aa));
  contour *= 1.0 - smoothstep(4.0, 6.0, bands);
  return map * (0.39 + 0.63 * light - 0.15 * contour - 0.2 * hem) + 0.14 * pow(1.0 - face, 3.0);
}

vec3 touchHeat(vec3 r, float face, float light, float hem) {
  vec2 p = vRest.xy * 145.0;
  vec2 size = vec2(1.0, 1.73205);
  vec2 a = mod(p, size) - 0.5 * size;
  vec2 b = mod(p + 0.5 * size, size) - 0.5 * size;
  vec2 q = dot(a, a) < dot(b, b) ? a : b;
  float d = max(abs(q.x), dot(abs(q), vec2(0.5, 0.866025)));
  float aa = min(0.27, 0.56 * length(fwidth(p)));
  float tile = 1.0 - smoothstep(0.45 - aa, 0.45 + aa, d);
  vec3 cool = uCloth ? vec3(0.077, 0.135, 0.18) : vec3(0.19, 0.29, 0.35);
  cool *= 0.15 + 0.9 * light;
  cool += vec3(0.41, 0.76, 0.94) * (0.31 * hem + pow(1.0 - face, 3.0));
  cool += 0.23 * glint(r, vec3(-0.6, 0.86, 0.4), 7.0);
  cool *= 0.68 + 0.32 * tile;
  float t = texture2D(uHeat, (p - q) * (uHeatScale / 145.0) + 0.5).r;
  vec2 uv = vRest.xy * uHeatScale + 0.5;
  vec2 spread = vec2(0.018, 0.0);
  float glow = 0.25 * (texture2D(uHeat, uv - spread).r + texture2D(uHeat, uv + spread).r
                     + texture2D(uHeat, uv - spread.yx).r + texture2D(uHeat, uv + spread.yx).r);
  vec3 hot = mix(vec3(0.84, 0.012, 0.065), vec3(1.0, 0.35, 0.014), smoothstep(0.09, 0.58, t));
  hot = mix(hot, vec3(1.0, 0.96, 0.58), smoothstep(0.51, 1.0, t));
  return mix(cool, hot, tile * smoothstep(0.0, 0.3, t)) + vec3(0.65, 0.085, 0.004) * sqrt(glow);
}


vec3 pearlescent(vec3 n, vec3 view, float face, float hem) {
  float fresnel = pow(1.0 - face, 2.2);
  float wave = 0.5 + 0.5 * sin(vRest.x * 24.0 + vRest.y * 13.0 + uTime * 0.72);
  vec3 spectrum = 0.5 + 0.5 * cos(6.28318 * (vec3(wave) + vec3(0.0, 0.33, 0.67)));
  vec3 base = mix(vec3(0.77, 0.81, 0.89), spectrum, 0.46);
  return base * (0.58 + 0.42 * face) + spectrum * (0.20 * fresnel) - vec3(0.08 * hem);
}
vec3 aurora(float light, float hem) {
  vec2 p = vRest.xy * 17.0;
  float wave = sin(p.x + sin(p.y * 0.58 + uTime * 0.54) * 2.1 - uTime * 0.22);
  float ribbon = smoothstep(0.22, 0.92, 0.5 + 0.5 * wave);
  float noise = texture2D(uNoise, vRest.xy * 2.4 + vec2(uTime * 0.012, -uTime * 0.009)).g;
  vec3 green = vec3(0.035, 0.82, 0.58);
  vec3 violet = vec3(0.42, 0.16, 0.88);
  vec3 cyan = vec3(0.08, 0.62, 0.96);
  vec3 col = mix(green, violet, smoothstep(0.12, 0.88, 0.5 + 0.5 * sin(p.y * 0.31 - uTime * 0.38)));
  col = mix(col, cyan, smoothstep(0.74, 0.98, noise + ribbon * 0.22));
  return col * (0.40 + 0.65 * light) * (0.62 + 0.38 * ribbon) + vec3(0.08 * hem);
}
vec3 molten(float light, float hem) {
  vec2 p = vRest.xy;
  float noise = texture2D(uNoise, p * 3.0 + vec2(0.0, uTime * 0.025)).r;
  float flow = sin(p.x * 39.0 + p.y * 22.0 + noise * 5.5 - uTime * 1.25);
  float crack = 1.0 - smoothstep(0.02, 0.22, abs(flow));
  float glow = 0.5 + 0.5 * sin(uTime * 1.7 + p.y * 5.0);
  vec3 deep = vec3(0.12, 0.012, 0.006);
  vec3 red = vec3(0.72, 0.055, 0.008);
  vec3 orange = vec3(1.0, 0.31, 0.025);
  vec3 col = mix(deep, red, smoothstep(0.18, 0.78, noise));
  col = mix(col, orange, crack * (0.62 + 0.30 * glow));
  return col * (0.52 + 0.56 * light) + vec3(0.10 * hem);
}
vec3 frost(float light, float hem) {
  vec2 p = vRest.xy * 34.0;
  vec3 noise = variation(p * 0.10 + vec2(uTime * 0.003));
  float grain = texture2D(uNoise, p * 0.07 + noise.rg * 0.08).b;
  float facets = smoothstep(0.30, 0.86, grain + 0.20 * sin(p.x + p.y * 0.7));
  float rim = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vEye))), 2.0);
  vec3 ice = mix(vec3(0.035, 0.18, 0.30), vec3(0.22, 0.79, 0.96), facets);
  ice = mix(ice, vec3(0.78, 0.94, 1.0), rim * 0.62);
  return ice * (0.56 + 0.52 * light) + vec3(0.11 * hem);
}
vec3 hologram(float light, float hem) {
  float scan = 0.5 + 0.5 * sin(vRest.y * 175.0 - uTime * 18.0);
  float bands = 0.5 + 0.5 * sin(vRest.x * 27.0 + vRest.y * 9.0 + uTime * 1.4);
  float edge = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vEye))), 2.0);
  vec3 cyan = vec3(0.02, 0.84, 0.96);
  vec3 magenta = vec3(0.86, 0.12, 0.88);
  vec3 col = mix(cyan, magenta, bands);
  col *= 0.55 + 0.45 * scan;
  col += vec3(0.25, 0.62, 1.0) * edge * 0.82;
  return col * (0.48 + 0.58 * light) + vec3(0.12 * hem);
}
vec3 neonPulse(float light, float hem) {
  float pulse = 0.5 + 0.5 * sin(uTime * 2.5 + length(vRest.xy) * 18.0);
  float stripe = 0.5 + 0.5 * sin(vRest.x * 44.0 - vRest.y * 16.0 - uTime * 2.0);
  vec3 blue = vec3(0.025, 0.18, 1.0);
  vec3 pink = vec3(1.0, 0.025, 0.42);
  vec3 col = mix(blue, pink, smoothstep(0.18, 0.86, stripe));
  col += vec3(0.08, 0.92, 1.0) * pow(pulse, 3.0) * 0.42;
  return col * (0.46 + light * 0.64) + vec3(0.08 * hem);
}
vec3 porcelain(float light, float hem) {
  float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vEye))), 2.6);
  float mottling = texture2D(uNoise, vRest.xy * 2.2).r * 0.045;
  vec3 ivory = vec3(0.91, 0.87, 0.80);
  vec3 shadow = vec3(0.34, 0.48, 0.62);
  vec3 col = mix(shadow, ivory, 0.42 + 0.48 * light);
  col -= mottling;
  col += vec3(0.55, 0.70, 0.88) * fresnel * 0.40;
  return col - vec3(0.10 * hem);
}
vec3 carbonWeave(float light, float hem) {
  vec2 p = vRest.xy * 92.0;
  vec2 cell = abs(fract(p) - 0.5);
  float thread = smoothstep(0.04, 0.18, max(cell.x, cell.y));
  float weavePhase = 0.5 + 0.5 * sin((floor(p.x) + floor(p.y)) * 0.5);
  vec3 dark = vec3(0.018, 0.024, 0.034);
  vec3 fibre = vec3(0.13, 0.18, 0.23);
  vec3 col = mix(dark, fibre, thread * (0.55 + 0.45 * weavePhase));
  return col * (0.42 + 0.64 * light) + vec3(0.04 * hem);
}

void main() {
  vec3 n = normalize(vNormal), view = normalize(vEye), r = reflect(-view, n);
  float face = clamp(dot(n, view), 0.0, 1.0);
  float light = 0.5 + 0.5 * dot(n, normalize(vec3(-0.65, 0.82, 0.68)));
  float hem = uCup ? 1.0 - smoothstep(0.17, 0.28, vMask) : (uCloth ? 1.0 : 0.0);
  vec3 col;
  if (uMode == THERMAL) col = thermal(hem);
  else if (uMode == MESH) col = wire(face, light, hem);
  else if (uMode == XRAY) col = radiograph(hem);
  else if (uMode == METAL) col = metal(n, view, face, hem);
  else if (uMode == BUBBLE) col = soap(r, face, hem);
  else if (uMode == JELLY) col = jelly(n, view, r, face, hem);
  else if (uMode == STRESS) col = stress(face, light, hem);
  else if (uMode == PEARL) col = pearlescent(n, view, face, hem);
  else if (uMode == AURORA) col = aurora(light, hem);
  else if (uMode == LAVA) col = molten(light, hem);
  else if (uMode == FROST) col = frost(light, hem);
  else if (uMode == HOLO) col = hologram(light, hem);
  else if (uMode == NEON) col = neonPulse(light, hem);
  else if (uMode == PORCELAIN) col = porcelain(light, hem);
  else if (uMode == CARBON) col = carbonWeave(light, hem);
  else col = touchHeat(r, face, light, hem);
  float contact = uCloth || uMode == THERMAL || uMode == XRAY ? 1.0 : mix(0.48, 1.0, vMask);
  gl_FragColor = vec4(clamp(col * contact, 0.0, 1.0), 1.0);
  ${FADE}
}`;


export const diagnosticVertexShader = `
varying vec3 vNormal, vEye, vRest;
varying float vDepth;
uniform float uLift;
#include <skinning_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vRest = position;
  vDepth = transformed.z;
  vNormal = normalMatrix * objectNormal;
  vEye = -mvPosition.xyz;
  vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, uLift, 0.0));
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}
`;

export const diagnosticFragmentShader = `
varying vec3 vNormal, vEye, vRest;
varying float vDepth;
uniform int uMode;
uniform bool uCloth, uCup;
uniform float uTime;
uniform vec2 uSpeed;
uniform vec4 uFade;
uniform sampler2D uNoise;

float hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float valueNoise(vec2 p) {
  vec2 cell = floor(p), local = fract(p);
  local = local * local * (3.0 - 2.0 * local);
  float a = hash2(cell);
  float b = hash2(cell + vec2(1.0, 0.0));
  float c = hash2(cell + vec2(0.0, 1.0));
  float d = hash2(cell + vec2(1.0, 1.0));
  return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
}

float valueFbm(vec2 p) {
  float total = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    total += valueNoise(p) * amplitude;
    p = p * 2.03 + vec2(13.1, 7.7);
    amplitude *= 0.5;
  }
  return total / 0.9375;
}

float terrainHeight(vec2 surfacePoint) {
  vec2 domain = surfacePoint * vec2(4.8, 4.2)
    + vec2(vRest.z * 3.1, -vRest.z * 2.2);
  float warpX = valueFbm(domain * 0.62 + vec2(4.1, 1.7));
  float warpY = valueFbm(domain * 0.62 - vec2(2.3, 5.9));
  vec2 warped = domain + (vec2(warpX, warpY) - 0.5) * 3.25;
  float broad = valueFbm(warped * 0.92);
  float detail = valueFbm(warped * 2.25);
  float ridge = 1.0 - abs(2.0 * valueFbm(warped * 0.72) - 1.0);
  return clamp(broad * 0.58 + detail * 0.24 + ridge * 0.18, 0.0, 1.0);
}

vec3 claySurface(vec3 n, vec3 view, float face, float light, float hem) {
  vec3 keyLight = normalize(vec3(-0.48, 0.78, 0.60));
  vec3 halfVector = normalize(keyLight + view);
  float diffuse = max(dot(n, keyLight), 0.0);
  float wrap = clamp((dot(n, keyLight) + 0.42) / 1.42, 0.0, 1.0);
  float softSpecular = pow(max(dot(n, halfVector), 0.0), 24.0);
  float cavity = clamp((length(dFdx(n)) + length(dFdy(n))) * 24.0, 0.0, 1.0);
  vec2 grainPoint = vRest.xy * 52.0 + vec2(vRest.z * 17.0, -vRest.z * 9.0);
  float grain = valueNoise(grainPoint) - 0.5;
  float fineGrain = texture2D(uNoise, grainPoint * 0.17).r - 0.5;
  vec3 base = uCloth ? vec3(0.35, 0.105, 0.075) : vec3(0.61, 0.285, 0.19);
  vec3 colour = base * (0.42 + 0.66 * wrap);
  colour *= 1.0 - cavity * 0.12;
  colour += vec3(0.31, 0.18, 0.12) * softSpecular * 0.16;
  colour += vec3(0.065, 0.031, 0.019) * grain;
  colour += vec3(0.025, 0.012, 0.009) * fineGrain;
  colour += vec3(0.16, 0.065, 0.035) * pow(1.0 - face, 2.8) * 0.24;
  return colour - vec3(0.045 * hem) + vec3(0.018 * diffuse);
}

vec3 normalDiagnostic(vec3 n, float face) {
  vec3 encoded = normalize(n) * 0.5 + 0.5;
  float grazing = pow(1.0 - max(n.z, 0.0), 4.0);
  float silhouette = pow(1.0 - face, 6.0);
  vec3 axisAccent = mix(vec3(0.96, 0.46, 0.20), vec3(0.12, 0.88, 0.92), grazing);
  encoded = mix(encoded, axisAccent, grazing * 0.13);
  encoded += vec3(0.08, 0.10, 0.13) * silhouette * 0.16;
  return clamp(encoded, 0.0, 1.0);
}

vec3 depthDiagnostic(float hem, float light) {
  float depth = clamp((vDepth + 0.24) * 2.15, 0.0, 1.0);
  vec3 colour = mix(vec3(0.018, 0.055, 0.19), vec3(0.015, 0.53, 0.70),
                    smoothstep(0.03, 0.34, depth));
  colour = mix(colour, vec3(0.16, 0.78, 0.63), smoothstep(0.28, 0.58, depth));
  colour = mix(colour, vec3(0.94, 0.67, 0.30), smoothstep(0.55, 0.82, depth));
  colour = mix(colour, vec3(0.98, 0.91, 0.72), smoothstep(0.82, 0.98, depth));
  float bands = depth * 22.0;
  float phase = fract(bands);
  float distanceToLine = min(phase, 1.0 - phase);
  float lineWidth = max(fwidth(bands) * 0.8, 0.018);
  float depthLine = 1.0 - smoothstep(lineWidth, lineWidth + 0.055, distanceToLine);
  colour = mix(colour, vec3(0.88, 0.96, 0.91), depthLine * 0.22);
  return colour * (0.88 + 0.12 * light) - vec3(0.045 * hem);
}

vec3 curvatureDiagnostic(vec3 n, float light, float hem) {
  float rawCurvature = length(dFdx(n)) + length(dFdy(n));
  float curvature = clamp(rawCurvature * 72.0, 0.0, 1.0);
  vec3 colour = mix(vec3(0.018, 0.075, 0.20), vec3(0.025, 0.52, 0.67),
                    smoothstep(0.03, 0.34, curvature));
  colour = mix(colour, vec3(0.36, 0.78, 0.48), smoothstep(0.28, 0.58, curvature));
  colour = mix(colour, vec3(0.98, 0.67, 0.22), smoothstep(0.55, 0.82, curvature));
  colour = mix(colour, vec3(0.98, 0.94, 0.75), smoothstep(0.82, 0.98, curvature));
  float levels = curvature * 12.0;
  float phase = fract(levels);
  float distanceToLine = min(phase, 1.0 - phase);
  float lineWidth = max(fwidth(levels), 0.02);
  float ridgeLine = 1.0 - smoothstep(lineWidth, lineWidth + 0.05, distanceToLine);
  colour = mix(colour, vec3(0.035, 0.045, 0.075), ridgeLine * 0.22);
  colour *= 0.82 + 0.18 * light;
  return colour - vec3(0.035 * hem);
}

vec3 silhouetteDiagnostic(float face, float light, float hem) {
  float grazing = 1.0 - face;
  float rim = pow(grazing, 3.15);
  float rimBand = smoothstep(0.12, 0.36, grazing) * (1.0 - smoothstep(0.62, 0.91, grazing));
  vec3 deep = uCloth ? vec3(0.018, 0.012, 0.040) : vec3(0.012, 0.025, 0.050);
  vec3 inner = uCloth ? vec3(0.16, 0.035, 0.075) : vec3(0.055, 0.095, 0.16);
  vec3 colour = mix(deep, inner, 0.26 + 0.42 * light);
  colour += vec3(0.035, 0.20, 0.32) * pow(grazing, 1.55) * 0.48;
  colour += vec3(0.10, 0.72, 0.88) * rimBand * 0.82;
  colour += vec3(0.96, 0.39, 0.22) * rim * 0.24;
  return colour - vec3(0.035 * hem);
}

vec3 motionDiagnostic(float light, float hem) {
  float speed = mix(abs(uSpeed.y), abs(uSpeed.x), smoothstep(-0.03, 0.03, vRest.x));
  float intensity = clamp(speed * 1.35, 0.0, 1.0);
  vec2 flowPoint = vRest.xy * 15.0 + vec2(vRest.z * 9.0, -vRest.z * 6.0);
  float warpA = valueFbm(flowPoint * 0.12 + vec2(1.7, 4.2));
  float warpB = valueFbm(flowPoint * 0.12 - vec2(3.4, 0.8));
  vec2 flowDomain = flowPoint + (vec2(warpA, warpB) - 0.5) * 4.0;
  float phase = dot(flowDomain, vec2(0.78, 0.62)) + uTime * (0.7 + intensity * 1.9);
  float stream = 1.0 - smoothstep(0.91, 0.995, abs(sin(phase * 1.45)));
  float pulse = 0.5 + 0.5 * sin(phase * 0.34 - uTime * 0.65);
  vec3 stillColour = vec3(0.012, 0.035, 0.095);
  vec3 movingColour = mix(vec3(0.015, 0.53, 0.76), vec3(1.0, 0.39, 0.14),
                          smoothstep(0.20, 0.86, intensity));
  vec3 colour = mix(stillColour, movingColour, smoothstep(0.015, 0.62, intensity));
  colour += movingColour * stream * (0.035 + intensity * 0.34);
  colour += vec3(0.035, 0.18, 0.24) * pulse * 0.12;
  return colour * (0.68 + 0.32 * light) - vec3(0.035 * hem);
}

vec3 contourDiagnostic(vec3 n, float light, float hem) {
  vec2 surfacePoint = vRest.xy + vec2(vRest.z * 0.32, -vRest.z * 0.21);
  float elevation = terrainHeight(surfacePoint);
  float levels = elevation * 19.0;
  float phase = fract(levels);
  float distanceToLine = min(phase, 1.0 - phase);
  float lineWidth = max(fwidth(levels) * 0.9, 0.018);
  float minorLine = 1.0 - smoothstep(lineWidth, lineWidth + 0.055, distanceToLine);
  float majorIndex = mod(floor(levels + 0.5), 5.0);
  float majorLine = minorLine * (1.0 - step(0.5, majorIndex));
  vec3 lowland = uCloth ? vec3(0.025, 0.060, 0.105) : vec3(0.028, 0.105, 0.16);
  vec3 midland = uCloth ? vec3(0.075, 0.24, 0.30) : vec3(0.08, 0.38, 0.40);
  vec3 highland = uCloth ? vec3(0.44, 0.31, 0.20) : vec3(0.72, 0.62, 0.39);
  vec3 colour = mix(lowland, midland, smoothstep(0.12, 0.52, elevation));
  colour = mix(colour, highland, smoothstep(0.50, 0.90, elevation));
  vec2 slope = vec2(dFdx(elevation), dFdy(elevation));
  float relief = clamp(0.91 + (light - 0.5) * 0.34 - length(slope) * 3.0, 0.66, 1.08);
  colour *= relief;
  float grain = texture2D(uNoise, surfacePoint * 0.26).r - 0.5;
  colour += vec3(0.018) * grain;
  colour = mix(colour, vec3(0.34, 0.78, 0.75), minorLine * 0.76);
  colour = mix(colour, vec3(1.0, 0.68, 0.34), majorLine * 0.97);
  return colour - vec3(0.025 * hem);
}

vec3 cinematicDiagnostic(vec3 n, vec3 view, float face, float light, float hem) {
  vec3 keyLight = normalize(vec3(-0.52, 0.78, 0.60));
  vec3 halfVector = normalize(keyLight + view);
  float diffuse = max(dot(n, keyLight), 0.0);
  float wrap = clamp((dot(n, keyLight) + 0.28) / 1.28, 0.0, 1.0);
  float specular = pow(max(dot(n, halfVector), 0.0), 28.0);
  float rim = pow(1.0 - face, 2.6);
  vec3 shadow = uCloth ? vec3(0.085, 0.022, 0.040) : vec3(0.095, 0.045, 0.035);
  vec3 midtone = uCloth ? vec3(0.40, 0.075, 0.11) : vec3(0.56, 0.27, 0.18);
  vec3 highlight = uCloth ? vec3(0.84, 0.27, 0.20) : vec3(0.96, 0.67, 0.45);
  vec3 colour = mix(shadow, midtone, smoothstep(0.08, 0.80, wrap));
  colour = mix(colour, highlight, pow(max(face, 0.0), 3.8) * 0.22);
  colour += vec3(0.34, 0.18, 0.10) * specular * 0.18;
  colour += vec3(0.035, 0.10, 0.18) * rim * 0.34;
  float grain = texture2D(uNoise, vRest.xy * 14.0 + vec2(vRest.z * 5.0)).r - 0.5;
  colour += vec3(grain * 0.012);
  colour *= 0.94 + 0.06 * diffuse + 0.02 * light;
  return colour - vec3(0.035 * hem);
}

void main() {
  vec3 n = normalize(vNormal), view = normalize(vEye);
  float face = clamp(dot(n, view), 0.0, 1.0);
  float light = 0.5 + 0.5 * dot(n, normalize(vec3(-0.65, 0.82, 0.68)));
  float hem = uCup ? 0.70 : (uCloth ? 0.38 : 0.0);
  vec3 col;
  if (uMode == 17) col = claySurface(n, view, face, light, hem);
  else if (uMode == 18) col = normalDiagnostic(n, face);
  else if (uMode == 19) col = depthDiagnostic(hem, light);
  else if (uMode == 20) col = curvatureDiagnostic(n, light, hem);
  else if (uMode == 21) col = silhouetteDiagnostic(face, light, hem);
  else if (uMode == 22) col = motionDiagnostic(light, hem);
  else if (uMode == 23) col = contourDiagnostic(n, light, hem);
  else col = cinematicDiagnostic(n, view, face, light, hem);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  ${FADE}
}
`;
