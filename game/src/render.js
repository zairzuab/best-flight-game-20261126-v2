// The renderer: a Three.js scene over the valley at golden hour, a close
// chase camera that keeps the plane big in the frame, and a cockpit camera
// for the view from the seat. The sky is a warm gradient dome, the light is
// one low amber sun that casts long real shadows, and a soft haze fogs the
// far valley so the near ground reads sharp against the distance.
import * as THREE from 'three';
import { PALETTE, CAMERA } from './config.js';
import { forwardVector } from './flight.js';

/** Warm vertical sky gradient: deep blue up top, amber at the horizon. */
function skyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#2a5fa8');
  gradient.addColorStop(0.45, '#7fb2e0');
  gradient.addColorStop(0.72, '#f5cf8e');
  gradient.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Soft round glow for the low sun itself. */
function sunGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255,240,200,1)');
  gradient.addColorStop(0.18, 'rgba(255,214,140,0.85)');
  gradient.addColorStop(0.5, 'rgba(255,180,90,0.28)');
  gradient.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function createRenderer(canvas, terrain, aircraft) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.clientWidth || 1280, canvas.clientHeight || 720, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Real shadows: the plane, houses and trees throw long evening shadows.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PALETTE.fog, 800, 3600);

  // Sky dome: a big sphere with the gradient on its inside.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(3800, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false }),
  );
  scene.add(sky);

  // The low sun itself: a glowing disc on the western horizon, so the
  // golden hour reads in every frame that looks west.
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: sunGlowTexture(), transparent: true, depthWrite: false, fog: false,
  }));
  sunGlow.scale.setScalar(1200);
  sunGlow.position.set(-3200, 200, 300);
  scene.add(sunGlow);

  // One low amber sun plus a warm sky fill. The shadow camera rides with
  // the plane, so the shadows stay crisp wherever the plane flies.
  const sun = new THREE.DirectionalLight(PALETTE.sun, 2.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -110;
  sun.shadow.camera.right = 110;
  sun.shadow.camera.top = 110;
  sun.shadow.camera.bottom = -110;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 4500;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xffd9a0, 0x6a7a4a, 1.0);
  scene.add(hemi);

  scene.add(terrain.group);
  scene.add(aircraft.group);

  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1280 / 720, 0.5, 8000);
  const chasePos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const sunDir = new THREE.Vector3(-0.78, 0.42, 0.22).normalize();
  let firstFrame = true;

  function resize(width, height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  return {
    scene,
    camera,
    resize,
    /**
     * Paint one frame. `mode` is 'chase' or 'cockpit'; `look` is the mouse-drag
     * offset; `dt` is the frame time in seconds. The chase camera closes on
     * its slot at a fixed rate per second, so it follows the same at any
     * frame rate and never lags behind a fast plane. The sun's shadow camera
     * follows the plane too, so the plane's shadow is always under it.
     */
    draw(flight, mission, mode, look, time, dt) {
      // Move the plane mesh to the flight state. The mesh is built nose-first
      // toward -Z, so a heading h needs rotateY(-h) to point the nose along
      // forwardVector(h), and rotateX(+pitch) to raise the nose.
      aircraft.group.position.set(flight.x, flight.y, flight.z);
      aircraft.group.rotation.set(0, 0, 0);
      aircraft.group.rotateY(-flight.heading);
      aircraft.group.rotateX(flight.pitch);
      aircraft.group.rotateZ(flight.roll);
      aircraft.propeller.rotation.z += 0.55 + flight.throttle * 0.9;
      aircraft.setGearDown(flight.gearDown);
      // Clouds drift with time.
      for (const cloud of terrain.clouds) {
        cloud.position.x += cloud.userData.speed * 0.016;
        if (cloud.position.x > 1900) cloud.position.x = -1900;
      }
      // Keep the sun's shadow box centred on the plane.
      sun.position.set(
        flight.x + sunDir.x * 900,
        flight.y + sunDir.y * 900,
        flight.z + sunDir.z * 900,
      );
      sun.target.position.set(flight.x, flight.y, flight.z);
      sun.target.updateMatrixWorld();

      const fwd = forwardVector(flight.heading, flight.pitch);
      if (mode === 'cockpit') {
        camera.position.set(
          flight.x + fwd.x * 1.2,
          flight.y + 1.0,
          flight.z + fwd.z * 1.2,
        );
        lookTarget.set(
          flight.x + fwd.x * 60 + look.x * 30,
          flight.y + fwd.y * 60 + 1 - look.y * 20,
          flight.z + fwd.z * 60,
        );
        camera.up.set(0, 1, 0);
        camera.lookAt(lookTarget);
        camera.rotateZ(flight.roll);
      } else {
        const wanted = new THREE.Vector3(
          flight.x - fwd.x * CAMERA.chaseDistance + look.x * 6,
          flight.y - fwd.y * CAMERA.chaseDistance + CAMERA.chaseHeight + look.y * 4,
          flight.z - fwd.z * CAMERA.chaseDistance,
        );
        if (firstFrame) {
          chasePos.copy(wanted);
          firstFrame = false;
        } else {
          chasePos.lerp(wanted, 1 - Math.exp(-8 * Math.max(dt, 0.001)));
        }
        camera.position.copy(chasePos);
        lookTarget.set(
          flight.x + fwd.x * CAMERA.lookAhead,
          flight.y + fwd.y * CAMERA.lookAhead + 0.5,
          flight.z + fwd.z * CAMERA.lookAhead,
        );
        camera.up.set(0, 1, 0);
        camera.lookAt(lookTarget);
      }
      renderer.render(scene, camera);
    },
  };
}
