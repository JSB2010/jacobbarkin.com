import assert from "node:assert/strict";
import { conduct } from "../src/components/ride/conductor";
import { menu } from "../src/components/ride/line";
import { airport, branches, mainLine, stations, stops, type Branch } from "../src/components/ride/stops";
import { altitude, arriving, begin, behind, busy, centre, coming, foot, go, haul, heavy, nose, racks, route, shrink, step, who, type Mode, type Trip } from "../src/components/ride/trip";

// ---- What runs where
const stopAt = (path: string) => stops.find(stop => stop.path === path)!;
const [homeStop, advocacy, writing, work, about, contact] = mainLine;
const between = (from: string, to: string, branch?: Branch) => route(stopAt(from).x, stopAt(to).x, branch);
for (const [from, to, there, back] of [
  ["/", "/sitemap", "commuter", "commuter"],
  ["/", "/advocacy", "train", "train"], ["/advocacy", "/writing", "bike", "bike"], ["/writing", "/my-work", "run", "run"],
  ["/my-work", "/about", "bus", "bus"], ["/about", "/contact", "lift", "ski"], ["/", "/contact", "jet", "jet"], ["/advocacy", "/my-work", "jet", "jet"],
] as const) {
  assert.equal(between(from, to), there, `${from} to ${to}`);
  assert.equal(between(to, from), back, `${to} to ${from}`);
}
assert.equal(between("/writing", "/public-transportation", "writing"), "bike", "pages under Writing keep the bike");
const workStops = stops.filter(stop => stop.branch === "my-work");
assert.equal(workStops.length, 5);
for (const from of [work, ...workStops]) {
  for (const to of [work, ...workStops]) {
    if (from !== to) assert.equal(route(from.x, to.x, "my-work"), "run", `${from.label} to ${to.label} stays on foot`);
  }
}
assert.equal(between("/my-work#archive", "/about", "my-work"), "bus", "the archive rejoins the main line to About");

// ---- Nobody ever jumps, gets stuck or vanishes
const branchOf = (a: number, b: number) => stops.find(stop => stop.x === a)?.branch ?? stops.find(stop => stop.x === b)?.branch;
let farthest = 0, said = "", tail = 0;
/** Steps the trip, and checks how far each of us moved on the screen. */
function watch(trip: Trip, dt: number, note: string, move?: () => void) {
  const was = who(trip), { x, ride, t, veh, pull } = trip, middle = centre(trip);
  move?.();
  step(trip, dt);
  const now = who(trip);
  for (const one of ["me", "dog"] as const) {
    const { x: at, up, size } = now[one];
    assert.ok([at, up, size].every(Number.isFinite), `${note}: ${one} is nowhere`);
    const moved = Math.hypot(at - trip.x - (was[one].x - x), up - was[one].up) / Math.max(dt * 120, 1);
    if (moved > farthest) [farthest, said] = [moved, `${one} on ${trip.ride} at ${t.toFixed(2)}s, ${note}`];
  }
  assert.ok(trip.on >= 0 && trip.on <= 1, note);
  // Under way, a jet flies the way we're going and stays in the picture. It only turns once it's all but stopped.
  if (trip.ride === "jet" && trip.moving && !trip.hauled && trip.on === 1 && Math.abs(trip.goal - trip.x) > 12) {
    assert.equal(trip.rideDir, trip.dir, `${note}: the jet flies backwards`);
    assert.ok(Math.abs(centre(trip) - trip.x) < 400, `${note}: the jet is ${(centre(trip) - trip.x).toFixed()} units from the camera`);
    // Even when we change our minds at full speed, it only turns round once it's slow. Beside the lift, it turns as it takes off.
    tail = Math.abs(trip.v) > 1500 && trip.veh * trip.v < 0 && Math.abs(trip.x - trip.from) > 700 ? tail + dt : 0;
    assert.ok(tail < .07, `${note}: the jet flies tail first at ${trip.v.toFixed()}`);
  }
  if (trip.ride === "jet") assert.ok(trip.alt + Math.sin(trip.pitch) * nose * shrink(trip.alt) > -1, `${note}: the jet's nose wheel is underground`);
  if (trip.ride === "lift" && now.seated > 0) assert.ok(Math.abs(trip.cable + foot - trip.x - trip.m) < 2, `${note}: we sat down before our chair came`);
  // A ride turning round pivots on its door, so its middle swings, and one pulling in is still moving. Otherwise it stays put.
  if (heavy(trip.ride) && trip.ride === ride && pull === 1 && trip.pull === 1 && trip.on > .4 && trip.veh === veh) {
    assert.ok(Math.abs(centre(trip) - trip.x - middle + x) < 40 * Math.max(dt * 60, 1), `${note}: the ${ride} jumped`);
  }
}
const half = { commuter: 253, train: 222, bus: 210, jet: 338 };
/** No two rides share the picture's space. Only a jet passing behind the chairlift and Baker's Tank shares theirs. One can climb out over another. */
function apart(trip: Trip, note: string, room = 650) {
  const { x, ride, next } = trip, all: [string, number, number, number][] = [["lift", foot - 100, contact.x - 34, 0]];
  const add = (mode: Mode | null, at: number, alt: number) => { if (heavy(mode) && !(mode === "jet" && behind(at))) all.push([mode, at - half[mode] * shrink(alt), at + half[mode] * shrink(alt), alt]); };
  for (const car of trip.away) add(car.mode, car.x, car.alt);
  if (next?.pull) add(next.mode, coming(trip, next), 0);
  if (trip.pull) add(ride, centre(trip), altitude(trip));
  all.forEach(([one, left, right, alt], i) => all.slice(i + 1).forEach(([other, start, end, up]) => {
    const shared = Math.min(right, end, x + room) - Math.max(left, start, x - 800);
    // A jet's nose is shorter than its tail, so a sliver isn't really touching.
    assert.ok(shared < 30 || one !== "lift" && Math.abs(alt - up) > 150, `${note}: the ${other} and the ${one} share ${shared.toFixed()} units at ${trip.t.toFixed(2)}s`);
  }));
}
function finish(trip: Trip, dt: number, note: string, room = 0) {
  let seconds = 0;
  for (; busy(trip) && seconds < 20; seconds += dt) { watch(trip, dt, note); if (room) apart(trip, note, room); }
  assert.ok(seconds < 20, `${note}: stuck, ${JSON.stringify(trip)}`);
  assert.equal(trip.x, trip.goal, note);
  assert.ok(!trip.ride && !trip.next, note);
}
const pages = stops.filter(stop => stop.path);
assert.equal(pages.length, 15, "Expected seven stations, three Writing stops and five My Work stops");
for (const stop of pages.filter(stop => stop.x > homeStop.x)) {
  assert.equal(route(stop.x, airport.x, stop.branch), "jet", `fly from ${stop.label} to the airport`);
  assert.equal(route(airport.x, stop.x, stop.branch), "jet", `fly to ${stop.label} from the airport`);
}
for (const a of pages) for (const b of pages) if (a !== b) {
  const trip = begin(a.x), note = `${a.label} to ${b.label}`, far = Math.abs(b.x - a.x);
  go(trip, b.x, 1 + far / 11000, branchOf(a.x, b.x));
  let seconds = 0;
  for (; trip.going && seconds < 9; seconds += 1 / 120) { watch(trip, 1 / 120, note); apart(trip, note, 420); } // We stand further right on an inner page.
  assert.ok(seconds < 1.8 + far / 11000 * 1.15, `${note} takes ${seconds.toFixed(2)}s`);
  finish(trip, 1 / 120, note, 420);
}
// On the widest screens, rides still come from outside the picture, and have left it before they're gone.
for (const a of pages) for (const b of pages) if (a !== b) {
  const trip = Object.assign(begin(a.x), { sight: 2800 });
  go(trip, b.x, 1.5, branchOf(a.x, b.x));
  while (busy(trip)) {
    const before = trip.away;
    step(trip, 1 / 60);
    if (heavy(trip.ride) && trip.pull > 0 && trip.pull < 1) {
      assert.ok(trip.far > trip.sight + half[trip.ride], `${a.label} to ${b.label}: the ${trip.ride} appears in the picture`);
      const resized = { ...structuredClone(trip), sight: 300 };
      assert.equal(centre(resized), centre(trip), "a ride stays put when the window changes size");
      step(resized, 1 / 60);
      assert.equal(resized.far, trip.far, "and comes in from where it set off");
    }
    for (const { mode, x } of before.filter(car => !trip.away.includes(car))) assert.ok(!heavy(mode) || Math.abs(x - trip.x) > trip.sight + half[mode], `${a.label} to ${b.label}: the ${mode} vanishes in the picture`);
  }
}
let seed = 7;
const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let i = 0; i < 1500; i++) {
  // Clicks, tour departures and drags, each at the worst possible moment and at an uneven frame rate.
  const branch = ([undefined, "writing", "my-work"] as const)[i % 3], line = branch ? pages.filter(stop => !stop.branch || stop.branch === branch) : stations;
  const pick = () => line[Math.floor(chance() * line.length)].x, trip = begin(pick()), dt = [1 / 120, 1 / 60, 1 / 30][Math.floor(i / 3) % 3], note = `mix ${i}`;
  for (let turns = 0; turns < 4; turns++) {
    const goal = pick(), kind = chance();
    if (kind > .45) go(trip, goal, 1 + Math.abs(goal - trip.x) / 11000, branch, kind > .85 ? 1.6 : undefined);
    let left = chance() * 1.6, pace = (chance() - .5) * 4000;
    for (; left > 0; left -= dt) {
      if (chance() < .02) pace = (chance() - .5) * 4000;
      watch(trip, dt, note, kind > .45 ? undefined : () => haul(trip, Math.min(Math.max(trip.x + pace * dt, airport.x - 200), contact.x + 200), dt, branch));
    }
    if (kind <= .45) go(trip, goal, 1 + Math.abs(goal - trip.x) / 6000, branch);
  }
  finish(trip, dt, note);
}
for (const mode of ["train", "bike", "run", "bus", "lift", "jet"] as Mode[]) finish(arriving(mode === "lift" ? contact.x : mode === "bike" ? writing.x : homeStop.x, 900, mode), 1 / 60, `arriving by ${mode}`);
finish(arriving(homeStop.x, -900, "jet"), 1 / 60, "flying home");
finish(arriving(airport.x, -900, "commuter"), 1 / 60, "A Line to the airport");
finish(arriving(homeStop.x, 900, "commuter"), 1 / 60, "A Line to Union Station");
assert.ok(farthest < 28, `someone moved ${farthest.toFixed(1)} units in one frame: ${said}`);
// The bike is always at a rack when we want it, and never between two.
for (const stop of [advocacy, writing, ...stops.filter(({ branch }) => branch === "writing")]) assert.equal(racks.filter(rack => Math.abs(rack - stop.x) < 160).length, 1, stop.label);
assert.ok(work.x > branches.writing[1] && about.x > branches["my-work"][1]);

// Just enough of a browser to run the trip by hand. Anything that draws does nothing.
const nothing: unknown = new Proxy(() => {}, {
  get: (_, key) => key === Symbol.toPrimitive ? () => 0 : nothing,
  set: () => true,
  apply: () => nothing,
});
const node = (more = {}) => Object.assign(new EventTarget(), {
  style: {}, dataset: {}, clientWidth: 1200, clientHeight: 600, offsetTop: 0, offsetHeight: 60, offsetWidth: 120,
  getBoundingClientRect: () => ({ top: 0, bottom: 60, left: 0 }), ...more,
});
const reduced = Object.assign(new EventTarget(), { matches: false });
let queued: ((now: number) => void) | undefined, now = 0;
Object.assign(globalThis, {
  window: globalThis, devicePixelRatio: 1, matchMedia: () => reduced, document: { body: {}, documentElement: { classList: { contains: () => false } } },
  getComputedStyle: () => ({ fontFamily: "sans-serif", marginBottom: "0", getPropertyValue: () => "600" }),
  Path2D: function () { return nothing; }, IntersectionObserver: class { observe() {} disconnect() {} },
  ResizeObserver: class { constructor(private changed: () => void) {} observe() { this.changed(); } disconnect() {} },
  requestAnimationFrame: (frame: typeof queued) => { queued = frame; return 1; }, cancelAnimationFrame: () => { queued = undefined; },
});
performance.now = () => now;
/** Runs the scene for a while, and says whether it still wants more frames. */
const run = (seconds: number) => {
  for (const end = now + seconds * 1000; queued && now < end;) { const frame = queued; queued = undefined; frame(now += 16); }
  return !!queued;
};

const [, start, , far] = mainLine;
const clouds = node({ style: { transform: "" } });
let canvas = node(), boarded = 0;
const parts = () => ({
  canvas: canvas = node({ parentElement: node({ querySelector: () => node() }), getContext: () => nothing, toggleAttribute() {}, setPointerCapture() {} }),
  clouds, dusk: node(), sign: node(), point() {}, board() { boarded++; },
});
/** The menu gets the same trip the stage is showing. */
const started = () => { run(.05); return menu.last!; };
const train = conduct({ ...parts(), stop: start } as unknown as Parameters<typeof conduct>[0]);
// The clouds drift .07 for every unit we travel, and 5 a second while it's playing.
const drift = () => -parseFloat((clouds as unknown as HTMLElement).style.transform.split("(")[1]);

run(3);
train.depart(far);
run(.9);
train.play(false);
run(.1);
const paused = drift();
assert.equal(run(5), false, "a paused trip has nothing left to draw");
assert.equal(drift(), paused, "pausing mid-ride stops us where we are");
train.play(true);
run(.5);
assert.ok(drift() - paused > 10, "starting it again carries on with the trip");

// The clock is stopped while it's paused, so only the trip can move the clouds.
train.play(false);
train.depart(start);
run(.05);
const there = drift();
train.depart(far);
run(.05);
assert.ok(Math.abs(drift() - there - (far.x - start.x) * .07) < .01, "a page opened while paused shows us at its stop");
train.depart(homeStop); // The next scene opens wherever this one ends.
run(.05);
train.stop();

// ---- The homepage's tour, timed on the real thing
const tour = conduct({ ...parts(), stop: homeStop } as unknown as Parameters<typeof conduct>[0]);
const { trip } = started();
const legs: [string, number, number][] = [];
const opened = now;
let left = 0, was = false, ride: Mode | null = null;
for (let i = 0; i < 62.5 * 60 && legs.length < 7; i++) {
  run(.016);
  apart(trip, "the tour");
  if (trip.moving && !was) [left, ride] = [now, trip.ride];
  if (!trip.moving && was) legs.push([ride!, (left - opened) / 1000, (now - opened) / 1000]);
  was = trip.moving;
}
assert.deepEqual(legs.map(([ride]) => ride).slice(0, 6), ["train", "bike", "run", "bus", "lift", "jet"], "the tour takes every ride, then flies home");
assert.ok(legs[0][1] < 5.2, `the tour leaves Union Station after ${legs[0][1]}s`);
assert.ok(Math.abs(legs[4][2] - 32.2) < .5, `the tour reaches Contact after ${legs[4][2]}s`);
assert.ok(legs[6][1] - legs[5][2] < 5.2, `the light rail waits for the jet to clear, but not for ${(legs[6][1] - legs[5][2]).toFixed(1)}s`);
// Changing our minds while the next ride is still waiting its turn.
for (const [from, to, then] of [["/about", "/my-work", "/public-transportation"], ["/", "/about", "/contact"]]) {
  const trip = begin(stopAt(from).x), hop = (path: string) => go(trip, stopAt(path).x, 1.5, path === "/public-transportation" ? "writing" : undefined);
  hop(to);
  while (trip.going) step(trip, 1 / 60);
  hop("/");
  for (let i = 0; i < 25; i++) step(trip, 1 / 60);
  hop(then);
  finish(trip, 1 / 60, `${from} to ${to}, then ${then}`);
}

// ---- Dragging
const pointer = (type: string, x: number) => canvas.dispatchEvent(Object.assign(new Event(type), { pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: 420, pointerType: "touch" }));
tour.depart(homeStop);
run(4);
pointer("pointerdown", 900);
const rides = new Set<string>();
for (let x = 900; x > -5700; x -= 25) {
  pointer("pointermove", x);
  run(.016);
  if (trip.ride) rides.add(trip.ride);
}
assert.ok(["train", "bike", "run"].every(ride => rides.has(ride)), `dragging past three stops changes rides twice, not ${[...rides]}`);
pointer("pointerup", -5700);
run(3);
assert.ok(mainLine.some(stop => stop.x === trip.x), "letting go carries on to a stop");
// Resting a finger on the scene for a whole ride doesn't strand the tour at the next stop, or open the page that ends up under it.
tour.depart(homeStop);
run(4);
assert.equal(trip.x, homeStop.x, "back at Union Station before pressing");
pointer("pointerdown", 900);
run(24);
while (trip.moving) run(.016);
pointer("pointerup", 552);
assert.equal(boarded, 0, "letting go doesn't open a landmark that rode in under the finger");
assert.ok(trip.x > advocacy.x, "the tour carries on under a resting finger");
pointer("pointerdown", 552);
pointer("pointerup", 552);
assert.equal(boarded, 1, "a tap on a landmark opens it");

// Pull the scenery right from Union Station to find the stop outside the tour.
tour.depart(homeStop);
run(6);
assert.equal(trip.x, homeStop.x);
pointer("pointerdown", 100);
for (let x = 125; x <= 600; x += 25) {
  pointer("pointermove", x);
  run(.016);
}
pointer("pointerup", 600);
run(.35);
assert.equal(trip.ride, "commuter");
assert.equal(trip.veh, -1, "the A Line faces the airport");
run(4);
assert.equal(trip.x, airport.x, "dragging left of Home lands at the sitemap");
tour.depart(airport);
tour.arrive(airport);
run(10);
assert.equal(trip.x, airport.x, "the sitemap stays at the airport");
tour.stop();

// ---- Going home. The page can open before we've even left, and the tour mustn't take over.
for (const from of stations.filter(stop => stop !== homeStop)) for (const wait of [.02, .3, .6]) {
  const page = conduct({ ...parts(), stop: from } as unknown as Parameters<typeof conduct>[0]);
  run(12);
  const { trip: back } = started();
  page.depart(homeStop);
  run(wait);
  page.arrive(homeStop);
  for (let i = 0; i < 62.5 * 10 && !back.moving; i++) run(.016);
  for (let i = 0; i < 62.5 * 10 && back.moving; i++) run(.016);
  assert.equal(back.x, homeStop.x, `home from ${from.path} when the page takes ${wait}s to open`);
  page.stop();
}

// ---- Reduced motion, turned on and off again just as the tour is about to leave
const calm = conduct({ ...parts(), stop: homeStop } as unknown as Parameters<typeof conduct>[0]);
const { trip: next } = started();
const reduce = (now: boolean) => { reduced.matches = now; reduced.dispatchEvent(new Event("change")); };
const boarding = () => next.x === homeStop.x && next.going && !next.moving;
for (let i = 0; i < 62.5 * 30 && !boarding(); i++) run(.016);
assert.ok(boarding(), "the tour gets ready to leave Union Station");
reduce(true);
assert.equal(run(2), false, "reduced motion has nothing left to draw");
assert.ok(!next.going && next.x === homeStop.x, "reduced motion keeps us at the stop");
calm.depart(airport);
calm.arrive(airport);
assert.equal(run(2), false);
assert.equal(next.x, airport.x, "reduced motion opens the sitemap without boarding");
assert.equal(next.ride, null);
calm.depart(homeStop);
calm.arrive(homeStop);
run(.1);
reduce(false);
run(12);
assert.ok(next.x > homeStop.x, "the tour leaves again once reduced motion is off");
calm.stop();
console.log(`Trips verified between ${pages.length} pages and through 1,500 changes of mind. The tour takes ${legs[4][2].toFixed(1)}s to reach Contact.`);
console.log("Pausing verified between stops, on resuming and on changing pages.");
