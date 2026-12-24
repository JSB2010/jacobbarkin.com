import assert from "node:assert/strict";
import { conduct } from "../src/components/ride/conductor";
import { mainLine } from "../src/components/ride/stops";

// Just enough of a browser to run the train by hand. Anything that draws does nothing.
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
/** Runs the train for a while, and says whether it still wants more frames. */
const run = (seconds: number) => {
  for (const end = now + seconds * 1000; queued && now < end;) { const frame = queued; queued = undefined; frame(now += 16); }
  return !!queued;
};

const [, start, , far] = mainLine;
const clouds = node({ style: { transform: "" } });
const train = conduct({
  canvas: node({ parentElement: node({ querySelector: () => node() }), getContext: () => nothing, toggleAttribute() {} }),
  clouds, dusk: node(), sign: node(), stop: start, point() {}, board() {},
} as unknown as Parameters<typeof conduct>[0]);
// The clouds drift .07 for every unit the train travels, and 5 a second while it's playing.
const drift = () => -parseFloat((clouds as unknown as HTMLElement).style.transform.split("(")[1]);

run(3);
train.depart(far);
run(.6);
train.play(false);
run(.1);
const paused = drift();
assert.equal(run(5), false, "a paused train has nothing left to draw");
assert.equal(drift(), paused, "pausing mid-ride stops the train where it is");
train.play(true);
run(.5);
assert.ok(drift() - paused > 10, "starting it again carries on with the trip");

// The clock is stopped while it's paused, so only the train can move the clouds.
train.play(false);
train.depart(start);
run(.05);
const there = drift();
train.depart(far);
run(.05);
assert.ok(Math.abs(drift() - there - (far.x - start.x) * .07) < .01, "a page opened while paused shows the train at its stop");
train.stop();
console.log("Pausing verified between stops, on resuming and on changing pages.");
