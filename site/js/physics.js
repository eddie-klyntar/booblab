// Fixed-step, damped mass-spring simulation for the existing five-bone model rig.
// The solver operates entirely on runtime bones; it does not modify or regenerate GLB assets.
import * as THREE from "three";

const FIXED_STEP = 1 / 240;
const MAX_FRAME_DELTA = 0.10;
const MAX_STEPS_PER_FRAME = 24;

const FREQ_HZ = 2.0, DAMPING = 0.20;
const MAX_TRAVEL = 0.035, OVERTRAVEL = 1.3;
const DEPTH_GAIN = 0.5, PRESS_IN = 0.008;
const FREQ_SPREAD = 0.06, DAMPING_SPREAD = 0.10;
const STRAIN_STIFFENING = 1.0;
const MAX_SPEED = 2.8;

const CONTACT_GAP = 0.015;
const CONTACT_STIFFNESS = 150;
const CONTACT_SOFT = 0.012;
const CONTACT_DRAG = 30;
const CONTACT_MAX = 0.022;
const CONTACT_FORCE_MAX = 30;
const CONTACT_RADIUS = 0.078;
const SQUASH = 0.8;

const SWING = 2.5, SLIDE = 0.85;
const BOINK_PRESS = 0.003, BOINK_HARD = 0.7;
const JIGGLE_SPEED = 0.2, JIGGLE_REST = 0.06;
const JIGGLE_STILL = 0.2, JIGGLE_GAP = 0.3, JIGGLE_PUSH = 2.5;

const TIP_FREQ_HZ = 3.3, TIP_DAMPING = 0.2, TIP_GAIN = 0.6;
const TIP_TRAVEL = 0.012, TIP_SWING = 4, TIP_MAX_SPEED = 1.8;
const TIP_W = 2 * Math.PI * TIP_FREQ_HZ;

const BONES = ["breast_L", "breast_R"], TIPS = ["tip_L", "tip_R"];
const DEFAULT_GEOMETRY = {
  size: 1, width: 1, projection: 1, spacing: 1, fullness: 1, vertical: 1, asymmetry: 0
};

// Input writes drive (acceleration) and calls nudge() for direct pointer movement.
export const drive = new THREE.Vector3();
export const springs = [];

const force = new THREE.Vector3();
const driveForce = new THREE.Vector3();
const apart = new THREE.Vector3();
const offset = new THREE.Vector3();
const lag = new THREE.Vector3();
const swing = new THREE.Quaternion(), back = new THREE.Quaternion(), euler = new THREE.Euler();
const tempNormal = new THREE.Vector3();
let restGap = 0, press = 0, parted = true, heard = () => {};
let sinceJiggle = JIGGLE_GAP, pushed = false, felt = () => {};
let geometrySettings = { ...DEFAULT_GEOMETRY };
let accumulator = 0, stepsLastAdvance = 0, totalSteps = 0, droppedTime = 0;
let peakTravel = 0, peakSpeed = 0, activeMotionSeconds = 0, motionEnergy = 0;
let oscillationCycles = 0, peakCompression = 0;
const driveAtJiggle = new THREE.Vector3(), shift = new THREE.Vector3();

const clamp = THREE.MathUtils.clamp;

export function onBoink(fn) {
  heard = typeof fn === "function" ? fn : () => {};
}

export function onJiggle(fn) {
  felt = typeof fn === "function" ? fn : () => {};
}

export function detach() {
  springs.length = 0;
  drive.set(0, 0, 0);
  restGap = press = 0;
  parted = true;
  sinceJiggle = JIGGLE_GAP;
  pushed = false;
  driveAtJiggle.set(0, 0, 0);
  accumulator = 0;
  stepsLastAdvance = 0;
}

export function attach(model, profile = {}) {
  detach();
  const physics = profile.physics ?? {};
  geometrySettings = { ...DEFAULT_GEOMETRY };
  const profileGeometry = profile.geometry ?? {};
  const profileVolume = ["size", "width", "projection", "vertical", "fullness"]
    .reduce((volume, key) => volume * clamp(Number(profileGeometry[key] ?? 1), 0.4, 2.0), 1);
  const baseMass = clamp(Number(physics.massScale ?? Math.cbrt(profileVolume)), 0.55, 1.8);

  BONES.forEach((name, i) => {
    const bone = model.getObjectByName(name);
    const tip = model.getObjectByName(TIPS[i]);
    if (!bone || !tip || !bone.parent || !tip.parent) {
      throw new Error(`Model rig is missing ${name}, ${TIPS[i]}, or a parent node.`);
    }

    const world = bone.getWorldQuaternion(new THREE.Quaternion());
    const along = axis => new THREE.Vector3().setComponent(axis, 1).applyQuaternion(world);
    const axes = [0, 1, 2];
    const side = [...axes].sort((p, q) => Math.abs(along(q).x) - Math.abs(along(p).x))[0];
    const remaining = axes.filter(axis => axis !== side);
    const projection = [...remaining].sort((p, q) => Math.abs(along(q).y) - Math.abs(along(p).y))[0];
    const vertical = remaining.find(axis => axis !== projection);

    const baseRestP = bone.position.clone();
    const frequencyScale = clamp(Number(physics.frequencyScale ?? 1), 0.65, 1.5);
    const dampingScale = clamp(Number(physics.dampingScale ?? 1), 0.65, 1.8);
    const mass = clamp(baseMass * Math.cbrt(
      geometrySettings.size * geometrySettings.width * geometrySettings.projection *
      geometrySettings.vertical * geometrySettings.fullness
    ), 0.55, 1.8);

    springs.push({
      bone, restP: baseRestP.clone(), baseRestP, restQ: bone.quaternion.clone(),
      side, projection, vertical,
      tip, tipP: tip.position.clone(), tipQ: tip.quaternion.clone(),
      tipToLocal: world.clone().invert(),
      y: new THREE.Vector3(), u: new THREE.Vector3(),
      toLocal: bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert(),
      centre: bone.getWorldPosition(new THREE.Vector3()),
      x: new THREE.Vector3(), v: new THREE.Vector3(),
      heading: new THREE.Vector3(), slow: 0,
      radiusScale: clamp(Number(physics.contactRadiusScale ?? 1), 0.55, 1.8),
      baseMass, mass,
      w: 2 * Math.PI * FREQ_HZ * (1 + FREQ_SPREAD * i) * frequencyScale,
      zeta: clamp(DAMPING * (1 + DAMPING_SPREAD * i) * dampingScale, 0.08, 0.95)
    });
  });

  if (springs.length !== 2) throw new Error("The physics rig requires exactly two main spring bones.");
  restGap = springs[0].centre.distanceTo(springs[1].centre);
  setGeometrySettings(geometrySettings);
}

export function setGeometrySettings(settings = {}) {
  geometrySettings = {
    size: clamp(Number(settings.size ?? 1), 0.65, 1.35),
    width: clamp(Number(settings.width ?? 1), 0.65, 1.35),
    projection: clamp(Number(settings.projection ?? 1), 0.65, 1.35),
    spacing: clamp(Number(settings.spacing ?? 1), 0.65, 1.35),
    fullness: clamp(Number(settings.fullness ?? 1), 0.65, 1.35),
    vertical: clamp(Number(settings.vertical ?? 1), 0.65, 1.35),
    asymmetry: clamp(Number(settings.asymmetry ?? 0), 0, 0.08)
  };

  const runtimeVolume = geometrySettings.size * geometrySettings.width *
    geometrySettings.projection * geometrySettings.vertical * geometrySettings.fullness;

  for (const spring of springs) {
    spring.restP.copy(spring.baseRestP);
    spring.restP.x *= geometrySettings.spacing;
    spring.bone.position.copy(spring.restP);
    spring.bone.parent.updateMatrixWorld(true);
    spring.bone.updateMatrixWorld(true);
    spring.centre.copy(spring.bone.getWorldPosition(new THREE.Vector3()));
    spring.mass = clamp(spring.baseMass * Math.cbrt(runtimeVolume), 0.55, 1.8);
    spring.x.set(0, 0, 0);
    spring.v.set(0, 0, 0);
    spring.y.set(0, 0, 0);
    spring.u.set(0, 0, 0);
    spring.slow = 0;
    spring.heading.set(0, 0, 0);
  }

  restGap = springs.length === 2 ? springs[0].centre.distanceTo(springs[1].centre) : 0;
  press = 0;
  parted = true;
  sinceJiggle = JIGGLE_GAP;
  pushed = false;
  accumulator = 0;
}

export function nudge(spring, vx, vy) {
  if (!spring || !Number.isFinite(vx) || !Number.isFinite(vy)) return;
  const inverseMass = 1 / Math.max(0.55, spring.mass || 1);
  spring.v.x += vx * inverseMass;
  spring.v.y += vy * inverseMass;
  spring.v.clampLength(0, MAX_SPEED);
  pushed = true;
}

// A fixed 240 Hz solver makes the result independent of the browser's render rate.
export function advance(frameDelta) {
  if (!Number.isFinite(frameDelta) || frameDelta <= 0 || springs.length !== 2) {
    stepsLastAdvance = 0;
    return;
  }

  const acceptedDelta = Math.min(frameDelta, MAX_FRAME_DELTA);
  if (frameDelta > acceptedDelta) droppedTime += frameDelta - acceptedDelta;

  accumulator += acceptedDelta;
  const maximumBacklog = FIXED_STEP * MAX_STEPS_PER_FRAME;
  if (accumulator > maximumBacklog) {
    droppedTime += accumulator - maximumBacklog;
    accumulator = maximumBacklog;
  }

  stepsLastAdvance = 0;
  while (accumulator + 1e-10 >= FIXED_STEP && stepsLastAdvance < MAX_STEPS_PER_FRAME) {
    step(FIXED_STEP);
    accumulator -= FIXED_STEP;
    stepsLastAdvance++;
    totalSteps++;
  }
  if (accumulator < 0) accumulator = 0;
  pose();
}

export function getPhysicsDiagnostics() {
  let currentTravel = 0, currentSpeed = 0;
  for (const spring of springs) {
    currentTravel = Math.max(currentTravel, spring.x.length());
    currentSpeed = Math.max(currentSpeed, spring.v.length());
  }
  return {
    fixedStepHz: 1 / FIXED_STEP, stepsLastAdvance, totalSteps, accumulator, droppedTime,
    springCount: springs.length, maximumTravel: MAX_TRAVEL * OVERTRAVEL,
    currentTravel, currentSpeed, peakTravel, peakSpeed, activeMotionSeconds, motionEnergy,
    oscillationCycles, peakCompression, currentCompression: press / CONTACT_MAX,
    driveMagnitude: drive.length()
  };
}

function step(dt) {
  const contactForce = calculateContactForce();

  if (press === 0) parted = true;
  else if (parted && press > BOINK_PRESS) {
    parted = false;
    const speed = Math.max(0, -closing());
    heard(speed > BOINK_HARD, speed);
  }

  const boundedDrive = driveForce.copy(drive).clampLength(0, 45);
  boundedDrive.z *= DEPTH_GAIN;

  for (let i = 0; i < springs.length; i++) {
    const spring = springs[i];
    const strain = spring.x.length() / MAX_TRAVEL;
    const stiffening = 1 + STRAIN_STIFFENING * strain * strain;

    // Specific spring force: the damping ratio controls energy loss, while frequency controls stiffness.
    force.copy(boundedDrive)
      .addScaledVector(spring.x, -spring.w * spring.w * stiffening)
      .addScaledVector(spring.v, -2 * spring.zeta * spring.w);

    // Contact is a force, so convert it to acceleration using each side's inverse mass.
    force.addScaledVector(apart, (i === 0 ? 1 : -1) * contactForce / spring.mass);

    // A secondary lagging tip is another damped oscillator driven by the main mass acceleration.
    lag.copy(boundedDrive).sub(force).multiplyScalar(TIP_GAIN);
    lag.addScaledVector(spring.y, -TIP_W * TIP_W)
      .addScaledVector(spring.u, -2 * TIP_DAMPING * TIP_W);
    spring.u.addScaledVector(lag, dt);
    spring.y.addScaledVector(spring.u, dt);
    constrainLength(spring.y, spring.u, TIP_TRAVEL, TIP_MAX_SPEED);

    spring.v.addScaledVector(force, dt).clampLength(0, MAX_SPEED);
    spring.x.addScaledVector(spring.v, dt);
    constrainLength(spring.x, spring.v, MAX_TRAVEL * OVERTRAVEL, MAX_SPEED);

    // The model's rear boundary is a unilateral constraint, not a spring pulling it back through the torso.
    if (spring.x.z < -PRESS_IN) {
      spring.x.z = -PRESS_IN;
      if (spring.v.z < 0) spring.v.z = 0;
    }
  }

  settleContact();
  jiggle(dt);
  let travel = 0, speed = 0;
  for (const spring of springs) {
    travel = Math.max(travel, spring.x.length());
    speed = Math.max(speed, spring.v.length());
  }
  peakTravel = Math.max(peakTravel, travel);
  peakSpeed = Math.max(peakSpeed, speed);
  peakCompression = Math.max(peakCompression, press / CONTACT_MAX);
  if (speed > 0.04) activeMotionSeconds += dt;
  motionEnergy += speed * speed * dt;
}

function constrainLength(position, velocity, maximum, maximumSpeed) {
  const lengthSq = position.lengthSq();
  if (lengthSq <= maximum * maximum) return;
  const length = Math.sqrt(lengthSq);
  tempNormal.copy(position).multiplyScalar(1 / length);
  position.copy(tempNormal).multiplyScalar(maximum);
  const outwardSpeed = velocity.dot(tempNormal);
  if (outwardSpeed > 0) velocity.addScaledVector(tempNormal, -outwardSpeed);
  velocity.clampLength(0, maximumSpeed);
}

function calculateContactForce() {
  press = 0;
  if (springs.length !== 2 || restGap <= 1e-8) return 0;
  const gap = separate();
  press = clamp(restGap - CONTACT_GAP - gap, 0, CONTACT_MAX);
  if (press <= 0) return 0;

  const elastic = CONTACT_STIFFNESS * press * (1 + (press / CONTACT_SOFT) ** 2);
  // The damper resists approach and reduces force during separation, but never creates attraction.
  const damping = -CONTACT_DRAG * closing();
  return clamp(elastic + damping, 0, CONTACT_FORCE_MAX);
}

function settleContact() {
  if (springs.length !== 2 || restGap <= 1e-8) {
    press = 0;
    return;
  }

  const gap = separate();
  press = clamp(restGap - CONTACT_GAP - gap, 0, CONTACT_MAX);
  const allowedGap = restGap - CONTACT_GAP - CONTACT_MAX;
  if (gap >= allowedGap) return;

  const [a, b] = springs;
  const correction = allowedGap - gap;
  const inverseA = 1 / a.mass, inverseB = 1 / b.mass;
  const inverseTotal = inverseA + inverseB;

  // Position correction is split by inverse mass, so the lighter side yields more.
  a.x.addScaledVector(apart, correction * inverseA / inverseTotal);
  b.x.addScaledVector(apart, -correction * inverseB / inverseTotal);

  // Remove only closing velocity. Separating motion is left untouched.
  const relativeNormalSpeed = closing();
  if (relativeNormalSpeed < 0) {
    const impulse = -relativeNormalSpeed / inverseTotal;
    a.v.addScaledVector(apart, impulse * inverseA);
    b.v.addScaledVector(apart, -impulse * inverseB);
  }
  press = CONTACT_MAX;
}

function jiggle(dt) {
  let turned = false, turnSpeed = 0;
  for (const spring of springs) {
    const speed = spring.v.length();
    spring.slow = speed < JIGGLE_REST ? spring.slow + dt : 0;
    if (spring.slow > JIGGLE_STILL) spring.heading.set(0, 0, 0);
    else if (speed > JIGGLE_SPEED) {
      if (spring.heading.lengthSq() === 0) spring.heading.copy(spring.v);
      else if (spring.heading.dot(spring.v) < 0) {
        spring.heading.copy(spring.v);
        turned = true;
        turnSpeed = Math.max(turnSpeed, speed);
      }
    }
  }

  sinceJiggle += dt;
  if (shift.copy(drive).sub(driveAtJiggle).lengthSq() > JIGGLE_PUSH * JIGGLE_PUSH) pushed = true;
  if (!turned || !pushed || sinceJiggle < JIGGLE_GAP) return;

  sinceJiggle = 0;
  pushed = false;
  driveAtJiggle.copy(drive);
  oscillationCycles++;
  felt(turnSpeed);
}

function separate() {
  const [a, b] = springs;
  const gap = apart.copy(a.centre).add(a.x).sub(b.centre).sub(b.x).length();
  if (gap > 1e-8) apart.divideScalar(gap);
  else apart.set(1, 0, 0);
  return gap;
}

function closing() {
  return springs[0].v.dot(apart) - springs[1].v.dot(apart);
}

function pose() {
  for (const spring of springs) {
    const narrow = 1 - SQUASH * Math.min(press, CONTACT_MAX) /
      (CONTACT_RADIUS * spring.radiusScale);
    const grow = 1 / Math.sqrt(Math.max(0.1, narrow));
    offset.copy(spring.x).multiplyScalar(SLIDE).applyQuaternion(spring.toLocal);
    spring.bone.position.copy(spring.restP).add(offset);
    lean(spring.bone, spring.x, SWING, spring.toLocal, spring.restQ);

    const scale = new THREE.Vector3(
      geometrySettings.size * grow,
      geometrySettings.size * grow,
      geometrySettings.size * grow
    );
    const sideBias = spring.bone.name.endsWith("_L")
      ? 1 + geometrySettings.asymmetry : 1 - geometrySettings.asymmetry;
    scale.setComponent(spring.side,
      geometrySettings.size * geometrySettings.width * geometrySettings.fullness * sideBias * narrow);
    scale.setComponent(spring.projection,
      geometrySettings.size * geometrySettings.projection * geometrySettings.fullness * sideBias);
    scale.setComponent(spring.vertical, geometrySettings.size * geometrySettings.vertical);
    spring.bone.scale.copy(scale);

    spring.tip.position.copy(spring.tipP).add(offset.copy(spring.y).applyQuaternion(spring.tipToLocal));
    lean(spring.tip, spring.y, TIP_SWING, spring.tipToLocal, spring.tipQ);
  }
}

function lean(bone, travel, gain, toLocal, restQ) {
  swing.setFromEuler(euler.set(-travel.y * gain, travel.x * gain, 0));
  bone.quaternion.copy(toLocal)
    .multiply(swing)
    .multiply(back.copy(toLocal).invert())
    .multiply(restQ);
}
