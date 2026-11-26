# Golden Hour Valley — MERPATI-7

[![make.fun](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/zairzuab/best-flight-game-20261126-v2/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/zairzuab/best-flight-game-20261126-v2/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)

A cinematic 3D flight game for the make.fun bounty
[Make the best flight game](https://make.fun/bounty/best-flight-game-20261126-0057).

Fly MERPATI-7, a single-prop tourer, through a golden-hour valley: patchwork
farm fields, a meandering river, a lake, a town and a runway with a hangar —
all under a low amber sun that throws long real shadows. A close chase camera
keeps the plane big in the frame, glowing rings and gates mark the course,
and a backlit HUD shows altitude, airspeed, heading, throttle, fuel, score
and the next target's distance.

## Missions

- **Ring Run** — fly through 8 glowing rings in order over the valley.
- **Canyon Run** — thread 6 low gates along the river, staying under 60 m.
- **Precision Landing** — land on runway 09 inside the touchdown zone, soft
  and centred. The HUD shows a live landing-quality score on final approach.

## Controls

Arrow keys pitch and roll, **A/D** rudder, **W/S** throttle, **Space**
airbrake, **G** gear, **C** camera (chase / cockpit), **P** pause,
**R** restart, **M** mute. Drag the mouse to look around.

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
