// The same trip, small enough for the menu. We stand on y = 0, and nothing is taller than the 22 pixels the reading bar shows.
import * as cast from "./cast";
import { clamp, type Ctx } from "./draw";
import * as rides from "./rides";
import type { Stop } from "./stops";
import { route, type Mode, type Trip } from "./trip";

export { kitOf } from "./trip";

export interface Small {
  mode: Mode | null; // Null while we're standing around.
  kit: cast.Kit;
  time: number;
  gone: number; // How far we've come, which turns the wheels.
  gait: number;
  pace: number; // 0 standing still, 1 at full speed.
  left?: boolean;
  dark: boolean;
}
/** What we'd take from one page to the next. */
export const between = (from: Stop, to: Stop) => route(from.x, to.x, from.branch ?? to.branch);
export const fromTrip = (s: Trip, riding: boolean, dark: boolean): Small => ({
  mode: riding && s.ride && s.on > .5 ? s.ride : null, kit: riding ? s.kit : "fleece", time: s.t, gone: s.x, gait: s.gait,
  pace: riding ? clamp(Math.abs(s.u) / 260) : 0, left: (riding && s.ride ? s.dir : s.face) < 0, dark,
});

export function small(c: Ctx, { mode, kit, time, gone, gait, pace, left = false, dark }: Small) {
  const at = (x: number, y: number, size: number, paint: () => void) => {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    paint();
    c.restore();
  };
  // Lit windows stay bright, whatever the page looks like.
  const jacob = (pose: cast.Pose) => cast.jacob(c, pose, { kit, time, left }), hagen = (pose: cast.Dog) => cast.hagen(c, pose, { time });
  const look = { wheel: gone / 12, dark, left, time }, sit = () => hagen(cast.dogSit(time));
  const size = mode === "commuter" ? .125 : mode === "train" || mode === "bus" ? .14 : mode === "jet" ? .093 : mode === "lift" ? .139 : .175;
  c.save();
  c.scale(left && mode !== "lift" ? -size : size, size);
  if (mode === "commuter") rides.commuter(c, look, () => { at(181, -46, .8, sit); at(140, -26, .82, () => jacob(cast.sit(time))); });
  else if (mode === "train") rides.train(c, look, () => { at(131, -46, .8, sit); at(93, -26, .82, () => jacob(cast.sit(time))); });
  else if (mode === "bus") rides.bus(c, look, () => { at(36, -58, .8, sit); at(101, -38, .82, () => jacob(cast.sit(time))); });
  else if (mode === "jet") rides.jet(c, { ...look, gear: 0 }, () => { at(101, -80, .62, sit); at(140, -62, .68, () => jacob(cast.sit(time))); });
  else if (mode === "lift") at(0, 10, .9, () => rides.chair(c, dark, () => { at(20, -34, .8, sit); at(-12, -34, .82, () => jacob(cast.chair(time))); }));
  else if (mode === "bike") {
    rides.bike(c, { ...look, turn: gone / 34 });
    at(-37, -42, .9, sit);
    jacob(rides.ridePose(gone / 34));
  } else {
    const ski = kit === "ski";
    at(-22, 0, 1, () => jacob(ski ? cast.blend(cast.skiStand(time), cast.ski(time), pace) : cast.blend(cast.stand(time), cast.run(gait), pace)));
    at(40, 0, 1, () => hagen(cast.mixDog(cast.dogSit(time), cast.dogRun(gait), pace)));
  }
  c.restore();
}
