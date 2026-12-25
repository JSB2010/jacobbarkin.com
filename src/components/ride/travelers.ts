// Draws one moment of the trip: Hagen, me, whatever we're riding, and the stations and stops it leaves from.
import * as cast from "./cast";
import { box, clamp, disc, line, shape, words, type Ctx, type Point } from "./draw";
import * as rides from "./rides";
import { height, roll, sceneHeight, sunk, type View } from "./scenery";
import { mainLine } from "./stops";
import { altitude, behind, bend, centre, chairs, coming, descent, foot, hang, heavy, loop, peak, pulling, racks, shrink, skiing, spacing, span, who, type Mode, type Spot, type Trip } from "./trip";

const [, , , laptop, breck, pass] = mainLine;
// Turning round passes through a sliver, never through nothing.
const thin = (n: number) => Math.abs(n) < .14 ? n < 0 ? -.14 : .14 : n;
const nobody = () => {};

/** `said` is how long ago someone petted Hagen, in seconds. `back` draws only what passes behind the land, and otherwise that's left out. */
export function travelers(c: Ctx, { width, anchor, x, time, intro, on: tracks, dark, font }: View, s: Trip, back: boolean, said = 9) {
  const { ride, on } = s, { me, dog, seated } = who(s);
  const here = 516 + height(x, tracks);
  const level = (at: number) => Math.min(here - height(at, tracks), sceneHeight - 11), across = (at: number) => anchor + at - x;
  const seen = (at: number, room = 330) => across(at) > -room && across(at) < width + room;
  const put = (at: number, y: number, flip: number, size: number, paint: () => void, turn = 0) => {
    c.save();
    c.translate(across(at), y);
    c.rotate(turn);
    c.scale(flip * size, size);
    paint();
    c.restore();
  };

  const changing = s.kit !== s.into, kit = changing && s.spin >= .5 ? s.into : s.kit, twirl = changing ? thin(Math.cos(s.spin * Math.PI * 2)) : 1;
  const pace = Math.abs(s.u), jog = clamp((pace - 130) / 170), air = ride === "ski" ? skiing(x).air * on : 0;
  // A wave at Union Station, until it's time to get on.
  const hello = s.x === 0 ? clamp((s.rest - .1) * 5) * clamp((2.3 - s.rest) * 4) * (1 - clamp(on * 8)) : 0;
  const afoot = (): cast.Pose => {
    if (kit === "ski") return cast.blend(cast.skiStand(time), cast.ski(time, air), clamp(pace / 260));
    const pose = cast.blend(cast.blend(cast.blend(cast.stand(time), cast.wave(time), hello), cast.walk(s.gait), clamp(pace / 60)), cast.run(s.gait), jog);
    pose.lean += clamp(pace / 1800) * .1;
    return pose;
  };
  const stride = clamp(Math.abs(s.du) / 50), gallop = clamp((Math.abs(s.du) - 110) / 150);
  const paws = (sit = 0) => cast.mixDog(cast.mixDog(cast.mixDog(cast.dogSit(time), cast.dogWalk(s.dogGait), stride), cast.dogRun(s.dogGait), gallop), cast.dogSit(time), sit);
  const happy = said < 2.6;
  const jacob = (pose: cast.Pose, night = dark) => { c.scale(twirl, 1); cast.jacob(c, pose, { kit, time, dark: night, left: s.face < 0 }); };
  const hagen = (pose: cast.Dog, night = dark) => cast.hagen(c, happy ? { ...pose, mouth: 1, tail: pose.tail + Math.sin(time * 24) * .3 } : pose, { time, dark: night });

  /** Things that stay put come up from behind the track with the land. */
  const rising = (paint: () => void) => {
    c.save();
    if (intro < 1) {
      c.beginPath(); c.rect(-30, -2000, width + 60, 2000 + level(x) + 4); c.clip();
      c.translate(0, sunk(intro, 5));
    }
    paint();
    c.restore();
  };
  if (!back) rising(() => {
    for (const at of racks) {
      if (!seen(at)) continue;
      put(at, level(at) + 1, at < mainLine[1].x + 200 ? 1 : -1, 1, () => rides.rack(c, dark));
      if (ride !== "bike") put(at, level(at), s.bikeFace, .82, () => { c.globalAlpha *= s.parked; rides.bike(c, { dark }); });
    }
    for (const at of [laptop.x + 92, breck.x - 92]) if (seen(at)) put(at, level(at) + 2, 1, 1, () => rides.busStop(c, dark));
    const left = !changing ? Number(kit !== "ski") : s.into === "ski" ? 1 - s.spin : s.kit === "ski" ? s.spin : 1;
    for (const at of [breck.x + 84, pass.x - 84]) {
      if (seen(at) && left > .02) put(at, level(at) + 3 + (1 - left) * 26, 1, .82, () => { c.globalAlpha *= left; rides.skis(c, dark); });
    }
  });

  // Rides, whoever is in them, and rides on their way out.
  const vehicle = (mode: Mode, at: number, alt: number, veh: number, doors: number, pitch: number, inside: () => void) => {
    if (!seen(at, 360) || (mode === "jet" && behind(at)) !== back) return;
    const way = Math.sign(veh), look = { doors, wheel: at / (mode === "commuter" ? 10 : mode === "train" ? 9 : mode === "bike" ? 14 : 17) * way, dark, left: veh < 0, font };
    const slope = mode === "jet" ? 0 : Math.atan2(level(at + 90) - level(at - 90), 180);
    put(at, level(at) - alt, thin(veh), mode === "jet" ? shrink(alt) : mode === "bike" ? .82 : 1, () => {
      if (dark && (mode === "commuter" || mode === "train" || mode === "bus")) {
        const start = mode === "commuter" ? 245 : 204;
        const beam = c.createLinearGradient(start, 0, 480, 0);
        beam.addColorStop(0, "#ffe7b090");
        beam.addColorStop(1, "#ffe7b000");
        shape(c, beam, [[start, -36], [480, -84], [480, 2], [start, -26]]);
      }
      if (mode === "commuter") rides.commuter(c, look, inside);
      else if (mode === "train") rides.train(c, look, inside);
      else if (mode === "bus") rides.bus(c, look, inside);
      else if (mode === "jet") rides.jet(c, { ...look, gear: clamp(1 - (alt - 24) / 60), time }, inside);
      else rides.bike(c, look);
    }, slope - pitch * way);
  };
  const others = (jets: boolean) => {
    for (const car of s.away) {
      if ((car.mode === "jet") !== jets) continue;
      c.save();
      if (car.mode === "bike") c.globalAlpha *= clamp(1 - car.age * 2); // It fades from the road as it reappears in its rack.
      vehicle(car.mode, car.x, car.alt, car.veh, car.doors, jets && car.age > .3 ? Math.min(car.alt / 320, .2) : 0, nobody);
      c.restore();
    }
    const { next } = s;
    if (!next?.pull || !heavy(next.mode) || (next.mode === "jet") !== jets) return; // At 0 it's still waiting its turn.
    vehicle(next.mode, coming(s, next), jets ? descent(pulling(next.far, next.dir, next.pull)) : 0, next.dir, 0, 0, nobody);
  };
  const aboard = () => {
    if (!heavy(ride) || !s.pull) return;
    const at = centre(s), alt = altitude(s), size = ride === "jet" ? shrink(alt) : 1;
    vehicle(ride, at, alt, s.veh, s.doors, s.pitch, () => {
      const local = (spot: Spot, paint: () => void) => {
        c.save();
        c.translate((spot.x - at) / thin(s.veh) / size, (alt - spot.up) / size);
        c.scale(spot.size / size, spot.size / size);
        paint();
        c.restore();
      };
      // The lights are on in there.
      if (dog.inside) local(dog, () => hagen(paws(seated), false));
      if (me.inside) local(me, () => jacob(cast.blend(afoot(), cast.sit(time), seated), false));
    });
  };
  if (back) {
    others(true);
    if (ride === "jet") aboard();
    return;
  }
  others(false);
  if (ride !== "jet") aboard();

  const lifted = ride === "lift" && seated > 0;
  if (seen(foot, 900 + span) || seen(peak, 900)) rising(lift);
  function lift() {
    const steel = dark ? "#8ea6cf" : "#43566a", wire = (p: number) => level(p) - hang(p) - 176;
    const run = (up: boolean) => {
      for (let n = 0; n < chairs; n++) {
        // Up, round the top, down and round the bottom.
        const at = (s.cable + n * spacing) % loop, top = at >= span && at < span + bend, down = at >= span + bend && at < 2 * span + bend, bottom = at >= 2 * span + bend;
        const turn = top ? (at - span) / bend * Math.PI : bottom ? Math.PI + (at - 2 * span - bend) / bend * Math.PI : 0;
        const p = top ? peak + Math.sin(turn) * 90 : down ? peak - (at - span - bend) : bottom ? foot + Math.sin(turn) * 90 : foot + at, face = down ? -1 : Math.cos(turn);
        if (up !== face > 0 || !seen(p, 80)) continue;
        const ours = lifted && at <= span + 1 && Math.abs(p - x - s.m) < 3, size = up ? 1 : .93;
        c.save();
        c.translate(across(p), wire(p) - (up ? 0 : 6));
        c.rotate(Math.sin(time * 1.6 + n) * .025);
        c.scale(thin(face) * size, size);
        c.translate(0, 176);
        rides.chair(c, dark, () => {
          if (!ours) return;
          // We step up from the ground, so draw us where we are, not in our seats already.
          const place = (spot: Spot, paint: () => void) => {
            c.save();
            c.translate(spot.x - p, hang(p) - spot.up);
            c.scale(spot.size, spot.size);
            paint();
            c.restore();
          };
          place(dog, () => hagen(paws(seated)));
          place(me, () => jacob(cast.blend(afoot(), cast.chair(time), seated)));
        });
        c.restore();
      }
    };
    const cable = (lower: number) => {
      const points: Point[] = [];
      for (let p = foot - 60; p <= peak + 60; p += 14) if (seen(p, 40)) points.push([across(p), wire(p) - lower]);
      if (points.length > 1) line(c, steel, 2.2, points);
    };
    const stations = (layer: "back" | "front") => {
      for (const [at, out] of [[foot, -1], [peak, 1]] as const) if (seen(at)) put(at, level(at) + 2, 1, 1, () => rides.station(c, { out, dark }, layer));
    };
    cable(6);
    run(false);
    stations("back");
    for (let p = foot + 225; p < peak - 120; p += 205) {
      const base = level(p) - roll(p);
      if (seen(p, 60)) put(p, base, 1, 1, () => rides.tower(c, dark, base - wire(p)));
    }
    cable(0);
    run(true);
    stations("front");
  }

  others(true);
  if (ride === "jet") aboard();
  const wheels = x + s.m, turn = wheels / 34 * Math.sign(s.veh);
  if (ride === "bike") put(wheels, level(wheels), thin(s.veh), .82, () => rides.bike(c, { wheel: wheels / 14 * Math.sign(s.veh), turn, dark }));

  // On foot, on the bike or on skis.
  const bounce = said < .8 && !dog.inside ? Math.abs(Math.sin(said / .8 * Math.PI * 2)) * 15 : 0;
  if (!dog.inside && !lifted) put(dog.x, level(dog.x) - dog.up - bounce, thin(s.dogFace), dog.size, () => hagen(paws(ride === "bike" ? clamp((on - .4) / .3) : 0)));
  if (!me.inside && !lifted) {
    const fast = ride === "bike" ? 0 : clamp((pace - 500) / 900), y = level(me.x) - me.up, back = -Math.sign(s.u || 1), snow = dark ? "#c3d2ee" : "#ffffff";
    if (fast > .05) for (let n = 0; n < 5; n++) {
      const q = (time * 3.1 + n * .37) % 1;
      c.globalAlpha = (1 - q) * .55 * fast;
      line(c, dark ? "#9fb0d6" : "#ffffff", 3, [[across(me.x) + back * (40 + q * 130 + n * 9), y - 12 - n * 15], [across(me.x) + back * (86 + q * 190 + n * 9), y - 12 - n * 15]]);
    }
    // Snow comes off the back of the skis while they're touching it.
    if (kit === "ski" && air < .05 && pace > 120) for (let n = 0; n < 16; n++) {
      const q = (time * 2.3 + n * .061) % 1, r = n * 37 % 11 / 11;
      c.globalAlpha = (1 - q) * .9 * clamp(pace / 700);
      disc(c, snow, across(me.x) + back * (22 + q * (70 + r * 90)), y - 2 - Math.sin(q * Math.PI) * (12 + r * 34), 2 + r * 5 * (1 - q * .5));
    }
    c.globalAlpha = 1;
    const up = (at: number) => skiing(at).up * (1 - air * .5) + height(at, tracks);
    const slope = kit === "ski" && pace > 60 ? (up(me.x + 12) - up(me.x - 12)) / 24 : 0;
    const pose = ride === "bike" ? cast.blend(afoot(), rides.ridePose(turn), seated) : ride === "lift" ? cast.blend(afoot(), cast.chair(time), seated) : afoot();
    put(me.x, y, thin(ride === "bike" && seated > .5 ? s.veh : s.face), me.size, () => jacob(pose), -clamp(slope, -.6, .6));
    if (ride === "bike" && seated > .9) put(wheels, level(wheels), thin(s.veh), .82, () => rides.crank(c, turn));
  }
  if (happy && !dog.inside) introduce();
  // His own introduction, clear of my face and inside the edge of the screen.
  function introduce() {
    const at = across(dog.x) + 8 * s.dogFace, middle = clamp(at + 38 * Math.sign(dog.x - me.x), 68, width - 68), y = level(dog.x) - dog.up - 48;
    c.globalAlpha = clamp(said * 7) * clamp((2.6 - said) * 5) * (1 - clamp(on * 3));
    box(c, "#0c1a2a26", middle - 61.5, y - 45, 123, 33, 11);
    box(c, "#ffffff", middle - 60, y - 45, 120, 30, 10);
    shape(c, "#ffffff", [[at - 7, y - 17], [at + 7, y - 17], [at, y - 2]]);
    words(c, "#0c1a2a", font, 14.5, "Hi, I’m Hagen.", middle, y - 29.5);
    c.globalAlpha = 1;
  }
}
