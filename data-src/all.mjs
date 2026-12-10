import { speed } from "./speed.mjs";
import { signs } from "./signs.mjs";
import { rules } from "./rules.mjs";
import { priority } from "./priority.mjs";
import { alertness } from "./alertness.mjs";
import { hazard } from "./hazard.mjs";
import { vehicle } from "./vehicle.mjs";
import { moto } from "./moto.mjs";
import { legal } from "./legal.mjs";
import { firstaid } from "./firstaid.mjs";
import { moto2 } from "./moto2.mjs";
import { real } from "./real.mjs";

export const questions = [
  ...speed, ...signs, ...rules, ...priority, ...alertness,
  ...hazard, ...vehicle, ...moto, ...moto2, ...real, ...legal, ...firstaid,
];
