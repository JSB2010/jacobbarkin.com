// Me and Hagen, as jointed figures. Feet are at y = 0, and I'm 104 units tall.
import { box, clamp, disc, line, mix, mixed as lerp, shape, turned, type Ctx, type Point } from "./draw";

export interface Pose {
  hip: Point; lean: number; tilt: number; bob?: number;
  near: [number, number, number]; far: [number, number, number]; // ankles and the angle of each shoe
  handN: Point; handF: Point; // from the shoulder
  knee?: number;
  pole?: number; // The angle of his ski poles, when he has them out.
}
export type Kit = "fleece" | "bike" | "run" | "ski";
export const blend = (a: Pose, b: Pose, t: number): Pose => ({
  hip: [lerp(a.hip[0], b.hip[0], t), lerp(a.hip[1], b.hip[1], t)], lean: lerp(a.lean, b.lean, t), tilt: lerp(a.tilt, b.tilt, t),
  near: a.near.map((n, i) => lerp(n, b.near[i], t)) as Pose["near"], far: a.far.map((n, i) => lerp(n, b.far[i], t)) as Pose["far"],
  handN: [lerp(a.handN[0], b.handN[0], t), lerp(a.handN[1], b.handN[1], t)], handF: [lerp(a.handF[0], b.handF[0], t), lerp(a.handF[1], b.handF[1], t)],
  pole: a.pole === undefined || b.pole === undefined ? t < .5 ? a.pole : b.pole : lerp(a.pole, b.pole, t),
});
// The joint between two bones of these lengths.
export function joint([ax, ay]: Point, [bx, by]: Point, l1: number, l2: number, side: number): Point {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.max(Math.hypot(dx, dy), .01), l1 + l2 - .01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)) * side;
  return [ax + dx / d * a + dy / d * h, ay + dy / d * a - dx / d * h];
}

export const stand = (t: number): Pose => ({ hip: [0, -47 + Math.sin(t * 1.9) * .3], lean: 0, tilt: Math.sin(t * .7) * .03,
  near: [-4.4, -3.6, 0], far: [4.6, -4.2, 0], handN: [-1.6, 28], handF: [2.4, 27.8] });
export const wave = (t: number): Pose => ({ ...stand(t), tilt: .07, handF: [14 + Math.sin(t * 8) * 4, -19] });
export function walk(p: number, stride = 12): Pose {
  const foot = (a: number): [number, number, number] => [Math.cos(a) * stride, -4 - Math.max(Math.sin(a), 0) * 6, Math.sin(a) > 0 ? .5 * Math.sin(a) : -.18 * Math.max(Math.cos(a), 0)];
  return { hip: [0, -46 - Math.abs(Math.sin(p)) * 1.6], lean: .05, tilt: 0, near: foot(p), far: foot(p + Math.PI),
    handN: [-Math.cos(p) * 11, 25], handF: [Math.cos(p) * 11, 25] };
}
export function run(p: number): Pose {
  // Feet push back along the ground, then fold up behind and drive through.
  const foot = (a: number): [number, number, number] => {
    const s = Math.sin(a), k = Math.cos(a);
    return [k * 21 - 3, -5 - Math.max(s, 0) * (k < 0 ? 25 : 15), s > 0 ? .3 + Math.max(-k, 0) * 1.1 : .1 - k * .3];
  };
  return { hip: [0, -46 - Math.abs(Math.sin(p + .5)) * 5], lean: .2, tilt: -.1, near: foot(p), far: foot(p + Math.PI),
    handN: [6 - Math.cos(p) * 12, 11 + Math.cos(p) * 5], handF: [6 + Math.cos(p) * 12, 11 - Math.cos(p) * 5] };
}
export const sit = (t: number): Pose => ({ hip: [0, -24], lean: -.04, tilt: Math.sin(t * .8) * .03, near: [19, -3.6, 0], far: [23, -4, 0], handN: [12, 19], handF: [13, 18] });

export const skiStand = (t: number): Pose => ({ ...stand(t), near: [-4.4, -4.4, 0], far: [4.6, -5, 0], handN: [2, 23], handF: [12, 21], pole: .06 });
/** Loose knees, weight forward, a turn every second or so. */
export const ski = (t: number, air = 0): Pose => { const s = Math.sin(t * 5.4); return { hip: [-6, -37 - s * 3 + air * 5], lean: .5 + s * .05, tilt: -.16, near: [-2, -4.4, 0], far: [6, -5, 0], handN: [13, 15 - air * 5], handF: [17, 12 - air * 7], pole: 1.15 + s * .12 }; };
export const chair = (t: number): Pose => ({ ...sit(t), hip: [0, -4], near: [17, 18, .22], far: [21, 17, .22] });

const kits = {
  fleece: { top: "#343b4b", deep: "#272d3a", lit: "#454d60", legs: "#4a4f5a", legsDeep: "#3b404a", shoe: "#717a86", sole: "#e8ecef" },
  bike: { top: "#5b86b8", deep: "#466d9b", lit: "#74a0d0", legs: "#cbc3b4", legsDeep: "#b0a898", shoe: "#717a86", sole: "#e8ecef" },
  run: { top: "#1b2947", deep: "#131d35", lit: "#2a3b60", legs: "#cf2436", legsDeep: "#a81b2b", shoe: "#2563c9", sole: "#ffffff" },
  ski: { top: "#1b1e25", deep: "#121419", lit: "#30343e", legs: "#1d5f8f", legsDeep: "#164b72", shoe: "#2b3038", sole: "#4a515c" },
} as const;

export function jacob(c: Ctx, pose: Pose, { kit = "fleece" as Kit, time = 0, left = false, dark = false } = {}) {
  const k = kits[kit], night = (hex: string) => dark ? mix(hex, "#1c2a55", .16) : hex;
  const skin = night("#f9dfd0"), skinDeep = night("#efc7b2"), top = night(k.top), deep = night(k.deep);
  const bare = kit === "run" || kit === "bike";
  const { hip, lean, tilt } = pose;
  c.save();
  c.lineCap = c.lineJoin = "round";
  const [hx, hy] = hip, up = (x: number, y: number): Point => [hx + x * Math.cos(lean) - y * Math.sin(lean), hy + x * Math.sin(lean) + y * Math.cos(lean)];
  const limb = (color: string, width: number, points: Point[]) => line(c, color, width, points);
  const leg = (hipX: number, [fx, fy, turn]: Pose["near"], back: boolean) => {
    const h: Point = [hx + hipX, hy], f: Point = [fx, fy], n = joint(h, f, 22, 21.7, 1);
    const cloth = night(back ? k.legsDeep : k.legs), flesh = back ? skinDeep : skin;
    if (bare) {
      limb(flesh, 6, [h, n]); limb(flesh, 5.2, [n, f]);
      const short = kit === "run" ? .42 : .82;
      limb(cloth, kit === "run" ? 9.4 : 9, [h, [h[0] + (n[0] - h[0]) * short, h[1] + (n[1] - h[1]) * short]]);
      limb("#ffffff", 4.6, [[f[0] + (n[0] - f[0]) * .1, f[1] + (n[1] - f[1]) * .1], [f[0] + (n[0] - f[0]) * .22, f[1] + (n[1] - f[1]) * .22]]);
    } else {
      limb(cloth, 8.4, [h, n]); limb(cloth, 7.4, [n, [f[0], f[1] - .6]]);
    }
    turned(c, fx, fy, turn, () => {
      c.fillStyle = back ? mix(k.shoe, dark ? "#1c2a55" : "#000000", .2) : night(k.shoe);
      c.beginPath(); c.moveTo(-4.4, -2.6); c.quadraticCurveTo(-5, 3, -4, 3); c.lineTo(9, 3); c.quadraticCurveTo(9.6, -.4, 5, -1); c.lineTo(3, -3); c.closePath(); c.fill();
      box(c, night(k.sole), -4.8, 2.2, 14, 1.8, .9);
      if (kit === "ski") { c.strokeStyle = back ? "#a82c22" : "#e4482d"; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-23, 4.6); c.lineTo(27, 4.6); c.quadraticCurveTo(32, 4.4, 34, .6); c.stroke(); }
    });
  };
  const arm = (sx: number, [ax, ay]: Point, back: boolean) => {
    const s = up(sx, -24), h: Point = [s[0] + ax, s[1] + ay], e = joint(s, h, 14, 14.5, pose.knee ?? -1), cloth = back ? deep : top;
    if (bare) {
      limb(back ? skinDeep : skin, 4.8, [s, e, h]);
      const cut = .62; limb(cloth, 7.2, [s, [s[0] + (e[0] - s[0]) * cut, s[1] + (e[1] - s[1]) * cut]]);
    } else {
      limb(cloth, 7, [s, e, h]);
      const cuff: Point = [h[0] + (e[0] - h[0]) * .08, h[1] + (e[1] - h[1]) * .08];
      if (kit === "fleece") limb("#2f8ae0", 6.6, [cuff, h]);
    }
    if (kit === "ski" && pose.pole !== undefined) {
      const tip: Point = [h[0] - Math.sin(pose.pole) * 40, h[1] + Math.cos(pose.pole) * 40];
      line(c, back ? "#8794a3" : "#c4ced8", 1.4, [h, tip]); line(c, "#e4482d", 1.6, [[tip[0] - 2.6 * Math.cos(pose.pole) + 5 * Math.sin(pose.pole), tip[1] - 2.6 * Math.sin(pose.pole) - 5 * Math.cos(pose.pole)], [tip[0] + 2.6 * Math.cos(pose.pole) + 5 * Math.sin(pose.pole), tip[1] + 2.6 * Math.sin(pose.pole) - 5 * Math.cos(pose.pole)]]);
    }
    const reach = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1;
    disc(c, kit === "ski" ? "#c23a33" : back ? skinDeep : skin, h[0] + (h[0] - e[0]) / reach * 2.6, h[1] + (h[1] - e[1]) / reach * 2.6, 3.3);
  };

  arm(8.4, pose.handF, true);
  leg(3.4, pose.far, true);
  leg(-3.2, pose.near, false);

  c.save();
  c.translate(hx, hy);
  c.rotate(lean);
  // Neck first, so the collar wraps around it.
  c.fillStyle = skinDeep; c.beginPath(); c.roundRect(-3.6, -36, 8, 12, 3); c.fill();
  const body = new Path2D();
  body.moveTo(-9, 3.4); body.bezierCurveTo(-9.6, -8, -11.8, -18, -10.6, -24); body.quadraticCurveTo(-9.4, -28, -4.2, -29.4);
  body.lineTo(5, -29.4); body.quadraticCurveTo(10, -28, 11, -24); body.bezierCurveTo(12, -18, 9.6, -8, 9.4, 3.4);
  body.quadraticCurveTo(0, 5, -9, 3.4);
  c.fillStyle = top; c.fill(body);
  c.save(); c.clip(body);
  c.fillStyle = deep; c.beginPath(); c.moveTo(7, 6); c.quadraticCurveTo(8.6, -12, 9, -30); c.lineTo(14, -30); c.lineTo(14, 6); c.fill();
  if (kit === "fleece") {
    // The blue chest pocket is on his left, whichever way he faces.
    const px = left ? -8.2 : 2.6;
    box(c, "#1f78d6", px, -19.5, 6.8, 10.6, .8);
    box(c, "#1662b4", px, -19.5, 1.3, 10.6, .4);
    line(c, "#e25a4c", .9, [[px + .7, -18.6], [px + 1.5, -14.6]]);
    box(c, "#17181f", px + 2.4, -18.2, 3.4, 1.7, .3); box(c, "#8a6fd0", px + 2.8, -17.9, 2.6, .6);
    line(c, night("#1c212c"), .9, [[1.4, -25], [1.2, 5]]);
  }
  if (kit === "run") {
    box(c, "#cf2436", .2, -30, 3.2, 36); box(c, "#ffffff", -.7, -30, .9, 36); box(c, "#ffffff", 3.4, -30, .9, 36);
    box(c, "#ffffff", -4.6, -17.5, 11.6, 8, .8);
    c.fillStyle = "#17212c"; c.font = "800 5.2px Inter, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.save(); c.translate(1.2, -13.3); if (left) c.scale(-1, 1); c.fillText("598", 0, 0); c.restore();
  }
  if (kit === "ski") { line(c, "#d8dde2", .9, [[-12, -14], [12, -14]]); line(c, "#3a3f4a", .9, [[1.4, -28], [1.2, 5]]); }
  if (kit === "bike") line(c, night("#466d9b"), .8, [[1.4, -28], [1.4, -18]]);
  c.restore();
  if (kit === "fleece") {
    // Blue shirt, then the soft collar with its bright edge.
    shape(c, "#4c97e2", [[-3.4, -29.6], [5, -29.6], [1.6, -23.4]]);
    c.fillStyle = night(k.lit);
    c.beginPath(); c.moveTo(-4, -33.4); c.quadraticCurveTo(-9.6, -31.6, -8.2, -27.4); c.quadraticCurveTo(-3, -25.6, 1.4, -22.6); c.quadraticCurveTo(-2.4, -28, -4, -33.4); c.fill();
    c.beginPath(); c.moveTo(5.4, -33.4); c.quadraticCurveTo(10.4, -31.6, 9.4, -27.6); c.quadraticCurveTo(5.4, -26, 1.8, -22.6); c.quadraticCurveTo(4.8, -28, 5.4, -33.4); c.fill();
    c.strokeStyle = "#2f8ae0"; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-8.2, -27.4); c.quadraticCurveTo(-3, -25.6, 1.4, -22.6); c.moveTo(9.4, -27.6); c.quadraticCurveTo(5.4, -26, 1.8, -22.6); c.stroke();
    line(c, "#e25a4c", 1, [[1.6, -22], [1.1, -18.6]]);
  } else if (kit === "bike") {
    shape(c, night(k.lit), [[-4.4, -30.4], [1.2, -26], [-4.4, -25.4]]); shape(c, night(k.lit), [[6, -30.4], [1.6, -26], [7, -25.4]]);
    line(c, "#22262e", 2.2, [[-6.6, -28], [-7.4, -14]]);
  } else if (kit === "ski") box(c, night(k.lit), -5, -33, 11.6, 6, 2.4);
  c.translate(1, -43.5);
  c.rotate(tilt - lean * .7);
  face(c, { kit, time, dark, skin, skinDeep });
  c.restore();
  arm(-8.8, pose.handN, false);
  c.restore();
}

function face(c: Ctx, { kit, time, dark, skin, skinDeep }: { kit: Kit; time: number; dark: boolean; skin: string; skinDeep: string }) {
  const hair = dark ? "#d9b878" : "#ebc97f", lit = dark ? "#eed49a" : "#f9e4a9", deep = dark ? "#b38a52" : "#d3a65c";
  const curls = (list: readonly (readonly [number, number, number])[], color: string) => { for (const [x, y, r] of list) disc(c, color, x, y, r); };
  // Close at the back and sides.
  if (kit === "fleece") curls([[-10, -5.4, 3.4], [-10.4, -1.6, 2.6], [10, -5.2, 2.6], [-8.8, -8.6, 3.6], [9.2, -8.4, 3]], deep);
  else curls([[-10, -1.8, 2.6], [-9.2, 1, 2], [9.6, -2, 1.8]], hair);
  // Ears.
  disc(c, skinDeep, 10.3, 1, 2, 3.2);
  disc(c, skin, -10.6, 1.2, 2.7, 3.9); disc(c, skinDeep, -10.6, 1.4, 1.4, 2.4);
  // A long face with a firm chin.
  c.fillStyle = skin;
  c.beginPath();
  c.moveTo(-10, -5); c.bezierCurveTo(-10.4, 3, -9.4, 7.6, -5.4, 11.2); c.quadraticCurveTo(-1.6, 14.2, 2, 14); c.quadraticCurveTo(5.6, 13.8, 7.8, 10); c.bezierCurveTo(10, 6, 10.4, 1, 10, -5);
  c.bezierCurveTo(9.4, -14, -9.4, -14, -10, -5);
  c.fill();
  // Brows, eyes, nose and an easy smile.
  const blink = time % 4.3 < .13 ? .12 : 1;
  c.strokeStyle = dark ? "#c39d63" : "#d9b06c"; c.lineWidth = 1.5; c.lineCap = "round";
  c.beginPath(); c.moveTo(-6, -2.7); c.quadraticCurveTo(-3.2, -4.5, -.6, -3); c.moveTo(4.4, -3); c.quadraticCurveTo(6.4, -4.4, 8.6, -2.8); c.stroke();
  if (kit === "fleece") for (const [x, w] of [[-3, 2.5], [6.2, 2.1]]) {
    disc(c, "#ffffff", x, .4, w, 1.85 * blink);
    if (blink > .5) { disc(c, "#6c93b0", x + .5, .4, 1.5, 1.6); disc(c, "#1d2a35", x + .5, .4, .8); disc(c, "#ffffff", x + 1, -.2, .42); }
    c.strokeStyle = dark ? "#a88a72" : "#b98d72"; c.lineWidth = .7; c.beginPath(); c.ellipse(x, .5, w + .1, 2, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  c.strokeStyle = skinDeep; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(4.6, 4, 4.4, 4.9); c.quadraticCurveTo(3.4, 6, 1.6, 5.3); c.stroke();
  c.fillStyle = "#a8473f"; c.beginPath(); c.moveTo(-2, 7.9); c.quadraticCurveTo(2.2, 9.2, 5.8, 7.5); c.quadraticCurveTo(4.6, 10.3, 1.9, 10.3); c.quadraticCurveTo(-.8, 10.2, -2, 7.9); c.fill();
  c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(-1.3, 8.2); c.quadraticCurveTo(2.2, 9.2, 5.1, 7.9); c.quadraticCurveTo(4.2, 9.5, 1.9, 9.5); c.quadraticCurveTo(-.4, 9.5, -1.3, 8.2); c.fill();

  if (kit === "fleece") {
    // Tight blond curls that sit close to the head and fall a little over the forehead.
    c.fillStyle = hair; c.beginPath(); c.moveTo(-11, -5); c.bezierCurveTo(-12, -15.5, -4, -16.8, 1, -16.4); c.bezierCurveTo(8, -16, 12, -12, 10.6, -5.6); c.quadraticCurveTo(8, -9, 4, -8); c.quadraticCurveTo(-2, -7, -5, -8.6); c.quadraticCurveTo(-9, -9, -11, -5); c.fill();
    curls([[-9.6, -8.4, 2.6], [-8.2, -12, 2.7], [-4.8, -14, 2.6], [-.8, -15, 2.5], [3.4, -14.6, 2.6], [7.2, -12.6, 2.6], [9.6, -9.4, 2.5]], hair);
    curls([[-6.4, -7.8, 2.1], [-2.8, -7, 2.2], [1, -7.4, 2.1], [4.6, -7.2, 2.2], [7.8, -7.8, 1.9]], hair);
    c.lineWidth = .85;
    for (const [x, y, r, a, color] of [[-8.6, -10.6, 1.8, 2.4, lit], [-3.6, -13.4, 2, 3.2, lit], [3.2, -13.6, 2, 3.8, lit], [8, -10.8, 1.6, 4.2, lit], [-6, -9.8, 1.6, .2, deep], [-.6, -10.8, 1.9, .5, deep], [5.4, -10, 1.7, .2, deep], [-3, -6.8, 1.3, 2.9, lit], [4.6, -7, 1.3, 3.4, lit], [.8, -7.3, 1.2, .3, deep]] as const) {
      c.strokeStyle = color; c.beginPath(); c.arc(x, y, r, a, a + 3.6); c.stroke();
    }
  } else if (kit === "run") {
    curls([[-9.4, -4.4, 2.2], [9, -4.6, 1.7]], hair);
    c.fillStyle = "#16223f"; c.beginPath(); c.moveTo(-10.8, -5); c.bezierCurveTo(-11, -16.4, 10.4, -16.8, 10.6, -5.6); c.closePath(); c.fill();
    box(c, "#c8242f", -4, -7.6, 20, 2.6, [1, 3, 1, 1]);
    box(c, "#ff8a2b", -6.6, -2, 7.4, 4.4, 2); box(c, "#ff8a2b", 3, -2, 6.8, 4.4, 2); line(c, "#2a2f38", 1, [[-10.4, -1.2], [9.6, -1.2]]);
  } else if (kit === "bike") {
    curls([[-9, -4, 2.2], [-5, -5.4, 2], [-1, -5.6, 2], [3, -5.6, 2], [6.6, -5.2, 1.8]], hair);
    c.fillStyle = "#f3f5f6"; c.beginPath(); c.moveTo(-12, -5.6); c.bezierCurveTo(-13, -19, 11.6, -20.4, 12.4, -6.6); c.quadraticCurveTo(0, -9.4, -12, -5.6); c.fill();
    for (const [x, y, a] of [[-5.6, -13, -.5], [0, -14.4, -.1], [5.6, -13.2, .35]]) turned(c, x, y, a, () => box(c, "#2a3b4c", -1.1, -2.8, 2.4, 6.2, 1.2));
    line(c, "#2a2f38", .9, [[-9.6, -4], [-7, 9.4], [-2, 13.6]]);
    box(c, "#1a1e25", -6.6, -2, 7.4, 4.6, 2); box(c, "#1a1e25", 3, -2, 6.8, 4.6, 2); line(c, "#1a1e25", 1, [[-10.4, -1.2], [9.6, -1.2]]);
  } else {
    c.fillStyle = "#191c22"; c.beginPath(); c.moveTo(-12.2, 3.6); c.bezierCurveTo(-14, -19.6, 12.6, -20.4, 12.4, -4.6); c.quadraticCurveTo(4, -8, -7.4, -6); c.lineTo(-8.4, 4.6); c.closePath(); c.fill();
    c.strokeStyle = "#3b404b"; c.lineWidth = 1; c.beginPath(); c.arc(0, -4, 12, -2.2, -1.1); c.stroke();
    box(c, "#22262e", -9, -4.6, 20, 9, 4); box(c, "#ff7a2a", -7.6, -3.6, 17.4, 6.8, 3.2); box(c, "#ffc07a", -5, -2.8, 6, 1.7, .8);
  }
}

// ---------------------------------------------------------------- Hagen
export interface Dog { chest: Point; rump: Point; feet: Point[]; head: number; tail: number; mouth: number; ear: number } // feet: near front, far front, near back, far back
export const mixDog = (a: Dog, b: Dog, t: number): Dog => ({
  chest: [lerp(a.chest[0], b.chest[0], t), lerp(a.chest[1], b.chest[1], t)], rump: [lerp(a.rump[0], b.rump[0], t), lerp(a.rump[1], b.rump[1], t)],
  feet: a.feet.map(([x, y], i): Point => [lerp(x, b.feet[i][0], t), lerp(y, b.feet[i][1], t)]), head: lerp(a.head, b.head, t), tail: lerp(a.tail, b.tail, t), mouth: lerp(a.mouth, b.mouth, t), ear: lerp(a.ear, b.ear, t),
});
export const dogSit = (t: number): Dog => ({ chest: [7, -27], rump: [-8, -10], feet: [[10, -1.6], [13, -2], [3, -1.6], [6, -2]], head: Math.sin(t * .9) * .05, tail: Math.sin(t * 9) * .25 - .1, mouth: 0, ear: 0 });
export function dogWalk(p: number): Dog {
  const foot = (x: number, a: number): Point => [x + Math.cos(a) * 7, -1.8 - Math.max(Math.sin(a), 0) * 4.5];
  return { chest: [12, -26 - Math.abs(Math.sin(p)) * .8], rump: [-13, -25 - Math.abs(Math.cos(p)) * .8], feet: [foot(11, p), foot(14, p + Math.PI), foot(-14, p + Math.PI * 1.1), foot(-11, p + .1 * Math.PI)], head: Math.sin(p * 2) * .04, tail: .8 + Math.sin(p) * .25, mouth: .5, ear: Math.sin(p * 2) * .12 };
}
export function dogRun(p: number): Dog {
  // A gallop: gathered, then stretched out.
  const s = Math.sin(p), foot = (x: number, a: number, reach: number): Point => [x + Math.cos(a) * reach, -3 - Math.max(Math.sin(a), 0) * 11];
  return { chest: [14 + s * 1.5, -28 - Math.sin(p + .6) * 3], rump: [-13 - s * 1.5, -27 + Math.sin(p + .6) * 3], feet: [foot(14, p, 17), foot(17, p + .7, 17), foot(-13, p + 2.7, 17), foot(-10, p + 3.4, 17)], head: -.1 + Math.sin(p) * .08, tail: 1.05 + s * .25, mouth: 1, ear: .5 + Math.sin(p + 1) * .5 };
}
export function hagen(c: Ctx, dog: Dog, { dark = false, bandana = "#d9262f", time = 0 } = {}) {
  const coat = dark ? "#8a5a43" : "#59351f", deep = dark ? "#684030" : "#41261a", lit = dark ? "#a87559" : "#754b36";
  const [cx, cy] = dog.chest, [rx, ry] = dog.rump, seated = clamp((ry - cy - 4) / 12);
  c.save();
  c.lineCap = c.lineJoin = "round";
  const front = ([x, y]: Point, back: boolean) => {
    const s: Point = [cx - 1 + (back ? 2 : 0), cy + 5], e = joint(s, [x, y], 11, 11.4, 1), color = back ? deep : coat;
    line(c, color, 5.4, [s, e]); line(c, color, 4.4, [e, [x, y - .4]]); line(c, color, 4, [[x, y], [x + 2.6, y]]);
  };
  const hind = ([x, y]: Point, back: boolean) => {
    const s: Point = [rx + (back ? 2.4 : 0), ry + 2], color = back ? deep : coat, hock: Point = [x - 4 + seated * 1, y - 7.5 + seated * 5.6];
    const stifle = joint(s, hock, 11, 10.6, -1);
    if (seated < .55) { line(c, color, 8, [s, stifle]); line(c, color, 5, [stifle, hock]); line(c, color, 4, [hock, [x, y]]); }
    line(c, color, 4, [[x - 2 - seated * 5, y], [x + 2.6, y]]);
  };
  // Tail: a thick otter tail.
  const root: Point = [rx - 7 + seated * 1, ry - 2 + seated * 7], a = Math.PI - dog.tail * 1;
  c.strokeStyle = coat; c.lineWidth = 4.6; c.beginPath(); c.moveTo(...root); c.quadraticCurveTo(root[0] - 7, root[1] + 2 - dog.tail * 2, root[0] + Math.cos(a) * 17, root[1] - Math.sin(a) * 17); c.stroke();
  front(dog.feet[1], true); hind(dog.feet[3], true);
  // Body: deep chest, tucked waist.
  const ang = Math.atan2(cy - ry, cx - rx), nx = Math.sin(ang), ny = -Math.cos(ang);
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(rx + nx * 8, ry + ny * 8);
  c.quadraticCurveTo((rx + cx) / 2 + nx * 7.6, (ry + cy) / 2 + ny * 7.6, cx + nx * 8.6, cy + ny * 8.6);
  c.arc(cx, cy, 9, ang - Math.PI / 2, ang + Math.PI / 2);
  c.quadraticCurveTo((rx + cx) / 2 - nx * 6.4, (ry + cy) / 2 - ny * 6.4, rx - nx * 7.6, ry - ny * 7.6);
  c.arc(rx, ry, 8.1, ang + Math.PI / 2, ang + Math.PI * 1.5);
  c.fill();
  if (seated > .4) { c.globalAlpha *= clamp((seated - .4) * 4); disc(c, lit, rx + 2, ry + 1.6, 8.4, 7.6); c.globalAlpha /= clamp((seated - .4) * 4) || 1; }
  hind(dog.feet[2], false); front(dog.feet[0], false);
  // Neck and head.
  const neck: Point = [cx + 5 - seated * 1, cy - 11 - seated * 3];
  line(c, coat, 12.5, [[cx + 1, cy - 2], neck]);
  shape(c, bandana, [[cx - 6.4, cy - 7.6], [cx - 3, cy - 11], [cx + 10, cy - 5.6], [cx + 9, cy - 1.4], [cx + 5, cy + 7]]);
  for (const [x, y] of [[-1, -7], [3.4, -5], [7, -3.4], [3.8, -.4], [5.6, 2.6]]) disc(c, "#ffffff", cx + x, cy + y, .75);
  turned(c, neck[0], neck[1], dog.head, () => {
    c.scale(1.12, 1.12);
    c.translate(1, -5);
    disc(c, coat, 0, 0, 8.4, 7.8);
    c.fillStyle = coat; c.beginPath(); c.moveTo(3, -4.4); c.quadraticCurveTo(8, -3.4, 14.4, -2.6); c.quadraticCurveTo(16.6, 1, 14.4, 3.8); c.quadraticCurveTo(9, 6.6, 2, 6); c.fill();
    if (dog.mouth > .1) { c.fillStyle = "#5c1f22"; c.beginPath(); c.moveTo(6, 4.4); c.lineTo(13.6, 3.4); c.lineTo(11, 4.6 + dog.mouth * 3.4); c.closePath(); c.fill(); box(c, "#ee8a9b", 8.4, 4, 3.4, 1.4 + dog.mouth * 4.6, [0, 0, 1.7, 1.7]); }
    else line(c, deep, .9, [[7, 4.4], [13, 3.4]]);
    disc(c, lit, 11, .4, 3.4, 2.2); disc(c, "#2a1712", 14.6, -1.4, 2, 1.7); disc(c, "#8a5a4c", 14.9, -2, .8, .5);
    if (time % 5.1 > .12) { disc(c, "#d79f4d", 4.6, -1.8, 1.7); disc(c, "#1c100b", 4.9, -1.8, 1.05); disc(c, "#ffffff", 5.3, -2.3, .4); } else line(c, deep, 1, [[3.2, -1.6], [6, -1.6]]);
    turned(c, -2.4, -4.6, -dog.ear * .9, () => { c.fillStyle = deep; c.beginPath(); c.moveTo(2.8, -1.6); c.quadraticCurveTo(-5, -3, -6, 5); c.quadraticCurveTo(-5.6, 11.6, -2, 11.4); c.quadraticCurveTo(2.6, 8, 2.8, -1.6); c.fill(); });
  });
  c.restore();
}
