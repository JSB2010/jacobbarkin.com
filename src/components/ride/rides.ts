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
  font?: string; // Without one, it's too small to read and nothing is written on it.
}
/** Lettering that leans like the real thing, and still reads forwards on a ride facing left. */
const written = (c: Ctx, x: number, y: number, left: boolean, slant: number, paint: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(left ? -1 : 1, 1);
  c.transform(1, 0, -slant, 1, 0, 0);
  paint();
  c.restore();
};
/** A ring of wheel nuts, which shows that a dark wheel is turning. */
const nuts = (c: Ctx, color: string, x: number, y: number, r: number, turn: number, size: number) => {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = turn + i * Math.PI / 4, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
    c.moveTo(nx + size, ny);
    c.arc(nx, ny, size, 0, 7);
  }
  c.fill();
};

// One of RTD's light rail cars, a Siemens SD-160: white, with stripes that step down to the headlights.
export function train(c: Ctx, { doors = 0, wheel = 0, dark = false, left = false, font }: Look, inside: () => void) {
  const white = dark ? "#cfd8e8" : "#fbfaf7", shade = dark ? "#a7b4cc" : "#d5d9da", glass = dark ? "#ffd48a" : "#33424e", ink = "#141b22", pane = dark ? "#e8b76c" : "#1b252e";
  const steel = dark ? "#66758c" : "#4d5963", arm = dark ? "#8796b4" : "#2b363f";
  // Three sets of wheels, with one under the joint, and the equipment hung between them.
  for (const x of [-79, 79]) {
    box(c, "#20282f", x - 42, -19, 84, 11, 2);
    for (const dx of [-30, -4, 22]) box(c, "#323c45", x + dx, -18, 18, 8, 1);
  }
  for (const x of [-158, 0, 158]) {
    for (const dx of [-17, 17]) {
      disc(c, "#2a333b", x + dx, -9, 9);
      disc(c, "#7f8d99", x + dx, -9, 5.6);
      disc(c, "#2a333b", x + dx, -9, 4.2);
      spokes(c, "#9fabb6", 1.4, x + dx, -9, 4.4, wheel, 2);
    }
    box(c, "#12181d", x - 28, -14, 56, 5, 2);
    box(c, "#46525d", x - 6, -18, 12, 8, 1.5);
  }
  for (const side of [-1, 1]) {
    box(c, "#1a2127", side > 0 ? 208 : -222, -29, 14, 7, 2); // The coupler.
    // Air conditioning, under a long white cover.
    shape(c, shade, [[side * 36, -119], [side * 48, -131], [side * 128, -131], [side * 146, -119]]);
    shape(c, white, [[side * 48, -131], [side * 50, -133], [side * 126, -133], [side * 128, -131]]);
    for (let i = 0; i < 5; i++) line(c, steel, 1, [[side * (60 + i * 5), -128], [side * (60 + i * 5), -122]]);
  }
  // The pantograph, up against the wire.
  c.lineCap = c.lineJoin = "round";
  line(c, steel, 3, [[-30, -121], [-6, -121]]);
  line(c, arm, 2.8, [[-10, -122], [-36, -134], [-12, -146]]);
  line(c, arm, 1.2, [[-16, -122], [-34, -131]]);
  line(c, arm, 2.6, [[-29, -144], [-26, -147], [2, -147], [5, -144]]);

  const body = new Path2D();
  body.moveTo(0, -120);
  for (const s of [1, -1]) {
    const edge: Point[] = [[198, -120], [207, -117], [209, -108], [215, -66], [216, -33], [203, -17], [193, -17], [187, -24], [129, -24], [123, -17], [0, -17]];
    (s > 0 ? edge : edge.reverse()).forEach(([x, y]) => body.lineTo(s * x, y));
  }
  body.closePath();
  const panes: Hole[] = [74, 118, -114, -158].map((x): Hole => [x, -108, 40, 45, 4]);
  shell(c, body, [...panes, [22, -108, 46, 90, 2], [-68, -108, 46, 90, 2]], () => {
    box(c, white, -220, -122, 440, 108);
    box(c, shade, -220, -122, 440, 5);
    box(c, dark ? "#0b173022" : "#24405a12", -220, -27, 440, 12);
    // Amber, orange and red run under the windows, then drop to meet the lights at each end.
    [dark ? "#e6a43a" : "#f6ae2d", dark ? "#d9652c" : "#ee6b26", dark ? "#b03230" : "#c93431"].forEach((color, i) => {
      const y = i * 5.2, top: Point[] = [[-220, -41], [-163, -41], [-146, -60], [146, -60], [163, -41], [220, -41]];
      shape(c, color, [...top.map(([x, up]): Point => [x, up + y]), ...top.toReversed().map(([x, up]): Point => [x, up + y + 5.4])]);
    });
    for (const [x, y, w, h] of panes) box(c, ink, x - 2, y - 2, w + 4, h + 4, 5); // Black rubber round the glass.
    for (const s of [-1, 1]) {
      box(c, ink, s > 0 ? 187 : -204, -109, 17, 45, 4);
      box(c, dark ? "#7d6a4d" : "#3c4b57", s > 0 ? 189 : -202, -107, 13, 41, 3);
      // The narrow door behind the driver.
      line(c, shade, 1.2, [[s * 163, -112], [s * 163, -19]]);
      line(c, shade, 1.2, [[s * 184, -112], [s * 184, -19]]);
      for (const x of [165, 175]) box(c, pane, s > 0 ? x : -x - 7, -108, 7, 82, 1.5);
      shape(c, ink, [[s * 206, -110], [s * 212, -106], [s * 216, -64], [s * 209, -64]]); // The windshield, from the side.
      line(c, "#ffb02e", 2.4, [[s * 208, -117], [s * 210, -111]]); // Where it's going, in lights.
    }
    if (font) {
      written(c, 116, -36, left, .2, () => words(c, dark ? "#26334d" : "#1d2730", font, 9.5, "TheRide", 0, 0));
      for (const x of [195, -195]) written(c, x, -53, left, 0, () => words(c, dark ? "#b03230" : "#c93431", font, 6.6, "RTD", 0, 0));
    }
  }, inside, glass);
  for (const [x, y, w] of panes) line(c, dark ? "#7a5a2c" : "#141b22", 1.4, [[x, y + 11], [x + w, y + 11]]); // The part that tips open.
  shine(c, panes);
  for (const x of [22, -68]) for (const s of [0, 1]) {
    const dx = x + s * 23 + (s ? 1 : -1) * doors * 20;
    c.save();
    c.beginPath(); c.rect(x - 1, -108, 48, 91); c.clip();
    box(c, white, dx, -108, 23, 90);
    for (const px of [2, 12.4]) box(c, pane, dx + px, -105, 8.6, 80, 1.5);
    line(c, "#39434d", 1, [[dx + (s ? 0 : 23), -108], [dx + (s ? 0 : 23), -18]]);
    c.restore();
  }
  // The joint in the middle, and its rubber folds.
  box(c, "#232c34", -9, -118, 18, 98, 2);
  for (const x of [-5.4, -1.8, 1.8, 5.4]) line(c, "#3f4b56", 1.2, [[x, -116], [x, -22]]);
  for (const s of [-1, 1]) {
    disc(c, s > 0 ? "#fff2c4" : "#e8412d", s * 214, -36, 3, 4.6);
    line(c, steel, 1.6, [[s * 206, -100], [s * 218, -99]]);
    box(c, ink, s > 0 ? 216 : -220, -101, 4, 13, 1.5);
  }
  // The round headlight up on the roof.
  disc(c, steel, 199, -126, 6.4);
  disc(c, "#fff2c4", 201, -126, 4, 4.8);
}

// The A Line's Silverliner V. One long stainless steel body, quarter-point
// doors and a blue belt with thin red and gold stripes below it.
export function commuter(c: Ctx, { doors = 0, wheel = 0, dark = false, left = false, font }: Look, inside: () => void) {
  const silver = dark ? "#9dabc3" : "#d2d7db", bright = dark ? "#cbd8ec" : "#f4f6f6";
  const shadow = dark ? "#606d87" : "#878f98", ink = "#182331", blue = dark ? "#164999" : "#1655af";
  const glass = dark ? "#ffcd78" : "#243a50";
  box(c, ink, -130, -23, 260, 16, 4);
  for (let x = -117; x < 120; x += 49) box(c, "#384353", x, -15, 42, 8, 1);
  for (const s of [-1, 1]) {
    const axle = s * 185;
    for (const x of [axle - 22, axle + 22]) {
      disc(c, ink, x, -10, 10);
      disc(c, shadow, x, -10, 6);
      spokes(c, ink, 2, x, -10, 5, wheel);
    }
    box(c, "#394653", axle - 34, -18, 68, 8, 2);
    box(c, ink, s * 243 - 10, -26, 20, 10, 1);
    // Roof equipment and intake louvers.
    const vent = s * 141;
    shape(c, silver, [[vent - 56, -118], [vent - 42, -135], [vent + 40, -135], [vent + 56, -118]]);
    for (let j = -6; j <= 6; j++) box(c, shadow, vent + 5 * j, -132, 2, 10);
  }
  line(c, ink, 3, [[-52, -119], [-13, -134], [-46, -147]]);
  line(c, ink, 2, [[-72, -143], [-67, -147], [-27, -147], [-22, -143]]);

  const body = new Path2D();
  body.roundRect(-246, -120, 492, 102, [13, 13, 3, 3]);
  const panes: Hole[] = [-200, -159, -63, -20, 23, 121, 162].map(x => [x, -101, 37, 43, 5]);
  shell(c, body, [...panes, [-114, -107, 44, 89, 2], [70, -107, 44, 89, 2]], () => {
    box(c, silver, -246, -120, 492, 102);
    box(c, bright, -246, -115, 492, 5);
    for (const y of [-34, -29, -24]) box(c, shadow, -246, y, 492, 1.3);
    box(c, blue, -236, -54, 472, 12);
    box(c, "#d43738", -236, -42, 472, 3);
    box(c, "#f8ba38", -236, -39, 472, 2);
    for (const [x, y, w, h] of panes) box(c, ink, x - 2, y - 2, w + 4, h + 4, 6);
    for (const s of [-1, 1]) {
      box(c, ink, s * 218 - 9, -101, 18, 43, 5);
      box(c, shadow, s * 241 - 6, -113, 12, 93, 3);
      box(c, ink, s * 242 - 5, -103, 10, 49, 2);
      disc(c, s > 0 ? "#fff8dc" : "#c82d3e", s * 243, -34, 3, 5);
      disc(c, s > 0 ? "#fff8dc" : "#c82d3e", s * 238, -113, 3);
    }
    if (font) {
      written(c, 0, -48, left, .15, () => words(c, "#ffffff", font, 11, "RTD", 0, 0));
      written(c, 218, -108, left, 0, () => words(c, ink, font, 8, "4028", 0, 0));
    }
  }, inside, glass);
  shine(c, panes);
  for (const x of [-92, 92]) {
    c.save();
    c.beginPath(); c.rect(x - 22, -107, 44, 89); c.clip();
    for (const side of [-1, 1]) {
      const leaf = x + side * (11 + doors * 21);
      box(c, shadow, leaf - 11, -107, 22, 89);
      box(c, silver, leaf - 10, -106, 20, 87);
      box(c, ink, leaf - 8, -101, 16, 43, 4);
      box(c, bright, leaf - 9, -53, 18, 2);
    }
    c.restore();
    box(c, ink, x - 15, -118, 30, 9, 3);
    box(c, "#ffbe46", x - 9, -115, 18, 2);
  }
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
// Bustang, Colorado's own coach: an MCI in gloss black, with a purple stripe.
export function bus(c: Ctx, { doors = 0, wheel = 0, dark = false, left = false, font }: Look, inside: () => void) {
  const black = dark ? "#22242f" : "#131419", seam = dark ? "#3d4152" : "#2d2f38", purple = dark ? "#7a4bc0" : "#5d2f9e", gloss = dark ? "#5a6079" : "#565b69";
  const chrome = dark ? "#8d94a6" : "#b4bac3", glass = dark ? "#ffd48a" : "#35424f", trim = dark ? "#e3e8f4" : "#ffffff";
  const body = new Path2D();
  body.moveTo(-186, -128); body.lineTo(160, -128); body.quadraticCurveTo(178, -128, 184, -114); body.lineTo(200, -66); body.quadraticCurveTo(205, -52, 205, -36); body.lineTo(204, -20); body.quadraticCurveTo(203, -13, 195, -13);
  body.lineTo(-184, -13); body.lineTo(-197, -20); body.lineTo(-199, -60); body.lineTo(-196, -118); body.quadraticCurveTo(-195, -128, -186, -128);
  // The side windows are one long sheet of glass.
  const panes: Hole[] = [-184, -120, -56, 8, 72].map((x): Hole => [x, -120, 62.6, 43, 1]);
  shell(c, body, [...panes, [142, -114, 39, 96, 3]], () => {
    box(c, black, -200, -130, 410, 120);
    box(c, gloss, -200, -130, 410, 3.4);
    box(c, "#08090c", -190, -122, 330, 47, 3);
    // Light along the shoulder and the sills, the way gloss paint catches it.
    line(c, seam, 2.4, [[-197, -74.4], [140, -74.4]]);
    box(c, "#ffffff0b", -200, -46, 410, 14);
    for (const x of [-60, 0, 58, 96]) line(c, seam, 1, [[x, -44], [x, -15]]);
    line(c, seam, 1.2, [[-198, -44.4], [140, -44.4]]);
    for (const x of [-46, -12]) box(c, gloss, x, -31, 5, 5, 1.4);
    line(c, chrome, 1.4, [[-84, -14.4], [94, -14.4]]);
    // The stripe runs back from the name. It leans the same way as the letters.
    shape(c, purple, [[-200, -68], [left ? -96 : -90, -68], [left ? -90 : -96, -51], [-200, -51]]);
    if (font) written(c, -144, -59.2, left, 0, () => words(c, trim, font, 6.3, "WiFi / Outlets / Bike Racks", 0, 0));
    for (let y = -39; y < -22; y += 3.4) {
      line(c, chrome, 1.8, [[-196, y], [-171, y]]);
      if (y < -25) line(c, chrome, 1.8, [[-82 + (y + 39) * .3, y], [-63, y]]);
    }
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
    written(c, 20, -60.5, left, .27, () => {
      c.scale(1.02, 1.02);
      lettering.forEach((letter, i) => letter.forEach(stroke => line(c, trim, 6.4, stroke.map(([x, y]): Point => [x + i * 29 - 97, y - 12.5]))));
    });
    for (const x of [-127, 0, 128]) box(c, "#f0a02e", x - 2.6, -47, 5.2, 2.6, 1);
    box(c, "#e8412d", -194, -126.4, 6, 2.6, 1);
  }, inside, glass);
  // Sky in the glass, fading down it.
  const sky = c.createLinearGradient(0, -120, 0, -78);
  sky.addColorStop(0, dark ? "#fff3d000" : "#bfe2f552");
  sky.addColorStop(1, "#bfe2f500");
  for (const [x, y, w, h] of panes) box(c, sky, x, y, w, h);
  shine(c, panes.filter((_, i) => i % 2 === 0));
  // One door, which folds forward against the windshield.
  const shut = 39 * (1 - doors * .86), hinge = 181 - shut, seen = dark ? "#c99a55" : "#2b3742";
  box(c, black, hinge, -114, shut, 96, 3);
  box(c, seen, hinge + shut * .1, -110, shut * .8, 56, 2);
  box(c, seen, hinge + shut * .1, -50, shut * .8, 28, 2);
  line(c, seam, 1.2, [[hinge, -113], [hinge, -19]]);
  // The windshield wraps round, and the mirror hangs out in front of it.
  shape(c, dark ? "#4c5470" : "#2f3c49", [[168, -124], [178, -121], [183, -112], [199, -64], [187, -64], [184, -112]]);
  line(c, dark ? "#7c86a6" : "#8fa6b8", 1.4, [[182, -108], [195, -68]]);
  c.lineCap = c.lineJoin = "round";
  line(c, "#0c0d11", 3, [[176, -124], [198, -122], [207, -112]]);
  box(c, dark ? "#303442" : "#1a1c22", 202, -112, 9, 25, 3);
  // Two axles at the back, one at the front.
  for (const x of [-148, -106, 116]) {
    c.fillStyle = "#07080a";
    c.beginPath(); c.arc(x, -17, 21, Math.PI, 0); c.fill();
    disc(c, "#1a1c20", x, -17, 17);
    disc(c, "#33373e", x, -17, 10.5);
    disc(c, "#1f2227", x, -17, 8.6);
    nuts(c, "#c9d0d8", x, -17, 6.2, wheel, 1.1);
    disc(c, "#7d8691", x, -17, 3);
  }
  shape(c, "#fff6d8", [[197, -41], [204.6, -39], [204.6, -31], [195, -32]]);
  box(c, "#e8412d", -199.6, -66, 4, 26, 1.6);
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

/** One of the six-seat chairs, hung from the cable at y = -176. Its seat is at y = -34. */
export function chair(c: Ctx, dark: boolean, riders: () => void) {
  const steel = dark ? "#8ea0c4" : "#76848f", pad = dark ? "#1b2033" : "#1c2025", seam = dark ? "#39415c" : "#3b4149";
  c.lineCap = c.lineJoin = "round";
  // The grip, the bent arm and the big rounded frame.
  box(c, dark ? "#5d6d90" : "#4a5661", -11, -182, 22, 9, 2.5);
  for (const x of [-6, 6]) disc(c, steel, x, -183, 3);
  c.strokeStyle = steel;
  c.lineWidth = 4.6;
  c.beginPath(); c.moveTo(0, -175); c.bezierCurveTo(1, -150, -18, -146, -17, -126); c.quadraticCurveTo(-16, -111, 4, -108); c.stroke();
  c.lineWidth = 3.8;
  c.beginPath(); c.roundRect(-41, -108, 92, 74, [15, 15, 6, 6]); c.stroke();
  box(c, pad, -38, -68, 86, 27, 4);
  for (let i = 1; i < 6; i++) line(c, seam, 1.1, [[-38 + i * 14.3, -66], [-38 + i * 14.3, -43]]);
  riders();
  box(c, pad, -41, -38, 92, 9, 3.5);
  box(c, seam, -39, -37.4, 88, 1.6, 1);
  // The bar comes down across our laps, with somewhere to rest your skis.
  line(c, steel, 2.6, [[-40, -74], [-33, -51], [54, -51], [50, -76]]);
  line(c, steel, 2.2, [[42, -51], [45, -16], [34, -14]]);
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

/** One end of the lift, after Colorado SuperChair at Breckenridge: walnut sides under a long curved skylight. The cable runs at y = -176, and `out` is the end with the big wheel. */
export function station(c: Ctx, { out, dark }: { out: number; dark: boolean }, layer: "back" | "front") {
  const tan = dark ? "#8c8494" : "#a3957a", shade = dark ? "#676279" : "#83775f", snow = dark ? "#c3d2ee" : "#ffffff", steel = dark ? "#8796b8" : "#b3bec6", deep = dark ? "#47557a" : "#75828c";
  c.lineCap = c.lineJoin = "round";
  if (layer === "back") {
    // The building stands on two square legs.
    for (const [x, w] of [[out * 14, 27], [out * -92, 19]]) {
      shape(c, tan, [[x - w / 2 - 3, 6], [x - w / 2, -180], [x + w / 2, -180], [x + w / 2 + 3, 6]]);
      shape(c, shade, [[x + w * .16, 6], [x + w * .16, -180], [x + w / 2, -180], [x + w / 2 + 3, 6]]);
      box(c, dark ? "#5b5f78" : "#b9b7ae", x - w / 2 - 6, -13, w + 12, 20, 2);
    }
    // The operator's hut.
    const x = out * -140;
    box(c, dark ? "#4c3a48" : "#6d4128", x - 27, -62, 54, 67);
    for (let y = -54; y < -20; y += 8) line(c, dark ? "#3b2c3b" : "#553019", 1.2, [[x - 27, y], [x + 27, y]]);
    box(c, tan, x - 27, -18, 54, 23);
    box(c, dark ? "#2c3550" : "#46504f", x - 21, -46, 19, 50, 1);
    for (const [wx, w] of [[-18, 13], [4, 18]]) box(c, dark ? "#ffcf7d" : "#cfe4ee", x + wx, -42, w, 15, 1.5);
    shape(c, shade, [[x - 34, -58], [x, -74], [x + 34, -58]]);
    line(c, snow, 7, [[x - 34, -62], [x, -77], [x + 34, -62]]);
    // The wheel that turns the chairs around, in its steel guard.
    const hub = out * 48;
    disc(c, deep, hub, -168, 52, 8.4);
    disc(c, steel, hub, -171, 52, 8.4);
    disc(c, deep, hub, -171.6, 45, 6);
    disc(c, steel, hub, -172, 39, 4.6);
    for (const dx of [-36, 36]) line(c, deep, 2.4, [[hub, -172], [hub + dx, -172]]);
    return;
  }
  c.translate(out * -22, 0);
  const hull = new Path2D();
  hull.moveTo(-104, -178); hull.lineTo(-119, -211); hull.quadraticCurveTo(-116, -233, -100, -243); hull.lineTo(100, -243); hull.quadraticCurveTo(116, -233, 119, -211); hull.lineTo(104, -178); hull.closePath();
  c.save();
  c.clip(hull);
  // Skylight on top, with a rib every few feet.
  const glass = c.createLinearGradient(0, -243, 0, -211);
  glass.addColorStop(0, dark ? "#f2c777" : "#7d97a8");
  glass.addColorStop(1, dark ? "#8b6b48" : "#25313b");
  box(c, glass, -120, -244, 240, 34);
  for (let x = -100; x <= 100; x += 20) {
    c.strokeStyle = tan;
    c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x * 1.06, -210); c.quadraticCurveTo(x * 1.05, -232, x * .97, -244); c.stroke();
  }
  // Walnut panels, with the grain running along them.
  box(c, dark ? "#5b3a3a" : "#8a4a2b", -120, -211, 240, 28);
  for (const [y, color] of [[-206, "#ffffff10"], [-201.5, "#00000024"], [-196, "#ffffff0d"], [-191.5, "#0000002b"], [-187, "#00000018"]] as const) line(c, color, 1.6, [[-120, y], [120, y]]);
  for (let x = -80; x <= 80; x += 40) line(c, tan, 1.5, [[x * 1.03, -211], [x * .98, -183]]);
  box(c, tan, -120, -213, 240, 4);
  box(c, tan, -120, -185, 240, 8);
  box(c, shade, -120, -180, 240, 3);
  line(c, tan, 9, [[-104, -178], [-119, -211], [-113, -232], [-98, -244]]);
  line(c, tan, 9, [[104, -178], [119, -211], [113, -232], [98, -244]]);
  c.restore();
  // Last night's snow, sliding off the glass.
  c.fillStyle = snow;
  c.beginPath(); c.moveTo(-108, -238); c.quadraticCurveTo(-104, -250, -88, -250); c.lineTo(88, -250); c.quadraticCurveTo(104, -250, 108, -238);
  for (const [x, y] of [[96, -240], [84, -233], [70, -241], [38, -240], [27, -230], [14, -241], [-20, -240], [-34, -235], [-46, -241], [-74, -240], [-86, -231], [-98, -240]]) c.lineTo(x, y);
  c.fill();
}

/** A lift tower, seen along the line: a steel tube in yellow padding, with rollers under a cable this far up. */
export function tower(c: Ctx, dark: boolean, tall: number) {
  const steel = dark ? "#7787ad" : "#8b98a3", deep = dark ? "#56658a" : "#66737e";
  c.lineCap = c.lineJoin = "round";
  shape(c, steel, [[-5.4, 4], [-4, -tall + 8], [4, -tall + 8], [5.4, 4]]);
  shape(c, deep, [[1.4, 4], [1, -tall + 8], [4, -tall + 8], [5.4, 4]]);
  box(c, dark ? "#b8862f" : "#f2b41f", -7.6, -24, 15.2, 29, 2);
  box(c, dark ? "#93691f" : "#cf9512", 2.4, -24, 5.2, 29, [0, 2, 2, 0]);
  // The work platform and the frame above it.
  line(c, steel, 2.6, [[-9, -tall + 8], [-15, -tall - 17], [15, -tall - 17], [9, -tall + 8]]);
  line(c, steel, 1.6, [[-12, -tall - 4], [12, -tall - 17]]);
  line(c, deep, 4.4, [[-24, -tall + 9], [24, -tall + 9]]);
  for (let i = 0; i < 6; i++) {
    disc(c, dark ? "#1d2540" : "#2a323a", -22 + i * 8.8, -tall + 5.4, 4);
    disc(c, steel, -22 + i * 8.8, -tall + 5.4, 1.6);
  }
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

/** A 737 MAX in Boeing's own colors, with the stairs that fold out from under its front door. */
export function jet(c: Ctx, { doors = 0, gear = 1, dark = false, left = false, time = 0, font }: Look & { gear?: number; time?: number }, inside: () => void) {
  const white = dark ? "#d3dcec" : "#fbfcfd", shade = dark ? "#a9b6ce" : "#d3dbe1", navy = dark ? "#143a56" : "#11405a", teal = dark ? "#2a86ae" : "#2497c2", pale = dark ? "#5aa9c9" : "#6cc4de";
  const metal = dark ? "#8b99b5" : "#a9b6c1", ink = "#141d28";
  c.lineCap = c.lineJoin = "round";
  if (gear > .02) for (const [x, r] of [[222, 8], [-36, 11], [-20, 11]]) {
    const y = -46 + (46 - r) * gear;
    line(c, metal, 5, [[x, -50], [x, y]]);
    line(c, metal, 2, [[x, -52], [x + 11, -50 + (y + 50) * .5]]);
    disc(c, "#1c2229", x, y, r);
    disc(c, "#a9b4bf", x, y, r * .5);
    disc(c, "#5e6a76", x, y, r * .2);
  }
  shape(c, dark ? "#8492b0" : "#bcc6cf", [[36, -66], [-12, -66], [-70, -84], [-88, -112], [-82, -112], [-62, -86]]); // The far wing.

  // A white stub leads into a teal fin with a big 8, for the 737-8.
  const fin = new Path2D();
  fin.moveTo(-150, -131); fin.quadraticCurveTo(-196, -135, -218, -153); fin.lineTo(-286, -233); fin.quadraticCurveTo(-289, -236, -294, -236); fin.lineTo(-317, -236); fin.lineTo(-296, -112); fin.lineTo(-200, -114);
  c.save();
  c.clip(fin);
  box(c, white, -330, -240, 190, 130);
  shape(c, teal, [[-206, -110], [-219, -138], [-291, -240], [-330, -240], [-330, -110]]);
  // Its pattern of small diamonds fades down the fin.
  for (let row = 0; row < 5; row++) for (let i = 0; i < 6; i++) {
    const x = -318 + i * 11 + row % 2 * 5.5, y = -230 + row * 9, d = 3.4 - row * .5;
    shape(c, pale, [[x, y - d], [x + d, y], [x, y + d], [x - d, y]]);
  }
  c.strokeStyle = white;
  c.lineWidth = 7.4;
  c.beginPath(); c.ellipse(-291, -205, 11.4, 13, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(-283, -173, 15, 17, 0, 0, 7); c.stroke();
  c.restore();

  const body = new Path2D();
  body.moveTo(-318, -110); body.quadraticCurveTo(-250, -133, -176, -133); body.lineTo(204, -133); body.quadraticCurveTo(236, -132, 256, -115); body.quadraticCurveTo(290, -101, 290, -86);
  body.quadraticCurveTo(288, -64, 236, -53); body.quadraticCurveTo(214, -47, 190, -47); body.lineTo(-90, -47); body.quadraticCurveTo(-190, -52, -318, -102); body.closePath();
  const paint = () => {
    box(c, white, -330, -140, 640, 100);
    box(c, dark ? "#ffffff10" : "#ffffff", -330, -133, 640, 9);
    // Navy along the belly. It dips behind the wing, then sweeps up into the fin.
    const wave = (color: string, drop: number) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(320, -96); c.quadraticCurveTo(262, -95, 204, -91); c.bezierCurveTo(100, -84, 50, -72, -36, -71 + drop * .3); c.bezierCurveTo(-120, -72 + drop, -176, -92 + drop, -226, -142 + drop * 1.7);
      c.lineTo(-340, -170); c.lineTo(-340, -30); c.lineTo(320, -30);
      c.fill();
    };
    wave(teal, 0);
    for (const drop of [3, 7, 11, 15]) { wave(white, drop); wave(drop > 8 ? navy : teal, drop + 1.5); }
    wave(navy, 21);
    box(c, "#00000018", -330, -55, 640, 12);
    // BOEING, with the ring and its orbit.
    if (font) {
      written(c, 146, -71, left, .2, () => {
        words(c, white, font, 16.5, "BOEING", 12, 0);
        ring(c, white, 1.7, -31, 0, 6.4);
        c.beginPath(); c.ellipse(-31, 0, 11.4, 3.2, -.75, .5, 5.6); c.stroke();
      });
      written(c, 258, -85, left, .2, () => words(c, white, font, 6, "737 MAX", 0, 0));
    }
  };
  const panes = Array.from({ length: 13 }, (_, i): Hole => [131 - i * 27, -122, 18, 24, 7.5]);
  shell(c, body, [...panes, [196, -124, 34, 70, 6]], paint, inside, dark ? "#ffd48a" : "#2c3d4a");
  // The cockpit windows, with their slanted lower edge.
  shape(c, ink, [[236, -121], [246, -118.5], [250, -106.5], [237, -106.5]]);
  shape(c, ink, [[248.6, -117.6], [256, -112], [263, -105.5], [252.6, -106]]);
  line(c, dark ? "#6b7fa6" : "#8fa9ba", 1.2, [[239, -118], [240, -109]]);
  // The door swings out of the way as the stairs unfold.
  if (doors < .98) {
    c.save();
    c.beginPath(); c.roundRect(196, -124, 34, 70, 6); c.clip();
    c.globalAlpha *= 1 - doors;
    paint();
    box(c, ink, 208, -115, 10, 13, 4);
    c.restore();
  }
  c.strokeStyle = shade;
  c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(196, -124, 34, 70, 6); c.stroke();
  if (font) written(c, -249, -146, left, .24, () => words(c, white, font, 17, "737", 0, 0));
  if (doors > .02) {
    const foot: Point = [198 - 88 * doors, -54 + 54 * doors];
    line(c, metal, 5, [[214, -54], foot]);
    for (let i = 0; i < 7; i++) {
      const q = (i + .5) / 7, x = 214 + (foot[0] - 214) * q, y = -54 + (foot[1] + 54) * q;
      line(c, dark ? "#cfd8ea" : "#eef2f5", 3, [[x - 6, y], [x + 7, y]]);
    }
    line(c, metal, 2, [[206, -54 - 26 * doors], [foot[0] - 4, foot[1] - 26 * doors]]);
  }
  shape(c, shade, [[-232, -106], [-262, -112], [-334, -118], [-338, -114], [-300, -103], [-258, -98]]); // The tailplane.
  shape(c, metal, [[-236, -103], [-300, -103], [-258, -98]]);
  // The engine sits well forward of the wing. The back of it is cut in a zigzag, which makes it quieter.
  shape(c, navy, [[60, -66], [18, -66], [6, -52], [30, -44], [70, -58]]);
  shape(c, metal, [[34, -54], [10, -45], [10, -39], [34, -32]]);
  const pod = new Path2D();
  pod.moveTo(94, -66); pod.quadraticCurveTo(62, -70, 32, -60);
  for (let i = 0; i < 5; i++) { pod.lineTo(26, -56 + i * 6.6); pod.lineTo(32, -53 + i * 6.6); }
  pod.quadraticCurveTo(60, -18, 94, -21); pod.quadraticCurveTo(104, -44, 94, -66);
  c.save();
  c.clip(pod);
  box(c, white, 20, -72, 90, 56);
  box(c, shade, 20, -32, 90, 16);
  line(c, shade, 1.2, [[62, -70], [62, -16]]);
  c.restore();
  c.fillStyle = metal;
  c.beginPath(); c.moveTo(90, -66.4); c.quadraticCurveTo(103, -63, 103, -43.5); c.quadraticCurveTo(103, -24, 90, -20.6); c.quadraticCurveTo(97, -43, 90, -66.4); c.fill();
  // The near wing, and the tip that splits both ways.
  shape(c, dark ? "#b7c3da" : "#c9d2d9", [[66, -63], [-22, -56], [-134, -61], [-146, -66], [-124, -69], [8, -71], [46, -69]]);
  shape(c, dark ? "#8f9db8" : "#a4b0ba", [[-22, -56], [-134, -61], [-146, -66], [-20, -62], [60, -63]]);
  shape(c, white, [[-122, -69], [-146, -66], [-172, -112], [-165, -114], [-150, -88]]);
  shape(c, shade, [[-130, -64], [-146, -66], [-162, -50], [-156, -49]]);
  if (time % 1.3 < .12) disc(c, "#ff5a45", -20, -136, 3);
  disc(c, "#fff2c4", 66, -62, 2.6);
}
