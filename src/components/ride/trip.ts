// The trip itself: where the camera is, what Hagen and I are riding, and how far on or off it we are.
// Everything is one number moving smoothly, so a change of mind halfway through never makes us jump.
import type { Kit } from "./cast";
import { clamp, mixed as lerp, smooth } from "./draw";
import { roll } from "./scenery";
import { branches, calls, mainLine, stations, stops, type Branch } from "./stops";

export type Mode = "commuter" | "train" | "bike" | "run" | "bus" | "lift" | "ski" | "jet";
export type Dir = 1 | -1;
/** What runs between each stop on the main line and the next. */
const legs: Mode[] = ["commuter", "train", "bike", "run", "bus", "lift"];
export const kitOf: Record<Mode, Kit> = { commuter: "fleece", train: "fleece", bike: "bike", run: "run", bus: "fleece", lift: "ski", ski: "ski", jet: "fleece" };
const [, capitol, kent, , breck, pass] = mainLine;
/** How far past the stop each ride picks us up. It drops us off the same distance short, so we only ever walk forwards. */
export const reach: Record<Mode, number> = { commuter: 34, train: 34, bus: 34, bike: 0, run: 0, lift: 125, ski: 0, jet: 34 };
/** Where we get in, measured from the middle of the ride. The jet's is the foot of its stairs. */
export const doorOf: Record<Mode, number> = { commuter: 92, train: 44, bus: 164, jet: 110, bike: 0, run: 0, lift: 0, ski: 0 };
/** How far the jet's front wheel is from its middle. */
export const nose = 222;
/** Everywhere my bike has a rack: after the Capitol, and before Kent Denver and each piece of writing. */
export const racks = [capitol.x + 130, ...[kent, ...stops.filter(stop => stop.branch === "writing")].map(stop => stop.x - 104)];
export const heavy = (mode: Mode | null): mode is "commuter" | "train" | "bus" | "jet" => mode === "commuter" || mode === "train" || mode === "bus" || mode === "jet";
const ease = (n: number) => smooth(n, 0, 1), hop = (n: number) => Math.sin(clamp(n) * Math.PI);
const toward = (from: number, to: number, by: number) => from + clamp(to - from, -by, by);
const sign = (n: number): Dir => n < 0 ? -1 : 1;

// The chairlift is one long loop: up the hill, round the top wheel, back down and round the bottom one.
// It ends well short of Boreas Pass, and we ski the rest of the way.
export const foot = breck.x + reach.lift, peak = pass.x - 400, span = peak - foot, bend = 150;
/** The lift stands right beside two stops. Every other ride keeps to the open side of them: left of Breckenridge, right of Boreas Pass. */
const open = (x: number): Dir | 0 => x === breck.x ? -1 : x === pass.x ? 1 : 0;
/** Where a ride's door goes at a stop, measured from us. A jet is long, so beside the lift we walk out to it. */
const door = (x: number, mode: Mode, usual: number) => open(x) * (mode === "jet" ? 215 : reach[mode]) || usual;
const sitting = .5; // How far on we are when we reach the chair.
export const loop = 2 * (span + bend), chairs = Math.round(loop / 290), spacing = loop / chairs;
/** The cable rises to clear the rollers and comes down to meet each station. */
export const hang = (x: number) => 62 * smooth(x, foot + 40, foot + 300) * (1 - smooth(x, peak - 300, peak - 40));
/** Two jumps on the way down: a small one off the top roller, then a big one off the next that clears the last. */
export function skiing(x: number) {
  const under = roll(x), jump = ([[16810, 200, 22], [16510, 440, 58]] as const).find(([crest, far]) => x <= crest && x > crest - far);
  if (!jump) return { up: under, air: 0 };
  const [crest, far, high] = jump, q = (crest - x) / far, up = lerp(roll(crest), roll(crest - far), q) + 4 * high * q * (1 - q);
  return up > under ? { up, air: hop(q) } : { up: under, air: 0 };
}

/** A ride we've got off, on its way out of the picture. `left` is one we jumped off while it was moving. */
interface Loose { mode: Mode; x: number; v: number; dir: Dir; veh: number; alt: number; doors: number; age: number; left: boolean }
export interface Trip {
  t: number;
  sight: number; // How far the picture reaches from the camera, on its wider side.
  x: number; v: number; from: number; goal: number; power: number; dir: Dir;
  ride: Mode | null; plan: Mode | null;
  next: { mode: Mode; dir: Dir; pull: number; far: number; T: number } | null; // What we'll take next, once the last ride is out of its way. `dir` is the way it faces.
  going: boolean; moving: boolean; quick: boolean; hauled: boolean;
  cue: number; // Seconds until the camera should set off.
  edge: number; leg: number; // While someone drags the land: the furthest it's been pulled this way, and which leg that's on.
  on: number; // 0 on foot, 1 aboard.
  m: number; // Where the ride is, measured from the camera.
  rideDir: Dir; veh: number; pull: number; far: number; T: number; doors: number; alt: number; pitch: number;
  face: number; kit: Kit; into: Kit; spin: number; cable: number; bikeFace: number; parked: number;
  late: number; // How far short of the stop we still are when the page first opens.
  rest: number; // How long we've been at this stop.
  me: number; u: number; gait: number; dog: number; du: number; dogGait: number; dogFace: number;
  away: Loose[];
}
/** Hagen and me, standing at a stop. */
export function begin(x: number): Trip {
  return {
    t: 8, sight: 0, x, v: 0, from: x, goal: x, power: 900, dir: 1, ride: null, plan: null, next: null, going: false, moving: false, quick: false, hauled: false,
    cue: 0, edge: x, leg: 0, on: 0, m: 0, rideDir: 1, veh: 1, pull: 1, far: 0, T: 1, doors: 0, alt: 0, pitch: 0,
    face: 1, kit: "fleece", into: "fleece", spin: 0, cable: 0, bikeFace: 1, parked: 1, late: 0, rest: 0,
    me: x, u: 0, gait: 0, dog: x + 56, du: 0, dogGait: 0, dogFace: 1, away: [],
  };
}
/** Already at a stop, for a page that opens while everything is paused. */
export const settle = (s: Trip, x: number) => Object.assign(s, begin(x), { t: s.t, sight: s.sight, cable: s.cable });
/** Still this far from the stop, and running to it. */
export const enter = (s: Trip, far: number) => Object.assign(s, { late: far, me: s.x - far, dog: s.x - far + 56 });
export const busy = (s: Trip) => s.going || !!s.ride || s.away.length > 0 || s.late > 0 || s.kit !== s.into;

/** Partway through a ride that ends at this stop, `far` units further on. A negative distance comes in from the right. */
export function arriving(x: number, far: number, mode: Mode): Trip {
  const dir = sign(far), power = 2 * Math.abs(far) / .85 / 2.2 ** 2, kit = kitOf[mode];
  const s = Object.assign(begin(x - far), {
    goal: x, from: x - far * 3, power, v: dir * Math.sqrt(1.7 * power * Math.abs(far)), dir, rideDir: dir, veh: mode === "lift" ? 1 : dir, face: dir, dogFace: dir,
    ride: mode, plan: mode, going: true, moving: true, quick: true, on: 1, kit, into: kit, parked: Number(mode !== "bike"), alt: mode === "jet" ? clamp((Math.abs(far) - 170) * .16, 0, 118) : 0,
  });
  const { me, dog } = who(s);
  return Object.assign(s, { me: me.x, dog: dog.x });
}

const within = (x: number, branch: Branch) => x > branches[branch][0] - 215 && x < branches[branch][1];
const legAt = (x: number) => clamp(stations.findLastIndex(stop => stop.x < x), 0, legs.length);
const legMode = (leg: number, dir: Dir): Mode => leg === legs.length || legs[leg] === "lift" && dir < 0 ? "ski" : legs[leg];
// A section and the pages under it keep the same ride: my bike for Writing, my own two feet for Projects.
const branchMode = (branch: Branch): Mode => branch === "writing" ? "bike" : "run";
/** What to take from one place to another. Anything that would pass a stop is a flight. */
export function route(x: number, goal: number, branch?: Branch): Mode {
  if (branch && within(x, branch) && within(goal, branch)) return branchMode(branch);
  const low = Math.min(x, goal) + 5, high = Math.max(x, goal) - 5;
  return stations.some(stop => stop.x > low && stop.x < high) ? "jet" : legMode(legAt((x + goal) / 2), sign(goal - x));
}
/** Seconds to get on or off. After a click we hurry on, but nothing waits for us to get off. */
export const boarding = (s: Trip, mode: Mode) => {
  const hurry = s.quick && s.going, walk = mode === "jet" && open(s.x) ? hurry ? .15 : .35 : 0;
  return walk + (hurry ? .3 : (s.quick ? .65 : .85) + (mode === "jet" ? .2 : 0));
};
// A jet still unloading at a stop shouldn't take off again when we drag.
const inFlight = (s: Trip) => s.ride === "jet" && s.moving && s.plan === "jet";
// Beside the lift, a ride pulls in facing it. Anywhere else it faces the way we're going.
const facing = (s: Trip): Dir => {
  const side = open(s.moving ? s.from : s.x);
  return side && heavy(s.plan) && Math.abs(s.x - s.from) < 700 ? sign(-side) : s.dir;
};

/** Set off for another stop. Without a cue, we leave as soon as we're aboard, and boarding comes out of the ride. */
export function go(s: Trip, goal: number, seconds: number, branch?: Branch, cue?: number) {
  const distance = Math.abs(goal - s.x);
  s.goal = goal;
  s.quick = cue === undefined;
  s.cue = cue ?? .3;
  s.hauled = false;
  if (!s.moving && distance < 1) {
    s.going = false;
    s.next = null;
    return;
  }
  s.going = true;
  s.from = s.x;
  if (distance > .5) s.dir = sign(goal - s.x);
  s.plan = inFlight(s) ? "jet" : route(s.x, goal, branch);
  if (s.next && (s.next.mode !== s.plan || s.next.dir !== facing(s))) s.next = null;
  if (s.quick) {
    if (s.on < 1) s.T = Math.min(s.T, .2);
    if (s.next) s.next.T = Math.min(s.next.T, .2);
    if (!s.moving) seconds -= boarding(s, s.plan) + (heavy(s.plan) ? .18 : .07);
  }
  // Enough to cover the distance in time, and to brake when someone picks a nearby stop at full speed.
  s.power = Math.max(4 * distance / seconds ** 2, Math.abs(s.v) * 1.3, 900);
}

/** Someone has hold of the land, so they decide where we are. We keep up on whatever runs there. */
export function haul(s: Trip, x: number, dt: number, branch?: Branch) {
  const by = x - s.x, flying = inFlight(s);
  if (!s.hauled) {
    s.dir = by ? sign(by) : s.dir;
    s.edge = s.x;
    s.leg = legAt(s.x + s.dir * 5);
    s.hauled = s.going = s.moving = s.quick = true;
    if (s.on < 1) s.T = Math.min(s.T, .2);
  }
  s.v += (by / dt - s.v) * (1 - Math.exp(-dt / .05));
  s.x = x;
  // A shaky finger shouldn't turn a bus around.
  if ((x - s.edge) * s.dir > 0) s.edge = x;
  else if (Math.abs(x - s.edge) > 24) {
    s.dir = sign(x - s.edge);
    s.edge = x;
  }
  const [low, high] = [stations[s.leg]?.x ?? 0, stations[s.leg + 1]?.x ?? Infinity];
  if (x < low - 30 && s.leg || x > high + 30) s.leg = legAt(x);
  s.plan = flying ? "jet" : branch && within(x, branch) ? branchMode(branch) : legMode(s.leg, s.dir);
  if (s.plan === "lift" && (x < foot || x > peak)) s.plan = "ski"; // The chairs don't come this far.
  if (s.next && (s.next.mode !== s.plan || s.next.dir !== s.dir)) s.next = null;
  const list = calls(branch), ahead = s.dir > 0 ? list.find(stop => stop.x > x) : list.findLast(stop => stop.x < x);
  const behind = s.dir > 0 ? list.findLast(stop => stop.x <= x) : list.find(stop => stop.x >= x);
  s.goal = ahead?.x ?? x;
  s.from = behind?.x ?? x;
}

/** The middle of whatever we're riding. */
export const centre = (s: Trip) => s.x + s.m - s.veh * doorOf[s.ride ?? "run"] + (heavy(s.ride) ? pulling(s.far, s.rideDir, s.pull) : 0);
/** How far away even the longest ride is out of the picture. */
const gone = (s: Trip) => Math.max(1200, s.sight + 350);
/** How far a ride still has to come before its door is where we're waiting. */
export const pulling = (far: number, dir: Dir, pull: number) => -dir * far * (1 - pull) ** 2;
/** How far away it starts. It keeps this distance all the way in, even if the window changes size. */
const start = (s: Trip, mode: Mode) => Math.max(mode === "jet" ? 1500 : 1000, s.sight + 350);
/** The middle of the ride that's coming for us. */
export const coming = (s: Trip, { mode, dir, pull, far }: NonNullable<Trip["next"]>) => s.x + door(s.x, mode, reach[mode] * dir) - dir * doorOf[mode] + pulling(far, dir, pull);
/** A jet this far from where it stops is still on its way down, or already on its way up. */
export const descent = (off: number) => clamp((Math.abs(off) - 120) * .24, 0, 118);
export const altitude = (s: Trip) => s.ride === "jet" ? Math.max(s.alt, descent(pulling(s.far, s.rideDir, s.pull))) : s.alt;
/** A jet looks smaller the higher it gets, which also keeps its tail out of the page's title. */
export const shrink = (alt: number) => 1 - .3 * clamp(alt / 118);

function release(s: Trip) {
  if (s.ride === "bike" && !s.moving) {
    s.bikeFace = sign(s.veh);
    s.parked = 1;
  } else if (heavy(s.ride) && s.pull || s.ride === "bike") { // One that never got its turn isn't here to leave.
    s.away.push({ mode: s.ride, x: centre(s), v: s.v, dir: !s.moving && open(s.x) || s.rideDir, veh: s.veh, alt: altitude(s), doors: s.doors, age: 0, left: s.moving });
  }
  s.ride = null;
  s.on = s.alt = s.pitch = s.doors = 0;
}
// Where a ride waits for us. My bike stays wherever I left it.
function meet(s: Trip, mode: Mode) {
  if (mode === "bike") return (racks.find(rack => Math.abs(rack - s.x) < 160) ?? s.x) - s.x;
  if (mode === "lift") return clamp(s.x, foot, peak) - s.x;
  return s.moving ? 0 : door(s.x, mode, reach[mode] * s.rideDir);
}
/** Is another ride still where this one has to come in? One that's climbing away only blocks a jet. */
const blocked = (s: Trip, mode: Mode) => heavy(mode) && !s.moving && (!!s.next && heavy(s.ride)
  || s.away.some(car => heavy(car.mode) && Math.abs(car.x - s.x) < gone(s) && (mode === "jet" || car.alt < 160)));
// Coming in over the lift, a jet rolls out past it onto the open side, then turns round to let us off.
const rollout = (s: Trip) => s.ride === "jet" && !s.hauled && s.dir === open(s.goal);
/** From Breckenridge to Baker’s Tank, a jet passes behind the lift and everything else. It parks clear of them all. */
export const behind = (at: number) => at > breck.x - 220 && at < pass.x + 300;

export function step(s: Trip, dt: number) {
  if (dt <= 0) return;
  s.t += dt;
  s.cue -= dt;
  s.late = s.late < .5 ? 0 : s.going ? s.late * Math.exp(-dt / .07) : Math.max(s.late - (60 + s.late * 2.6) * dt, 0);
  // Too fast to stop here, we go past it, turn round and come back.
  if (s.moving && !s.hauled && s.v * (s.goal - s.x) < 0 && Math.abs(s.goal - s.x) > 150) s.dir = sign(s.goal - s.x);
  const landed = s.moving || !s.on || s.alt < 1 && s.pull === 1; // Nobody gets off a jet in the air.
  if (s.plan === "lift" && s.x + s.v * .11 > peak) s.plan = "ski"; // We're off the chair as it reaches the top.
  if (s.going) {
    const plan = s.plan!, sec = s.moving ? .24 : boarding(s, plan);
    if (s.ride !== plan) {
      s.next ??= { mode: plan, dir: facing(s), pull: 0, far: 0, T: s.moving || s.quick ? .2 : clamp(s.cue - sec, .3, 1.5) };
      if (s.ride && landed) {
        // Even during a swipe, leave time to come down the jet stairs and walk back.
        const transfer = s.ride === "jet" ? .28 + Math.abs(s.m) / 3000 : .22;
        s.on -= dt / (s.moving ? transfer : boarding(s, s.ride));
        if (s.on <= 0) release(s);
      }
      if (!s.ride) {
        s.ride = plan;
        s.pull = s.next.pull;
        s.far = s.next.far;
        s.T = s.next.T;
        s.rideDir = s.next.dir;
        s.next = null;
        s.on = 0;
        s.veh = plan === "bike" && !s.moving ? s.bikeFace : plan === "lift" ? 1 : s.rideDir;
        if (plan === "bike") s.parked = 0;
      }
    } else if ((s.moving || s.cue <= sec) && s.late < 4 && (!heavy(plan) || s.pull >= (s.quick || s.moving ? .45 : 1))) {
      // Nobody steps through a door that hasn't arrived.
      s.on = Math.min(s.on + dt / sec, heavy(plan) && s.pull < 1 ? Math.max(s.on, .3) : 1);
      if (s.on === 1 && s.cue <= 1e-6) s.moving = true;
      if (s.on === 1 && s.moving) s.rideDir = rollout(s) && Math.abs(s.goal - s.x) < 12 && Math.abs(s.v) < 200 ? sign(-s.dir) : s.dir;
    }
  } else if (s.ride && landed) {
    s.on -= dt / boarding(s, s.ride);
    if (s.on <= 0) release(s);
  }
  if (s.next && !(s.next.pull === 0 && blocked(s, s.next.mode))) {
    if (!s.next.pull) s.next.far = start(s, s.next.mode);
    s.next.pull = Math.min(s.next.pull + dt / s.next.T, 1);
  }
  if (s.ride && !(s.pull === 0 && s.on === 0 && blocked(s, s.ride))) {
    if (!s.pull) s.far = start(s, s.ride);
    s.pull = Math.min(s.pull + dt / s.T, 1);
  }
  if (s.ride !== "bike") s.parked = Math.min(s.parked + dt * 2, 1);

  if (s.moving && !s.hauled) {
    // Pull away and brake like a train, even when the stop changes on the way.
    const left = s.goal - s.x, want = Math.sign(left) * Math.min(Math.sqrt(1.7 * s.power * Math.abs(left)), Math.abs(left) * 8);
    const most = s.power * (Math.abs(want) > Math.abs(s.v) && want * s.v >= 0 ? 1 : 2.4) * dt;
    s.v += clamp(want - s.v, -most, most);
    s.x += s.v * dt;
    if (Math.abs(s.goal - s.x) < .3 && Math.abs(s.v) < 3) {
      s.x = s.goal;
      s.v = 0;
      s.moving = s.going = false;
      s.next = null;
    }
  }
  s.rest = s.moving || s.late ? 0 : s.rest + dt;

  // Our ride sits ahead of the camera when we get on, and behind it when we get off.
  const left = Math.abs(s.goal - s.x), near = left < Math.max(Math.abs(s.goal - s.from) / 2, s.hauled ? 0 : 450);
  if (s.on === 0) { if (s.ride) s.m = meet(s, s.ride); }
  else {
    const mode = s.ride!, ahead = mode === "jet" ? reach.jet * s.rideDir : 0;
    const out = mode === "bike" ? (racks.find(rack => Math.abs(rack - s.goal) < 160) ?? s.goal) - s.goal : mode === "lift" ? 0 : door(s.goal, mode, ahead || -reach[mode] * s.rideDir);
    // Rolling out, it draws ahead of the camera the whole way down, unless we're going too fast to stop here.
    const past = rollout(s) && s.rideDir === s.dir && lerp(ahead, out + 2 * doorOf.jet * s.dir, clamp(1 - Math.sqrt(Math.max(left - 200, Math.abs(s.v) / 8 - 200, 0) / 2800)));
    const target = s.moving ? past || (near ? out : ahead) : s.going || mode === "bike" ? meet(s, mode) : out;
    const most = (s.moving ? Math.abs(s.v) * .6 + 40 : Math.abs(target - s.m) * 3 + 40) * dt;
    s.m += clamp((target - s.m) * (1 - Math.exp(-dt / .14)), -most, most);
    // Keep the chair on its cable. Once our feet touch down during a drag,
    // let us follow the camera even if it has gone past the last tower.
    if (mode === "lift" && (s.on >= sitting || s.plan === "lift")) s.m = clamp(s.m, foot - s.x, peak - s.x);
  }
  if (s.ride !== "commuter" && s.ride !== "train" && s.ride !== "lift" && (s.ride !== "bike" || s.on > .4)) {
    // Called back at speed, it brakes nose first and turns round as it comes to a halt.
    const braking = !s.hauled && s.v * s.rideDir < 0 && Math.abs(s.v) > s.power * .26;
    const veh = toward(s.veh, braking ? sign(s.v) : s.rideDir, dt * (s.quick ? 9 : 6));
    // Beside the lift it turns on the spot, so its door swings round. Elsewhere there's room to swing the ride round its door.
    if (heavy(s.ride) && !s.hauled && (open(s.from) || rollout(s))) s.m += (veh - s.veh) * doorOf[s.ride];
    s.veh = veh;
  }
  s.doors = toward(s.doors, s.ride && s.pull >= .92 && s.on < 1 ? 1 : 0, dt * (s.quick ? 12 : 5));

  // The jet lifts off as it gains speed and is down again before the stop. If we've just flown past it, we turn round first.
  const was = s.alt, height = s.ride === "jet" && s.moving && s.on === 1 ? s.hauled || s.v * (s.goal - s.x) < 0 ? 118 : clamp((left - 170) * .16, 0, 118) : 0;
  const sink = height < s.alt && left > 1 ? Math.min(s.alt * Math.abs(s.v) / left, 700) : 0; // Someone may let go of the land just short of a stop.
  s.alt = toward(s.alt, height, (s.moving ? Math.max(Math.abs(s.v) * .22 + 4, sink) : 300) * dt);
  s.pitch += ((Math.abs(s.v) > 60 ? Math.atan2(s.alt - was, Math.abs(s.v) * dt) : 0) - s.pitch) * (1 - Math.exp(-dt / .12));
  s.pitch = Math.max(s.pitch, -s.alt / nose); // It levels out as it lands, so its nose wheel never goes underground.

  // One quick spin changes what I'm wearing.
  const early = boarding(s, s.plan ?? "run") + .4;
  const wear = s.going && s.ride === s.plan && (s.moving || s.cue < early) ? kitOf[s.plan!] : s.into;
  if (wear !== s.into && s.spin < .5) {
    if (s.spin === 0) s.kit = s.into;
    s.into = wear;
    if (s.kit === s.into) s.spin = 0;
  }
  if (s.kit !== s.into && (s.spin += dt / (s.quick || s.moving ? .24 : .42)) >= 1) {
    s.spin = 0;
    s.kit = s.into;
  }

  // Chairs drift round all day. The one we need arrives as we start to sit down.
  if (s.ride === "lift" && s.on >= sitting) s.cable = clamp(s.x + s.m - foot, 0, span);
  else if (s.ride === "lift" && s.going) {
    const sec = s.moving ? .24 : boarding(s, "lift"), until = Math.max(s.moving ? 0 : s.cue - sec, 0) + (sitting - s.on) * sec;
    const gap = ((s.x + s.m - foot - s.cable) % spacing + spacing) % spacing;
    s.cable += gap * Math.min(dt / Math.max(until, dt), 1);
  } else s.cable += 78 * dt;
  s.cable = (s.cable % loop + loop) % loop;

  const rush = s.quick && s.going && heavy(s.plan); // Something's waiting for its place.
  for (const car of s.away) {
    car.age += dt;
    car.doors = Math.max(car.doors - dt * 5, 0);
    // Left behind mid-ride, it goes back the way it came, or up if it's a jet. At a stop, it pulls away.
    if (car.left) car.v += ((car.mode === "bike" ? 0 : car.mode === "jet" ? 160 * car.dir : -400 * (1 + car.age / 3) * car.dir) - car.v) * (1 - Math.exp(-dt * 6));
    else if (rush || car.age > .28) car.v += car.dir * (car.mode === "jet" ? 980 : 760) * (rush ? 5 : 1) * dt;
    if ((car.mode === "jet" || car.mode === "bus") && (rush || car.age > .28)) car.veh = toward(car.veh, car.left ? sign(car.v) : car.dir, dt * (rush ? 12 : 6));
    car.x += car.v * dt;
    if (car.mode === "jet") car.alt += car.left ? 260 * dt : Math.max(Math.abs(car.v) - 330, 0) * .42 * dt;
  }
  // Once one is out of sight we never catch it up.
  s.away = s.away.filter(car => Math.abs(car.x - s.x) < (car.left ? Math.max(1900, gone(s)) : gone(s) + 1) && car.age < (car.mode === "bike" ? .5 : 7));

  // How fast each of us is really moving over the ground sets our stride.
  const now = who(s), blend = 1 - Math.exp(-dt / .05);
  s.u += ((now.me.x - s.me) / dt - s.u) * blend;
  s.du += ((now.dog.x - s.dog) / dt - s.du) * blend;
  s.me = now.me.x;
  s.dog = now.dog.x;
  s.gait += Math.min(Math.abs(s.u) * .1, 15.5) * dt;
  s.dogGait += Math.min(Math.abs(s.du) * .13, 17) * dt;
  // Down the jet's stairs we face away from its nose. Otherwise we look where we're headed, or where we're walking.
  const about = s.ride === "jet" && !s.going, afoot = !s.moving && s.on < .5;
  const look = about ? -s.rideDir : afoot && Math.abs(s.u) > 60 ? sign(s.u) : s.going && (s.moving || s.quick || s.cue < early) ? s.dir : sign(s.face);
  s.face = toward(s.face, look, dt * 9);
  s.dogFace = toward(s.dogFace, afoot && Math.abs(s.du) > 45 ? sign(s.du) : look, dt * 9);
}

export interface Spot { x: number; up: number; size: number; inside: boolean }
const seats = {
  commuter: { me: [140, 26], dog: [181, 46], floor: 18, door: doorOf.commuter, size: .82 },
  train: { me: [93, 26], dog: [131, 46], floor: 18, door: 44, size: .82 },
  bus: { me: [101, 38], dog: [36, 58], floor: 18, door: 164, size: .82 },
  jet: { me: [140, 62], dog: [101, 80], floor: 54, door: 214, size: .68 },
} as const;
const myself = .82, hisself = .8;
/** Exactly where we both are at this moment. `seated` and `walk` go from 0 to 1 as we get settled. */
export function who(s: Trip): { me: Spot; dog: Spot; seated: number } {
  const { on, ride } = s, home = 56 * s.face, short = s.late;
  if (heavy(ride)) {
    const seat = seats[ride], jet = ride === "jet", enter = jet ? .62 : .36, mid = centre(s), alt = altitude(s), k = jet ? shrink(alt) : 1;
    const seated = ease(clamp((on - .62) / .38)), early = ease(clamp((on - (jet ? .5 : .3)) / .5)), ahead = Math.min(on * 1.18, 1); // Hagen goes first.
    const inside = (at: readonly [number, number], q: number, size: number): Spot =>
      ({ x: mid + s.veh * k * lerp(seat.door, at[0], q), up: alt + k * lerp(seat.floor, at[1], q), size: size * k, inside: true });
    const stroll = jet ? .2 + .25 * clamp((Math.abs(s.m) - 34) / 180) : .3; // How much of getting on is walking over to it.
    const climb = (n: number) => jet ? clamp((n - stroll) / (.62 - stroll)) : 0, walk = (n: number) => ease(clamp(n / stroll));
    const outside = (n: number, from: number, size: number): Spot => ({
      x: s.x + lerp(from, s.m, walk(n)) + s.veh * 104 * climb(n) - short, inside: false,
      up: (jet ? 54 * climb(n) : 18 * ease(clamp((n - .24) / .12))) + roll(s.x) * (1 - walk(n)), size: size * lerp(1, seat.size / myself, climb(n)),
    });
    return {
      seated,
      me: on >= enter ? inside(seat.me, seated, seat.size) : outside(on, 0, myself),
      dog: ahead >= enter ? inside(seat.dog, early, hisself * seat.size / myself) : outside(ahead, home, hisself),
    };
  }
  if (ride === "bike") {
    const k = ease(clamp(on / .45)), leap = ease(clamp((on - .25) / .5)), mount = ease(clamp((on - .42) / .4));
    return {
      seated: mount,
      me: { x: s.x + s.m * k - short, up: hop(mount) * 7, size: myself, inside: false },
      dog: { x: s.x + lerp(home, s.m - 31 * s.veh, leap) - short, up: 35 * leap + hop(leap) * 34, size: hisself * (1 - .08 * leap), inside: false },
    };
  }
  if (ride === "lift") {
    const k = ease(clamp(on / .56)), sat = ease(clamp((on - sitting) / .24)), up = (hang(s.x + s.m) + 34) * sat + roll(s.x) * (1 - sat);
    return {
      seated: sat,
      me: { x: s.x + s.m * k - 12 * sat - short, up, size: myself, inside: false },
      dog: { x: s.x + lerp(home, s.m + 20, ease(clamp(on / .6))) - short, up: up + hop(sat) * 12, size: hisself, inside: false },
    };
  }
  const lead = (56 + 16 * clamp(Math.abs(s.v) / 1200)) * s.face;
  return {
    seated: 0,
    me: { x: s.x - short, up: ride === "ski" ? lerp(roll(s.x), skiing(s.x).up, on) : roll(s.x), size: myself, inside: false },
    dog: { x: s.x + lead - short, up: roll(s.x + lead), size: hisself, inside: false },
  };
}
