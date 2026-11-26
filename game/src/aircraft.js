// MERPATI-7, the player's aircraft: a low-poly single-prop plane built from
// Three.js primitives — fuselage, wings, tail, a spinning propeller, cockpit
// glass, landing gear and navigation lights. No model files, no textures.
// The livery is high contrast (cream, deep red, gold) so the plane reads
// against green fields and blue sky at a glance, and every mesh casts a real
// shadow under the low golden-hour sun.
import * as THREE from 'three';

const CREAM = 0xf6efdd;
const RED = 0xb02818;
const GOLD = 0xffb020;
const GLASS = 0x14324a;

/**
 * Build the plane, scaled up a touch so it fills the chase frame. The group
 * faces -Z (its nose points to -Z) so the flight model's forward vector and
 * the mesh agree; render.js turns the group by the plane's heading, pitch
 * and roll each frame.
 */
export function createAircraft() {
  const group = new THREE.Group();
  const cream = new THREE.MeshLambertMaterial({ color: CREAM });
  const red = new THREE.MeshLambertMaterial({ color: RED });
  const gold = new THREE.MeshLambertMaterial({ color: GOLD });
  const glass = new THREE.MeshPhongMaterial({ color: GLASS, shininess: 140, specular: 0xffd9a0 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2a2d33 });

  function add(mesh) {
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  }

  // Fuselage: a tapered cylinder lying along Z, nose at -Z.
  const fuselage = add(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.62, 6.6, 12), cream));
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.z = 0.4;
  // Red cheatline stripe down the fuselage, edged with gold.
  const stripe = add(new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.64, 2.4, 12), red));
  stripe.rotation.x = Math.PI / 2;
  stripe.position.z = 0.6;
  const pinstripe = add(new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.65, 0.35, 12), gold));
  pinstripe.rotation.x = Math.PI / 2;
  pinstripe.position.z = -0.7;
  // Nose cone.
  const nose = add(new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.7, 12), red));
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -3.7;
  // Cockpit glass: a flattened dome on top of the nose.
  const canopy = add(new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 10), glass));
  canopy.scale.set(0.85, 0.62, 1.5);
  canopy.position.set(0, 0.68, -1.2);
  // Main wings, low-mounted, with wide red tips and gold leading edges.
  const wing = add(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, 2.0), cream));
  wing.position.set(0, -0.15, -0.3);
  for (const side of [-1, 1]) {
    const tip = add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 2.0), red));
    tip.position.set(side * 5.2, -0.15, -0.3);
    const edge = add(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.06, 0.22), gold));
    edge.position.set(0, -0.04, -1.28);
  }
  // Tail: horizontal stabiliser and a tall red vertical fin.
  const stabiliser = add(new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.16, 1.2), cream));
  stabiliser.position.set(0, 0.1, 3.5);
  const fin = add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 1.4), red));
  fin.position.set(0, 0.95, 3.5);
  // Tail cone.
  const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 8), cream));
  tail.rotation.x = Math.PI / 2;
  tail.position.z = 4.0;

  // Propeller: a hub, two blades and a spinner, spinning around Z.
  const propeller = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 8), dark);
  hub.rotation.x = Math.PI / 2;
  propeller.add(hub);
  for (const angle of [0, Math.PI]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.9, 0.09), dark);
    blade.rotation.z = angle;
    propeller.add(blade);
    const bladeTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.1), gold);
    bladeTip.position.set(0, 1.7, 0);
    bladeTip.rotation.z = angle;
    propeller.add(bladeTip);
  }
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.75, 8), red);
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.z = -0.45;
  propeller.add(spinner);
  propeller.position.z = -4.6;
  group.add(propeller);

  // Landing gear: two mains and a nose wheel, retractable as one group.
  const gear = new THREE.Group();
  const strutMat = new THREE.MeshLambertMaterial({ color: 0x555a60 });
  const wheelMat = new THREE.MeshLambertMaterial({ color: 0x181a1c });
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6), strutMat);
    strut.position.set(side * 1.15, -0.95, -0.6);
    gear.add(strut);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.32, 10), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 1.15, -1.55, -0.6);
    gear.add(wheel);
  }
  const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 6), strutMat);
  noseStrut.position.set(0, -0.9, -3.0);
  gear.add(noseStrut);
  const noseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 10), wheelMat);
  noseWheel.rotation.z = Math.PI / 2;
  noseWheel.position.set(0, -1.45, -3.0);
  gear.add(noseWheel);
  group.add(gear);

  // Navigation lights: red port, green starboard, white tail — plus a
  // pulsing gold beacon under the fuselage so the plane is easy to spot.
  const lights = new THREE.Group();
  const portLight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
  portLight.position.set(-5.8, -0.15, -0.3);
  lights.add(portLight);
  const starboardLight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0x22ff66 }));
  starboardLight.position.set(5.8, -0.15, -0.3);
  lights.add(starboardLight);
  const tailLight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  tailLight.position.set(0, 0.15, 4.6);
  lights.add(tailLight);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: GOLD }));
  beacon.position.set(0, -0.95, 0.8);
  lights.add(beacon);
  group.add(lights);

  // Slightly larger than life, so the chase camera never loses it.
  group.scale.setScalar(1.15);

  return {
    group,
    propeller,
    gear,
    setGearDown(down) {
      gear.visible = down;
    },
  };
}
