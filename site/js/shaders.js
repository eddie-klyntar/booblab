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

vec3 claySurface(float light, float hem) {
  vec2 p = vRest.xy * 84.0;
  float grain = texture2D(uNoise, p * 0.035).r - 0.5;
  float fine = texture2D(uNoise, p * 0.14).g - 0.5;
  vec3 base = uCloth ? vec3(0.49, 0.22, 0.20) : vec3(0.66, 0.39, 0.30);
  float softShade = 0.38 + 0.70 * light;
  vec3 colour = base * softShade + vec3(grain * 0.055 + fine * 0.018);
  float edge = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vEye))), 2.4);
  return colour + vec3(0.12, 0.055, 0.035) * edge - vec3(0.075 * hem);
}
vec3 normalDiagnostic(vec3 n) {
  return clamp(normalize(n) * 0.5 + 0.5, 0.0, 1.0);
}
vec3 depthDiagnostic(float hem) {
  float depth = clamp((vDepth + 0.24) * 2.15, 0.0, 1.0);
  vec3 nearColour = vec3(0.08, 0.68, 0.83);
  vec3 midColour = vec3(0.36, 0.25, 0.78);
  vec3 farColour = vec3(0.96, 0.47, 0.19);
  vec3 colour = mix(nearColour, midColour, smoothstep(0.08, 0.58, depth));
  colour = mix(colour, farColour, smoothstep(0.48, 0.94, depth));
  return colour * (0.78 + 0.22 * (1.0 - hem));
}
vec3 curvatureDiagnostic(float face, float light, float hem) {
  vec3 n = normalize(vNormal);
  float curvature = clamp((length(dFdx(n)) + length(dFdy(n))) * 1.45, 0.0, 1.0);
  float ridge = smoothstep(0.12, 0.56, curvature);
  vec3 cool = vec3(0.035, 0.17, 0.29);
  vec3 colour = mix(cool, vec3(0.12, 0.72, 0.83), smoothstep(0.03, 0.25, curvature));
  colour = mix(colour, vec3(0.98, 0.56, 0.19), ridge * 0.78);
  return colour * (0.58 + light * 0.42) - vec3(0.12 * hem);
}
vec3 silhouetteDiagnostic(float face, float light, float hem) {
  float rim = pow(1.0 - face, 2.35);
  vec3 deep = uCloth ? vec3(0.025, 0.014, 0.042) : vec3(0.018, 0.025, 0.045);
  vec3 edge = mix(vec3(0.10, 0.68, 0.86), vec3(0.91, 0.38, 0.68),
                  0.5 + 0.5 * sin(vRest.y * 8.0 + uTime * 0.3));
  return deep * (0.72 + light * 0.18) + edge * smoothstep(0.18, 0.92, rim) * 0.96
    + vec3(0.08 * hem);
}
vec3 motionDiagnostic(float light, float hem) {
  float speed = mix(uSpeed.y, uSpeed.x, smoothstep(-0.03, 0.03, vRest.x));
  float intensity = clamp(speed, 0.0, 1.0);
  float sweep = 0.5 + 0.5 * sin(vRest.y * 54.0 - uTime * 3.2);
  vec3 still = vec3(0.035, 0.075, 0.16);
  vec3 motionColour = mix(vec3(0.02, 0.78, 0.92), vec3(1.0, 0.36, 0.10),
                    smoothstep(0.25, 0.88, intensity));
  vec3 colour = mix(still, motionColour, smoothstep(0.025, 0.48, intensity));
  colour += motionColour * sweep * intensity * 0.16;
  return colour * (0.56 + 0.44 * light) - vec3(0.07 * hem);
}
vec3 contourDiagnostic(float light, float hem) {
  float bands = (vRest.y + 0.48) * 27.0 + 0.15 * sin(vRest.x * 8.0);
  float line = 1.0 - smoothstep(0.025, 0.10, abs(fract(bands) - 0.5));
  float region = 0.5 + 0.5 * sin(vRest.x * 7.0 + vRest.y * 2.6);
  vec3 base = mix(vec3(0.055, 0.12, 0.23), vec3(0.18, 0.31, 0.48), region);
  vec3 ink = uCloth ? vec3(1.0, 0.64, 0.36) : vec3(0.55, 0.91, 0.98);
  return mix(base, ink, line * 0.88) * (0.62 + 0.38 * light) - vec3(0.12 * hem);
}
vec3 cinematicDiagnostic(float face, float light, float hem) {
  float diffuse = clamp(light, 0.0, 1.0);
  vec3 shadow = uCloth ? vec3(0.12, 0.045, 0.075) : vec3(0.20, 0.10, 0.10);
  vec3 midtone = uCloth ? vec3(0.58, 0.12, 0.20) : vec3(0.72, 0.43, 0.34);
  vec3 highlight = uCloth ? vec3(0.98, 0.39, 0.32) : vec3(1.0, 0.78, 0.63);
  vec3 colour = mix(shadow, midtone, smoothstep(0.10, 0.76, diffuse));
  colour = mix(colour, highlight, pow(max(0.0, face), 5.0) * 0.23);
  float rim = pow(1.0 - face, 3.0);
  colour += vec3(0.11, 0.17, 0.24) * rim * 0.32;
  return colour - vec3(0.07 * hem);
}

void main() {
  vec3 n = normalize(vNormal), view = normalize(vEye);
  float face = clamp(dot(n, view), 0.0, 1.0);
  float light = 0.5 + 0.5 * dot(n, normalize(vec3(-0.65, 0.82, 0.68)));
  float hem = uCloth ? 1.0 : 0.0;
  vec3 col;
  if (uMode == 17) col = claySurface(light, hem);
  else if (uMode == 18) col = normalDiagnostic(n);
  else if (uMode == 19) col = depthDiagnostic(hem);
  else if (uMode == 20) col = curvatureDiagnostic(face, light, hem);
  else if (uMode == 21) col = silhouetteDiagnostic(face, light, hem);
  else if (uMode == 22) col = motionDiagnostic(light, hem);
  else if (uMode == 23) col = contourDiagnostic(light, hem);
  else col = cinematicDiagnostic(face, light, hem);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  ${FADE}
}
`;
