// "I build software for schools, nonprofits and businesses." A crane puts a page together on my
// laptop, one for each, while the code for it types itself out next door.
import { box, clamp, disc, evening, glow, line, mixed, rise, shape, smooth, turned, type Ctx, type Point } from "./draw";
import { lawn, type Scene } from "./landmarks";

// Where each block of a page belongs: [x, y, width, height] in the browser.
const blocks = [[0, 0, 166, 14], [0, 16, 100, 66], [104, 16, 62, 66], [0, 86, 166, 30]] as const;
type Page = { page: string; paint: ((c: Ctx) => void)[] };
const lines = (c: Ctx, color: string, x: number, y: number, widths: number[], gap = 7) => widths.forEach((w, i) => box(c, color, x, y + i * gap, w, 3, 1.5));

const pages: Page[] = [
  // Kent Denver Alerts, with its signup form next to a view of campus.
  { page: "#f3f7fb", paint: [
    c => { box(c, "#14305c", 0, 0, 166, 14, 2); disc(c, "#e0433b", 9, 7, 3.6); disc(c, "#ffffff", 9, 7, 1.5); lines(c, "#ffffff", 17, 5.5, [40]); lines(c, "#7f9cc6", 96, 5.5, [14]); lines(c, "#7f9cc6", 116, 5.5, [14]); box(c, "#ffffff", 140, 4, 20, 6, 3); },
    c => {
      box(c, "#4fa7dc", 0, 0, 100, 66, 3);
      shape(c, "#2f6f9f", [[0, 40], [22, 20], [37, 33], [58, 12], [80, 34], [100, 24], [100, 66], [0, 66]]);
      shape(c, "#ffffff", [[58, 12], [47, 23], [54, 21], [59, 25], [64, 20], [68, 22]]);
      box(c, "#b4553f", 26, 42, 50, 16);
      line(c, "#ffffff", 3, [[20, 46], [42, 35], [60, 42], [82, 37]]);
      box(c, "#e6a12c", 0, 57, 100, 9, [0, 0, 3, 3]);
    },
    c => {
      // A bell, a number to text and a button.
      box(c, "#ffffff", 0, 0, 62, 66, 4);
      disc(c, "#ffe3a3", 31, 17, 13); disc(c, "#e0433b", 31, 25, 2.6);
      shape(c, "#e0433b", [[27, 9], [31, 7], [35, 9], [36.6, 18], [40, 23], [22, 23], [25.4, 18]]);
      for (const s of [-1, 1]) line(c, "#e0433b", 1.6, [[31 + s * 13, 10], [31 + s * 15.4, 15], [31 + s * 14, 20]]);
      for (const y of [34, 45]) { box(c, "#dde6ee", 6, y, 50, 8, 2); box(c, "#8fa5ba", 9, y + 2.8, y < 40 ? 22 : 30, 2.4, 1.2); }
      box(c, "#14305c", 6, 56, 50, 7, 3);
    },
    c => { for (const [i, color] of ["#e0433b", "#2f86c8", "#33a873"].entries()) { box(c, "#ffffff", i * 57, 0, 52, 30, 4); disc(c, color, i * 57 + 11, 15, 6); lines(c, "#b9c7d4", i * 57 + 22, 9, [24, 18]); } },
  ] },
  // Toy Shop registration.
  { page: "#fdf6e8", paint: [
    c => { box(c, "#ffffff", 0, 0, 166, 14, 2); disc(c, "#0f6b4c", 9, 7, 3.6); lines(c, "#3a2c1c", 17, 5.5, [34]); box(c, "#241c14", 134, 3.5, 13, 7, 3.5); box(c, "#e5dcc8", 148, 3.5, 13, 7, 3.5); },
    c => {
      // A place is saved, and the ticket for it.
      box(c, "#0f6b4c", 2, 2, 94, 62, 5);
      for (const x of [2, 96]) disc(c, "#fdf6e8", x, 33, 5);
      c.setLineDash([3, 3]); line(c, "#ffffff80", 1.4, [[62, 7], [62, 60]]); c.setLineDash([]);
      disc(c, "#ffffff", 32, 25, 14); line(c, "#0f6b4c", 4.4, [[25, 25.4], [30, 30.4], [39.6, 19.6]]);
      lines(c, "#ffffff", 14, 46, [36]); lines(c, "#7fc0a4", 14, 53, [24]);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x * 7 + y * 5 + x * y) % 3 || !(x % 4) && !(y % 4)) box(c, "#ffffff", 68 + x * 4.6, 21 + y * 4.6, 4, 4, .6);
    },
    c => {
      box(c, "#d94a3d", 0, 0, 62, 66, 4);
      for (const s of [-1, 1]) { disc(c, "#b97a45", 31 + s * 11, 15, 5.5); disc(c, "#f0cc9d", 31 + s * 11, 15, 2.6); }
      disc(c, "#b97a45", 31, 26, 15, 13); disc(c, "#f0cc9d", 31, 31, 7, 5); disc(c, "#2a1c14", 31, 28.6, 2.2, 1.6);
      for (const s of [-1, 1]) disc(c, "#2a1c14", 31 + s * 6, 24, 1.5);
      box(c, "#2f8fd3", 13, 42, 36, 24); box(c, "#ffca42", 28.5, 42, 5, 24); box(c, "#ffca42", 10, 39, 42, 6, 1);
    },
    c => { ["#0f6b4c", "#0f6b4c", "#d9cdb5"].forEach((color, i) => { if (i) box(c, color, i * 57 - 41, 13.5, 40, 3); disc(c, color, i * 57 + 8, 15, 8); if (i < 2) line(c, "#ffffff", 2, [[i * 57 + 4.4, 15], [i * 57 + 7, 17.8], [i * 57 + 11.8, 12]]); }); lines(c, "#cbbfa8", 136, 11, [28, 20]); },
  ] },
  // Lucky Sparrow Mahjong.
  { page: "#fff7f2", paint: [
    c => { box(c, "#1b2a52", 0, 0, 166, 14, 2); disc(c, "#ff7ab5", 9, 7, 3.6); lines(c, "#ff7ab5", 17, 5.5, [36]); box(c, "#de2a7c", 128, 3, 34, 8, 3); lines(c, "#ffffff", 134, 5.6, [22]); },
    c => {
      // A sparrow on a plum branch, over two buttons.
      box(c, "#1b2a52", 0, 0, 100, 66, 3); disc(c, "#ffd98a", 74, 18, 11);
      line(c, "#9b5f38", 2.6, [[0, 45], [34, 40], [66, 43], [100, 34]]); line(c, "#9b5f38", 1.8, [[66, 43], [82, 47]]);
      for (const [x, y] of [[10, 41], [24, 44], [72, 39], [84, 46], [93, 34]]) { disc(c, "#ff8fc0", x, y, 4); disc(c, "#ffffff", x, y, 1.4); }
      shape(c, "#c98a5a", [[40, 26], [20, 20], [22, 28], [40, 33]]); disc(c, "#d99a66", 47, 30, 12, 8.6); disc(c, "#fbe8d0", 51, 33, 7.6, 5); disc(c, "#c98a5a", 56, 22, 7, 6.4); shape(c, "#ffc542", [[62, 20], [69, 23], [62, 25]]); disc(c, "#1b1410", 58, 20.6, 1.3);
      box(c, "#de2a7c", 7, 53, 36, 8, 3); box(c, "#ffffff", 47, 53, 36, 8, 3);
    },
    c => {
      box(c, "#0f7a63", 0, 0, 62, 66, 4);
      for (const [x, y, a, color] of [[17, 22, -.2, "#1f62ad"], [43, 20, .15, "#d0382f"], [20, 49, .12, "#1f8f62"], [45, 48, -.14, "#de2a7c"]] as const) turned(c, x, y, a, () => {
        box(c, "#0a5748", -7, -10, 18, 23, 3); box(c, "#fffaf0", -9, -12, 18, 23, 3);
        for (const [dx, dy] of [[-3.4, -5.5], [3.4, -5.5], [0, -.5], [-3.4, 4.5], [3.4, 4.5]]) disc(c, color, dx, dy, 1.9);
      });
    },
    c => { for (let i = 0; i < 3; i++) { box(c, "#ffffff", i * 57, 0, 52, 30, 4); box(c, "#1b2a52", i * 57 + 5, 6, 13, 18, 3); lines(c, "#e39abf", i * 57 + 8, 10, [7]); lines(c, "#c9b9b2", i * 57 + 23, 8, [24, 17]); for (let k = 0; k < 4; k++) disc(c, k < 3 - i ? "#de2a7c" : "#ecd9d2", i * 57 + 25 + k * 6, 23, 2); } },
  ] },
];

const code = [[0, 44, 26], [1, 22, 50], [2, 40, 22], [2, 30, 20, 16], [1, 58], [1, 20, 24], [2, 36], [2, 18, 20], [1, 16], [0, 30]];
const total = code.reduce((sum, [, ...parts]) => sum + parts.reduce((a, b) => a + b, 0), 0);
const colors = ["#66d0ff", "#4adeb3", "#ffb35c", "#c9d9e8", "#d6a4ff"];
const each = 1.7, hold = 3.4, turnover = blocks.length * each + hold; // Seconds for one page.

export function computer(c: Ctx, scene: Scene) {
  const { time, dark } = scene, paint = evening(dark);
  rise(c, lawn(dark), 300, 58);
  c.lineJoin = "round";
  if (dark) glow(c, "#4fc3ff48", -56, -150, 260);
  // The clock starts at 8, with a finished page on the screen.
  const clock = time + turnover + .4, open = Math.floor(clock / turnover) % pages.length, { page, paint: parts } = pages[open];
  const beat = clock % turnover, now = Math.min(Math.floor(beat / each), blocks.length), into = now < blocks.length ? beat % each / each : 1;
  const leaving = smooth(beat, turnover, turnover - .35);

  // Scaffolding, for anything the crane can't reach.
  const steel = paint("#7e93a6"), plank = paint("#c98d4e"), orange = paint("#f0762b");
  c.save();
  c.translate(182, 0);
  for (const x of [-27, 27]) { box(c, steel, x - 2, -204, 4, 148); box(c, steel, x - 5, -60, 10, 4, 1); }
  for (const y of [-190, -146, -102]) {
    line(c, steel, 2.2, [[-27, y + 44], [27, y]]);
    line(c, steel, 2.2, [[-27, y], [27, y + 44]]);
    box(c, plank, -34, y, 68, 5, 1);
    box(c, steel, -27, y - 18, 54, 2.4);
  }
  for (const x of [-7, 7]) line(c, orange, 2.4, [[x + 8, -56], [x - 6, -146]]);
  for (let i = 0; i < 8; i++) line(c, orange, 2, [[-.7 - i * 1.7, -67 - i * 11], [13.3 - i * 1.7, -67 - i * 11]]);
  // A pot of blue, and a roller in the other brand color.
  box(c, dark ? "#a9bbda" : "#e8edf1", -14, -205, 18, 15, 2);
  box(c, "#0b8fe0", -16, -207, 22, 5, 2);
  box(c, "#0b8fe0", -13, -203, 4, 9, 2);
  turned(c, 12, -191, .5, () => { box(c, plank, -1.6, -24, 3.2, 24, 1); box(c, "#2cc08a", -8, -31, 16, 8, 3); });
  c.restore();

  // The laptop.
  const shell = dark ? "#8d9db4" : "#dbe3ea";
  box(c, shell, -226, -243, 350, 183, 12);
  box(c, "#0b1b2c", -218, -235, 334, 168, 5);
  disc(c, "#33485c", -51, -239, 1.6);
  shape(c, dark ? "#a7b5c9" : "#f3f6f9", [[-226, -62], [124, -62], [156, -49], [-258, -49]]);
  shape(c, dark ? "#7686a0" : "#cdd7df", [[-206, -60], [104, -60], [112, -56], [-214, -56]]);
  shape(c, dark ? "#8b9bb4" : "#dfe6ec", [[-84, -54.5], [-18, -54.5], [-15, -50], [-87, -50]]);
  box(c, dark ? "#66758d" : "#b7c3ce", -258, -50, 414, 6, [0, 0, 6, 6]);

  // The editor, with one file for each kind of client.
  c.save();
  c.translate(184, 0);
  box(c, "#12273d", -218, -235, 150, 168, [0, 5, 5, 0]);
  box(c, "#0e2033", -218, -235, 26, 168);
  ["#ff6d5a", "#ffc94d", "#45cf8a"].forEach((color, i) => disc(c, color, -211 + i * 7, -228, 2.2));
  for (let i = 0; i < pages.length; i++) {
    const on = i === open, x = -211, y = -210 + i * 19;
    if (on) box(c, "#1c3b59", -218, y - 4, 26, 17);
    box(c, on ? "#66d0ff" : "#3b566f", x, y, 9, 10, 1.5);
    box(c, on ? "#1c3b59" : "#0e2033", x + 5.6, y, 3.4, 3.4);
  }
  box(c, "#1c3b59", -192, -235, 58, 13);
  box(c, "#66d0ff", -192, -235, 58, 2);
  box(c, "#c9d9e8", -185, -230, 34, 3.4, 1.7);
  let budget = total * clamp(beat / (blocks.length * each - .3));
  code.forEach(([indent, ...widths], row) => {
    let x = -176 + indent * 9;
    const y = -213 + row * 13;
    box(c, "#35506a", -188, y + 1, 5, 3, 1.5);
    widths.forEach((width, i) => {
      const shown = clamp(budget, 0, width);
      budget -= width;
      if (shown > 0) box(c, colors[(row + i * 2) % 5], x, y, shown, 5, 2.5);
      if (shown > 0 && budget <= 0 && Math.floor(time * 2.4) % 2) box(c, "#ffffff", x + shown + 2, y - 2, 2, 9);
      x += width + 5;
    });
  });
  // The terminal says how it's going.
  box(c, "#0b1b2c", -192, -83, 124, 16, [0, 0, 5, 0]);
  for (let i = 0; i < blocks.length; i++) box(c, beat > (i + 1) * each - .1 ? "#4adeb3" : "#26415b", -186 + i * 15, -78, 12, 5, 2);
  if (beat > blocks.length * each) line(c, "#4adeb3", 2.2, [[-119, -75.5], [-116, -72.5], [-110, -79]]);
  c.restore();

  // The browser.
  const left = -209, top = -218;
  box(c, dark ? "#c3d0e4" : "#e6ecf1", -218, -235, 184, 168, [5, 0, 0, 5]);
  box(c, "#ffffff", -190, -231.5, 128, 10, 5);
  for (const x of [-210, -202]) disc(c, "#a5b4c2", x, -226.5, 2.2);
  box(c, "#53677a", -184, -227.4, 5, 4, .8); c.beginPath(); c.arc(-181.5, -227.4, 1.7, Math.PI, 0); c.lineWidth = 1; c.strokeStyle = "#53677a"; c.stroke();
  box(c, "#b9c7d4", -174, -228, 58, 3, 1.5);
  box(c, page, -218, -218, 184, 151, [0, 0, 0, 5]);
  c.save();
  c.beginPath(); c.rect(-218, -218, 184, 151); c.clip();
  // Wait for each block in outline.
  c.globalAlpha *= leaving;
  c.setLineDash([4, 3]);
  c.lineWidth = 1.2;
  c.strokeStyle = "#8fb0c8";
  blocks.forEach(([x, y, w, h], i) => { if (i >= now) { c.beginPath(); c.roundRect(left + x + 1, top + 9 + y + 1, w - 2, h - 2, 3); c.stroke(); } });
  c.setLineDash([]);
  const put = (i: number) => { c.save(); c.translate(left + blocks[i][0], top + 9 + blocks[i][1]); parts[i](c); c.restore(); };
  for (let i = 0; i < now; i++) put(i);
  c.restore();
  c.save();
  c.beginPath(); c.rect(-218, -218, 184, 151); c.clip();
  shape(c, "#ffffff14", [[-90, -218], [-54, -218], [-134, -67], [-170, -67]]);
  c.restore();

  // A tower crane lowers each block into place.
  const yellow = dark ? "#d9a23c" : "#ffc02e", amber = dark ? "#a97625" : "#dd9516", mast = -250, jib = -264;
  const lattice = (from: Point, to: Point, wide: number, bays: number) => {
    const [ox, oy] = from[0] === to[0] ? [wide, 0] : [0, wide];
    line(c, yellow, 2.6, [from, to]);
    line(c, yellow, 2.6, [[from[0] + ox, from[1] + oy], [to[0] + ox, to[1] + oy]]);
    line(c, amber, 1.8, Array.from({ length: bays + 1 }, (_, i): Point =>
      [mixed(from[0], to[0], i / bays) + ox * (i % 2), mixed(from[1], to[1], i / bays) + oy * (i % 2)]));
  };
  lattice([mast - 7, -56], [mast - 7, jib + 10], 14, 15);
  lattice([mast - 62, jib + 1], [-30, jib + 1], 9, 28);
  line(c, amber, 1.6, [[-70, jib + 1], [mast, jib - 9], [mast - 56, jib + 1]]);
  box(c, amber, mast - 14, -62, 28, 8, 2);
  box(c, paint("#8e9ba6"), mast - 62, jib + 4, 22, 20, 2);
  for (const x of [-55, -48]) box(c, paint("#6f7d89"), mast + x, jib + 4, 2, 20);
  box(c, yellow, mast - 2, jib + 11, 22, 21, 3);
  box(c, dark ? "#ffd88c" : "#bfe9f8", mast + 5, jib + 14, 12, 11, 2);
  disc(c, Math.sin(time * 4) > 0 ? "#ff5a45" : "#8c3a32", mast, jib - 10, 2.4);

  // The blocks still to come wait on a pallet.
  const pallet = -296;
  box(c, plank, pallet - 30, -62, 60, 5, 1);
  for (const x of [-25, -3, 19]) box(c, paint("#8d5d33"), pallet + x, -57, 7, 5);
  for (let i = now + 1; i < blocks.length; i++) {
    const y = -62 - (blocks.length - i) * 13;
    box(c, ["#0b8fe0", "#2cc08a", "#f0762b", "#8a5bc0"][i], pallet - 25, y, 50, 12, 2);
    box(c, "#ffffff70", pallet - 20, y + 4.5, 22, 3, 1.5);
  }
  // The hook follows its block down, then goes back up for the next one.
  const middle = (i: number) => left + blocks[i][0] + blocks[i][2] / 2, raised = jib + 27;
  let hx = middle(blocks.length - 1), hy = raised;
  const settled = now ? top + 9 + blocks[now - 1][1] : raised;
  if (now === blocks.length) hy = mixed(settled, raised, smooth(beat, now * each, now * each + .7));
  else {
    hx = mixed(middle(now ? now - 1 : blocks.length - 1), middle(now), smooth(into, .08, .26));
    hy = into < .26 ? mixed(settled, raised, smooth(into, 0, .22)) : mixed(raised, top + 9 + blocks[now][1], smooth(into, .36, .9));
  }
  box(c, amber, hx - 9, jib + 9, 18, 5, 2);
  for (const dx of [-6, 6]) disc(c, "#26364a", hx + dx, jib + 11, 2);
  const cable = dark ? "#9fb3d8" : "#3c4d5e";
  line(c, cable, 1.4, [[hx, jib + 13], [hx, hy - 9]]);
  if (now < blocks.length) {
    const [, , w] = blocks[now], sway = Math.sin(time * 3) * .02 * (1 - smooth(into, .6, .9));
    c.save();
    c.globalAlpha *= smooth(into, .24, .36);
    turned(c, hx, hy - 9, sway, () => {
      line(c, cable, 1.2, [[-w * .36, 9], [0, 0], [w * .36, 9]]);
      c.translate(-w / 2, 9);
      parts[now](c);
    });
    c.restore();
  }
  box(c, orange, hx - 3.5, hy - 14, 7, 6, 2);

  for (const [x, y, s] of [[-232, -38, 1], [172, -40, 1], [194, -34, 1.1]] as const) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    shape(c, orange, [[-6, 0], [-1.6, -20], [1.6, -20], [6, 0]]);
    shape(c, "#ffffff", [[-4.4, -7], [-3.2, -12.5], [3.2, -12.5], [4.4, -7]]);
    box(c, paint("#c85714"), -9, -1.5, 18, 3.5, 1);
    c.restore();
  }
}
