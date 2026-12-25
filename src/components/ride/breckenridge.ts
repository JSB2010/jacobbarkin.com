// Main Street seen against the ski runs of the Tenmile Range. The chairlift
// turns just to the right of the last shop, with the bus stop in front.
import { box, clamp, disc, glow, line, mix, pine, rise, shape, type Ctx } from "./draw";
import type { Scene } from "./landmarks";

// Broad snowfields narrow into separate trails through the spruce.
export function skiRuns(c: Ctx, dark: boolean) {
  const trees = dark ? "#2b4967" : "#427d87", snow = dark ? "#9bb9db" : "#f3fbff";
  shape(c, trees, [[-560, -42], [-426, -181], [-314, -147], [-140, -236], [-86, -228], [76, -124], [210, -50]]);
  // A traverse connects the runs below the summit.
  for (const [x, y, drift] of [[-439, -165, 85], [-240, -179, -82], [-176, -212, -40], [-145, -227, -9],
    [-120, -231, 45], [-94, -224, 73], [-64, -209, 93]]) {
    shape(c, snow, [[x, y], [x + 7, y + 2], [x + drift * .45 + 12, y + 43], [x + drift + 16, -93],
      [x + drift, -93], [x + drift * .45 - 1, y + 48]]);
  }
  line(c, snow, 4, [[-183, -171], [-111, -199], [-39, -174], [8, -134]]);
}

export function breckenridge(c: Ctx, { dark, anchor }: Scene) {
  const snow = dark ? "#cadbf2" : "#ffffff", fir = dark ? "#1b4158" : "#17716f";
  const ink = dark ? "#192e47" : "#284655", cream = dark ? "#a6bdd9" : "#fff1cf";
  const lit = dark ? "#ffbd5c" : "#ffd996", sky = dark ? "#ffce79" : "#79bbce";
  const paint = (color: string) => dark ? mix(color, "#152347", .42) : color;
  rise(c, dark ? "#6f86b8" : "#edf6fc", 440, 78);
  for (const [x, h] of [[-466, 140], [-388, 146], [-290, 114], [-105, 94], [-14, 121], [402, 104], [478, 122], [440, 150]])
    pine(c, x, -70, h, fir, .77);

  c.save();
  c.translate(0, -74);
  // Let the street recede on narrow screens so the steeple still fits beside the lift.
  const size = clamp(anchor / 485, .58, 1);
  c.scale(size, size);
  const pane = (x: number, y: number, w: number, h: number, frame: string, glass = sky) => {
    box(c, frame, x - 2, y - 2, w + 4, h + 4, 1);
    box(c, glass, x, y, w, h);
    box(c, frame, x, y + h * .4, w, 2);
    if (w > 14) box(c, frame, x + w / 2 - 1, y, 2, h);
  };

  // Father Dyer's white clapboard, pointed windows and narrow steeple.
  const white = paint("#f6eddc");
  box(c, white, -468, -64, 82, 64);
  shape(c, white, [[-469, -63], [-427, -99], [-385, -63]]);
  line(c, ink, 8, [[-472, -62], [-427, -101], [-382, -62]]);
  line(c, snow, 5, [[-473, -67], [-427, -106], [-381, -67]]);
  for (const x of [-448, -428, -408]) {
    box(c, ink, x - 6, -58, 12, 42, [6, 6, 0, 0]);
    box(c, lit, x - 4, -55, 8, 36, [4, 4, 0, 0]);
    box(c, ink, x - 5, -41, 10, 2);
  }
  box(c, white, -408, -122, 20, 48);
  box(c, ink, -406, -122, 16, 15, [7, 7, 0, 0]);
  box(c, ink, -411, -106, 26, 4);
  shape(c, ink, [[-413, -121], [-398, -180], [-383, -121]]);
  shape(c, snow, [[-413, -122], [-398, -181], [-400, -132], [-385, -122]]);

  // A Victorian porch with turned posts, a round attic window and a projecting bay.
  const siding = paint("#efbe65"), green = paint("#24645e");
  box(c, siding, -377, -91, 89, 91);
  shape(c, siding, [[-377, -90], [-333, -133], [-288, -90]]);
  for (let y = -86; y < 0; y += 7) box(c, "#5a2e2126", -377, y, 89, 1.6);
  line(c, green, 8, [[-382, -86], [-333, -135], [-283, -86]]);
  line(c, snow, 6, [[-383, -92], [-333, -141], [-282, -92]]);
  disc(c, green, -333, -108, 10);
  disc(c, lit, -333, -108, 6);
  for (const x of [-361, -322]) pane(x, -88, 17, 28, green);
  box(c, green, -367, -42, 17, 42);
  box(c, cream, -344, -41, 44, 36);
  for (const x of [-341, -328, -315]) pane(x, -38, 10, 25, green, lit);
  box(c, green, -382, -53, 99, 9, 2);
  box(c, snow, -382, -56, 99, 5, 2);
  for (const x of [-374, -297]) {
    box(c, green, x, -46, 4, 46);
    for (const y of [-42, -16]) box(c, green, x - 2, y, 8, 5, 1);
  }

  // The stepped cornices and deep shop windows below the courthouse.
  for (const [x, w, h, color, awning] of [[-277, 102, 123, "#22728a", "#e8ac42"], [-171, 91, 98, "#c0483c", "#287665"]] as const) {
    const wall = paint(color);
    box(c, wall, x, -h, w, h);
    const mid = x + w / 2;
    box(c, wall, mid - 25, -h - 19, 50, 23, [14, 14, 0, 0]);
    box(c, cream, mid - 17, -h - 11, 34, 4, 2);
    for (const side of [-1, 1]) {
      const edge = side < 0 ? x - 3 : mid + 24;
      box(c, snow, edge, -h - 3, w / 2 - 21, 6, 3);
      for (const dx of [5, 14]) box(c, cream, edge + dx, -h + 3, 4, 7);
    }
    box(c, snow, mid - 21, -h - 22, 42, 5, 2);
    for (const dx of [-1, 0, 1]) pane(mid + dx * 26 - 7, -h + 15, 14, h - 77, cream);
    box(c, ink, x + 5, -44, w - 10, 44);
    for (const side of [-1, 1]) pane(mid + side * (w / 4 + 3) - 11, -38, 22, 29, ink, lit);
    box(c, wall, mid - 9, -38, 18, 38);
    box(c, sky, mid - 6, -35, 12, 22);
    box(c, paint(awning), x - 2, -55, w + 4, 14, 3);
    box(c, snow, x - 2, -56, w + 4, 4, 2);
    for (let dx = 5; dx < w; dx += 9) disc(c, "#fff3af", x + dx, -42, 1.8);
  }

  // A low log storefront at the lift end of the street.
  box(c, paint("#885035"), -73, -56, 77, 56);
  for (let y = -53; y < 0; y += 7) box(c, "#48233970", -75, y, 81, 2);
  shape(c, paint("#673b31"), [[-80, -54], [-35, -82], [10, -54]]);
  line(c, snow, 7, [[-81, -54], [-35, -82], [11, -54]]);
  pane(-64, -44, 24, 26, cream, lit);
  box(c, ink, -30, -45, 20, 45);
  box(c, sky, -26, -41, 12, 21);

  // Snow banks, globe lamps and a light-wrapped spruce.
  box(c, snow, -479, -3, 498, 8, 4);
  for (const x of [-386, -173, -6]) {
    box(c, ink, x - 2, -68, 4, 70);
    box(c, ink, x - 5, -11, 10, 14, 2);
    box(c, ink, x - 6, -70, 12, 6);
    if (dark) glow(c, "#ffcb6b96", x, -76, 38);
    disc(c, "#fff2b6", x, -76, 8);
  }
  pine(c, -281, 14, 117, fir, .45);
  for (let i = 0; i < 17; i++) disc(c, "#ffe18b", -281 + Math.sin(i * 2) * (6 + i * 1.12), -80 + i * 5, 2.2);
  c.restore();
  for (const [x, h] of [[-424, 76], [-372, 85], [-314, 66], [372, 80], [424, 104]])
    pine(c, x, -4, h, fir, .8);
}
