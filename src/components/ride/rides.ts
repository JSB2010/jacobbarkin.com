// What Hagen and I ride. Everything faces right around x = 0, with the ground at y = 0.
import * as cast from "./cast";
import { box, disc, line, ring, shape, words, type Ctx, type Point } from "./draw";

type Hole = [x: number, y: number, w: number, h: number, r?: number];
/** A body with real openings, so whoever is inside only shows through the glass and the door. */
function shell(c: Ctx, outline: Path2D, holes: Hole[], paint: () => void, inside: () => void, lining: string) {
  c.save();
  c.beginPath();
  for (const [x, y, w, h, r = 0] of holes) c.roundRect(x, y, w, h, r);
  c.clip();
  c.fillStyle = lining;
  c.fill(outline);
  inside();
  c.restore();
  c.save();
  const cut = new Path2D();
  cut.addPath(outline);
  for (const [x, y, w, h, r = 0] of holes) {
    const hole = new Path2D();
    hole.roundRect(x, y, w, h, r);
    cut.addPath(hole);
  }
  c.clip(cut, "evenodd");
  paint();
  c.restore();
}
const shine = (c: Ctx, panes: Hole[]) => {
  for (const [x, y, w, h] of panes) shape(c, "#ffffff1c", [[x + w * .12, y + h], [x + w * .43, y], [x + w * .64, y], [x + w * .32, y + h]]);
};
const spokes = (c: Ctx, color: string, width: number, x: number, y: number, r: number, turn: number, count = 3) => {
  for (let i = 0; i < count; i++) {
    const a = turn + i * Math.PI / count, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    line(c, color, width, [[x - dx, y - dy], [x + dx, y + dy]]);
  }
};

interface Look {
  doors?: number; // 0 closed, 1 open. On the jet it's the stairs.
  wheel?: number;
  dark?: boolean;
  left?: boolean; // Facing left, so anything written on it has to be turned back.
}

// RTD's light rail livery: blue, two warm stripes and a pair of peaks.
export function train(c: Ctx, { doors = 0, wheel = 0, dark = false }: Look, inside: () => void) {
  const white = dark ? "#cdd6e6" : "#fbf9f3", glass = dark ? "#ffd48a" : "#2a3b49", ink = "#18242f";
  for (const side of [-1, 1]) {
    box(c, "#1a232d", side > 0 ? 8 : -206, -19, 198, 12);
    for (const x of [48, 72, 152, 176]) {
      disc(c, "#2c3843", side * x, -9, 9);
      spokes(c, "#93a1ae", 1.6, side * x, -9, 6, wheel, 1);
    }
    box(c, dark ? "#9fabc0" : "#dcdcd6", side > 0 ? 34 : -154, -127, 120, 12, 4);
  }
  const body = new Path2D();
  body.moveTo(-190, -117); body.lineTo(190, -117); body.quadraticCurveTo(206, -117, 209, -102); body.lineTo(217, -62); body.lineTo(217, -26); body.lineTo(206, -17);
  body.lineTo(-206, -17); body.lineTo(-217, -26); body.lineTo(-217, -62); body.lineTo(-209, -102); body.quadraticCurveTo(-206, -117, -190, -117);
  const panes: Hole[] = [74, 130, -124, -180].map((x): Hole => [x, -106, 50, 44, 5]);
  shell(c, body, [...panes, [22, -108, 46, 90, 2], [-68, -108, 46, 90, 2]], () => {
    box(c, white, -220, -120, 440, 110);
    box(c, "#1f5da6", -220, -56, 440, 11);
    box(c, "#e4482d", -220, -45, 440, 5);
    box(c, "#f2992e", -220, -40, 440, 5);
    for (const s of [-1, 1]) {
      line(c, "#f7a52d", 5, [[s * 126, -38], [s * 138, -54], [s * 150, -38]]);
      line(c, "#e4482d", 5, [[s * 142, -38], [s * 154, -54], [s * 166, -38]]);
      shape(c, ink, [[s * 186, -106], [s * 200, -106], [s * 209, -66], [s * 186, -66]]);
    }
  }, inside, glass);
  shine(c, panes);
  for (const x of [22, -68]) for (const s of [0, 1]) {
    const dx = x + s * 23 + (s ? 1 : -1) * doors * 20;
    c.save();
    c.beginPath(); c.rect(x - 1, -108, 48, 91); c.clip();
    box(c, white, dx, -108, 23, 90);
    box(c, ink, dx + 3, -102, 17, 58, 2);
    box(c, "#1f5da6", dx, -32, 23, 4);
    line(c, "#39434d", 1, [[dx + (s ? 0 : 23), -108], [dx + (s ? 0 : 23), -18]]);
    c.restore();
  }
  box(c, "#2a343f", -7, -112, 14, 92, 3);
  disc(c, "#fff2c4", 213, -34, 5);
  disc(c, "#e8412d", -213, -34, 5);
  line(c, "#25313c", 3, [[-70, -126], [-44, -134], [-66, -140], [-86, -140], [-46, -140]]);
}

// The boxy letters on the side of the coach, each in a space 20 wide and 25 tall.
const lettering: Point[][][] = [
  [[[2, 12], [18, 12], [18, 1], [2, 1], [2, 24], [20, 24], [20, 13]]], // B
  [[[1, 0], [1, 24], [19, 24], [19, 0]]], // U
  [[[20, 1], [1, 1], [1, 12.5], [19, 12.5], [19, 24], [0, 24]]], // S
  [[[-1, 1], [21, 1]], [[10, 1], [10, 25]]], // T
  [[[1, 1], [19, 1], [19, 24], [1, 24], [1, 12.5], [19, 12.5]]], // a
  [[[1, 25], [1, 1], [19, 1], [19, 25]]], // N
  [[[20, 1], [1, 1], [1, 24], [19, 24], [19, 13], [10, 13]]], // G
];
// Bustang, Colorado's own coach: black all over, with a purple stripe.
export function bus(c: Ctx, { doors = 0, wheel = 0, dark = false, left = false }: Look, inside: () => void) {
  const black = dark ? "#262833" : "#17181d", seam = dark ? "#3b3e4d" : "#2c2e36", purple = dark ? "#7a4bc0" : "#6431a3";
  const body = new Path2D();
  body.moveTo(-186, -128); body.lineTo(172, -128); body.quadraticCurveTo(192, -128, 196, -106); body.lineTo(204, -58); body.lineTo(204, -20); body.quadraticCurveTo(204, -13, 196, -13);
  body.lineTo(-190, -13); body.quadraticCurveTo(-198, -13, -198, -22); body.lineTo(-198, -114); body.quadraticCurveTo(-198, -128, -186, -128);
  const panes: Hole[] = [-182, -122, -62, -2, 58].map((x): Hole => [x, -118, 57, 40, 4]);
  shell(c, body, [...panes, [142, -112, 42, 94, 3]], () => {
    box(c, black, -200, -130, 410, 120);
    box(c, dark ? "#4a4d5e" : "#3d4049", -200, -130, 410, 4);
    for (const x of [-60, 0, 60, 136]) line(c, seam, 1, [[x, -44], [x, -13]]);
    line(c, seam, 1, [[-198, -43], [136, -43]]);
    // The stripe runs back from the name. It leans the same way as the letters.
    shape(c, purple, [[-200, -68], [left ? -96 : -90, -68], [left ? -90 : -96, -48], [-200, -48]]);
    for (let y = -38; y < -20; y += 4.5) line(c, dark ? "#8d94a6" : "#a7adb8", 2, [[-194, y], [-172, y]]);
    // The mustang by the front wheel, in the same few strokes as the real one.
    c.save();
    c.translate(0, 1.6);
    c.strokeStyle = purple;
    c.lineWidth = 3.6;
    c.lineCap = "butt";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(77.7, -32.2); c.lineTo(81.4, -25.6); c.lineTo(87.6, -38.7); c.quadraticCurveTo(82, -44.6, 76.9, -44.4); c.quadraticCurveTo(72, -44, 69.2, -40.4); c.lineTo(40.3, -14.9);
    c.moveTo(71.8, -25.9); c.lineTo(65.8, -20); c.quadraticCurveTo(62.4, -17.6, 52.2, -17.4);
    c.moveTo(73.5, -22.5); c.lineTo(79.4, -19.1); c.lineTo(75.2, -14.9);
    c.moveTo(51.4, -31.3); c.lineTo(40.3, -31.3); c.quadraticCurveTo(31.4, -31, 31, -17.4);
    c.moveTo(31, -32.2); c.quadraticCurveTo(25, -37, 22.1, -29.3); c.quadraticCurveTo(19, -22, 8.9, -25.4);
    c.stroke();
    c.restore();
    c.save();
    c.translate(20, -60.5);
    c.scale(left ? -1 : 1, 1);
    c.transform(1.02, 0, -.27, 1.02, 0, 0);
    lettering.forEach((letter, i) => letter.forEach(stroke => line(c, dark ? "#e3e8f4" : "#ffffff", 6.4, stroke.map(([x, y]): Point => [x + i * 29 - 97, y - 12.5]))));
    c.restore();
  }, inside, dark ? "#ffd48a" : "#46586a");
  shine(c, panes);
  c.save();
  c.beginPath(); c.rect(141, -113, 44, 96); c.clip();
  for (const s of [0, 1]) {
    const dx = 142 + s * 21 + (s ? 1 : -1) * doors * 19;
    box(c, black, dx, -112, 21, 94);
    box(c, dark ? "#50566b" : "#3a4552", dx + 2.4, -108, 16, 84, 2);
  }
  c.restore();
  shape(c, dark ? "#50566b" : "#3a4552", [[187, -118], [191, -112], [200, -62], [188, -62]]);
  // Two axles at the back, one at the front.
  for (const x of [-148, -106, 116]) {
    c.fillStyle = "#0c0d10";
    c.beginPath(); c.arc(x, -17, 21, Math.PI, 0); c.fill();
    disc(c, "#232d37", x, -17, 17);
    disc(c, "#b9c2cb", x, -17, 8.5);
    spokes(c, "#5e6a76", 1.8, x, -17, 7, wheel);
  }
  disc(c, "#fff2c4", 200, -32, 5);
  box(c, "#e8412d", -199, -48, 5, 14, 2);
}

const pedal = (turn: number, phase: number): Point => [1 + Math.cos(turn + phase) * 8.5, -17 + Math.sin(turn + phase) * 8.5];
export const ridePose = (turn: number): cast.Pose => {
  const a = pedal(turn, 0), b = pedal(turn, Math.PI);
  return { hip: [-12, -57], lean: .3, tilt: -.1, near: [a[0] - 1, a[1] - 3, .1], far: [b[0] - 1, b[1] - 3, .1], handN: [23, 11], handF: [15, 13] };
};
/** My e-bike, with the basket on the back. */
export function bike(c: Ctx, { wheel = 0, turn = 0, dark = false, color = "" }) {
  const frame = color || (dark ? "#7288a0" : "#4b5a68"), tire = "#1b2027", metal = dark ? "#8b99ae" : "#2a3139";
  c.lineCap = c.lineJoin = "round";
  for (const x of [-32, 34]) {
    ring(c, tire, 4.4, x, -17, 15);
    spokes(c, "#8a96a2", .6, x, -17, 13, wheel, 5);
    disc(c, metal, x, -17, 2.6);
    ring(c, frame, 2.2, x, -17, 19.4, Math.PI * (x < 0 ? .95 : 1.12), Math.PI * (x < 0 ? 1.72 : 1.8));
  }
  if (!color) {
    for (const y of [-58, -52, -46]) line(c, metal, 1.5, [[-49, y], [-21, y]]);
    for (let x = -49; x <= -21; x += 5.6) line(c, metal, 1.2, [[x, -60], [x + (x < -35 ? 1.4 : -1.4), -40]]);
    line(c, metal, 2.2, [[-50, -60], [-20, -60]]);
    line(c, metal, 2.2, [[-48, -40], [-20, -40]]);
    line(c, metal, 1.8, [[-32, -17], [-40, -40]]);
  }
  line(c, metal, 2.2, [pedal(turn, Math.PI), [1, -17]]);
  line(c, frame, 4, [[-32, -17], [1, -17], [-11, -46]]);
  line(c, frame, 2.6, [[-32, -17], [-9, -40]]);
  c.strokeStyle = frame;
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(1, -18); c.quadraticCurveTo(8, -26, 23, -52); c.stroke();
  line(c, frame, 4, [[34, -17], [22, -56], [19, -66]]);
  line(c, metal, 2.6, [[19, -66], [13, -70]]);
  line(c, metal, 3.4, [[13, -70], [8, -69]]);
  line(c, metal, 3, [[-11, -46], [-12.4, -52]]);
  line(c, tire, 5, [[-19, -53.6], [-7, -53]]);
  disc(c, metal, 1, -17, 5);
  disc(c, "#fff2c4", 26, -58, 2.4);
}
/** The near pedal goes on top of my shoe. */
export function crank(c: Ctx, turn: number) {
  const [x, y] = pedal(turn, 0);
  line(c, "#2a3139", 2.4, [[1, -17], [x, y]]);
  line(c, "#2a3139", 2.6, [[x - 3.4, y], [x + 3.4, y]]);
}

/** One chair, hung from the cable at y = -176. Its seat is at y = -34. */
export function chair(c: Ctx, dark: boolean, riders: () => void) {
  const steel = dark ? "#8ea6cf" : "#43566a";
  c.lineCap = c.lineJoin = "round";
  line(c, steel, 4, [[-34, -36], [-37, -76], [0, -112], [0, -176]]);
  box(c, steel, -8, -180, 16, 8, 3);
  riders();
  line(c, dark ? "#ffb35c" : "#e4572e", 6, [[-36, -64], [-34, -31], [40, -31]]);
  line(c, steel, 3, [[-35, -50], [46, -47], [48, -26]]);
}

/** A rack with someone else's bike in it. Mine takes the spot at the near end. */
export function rack(c: Ctx, dark: boolean) {
  c.save();
  c.translate(66, -7);
  c.scale(.78, .78);
  bike(c, { dark, color: dark ? "#2f7f86" : "#1c9aa0" });
  c.restore();
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = 3.4;
  c.strokeStyle = dark ? "#8b99ae" : "#7d8b98";
  for (let x = -26; x < 100; x += 34) {
    c.beginPath(); c.moveTo(x - 7, -1); c.lineTo(x - 7, -24); c.arc(x, -24, 7, Math.PI, 0); c.lineTo(x + 7, -1); c.stroke();
  }
}

export function busStop(c: Ctx, dark: boolean) {
  const purple = dark ? "#7a4bc0" : "#6431a3";
  line(c, dark ? "#7d8db0" : "#52616f", 4, [[0, 0], [0, -118]]);
  box(c, purple, -17, -142, 34, 34, 7);
  box(c, "#ffffff", -10, -135, 20, 15, 3);
  box(c, purple, -7.6, -132, 15.2, 6, 1);
  for (const x of [-5.4, 5.4]) disc(c, "#ffffff", x, -118.6, 2.4);
}

/** A lift station. The cable runs at y = -176, and `out` is the side its big wheel is on. */
export function station(c: Ctx, { name, out, dark, font }: { name: string; out: number; dark: boolean; font: string }, layer: "back" | "front") {
  const deep = dark ? "#33436f" : "#2b3a4a", snow = dark ? "#c3d2ee" : "#ffffff";
  c.lineCap = c.lineJoin = "round";
  if (layer === "back") {
    for (const x of [-46, 40]) {
      shape(c, dark ? "#7f94bf" : "#5a6d80", [[x - 7, 6], [x - 4, -178], [x + 4, -178], [x + 7, 6]]);
      box(c, deep, x - 12, -8, 24, 14, 2);
    }
    const x = out * -86;
    box(c, dark ? "#5a4452" : "#8c5b38", x - 25, -62, 50, 66);
    for (let y = -50; y < 0; y += 11) box(c, dark ? "#453347" : "#6b4328", x - 25, y, 50, 2);
    box(c, dark ? "#ffcf7d" : "#cfeefa", x - 16, -48, 32, 20, 2);
    line(c, snow, 9, [[x - 31, -62], [x, -76], [x + 31, -62]]);
    disc(c, deep, out * 46, -170, 44, 8);
    disc(c, dark ? "#e2a83a" : "#f2b632", out * 46, -172, 44, 8);
    disc(c, deep, out * 46, -172, 9, 2.4);
    return;
  }
  const hull = new Path2D();
  hull.moveTo(-104, -178); hull.quadraticCurveTo(-112, -214, -76, -216); hull.lineTo(76, -216); hull.quadraticCurveTo(112, -214, 104, -178); hull.closePath();
  c.fillStyle = dark ? "#b93c33" : "#dd4a35";
  c.fill(hull);
  c.save(); c.clip(hull); box(c, deep, -120, -186, 240, 12); c.restore();
  c.strokeStyle = snow;
  c.lineWidth = 8;
  c.beginPath(); c.moveTo(-90, -214); c.quadraticCurveTo(-84, -220, -70, -220); c.lineTo(72, -220); c.quadraticCurveTo(84, -220, 90, -214); c.stroke();
  words(c, "#ffffff", font, 15, name, 0, -199.5);
}

/** Skis and poles stood in the snow until they're wanted. */
export function skis(c: Ctx, dark: boolean) {
  c.lineCap = c.lineJoin = "round";
  for (const [x, a] of [[-14, -.1], [15, .12]]) {
    line(c, dark ? "#8794a3" : "#a9b6c1", 1.8, [[x, 0], [x + a * 60, -50]]);
    line(c, "#c23a33", 3.4, [[x + a * 52, -44], [x + a * 60, -50]]);
  }
  for (const [x, a, color] of [[-4, -.05, "#a82c22"], [4, .06, "#e4482d"]] as const) {
    c.strokeStyle = color;
    c.lineWidth = 4.4;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + a * 74, -74); c.quadraticCurveTo(x + a * 80, -81, x + a * 80 + 4, -83); c.stroke();
    box(c, "#22262e", x + a * 34 - 3, -40, 6, 11, 2);
  }
  c.fillStyle = dark ? "#c3d2ee" : "#ffffff";
  c.beginPath(); c.ellipse(0, 1, 27, 9, 0, Math.PI, 0); c.fill();
}

/** A Southwest 737, with the stairs that fold out from under its front door. */
export function jet(c: Ctx, { doors = 0, gear = 1, dark = false, left = false, time = 0, font = "sans-serif" }: Look & { gear?: number; time?: number; font?: string }, inside: () => void) {
  const blue = dark ? "#2f46a6" : "#304cb2", red = dark ? "#c02334" : "#d5202f", yellow = dark ? "#e2a52c" : "#fdb827", silver = dark ? "#b9c4da" : "#e6e9ee";
  const metal = dark ? "#8b99b5" : "#a9b6c1", ink = "#141d33";
  c.lineCap = c.lineJoin = "round";
  if (gear > .02) for (const [x, r] of [[222, 8], [-34, 10], [-14, 10]]) {
    const y = -46 + (46 - r) * gear;
    line(c, metal, 5, [[x, -50], [x, y]]);
    disc(c, "#232d37", x, y, r);
    disc(c, "#a9b4bf", x, y, r * .42);
  }
  shape(c, dark ? "#8492b0" : "#bcc6cf", [[36, -66], [-12, -66], [-66, -92], [-58, -92]]); // The far wing.
  // Yellow, red and blue sweep up from the belly and on up the tail, with silver between them.
  const stripes = () => {
    for (const [color, belly, top, fin] of [[silver, -62, -146, -236], [yellow, -67, -151, -241], [silver, -114, -206, -279], [red, -118, -210, -283], [silver, -172, -258, -329], [blue, -177, -263, -334]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(belly, -40); c.quadraticCurveTo(belly - 62, -66, top, -133); c.lineTo(fin, -230); c.lineTo(-400, -230); c.lineTo(-400, -40);
      c.fill();
    }
  };
  const fin = new Path2D();
  fin.moveTo(-128, -129); fin.quadraticCurveTo(-196, -134, -218, -158); fin.lineTo(-262, -222); fin.quadraticCurveTo(-266, -226, -272, -226); fin.lineTo(-300, -226); fin.lineTo(-284, -118); fin.lineTo(-200, -116);
  c.save();
  c.clip(fin);
  stripes();
  c.restore();
  const body = new Path2D();
  body.moveTo(-312, -110); body.quadraticCurveTo(-240, -133, -170, -133); body.lineTo(206, -133); body.quadraticCurveTo(240, -132, 260, -112); body.quadraticCurveTo(288, -98, 288, -84);
  body.quadraticCurveTo(286, -62, 236, -52); body.quadraticCurveTo(214, -47, 190, -47); body.lineTo(-90, -47); body.quadraticCurveTo(-190, -52, -312, -104); body.closePath();
  const panes = Array.from({ length: 10 }, (_, i): Hole => [129 - i * 34, -122, 22, 27, 8]);
  shell(c, body, [...panes, [196, -124, 34, 70, 6]], () => {
    box(c, blue, -320, -140, 620, 100);
    c.fillStyle = dark ? "#27398a" : "#273f9c";
    c.beginPath(); c.moveTo(-320, -60); c.bezierCurveTo(-170, -54, 60, -56, 300, -60); c.lineTo(300, -40); c.lineTo(-320, -40); c.fill();
    stripes();
    c.save();
    c.translate(121, -76);
    c.scale(left ? -1 : 1, 1);
    words(c, dark ? "#e3e8f4" : "#ffffff", font, 28, "Southwest", 0, 0);
    c.restore();
  }, inside, dark ? "#ffd48a" : "#26394a");
  shape(c, ink, [[238, -122], [250, -119], [252, -106], [238, -107]]);
  shape(c, ink, [[254, -115], [264, -106], [268, -101], [255, -104]]);
  // The door swings out of the way as the stairs unfold.
  if (doors < .98) {
    c.save();
    c.globalAlpha *= 1 - doors;
    box(c, blue, 196, -124, 34, 70, 6);
    box(c, ink, 206, -116, 14, 16, 5);
    c.restore();
  }
  for (const x of [195, 231]) line(c, silver, 1.6, [[x, -124], [x, -54]]);
  if (doors > .02) {
    const foot: Point = [198 - 88 * doors, -54 + 54 * doors];
    line(c, metal, 5, [[214, -54], foot]);
    for (let i = 0; i < 7; i++) {
      const q = (i + .5) / 7, x = 214 + (foot[0] - 214) * q, y = -54 + (foot[1] + 54) * q;
      line(c, dark ? "#cfd8ea" : "#eef2f5", 3, [[x - 6, y], [x + 7, y]]);
    }
    line(c, metal, 2, [[206, -54 - 26 * doors], [foot[0] - 4, foot[1] - 26 * doors]]);
  }
  shape(c, dark ? "#aab7d0" : "#c8d2da", [[-226, -108], [-262, -110], [-318, -94], [-300, -92], [-252, -98]]);
  // The engine, then the near wing with its painted tip.
  c.fillStyle = dark ? "#3a52b8" : "#3f5cc4";
  c.beginPath(); c.moveTo(16, -60); c.lineTo(76, -61); c.quadraticCurveTo(90, -58, 90, -42); c.quadraticCurveTo(90, -25, 74, -22); c.lineTo(26, -23); c.quadraticCurveTo(12, -26, 8, -40); c.fill();
  shape(c, metal, [[14, -52], [-6, -46], [-6, -37], [12, -30]]);
  c.beginPath(); c.moveTo(76, -61); c.quadraticCurveTo(92, -58, 92, -42); c.quadraticCurveTo(92, -25, 76, -22); c.quadraticCurveTo(82, -42, 76, -61); c.fill();
  shape(c, dark ? "#b7c3da" : "#c3ced7", [[78, -60], [-34, -59], [-128, -40], [-142, -44], [-112, -52], [14, -68], [40, -66]]);
  shape(c, red, [[-126, -40], [-160, -86], [-168, -86], [-144, -42]]);
  shape(c, yellow, [[-126, -40], [-160, -86], [-164, -86], [-134, -41]]);
  if (time % 1.3 < .12) disc(c, "#ff5a45", -20, -136, 3);
  disc(c, "#fff2c4", 272, -78, 3);
}
