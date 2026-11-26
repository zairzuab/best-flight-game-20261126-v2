// Golden Hour Valley — the one place every tuning number lives: the world, the
// flight envelope, the chase camera and the golden-hour palette. Nothing here
// imports anything else, so every other module can read it without a cycle.
export const WORLD = {
  size: 4000,
  half: 2000,
  seed: 7,
  // The valley floor the runway sits on.
  runwayElevation: 12,
};

export const RUNWAY = {
  // Runway 09/27 runs east-west through the middle of the valley.
  x: 0,
  z: 0,
  length: 600,
  width: 30,
  elevation: 12,
  // Touchdown zone: the first third of the runway from the east end.
  touchdownX: 150,
};

export const FLIGHT = {
  thrustAccel: 26, // m/s^2 at full throttle
  dragK: 0.0038, // drag = k * v^2
  airbrakeK: 0.022, // extra drag with the airbrake out
  stallSpeed: 26, // m/s: below this the wing stops flying
  maxSpeed: 95,
  pitchRate: 0.55, // rad/s at full elevator
  rollRate: 1.15, // rad/s at full aileron
  rudderRate: 0.28, // rad/s at full rudder
  maxPitch: 0.6,
  maxRoll: 1.25,
  gravity: 9.81,
  fuelBurnIdle: 0.03, // percent per second at idle
  fuelBurnFull: 0.28, // percent per second at full throttle
  startFuel: 100,
  startSpeed: 42,
  // A landing counts when the wheels touch inside these limits.
  landingMaxVs: 3.5, // m/s descent
  landingMaxSpeed: 45, // m/s
  crashMaxVs: 6, // m/s descent: harder than this is a crash anywhere
};

export const CAMERA = {
  // Close chase: the plane fills the frame, the target ahead stays in view.
  chaseDistance: 14.5,
  chaseHeight: 4.2,
  lookAhead: 26,
  smoothing: 0.12,
  fov: 58,
};

export const PALETTE = {
  // Golden hour: low warm sun, amber haze on the horizon, long shadows.
  skyTop: 0x2a5fa8,
  skyMid: 0x7fb2e0,
  skyHorizon: 0xf5cf8e,
  fog: 0xdde6ea,
  grass: 0x5f9148,
  grassDry: 0xc2a35a,
  fieldGold: 0xd9b25e,
  fieldGreen: 0x6fae56,
  rock: 0x8a7f72,
  snow: 0xf5efe4,
  sand: 0xdcc08a,
  water: 0x2e8fc0,
  asphalt: 0x33373d,
  townRoof: 0xa84a34,
  townWall: 0xe8dcc8,
  ring: 0xff9500,
  gate: 0x2aff7a,
  sun: 0xffd9a0,
};
