// The three missions, each a different way to fly the valley: rings in order,
// low gates along the river, or one precise landing. Missions own their rings
// and gates as meshes, track progress and score the sortie. Rings and gates
// glow: a thick bright torus plus a soft halo sprite, so the next target is
// the brightest thing in the sky and reads at a glance, even shrunk.
import * as THREE from 'three';
import { RUNWAY, PALETTE } from './config.js';
import { riverX } from './terrain.js';
import { createRandom } from './random.js';

export const MISSION_RINGS = 'rings';
export const MISSION_CANYON = 'canyon';
export const MISSION_LANDING = 'landing';

export const MISSION_INFO = {
  [MISSION_RINGS]: {
    name: 'Ring Run',
    blurb: 'Fly through 8 glowing rings in order over the valley.',
    goal: 'Rings 0/8',
  },
  [MISSION_CANYON]: {
    name: 'Canyon Run',
    blurb: 'Thread 6 low gates along the river — stay under 60 m.',
    goal: 'Gates 0/6',
  },
  [MISSION_LANDING]: {
    name: 'Precision Landing',
    blurb: 'Land on runway 09 inside the touchdown zone, soft and centred.',
    goal: 'Land on the runway',
  },
};

/** A soft radial glow texture, shared by every ring and gate halo. */
let glowTexture = null;
function getGlowTexture() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,0.85)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.28)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

function ringMesh(radius, color) {
  const group = new THREE.Group();
  // Thick bright torus — the ring itself.
  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 1.8, 12, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }),
  );
  group.add(torus);
  // A soft halo behind it, so the ring glows against sky and hills.
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getGlowTexture(), color, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.scale.setScalar(radius * 3.4);
  group.add(halo);
  return { group, torus, halo };
}

function buildRings(seed, terrain) {
  // A course over the valley: out over the lake, down the river, back to the field.
  const waypoints = [
    [-350, 150, -350],
    [-700, 130, -750],
    [-950, 110, -400],
    [-520, 90, 100],
    [-100, 140, 500],
    [350, 120, 300],
    [650, 100, -150],
    [300, 90, -450],
  ];
  const group = new THREE.Group();
  const rings = waypoints.map(([x, y, z], i) => {
    const ground = terrain.heightAt(x, z);
    const built = ringMesh(16, PALETTE.ring);
    built.group.position.set(x, Math.max(y, ground + 55), z);
    // Face the ring toward the previous waypoint so the plane flies through it.
    const prev = waypoints[(i + waypoints.length - 1) % waypoints.length];
    built.group.lookAt(prev[0], built.group.position.y, prev[2]);
    built.group.userData.index = i;
    group.add(built.group);
    return {
      mesh: built.group, torus: built.torus, halo: built.halo,
      x: built.group.position.x, y: built.group.position.y, z: built.group.position.z,
      passed: false,
    };
  });
  return { group, rings };
}

function buildGates(seed, terrain) {
  // Six gates hugging the river, low over the water.
  const group = new THREE.Group();
  const gates = [];
  const zs = [-1400, -950, -500, -50, 400, 850];
  zs.forEach((z, i) => {
    const x = riverX(z);
    const ground = terrain.heightAt(x, z);
    const built = ringMesh(13, PALETTE.gate);
    built.group.position.set(x, ground + 26, z);
    // The river runs north-south, so the gate's opening faces north-south
    // (the torus's default plane) — the plane flies through it face-on.
    built.group.userData.index = i;
    group.add(built.group);
    gates.push({
      mesh: built.group, torus: built.torus, halo: built.halo,
      x, y: built.group.position.y, z, passed: false,
    });
  });
  return { group, gates };
}

/** Build a mission: its meshes, its targets and its score state. */
export function createMission(kind, seed, terrain) {
  const group = new THREE.Group();
  let targets = [];
  if (kind === MISSION_RINGS) {
    const built = buildRings(seed, terrain);
    group.add(built.group);
    targets = built.rings;
  } else if (kind === MISSION_CANYON) {
    const built = buildGates(seed, terrain);
    group.add(built.group);
    targets = built.gates;
  }
  const info = MISSION_INFO[kind];
  return {
    kind,
    info,
    group,
    targets,
    nextIndex: 0,
    passed: 0,
    score: 0,
    time: 0,
    complete: false,
    // Where the plane starts for this mission.
    startPose() {
      if (kind === MISSION_CANYON) {
        // Start north of the first gate and fly south down the river,
        // through the gates in order (their z grows southward).
        return {
          x: riverX(-1650), y: 90, z: -1650, heading: Math.PI, pitch: 0,
          speed: 48, throttle: 0.6, gearDown: false,
        };
      }
      if (kind === MISSION_LANDING) {
        return {
          x: 1400, y: 260, z: 420, heading: Math.PI * 1.5, pitch: -0.06,
          speed: 52, throttle: 0.42, gearDown: true,
        };
      }
      return {
        x: -650, y: 190, z: -150, heading: Math.PI * 0.25, pitch: 0,
        speed: 46, throttle: 0.6, gearDown: false,
      };
    },
  };
}

/**
 * Check the plane against the next target. A target counts when the plane
 * crosses its plane within its radius. Returns 'passed', 'complete' or null.
 * For the canyon, passing above 60 m over the ground does not count.
 * For the landing mission the score is a live estimate of the landing
 * quality, so the HUD always shows a real number on final approach.
 */
export function updateMission(mission, flight, terrain) {
  mission.time += 1 / 60;
  if (mission.kind === MISSION_LANDING && !mission.complete) {
    mission.score = landingEstimate(flight).total;
    return null;
  }
  if (mission.complete || mission.targets.length === 0) return null;
  const target = mission.targets[mission.nextIndex];
  if (!target || target.passed) return null;
  // The ring faces the course; its normal is its local Z axis.
  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(target.mesh.quaternion);
  const toPlane = new THREE.Vector3(flight.x - target.x, flight.y - target.y, flight.z - target.z);
  const along = toPlane.dot(normal);
  const radial = Math.hypot(toPlane.length() ** 2 - along * along, 0);
  // Crossing detected when the plane is within the disc and close to the plane.
  if (Math.abs(along) < 6 && radial < 15) {
    if (mission.kind === MISSION_CANYON) {
      const agl = flight.y - terrain.heightAt(flight.x, flight.z);
      if (agl > 60) return null; // too high for a canyon gate
    }
    target.passed = true;
    mission.passed += 1;
    mission.score += 100;
    mission.nextIndex += 1;
    target.torus.material.color.setHex(0xffffff);
    target.torus.material.opacity = 0.25;
    target.halo.material.opacity = 0.1;
    if (mission.nextIndex >= mission.targets.length) {
      mission.complete = true;
      mission.score += 250; // course bonus
      return 'complete';
    }
    return 'passed';
  }
  return null;
}

/** Highlight the next target and dim the rest, so the pilot always knows where to go. */
export function highlightNext(mission, time) {
  mission.targets.forEach((target, i) => {
    if (target.passed) return;
    const isNext = i === mission.nextIndex;
    if (isNext) {
      const pulse = 0.8 + 0.25 * Math.sin(time * 4);
      target.torus.material.opacity = pulse;
      target.halo.material.opacity = 0.5 + 0.25 * Math.sin(time * 4);
      target.mesh.scale.setScalar(1 + 0.04 * Math.sin(time * 4));
    } else {
      target.torus.material.opacity = 0.5;
      target.halo.material.opacity = 0.3;
      target.mesh.scale.setScalar(1);
    }
  });
}

/**
 * How good would this landing be, right now? Soft, centred, on speed.
 * The same breakdown the touchdown screen shows, so the HUD score on final
 * is the number the landing will actually earn.
 */
export function landingEstimate(flight) {
  const centreError = Math.abs(flight.z - RUNWAY.z);
  const zoneError = Math.max(0, Math.abs(flight.x - RUNWAY.touchdownX) - 100) / 10;
  const softness = Math.min(100, Math.max(0, 100 - Math.abs(flight.vspeed) * 22));
  const centre = Math.min(100, Math.max(0, 100 - centreError * 4 - zoneError));
  const speed = Math.min(100, Math.max(0, 100 - Math.abs(flight.speed - 30) * 2.5));
  const total = Math.round(softness * 0.45 + centre * 0.35 + speed * 0.2);
  return {
    total,
    softness: Math.round(softness),
    centre: Math.round(centre),
    speed: Math.round(speed),
    centreErrorM: Math.round(centreError),
    vspeed: flight.vspeed.toFixed(1),
  };
}

/** Score a precision landing: soft, centred, on speed. Called once at touchdown. */
export function scoreLanding(flight) {
  return landingEstimate(flight);
}
