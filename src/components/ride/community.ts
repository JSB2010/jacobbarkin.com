// Young AmeriTowne, the indoor town where Denver kids run the shops for a day, playing the game I
// built for its bank. Across the lawn, a grocery bag has all the room Plentiful's pantries need.
import { box, clamp, disc, evening, glow, line, mix, mixed, ring, rise, shape, smooth, tree, turned, words, type Ctx, type Point } from "./draw";
import { colorado, lawn, type Scene } from "./landmarks";

type Paint = (color: string) => string;

// A piggy bank in a green visor behind each window.
function teller(c: Ctx, dark: boolean, blink: boolean, cheer: number) {
  const pink = dark ? "#e091ad" : "#f7a3bd", deep = dark ? "#b9688a" : "#e27898";
  c.translate(0, -cheer * 3);
  disc(c, pink, 0, 3, 16, 13);
  for (const s of [-1, 1]) shape(c, deep, [[s * 5, -19], [s * 13, -24], [s * 13.5, -13]]);
  disc(c, pink, 0, -9, 13.5, 11.5);
  disc(c, deep, 0, -5.4, 5.4, 4);
  for (const s of [-1, 1]) {
    disc(c, "#8c3e5b", s * 2, -5.4, 1.1, 1.5);
    if (blink) box(c, "#2b2030", s * 6 - 1.6, -11, 3.2, 1); else disc(c, "#2b2030", s * 6, -11, 1.5);
  }
  shape(c, "#1fa474", [[-12, -14.5], [12, -14.5], [15, -11.8], [-15, -11.8]]);
  box(c, "#14805a", -11.6, -18, 23.2, 4, 1.6);
}

// What each customer brings in: cash wanted, a paycheck or a question.
const tickets = [
  (c: Ctx) => { box(c, "#d8f5e3", -9, -5, 18, 10, 1.4); ring(c, "#1c8f58", 1.5, 0, 0, 2.7); for (const x of [-6.6, 6.6]) disc(c, "#1c8f58", x, 0, .9); },
  (c: Ctx) => { box(c, "#e2ecff", -9, -5.5, 18, 11, 1.4); for (const [y, w] of [[-3, 7], [0, 12]]) box(c, "#7ea0dd", -7, y, w, 1.4); line(c, "#1c3f8c", 1.2, [[1, 3.6], [3, 2.4], [4.6, 3.8], [7, 2.6]]); },
  (c: Ctx, font: string) => { box(c, "#fff0c9", -8, -6, 16, 12, 1.4); words(c, "#a86a08", font, 10, "?", 0, .8); },
];
// Cash is counted out in one shop, a paycheck goes in at Towne Hall and a question goes to the other shop.
const windows = [-322, -186, -50], queue = [[0, 0], [1, 1], [2, 2]] as const;

// The sign over each window says what it does with your money.
const signs = [
  (c: Ctx) => { disc(c, "#ffcf4a", 0, 3, 5, 5); line(c, "#ffffff", 2.4, [[0, -2], [0, -9]]); line(c, "#ffffff", 2.4, [[-3.6, -6], [0, -9.6], [3.6, -6]]); },
  (c: Ctx) => { box(c, "#ffffff", -7, 1, 14, 7, 1.4); box(c, "#1c3f8c", -4, 2.6, 8, 1.6); line(c, "#ffcf4a", 2.4, [[0, -9], [0, -2]]); line(c, "#ffcf4a", 2.4, [[-3.6, -4.6], [0, -1], [3.6, -4.6]]); },
  (c: Ctx) => { ring(c, "#ffffff", 2.6, -1.4, -1.6, 5); line(c, "#ffffff", 3.2, [[2.4, 2.6], [6.4, 6.8]]); },
];

function shop(c: Ctx, x: number, { time, dark }: Scene, paint: Paint, market: boolean, cheer: number) {
  const brick = paint("#b06a4c"), mortar = paint("#8f5239"), stone = paint("#e8e0d0"), lit = dark ? "#ffd58c" : "#ffedc4", wood = paint("#8f5d31");
  c.save();
  c.translate(x, 0);
  // Brick, with a round-topped parapet like the ones in the real town.
  c.beginPath(); c.moveTo(-60, 0); c.lineTo(-60, -98); c.lineTo(-36, -98); c.bezierCurveTo(-28, -98, -26, -124, 0, -124); c.bezierCurveTo(26, -124, 28, -98, 36, -98); c.lineTo(60, -98); c.lineTo(60, 0);
  c.fillStyle = brick; c.fill();
  c.save(); c.clip();
  for (let y = -120, row = 0; y < 0; y += 7, row++) { box(c, mortar, -60, y, 120, 1); for (let i = 0; i < 9; i++) box(c, mortar, -60 + i * 14 + row % 2 * 7, y, 1, 7); }
  c.restore();
  c.beginPath(); c.moveTo(-60, -98); c.lineTo(-36, -98); c.bezierCurveTo(-28, -98, -26, -124, 0, -124); c.bezierCurveTo(26, -124, 28, -98, 36, -98); c.lineTo(60, -98);
  c.strokeStyle = stone; c.lineWidth = 5; c.stroke();
  // The lit counter inside.
  box(c, stone, -50, -72, 100, 72, 1);
  box(c, lit, -46, -69, 92, 69);
  if (market) for (const y of [-49, -34]) for (const side of [-1, 1]) {
    box(c, wood, side * 32 - 13, y, 26, 2.4);
    for (let i = 0; i < 4; i++) { const color = ["#e4572e", "#2f8fd3", "#f2b632", "#33a873"][(i + (y > -40 ? 2 : 0)) % 4]; box(c, color, side * 32 - 11.6 + i * 6, y - 10 - i % 2 * 2, 4.8, 10 + i % 2 * 2, 1); box(c, "#ffffffc0", side * 32 - 11.6 + i * 6, y - 6, 4.8, 2.4); }
  } else for (const side of [-1, 1]) {
    // Stock charts climb on the investment company's screens.
    box(c, "#17263c", side * 32 - 13, -60, 26, 19, 1.6);
    line(c, side < 0 ? "#45e0a0" : "#66c8ff", 1.8, Array.from({ length: 6 }, (_, i): Point => [side * 32 - 10 + i * 4, -46 - i * 1.6 - Math.sin(time * 1.4 + i * 2 + side) * 1.8]));
  }
  c.save(); c.translate(0, -34); c.scale(1.12, 1.12); teller(c, dark, (time + x) % 4.4 < .13, cheer); c.restore();
  box(c, wood, -46, -21, 92, 21); box(c, paint("#b57a48"), -42, -16, 84, 13, 1); box(c, stone, -50, -24, 100, 5, 1);
  // The awning, and a round sign in the parapet.
  const stripe = market ? paint("#d23b3a") : paint("#24407e");
  for (let i = 0; i < 9; i++) box(c, i % 2 ? (dark ? "#c3cfe6" : "#ffffff") : stripe, -56 + i * 12.45, -86, 12.6, 20, [0, 0, 6, 6]);
  box(c, stone, -58, -88, 116, 4, 1);
  c.restore();
}

function badge(c: Ctx, x: number, y: number, i: number, on: number, dark: boolean, paint: Paint) {
  if (dark) glow(c, "#ffd98a59", x, y, 34);
  disc(c, dark ? "#c3cfe6" : "#fffaf0", x, y, 15.4);
  disc(c, on > .5 ? "#1fa474" : paint("#24407e"), x, y, 12.6);
  c.save(); c.translate(x, y); signs[i](c); c.restore();
  if (!on) return;
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5; c.globalAlpha = on * .95; disc(c, "#ffcf4a", x + Math.cos(a) * (15 + on * 9), y + Math.sin(a) * (15 + on * 9), 2.2); }
  c.globalAlpha = 1;
}

function towne(c: Ctx, scene: Scene, paint: Paint) {
  const { time, dark, font } = scene;
  const stone = dark ? "#a9b8d8" : "#f1ece1", shade = dark ? "#8296c0" : "#d3cbbb", deep = dark ? "#6b80ad" : "#b8ae9c", steel = dark ? "#c3cfe6" : "#ffffff", rib = dark ? "#8296c0" : "#c4d3dc";
  const beat = time % 9, turn = Math.floor(beat / 3), into = beat % 3 / 3, [kind, goal] = queue[turn], arrived = smooth(into, .5, .62) * smooth(into, 1, .94);

  // The whole town is indoors. White steel holds a glass pyramid over the green.
  const back = c.createLinearGradient(0, -168, 0, 0);
  back.addColorStop(0, dark ? "#2c4273" : "#6d8ea6"); back.addColorStop(1, dark ? "#3d568c" : "#9db9c9");
  box(c, back, -386, -158, 400, 158);
  shape(c, dark ? "#7fa2d6b0" : "#c9eefad0", [[-318, -166], [-246, -222], [-126, -222], [-54, -166]]);
  shape(c, "#ffffff3d", [[-268, -166], [-222, -222], [-196, -222], [-226, -166]]);
  for (const [a, b] of [[-318, -246], [-274, -226], [-230, -206], [-186, -186], [-142, -166], [-98, -146], [-54, -126]]) line(c, steel, 2.4, [[a, -166], [b, -222]]);
  for (const t of [.36, .7]) line(c, steel, 1.8, [[-318 + 72 * t, -166 - 56 * t], [-54 - 72 * t, -166 - 56 * t]]);
  line(c, steel, 4.6, [[-318, -166], [-246, -222], [-126, -222], [-54, -166]]);
  // Daylight falls through it onto Towne Hall.
  const shaft = c.createLinearGradient(0, -160, 0, 0);
  shaft.addColorStop(0, dark ? "#a9c4ff40" : "#ffffff70"); shaft.addColorStop(1, "#ffffff00");
  shape(c, shaft, [[-306, -152], [-66, -152], [-96, 0], [-276, 0]]);
  box(c, steel, -394, -168, 416, 16, 1.5); box(c, rib, -394, -156, 416, 3);
  for (let x = -386; x < 10; x += 18) line(c, rib, 1.6, [[x, -156], [x + 9, -165], [x + 18, -156]]);

  shop(c, windows[0], scene, paint, true, goal === 0 ? arrived : 0);
  shop(c, windows[2], scene, paint, false, goal === 2 ? arrived : 0);

  // Towne Hall: pairs of columns, a pediment and the flags.
  c.save();
  c.translate(windows[1], 0);
  for (const [x, lean] of [[-22, -.2], [0, 0], [22, .2]]) turned(c, x, -150, lean, () => {
    line(c, dark ? "#a9b8d8" : "#8595a3", 2.2, [[0, 0], [0, -34]]);
    c.translate(1, -34); c.scale(.42, .42);
    if (!x) {
      for (let i = 0; i < 7; i++) box(c, i % 2 ? "#ffffff" : "#c8303a", 0, i * 6, 62, 6);
      box(c, "#22418a", 0, 0, 28, 24); for (let i = 0; i < 9; i++) disc(c, "#ffffff", 5 + i % 3 * 9, 5 + Math.floor(i / 3) * 7, 1.7);
    } else if (x < 0) { c.scale(-1, 1); colorado(c, 0, 0, 1, time); } else { for (let i = 0; i < 12; i++) box(c, i > 2 && i < 9 ? "#ffffff" : "#5fae3a", i * 5, Math.sin(time * 4 - i * .6) * i * .32, 5.4, 42); }
  });
  box(c, stone, -68, -120, 136, 120);
  box(c, shade, -68, -120, 136, 5);
  // The orange wall and the town seal, behind the teller.
  box(c, deep, -40, -92, 80, 92, 1);
  box(c, paint("#e4662f"), -36, -88, 72, 88);
  disc(c, dark ? "#ffe9c2" : "#fff6e4", 0, -72, 11.4); ring(c, paint("#c44e1e"), 1.6, 0, -72, 8.4);
  for (let i = 0; i < 8; i++) turned(c, 0, -72, i * Math.PI / 4, () => shape(c, paint("#c44e1e"), [[-1.5, -2], [0, -6.6], [1.5, -2]]));
  if (dark) glow(c, "#ffbe7a70", 0, -56, 56);
  c.save(); c.translate(0, -36); c.scale(1.12, 1.12); teller(c, dark, (time + 2) % 4.4 < .13, goal === 1 ? arrived : 0); c.restore();
  box(c, paint("#7a4a2e"), -36, -23, 72, 23); box(c, paint("#95603b"), -31, -18, 62, 14, 1); box(c, stone, -40, -26, 80, 5, 1);
  for (const x of [-55, 55]) {
    box(c, stone, x - 8, -104, 16, 100); box(c, shade, x + 2.6, -104, 5.4, 100); box(c, "#ffffff40", x - 5.6, -104, 2.4, 100);
    box(c, stone, x - 11, -108, 22, 7, 1.5); box(c, shade, x - 11, -102.4, 22, 1.4);
    box(c, stone, x - 12, -10, 24, 10, 1.5); box(c, shade, x - 12, -10, 24, 1.8);
    // Ivy winds up beside each one.
    for (let i = 0; i < 10; i++) disc(c, paint(i % 2 ? "#2c8a57" : "#46a866"), x * .71 + Math.sin(i * 1.7) * 2.6, -8 - i * 9, 4, 4.6);
  }
  box(c, stone, -78, -126, 156, 18, 1); box(c, shade, -78, -111, 156, 3);
  for (let x = -73; x < 74; x += 9) box(c, shade, x, -125, 4.6, 4);
  shape(c, stone, [[-84, -126], [0, -158], [84, -126]]);
  shape(c, shade, [[-60, -129], [0, -151], [60, -129]]);
  line(c, stone, 4.4, [[-82, -127], [0, -158], [82, -127]]);
  c.restore();

  // Which window is which, up where a kid can find it.
  windows.forEach((x, i) => badge(c, x, i === 1 ? -139 : -105, i, goal === i ? arrived : 0, dark, paint));

  // White columns, a brick walk and the green in the middle.
  for (const x of [-388, 6]) { box(c, steel, x, -156, 10, 158, 1); box(c, rib, x + 6.4, -156, 3.6, 158); box(c, steel, x - 3, -6, 16, 8, 1); }
  // The next customer steps up.
  const start: Point = [-118, 22], step = smooth(into, .1, .5);
  for (const [from, to] of [[-142, -98], [-98, -54]]) { c.beginPath(); c.moveTo(from, 24); c.quadraticCurveTo((from + to) / 2, 38, to, 24); c.strokeStyle = "#d23b3a"; c.lineWidth = 2.6; c.stroke(); }
  for (const at of [-142, -98, -54]) { box(c, "#f2b632", at - 1.4, 21, 2.8, 24, 1); disc(c, "#f2b632", at, 20.6, 3); disc(c, "#f2b632", at, 45, 6, 2); }
  for (let i = 0; i < 2; i++) {
    const next = queue[(turn + 1 + i) % 3][0], at = -118 + (i + 1 - smooth(into, .1, .3)) * 26;
    c.save(); c.translate(at, 14 + Math.sin(time * 2 + i) * 1.2); c.scale(1.2, 1.2); tickets[next](c, font); c.restore();
  }
  c.save();
  c.globalAlpha = smooth(into, 0, .08) * smooth(into, .62, .54);
  c.translate(mixed(start[0], windows[goal], step), mixed(start[1], -30, step) - Math.sin(step * Math.PI) * 24);
  c.scale(1.3, 1.3);
  tickets[kind](c, font);
  c.restore();
}

const produce = {
  apple(c: Ctx) { disc(c, "#e4392e", 0, 0, 4.2); box(c, "#6c4a34", -.5, -6, 1, 2.6); disc(c, "#5bb544", 1.8, -5, 1.8, 1); },
  orange(c: Ctx) { disc(c, "#ff9b30", 0, 0, 4.2); disc(c, "#ffc275", -1.2, -1.4, 1.1); },
  carrot(c: Ctx) { for (const a of [-.5, 0, .5]) turned(c, 0, -4, a, () => box(c, "#3da353", -.8, -7, 1.6, 7, .8)); shape(c, "#ff7f2a", [[-2.8, -4], [2.8, -4], [0, 8]]); },
  lettuce(c: Ctx) { disc(c, "#4faf49", 0, 0, 5.4, 4.6); disc(c, "#8fd35f", 0, 1, 3.4, 2.8); },
};
function crate(c: Ctx, x: number, y: number, w: number, kind: keyof typeof produce, paint: Paint) {
  for (let i = 0; i < Math.floor(w / 8); i++) { c.save(); c.translate(x + 5 + i * 8, y - 14 - i % 2 * 1.4); produce[kind](c); c.restore(); }
  box(c, paint("#c98d4e"), x, y - 12, w, 12, 1);
  for (const dy of [-8.6, -4.6]) box(c, paint("#8f5d31"), x, y + dy, w, 1.1);
}
function pin(c: Ctx, x: number, y: number, size: number, color: string, dark: boolean, mark?: () => void) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  if (dark) glow(c, color + "80", 0, -17, 30);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-3, -9, -12, -11, -12, -20); c.arc(0, -20, 12, Math.PI, 0); c.bezierCurveTo(12, -11, 3, -9, 0, 0);
  c.fillStyle = color; c.fill();
  disc(c, "#ffffff", 0, -20, 8);
  c.translate(0, -20);
  mark?.();
  c.restore();
}

// Plentiful's bag, as tall as the buildings around it, with a pantry open inside.
function bag(c: Ctx, { time, dark, font }: Scene, paint: Paint) {
  const blue = paint("#2a63b8"), deep = paint("#1d4a94"), light = paint("#4a86d8"), cream = dark ? "#c3cfe6" : "#ffffff", lit = dark ? "#ffd58c" : "#fff1cf", wood = "#b57a48", oak = "#8f5d31";
  // Everything that wouldn't fit. A breeze moves the greens.
  const sway = Math.sin(time * 1.3) * .035;
  turned(c, -58, -146, -.2 + sway * .4, () => {
    box(c, paint("#d9924a"), -17, -72, 34, 96, 17); box(c, paint("#efb56f"), -12, -68, 12, 86, 6);
    for (let i = 0; i < 4; i++) line(c, paint("#a8642a"), 3, [[-9, -50 + i * 17], [9, -58 + i * 17]]);
  });
  for (const [a, h] of [[-.5, 52], [.42, 54], [-.2, 66], [.12, 72]]) turned(c, -8, -140, a + sway * 1.4, () => {
    c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-25, -h * .3, -19, -h * .9, 0, -h); c.bezierCurveTo(19, -h * .9, 25, -h * .3, 0, 10); c.fillStyle = paint(a > 0 ? "#38b98f" : "#2aa27c"); c.fill();
    line(c, paint("#9be3c0"), 2, [[0, 0], [0, -h + 10]]);
    for (const y of [.3, .52, .72]) for (const s of [-1, 1]) line(c, paint("#9be3c0"), 1.3, [[0, -h * y], [s * 9, -h * y - 8]]);
  });
  c.save();
  c.translate(48, -140);
  box(c, cream, -18, -46, 36, 60, 1); shape(c, dark ? "#a9b8d8" : "#dbe9f2", [[-18, -46], [-10, -66], [10, -66], [18, -46]]); box(c, cream, -11, -74, 22, 9, 1);
  box(c, paint("#38b0d8"), -18, -34, 36, 20); disc(c, cream, 0, -24, 6.4);
  c.restore();
  disc(c, paint("#e4392e"), 22, -146, 19); disc(c, "#ffffff40", 15, -153, 6, 4.4); turned(c, 22, -163, .3, () => { box(c, oak, -1, -8, 2.4, 9, 1); disc(c, paint("#46a866"), 6, -6, 6, 3); });
  for (const [x, a] of [[78, .34], [70, .1]]) turned(c, x, -146, a + sway, () => {
    for (const b of [-.4, 0, .4]) turned(c, 0, -26, b, () => box(c, paint("#3da353"), -1.8, -24, 3.6, 26, 1.8));
    shape(c, paint("#ff7f2a"), [[-10, -24], [0, -30], [10, -24], [2, 20], [-2, 20]]); for (const y of [-16, -6]) line(c, paint("#d95f12"), 1.6, [[-6, y], [1, y + 1]]);
  });

  // The bag, with a pleat down one side.
  shape(c, blue, [[-92, -138], [96, -138], [100, 4], [-96, 4]]);
  shape(c, deep, [[96, -138], [120, -130], [122, 0], [100, 4]]);
  shape(c, light, [[96, -138], [108, -134], [111, 2], [100, 4]]);
  // The top edge is pinked, like a paper bag's.
  shape(c, light, [[-92, -138], ...Array.from({ length: 24 }, (_, i): Point => [-92 + i * 8.17, i % 2 ? -138 : -144]), [96, -138], [96, -132], [-92, -132]]);
  // The handle smiles.
  c.lineWidth = 8; c.strokeStyle = cream;
  c.beginPath(); c.moveTo(-32, -122); c.bezierCurveTo(-30, -90, 34, -90, 36, -122); c.stroke();
  for (const x of [-32, 36]) disc(c, cream, x, -122, 6);

  // Shelves of groceries behind an open shutter.
  box(c, cream, -82, -86, 112, 58, 3);
  box(c, lit, -78, -82, 104, 50, 1);
  const goods = ["can", "jar", "bread", "box", "can", "milk", "jar", "can", "box", "can", "bread", "jar", "milk", "can", "box", "jar"];
  for (const [row, y] of [-59, -36].entries()) {
    box(c, wood, -78, y, 104, 3);
    for (let i = 0; i < 8; i++) {
      const x = -75 + i * 12.6, item = goods[row * 8 + i], color = ["#e4572e", "#2f8fd3", "#f2b632", "#33a873"][(i + row) % 4];
      if (item === "can") { box(c, color, x, y - 13, 9, 13, 1); box(c, "#dfe7ec", x, y - 14, 9, 2, 1); box(c, "#ffffff", x, y - 9, 9, 3.8); }
      if (item === "jar") { box(c, color, x, y - 13, 9, 13, 2.4); box(c, oak, x + 1, y - 15.6, 7, 3, .8); box(c, "#ffffffb0", x + 1.8, y - 10, 1.8, 7, .8); }
      if (item === "bread") { box(c, "#d9924a", x - .5, y - 10, 11, 10, [5, 5, 1, 1]); for (const dx of [2, 5, 8]) line(c, "#a8642a", 1, [[x + dx - 1, y - 8.4], [x + dx, y - 6]]); }
      if (item === "milk") { box(c, "#ffffff", x, y - 14, 9, 14, .8); shape(c, "#cfe0ec", [[x, y - 14], [x + 4.5, y - 18.4], [x + 9, y - 14]]); box(c, "#2f8fd3", x, y - 8, 9, 4.4); }
      if (item === "box") { box(c, color, x, y - 16, 10, 16, .8); disc(c, "#ffffff", x + 5, y - 8.6, 3); }
    }
  }
  // Teal and white, over the counter.
  for (let i = 0; i < 10; i++) box(c, i % 2 ? cream : paint("#38b98f"), -88 + i * 12.4, -96, 12.5, 18, [0, 0, 6, 6]);
  box(c, cream, -90, -99, 128, 5, 1);
  box(c, paint(wood), -88, -31, 124, 7, 1);
  // A door cut into the front.
  box(c, cream, 46, -78, 42, 82, [21, 21, 0, 0]); box(c, lit, 50, -74, 34, 78, [17, 17, 0, 0]);
  shape(c, deep, [[84, -58], [84, 4], [70, 8], [70, -66]]); shape(c, light, [[81, -52], [81, -26], [73, -24], [73, -55]]); disc(c, "#ffcf4a", 73.4, -14, 1.6);
  if (dark) { glow(c, "#ffcf7a59", -26, -56, 84); glow(c, "#ffcf7a59", 66, -32, 48); }
  crate(c, -84, 4, 36, "apple", paint); crate(c, -42, 4, 36, "lettuce", paint); crate(c, 0, 4, 36, "orange", paint);
  // The next open time, held for one family.
  c.save();
  c.translate(-114, 6);
  for (const s of [-1, 1]) line(c, paint("#6c4a34"), 3, [[s * 15, 30], [s * 11, -14]]);
  box(c, paint("#6c4a34"), -22, -20, 44, 42, 3); box(c, "#24433b", -19, -17, 38, 36, 2);
  ring(c, "#7fe0bf", 2, 0, -6.4, 6); line(c, "#7fe0bf", 1.7, [[0, -9.8], [0, -6.4], [2.8, -5]]);
  words(c, "#ffffff", font, 13, "4:30", 0, 9.4);
  c.restore();
}

function van(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const white = dark ? "#b4c6e4" : "#ffffff", teal = paint("#38b98f"), glass = dark ? "#31507f" : "#5aa7c6";
  box(c, white, 0, -58, 68, 48, [6, 3, 0, 3]);
  c.fillStyle = white;
  c.beginPath(); c.moveTo(66, -48); c.lineTo(80, -48); c.quadraticCurveTo(87, -47, 90, -31); c.quadraticCurveTo(101, -29, 101, -20); c.lineTo(101, -10); c.lineTo(66, -10); c.fill();
  shape(c, glass, [[72, -43], [80, -43], [86, -30], [72, -30]]);
  box(c, teal, 0, -23, 101, 5);
  // Plentiful's bag, on the side.
  shape(c, paint("#2a63b8"), [[22, -44], [44, -44], [45, -27], [21, -27]]);
  for (const [x, a] of [[27, -.3], [33, 0], [39, .3]]) turned(c, x, -44, a, () => disc(c, x === 33 ? paint("#e4392e") : teal, 0, -3, 3, 4.6));
  c.lineWidth = 1.8; c.strokeStyle = white; c.beginPath(); c.arc(33, -40, 4.6, .3, Math.PI - .3); c.stroke();
  line(c, "#93a4b3", 1.2, [[68, -46], [68, -12]]);
  box(c, "#93a4b3", 71, -27, 5, 1.6, .8);
  disc(c, "#fff2c4", 99, -21, 2.4, 3.2);
  box(c, "#4a5a68", -2, -11, 105, 4, 2);
  for (const x of [19, 82]) { disc(c, "#17212c", x, -8, 9.4); disc(c, "#aebcc8", x, -8, 4.6); turned(c, x, -8, time * .4, () => { for (let i = 0; i < 5; i++) disc(c, "#4a5a68", Math.cos(i * 1.257) * 2.6, Math.sin(i * 1.257) * 2.6, .8); }); }
}

// City brownstones, with a pantry never far away.
function row(c: Ctx, x: number, dark: boolean, paint: Paint) {
  ["#9a5a42", "#b98a5e", "#7d4a3c"].forEach((color, i) => {
    const wall = paint(color), trim = mix(color, dark ? "#152347" : "#ffffff", dark ? .62 : .42), left = x + i * 36, h = 96 + i % 2 * 9;
    box(c, wall, left, -h, 35, h);
    box(c, trim, left - 1.5, -h - 4, 38, 6, 1); for (let k = 0; k < 5; k++) box(c, trim, left + 1.4 + k * 7.4, -h + 2, 2.8, 4);
    for (let floor = 0; floor < 3; floor++) for (const dx of [5, 20]) {
      if (floor === 2 && dx === 5) continue;
      box(c, trim, left + dx - 1, -h + 11 + floor * 25, 11, 2.4, 1);
      box(c, dark ? ((i + floor + dx) % 3 ? "#ffce7a" : "#33497c") : "#cfe6ee", left + dx, -h + 13.4 + floor * 25, 9, 14, .8); box(c, wall, left + dx, -h + 19.6 + floor * 25, 9, 1.4);
    }
    // The stoop.
    box(c, mix(color, "#0c1526", .4), left + 5, -34, 10, 22, [5, 5, 0, 0]); for (let k = 0; k < 4; k++) box(c, trim, left + 3 - k * 1.6, -12 + k * 3, 14 + k * 3.2, 3);
  });
}

export function community(c: Ctx, scene: Scene) {
  const { time, dark, anchor } = scene, paint = evening(dark), size = clamp(anchor / 380, .7, 1);
  rise(c, lawn(dark), 366 * size, 74);
  c.translate(0, -72);
  c.scale(size, size);
  c.lineCap = c.lineJoin = "round";
  row(c, 264, dark, paint);
  tree(c, 392, 0, 92, paint("#57b769"), paint("#6c5545"));
  // Pantries near you.
  for (const [x, y, s, color] of [[281, -110, .92, "#38a98a"], [317, -119, 1.1, "#2a63b8"], [354, -110, .92, "#ff9b30"]] as const) pin(c, x, y + Math.sin(time * 2 + x) * 2, s, color, dark);
  // Brick underfoot, the way it is in town.
  const walk = paint("#b9694c"), joint = paint("#99523a");
  box(c, walk, -394, -1, 416, 9, 2);
  for (let i = 0; i < 46; i++) line(c, joint, 1.2, i % 2 ? [[-392 + i * 9, 0], [-384 + i * 9, 7]] : [[-384 + i * 9, 0], [-392 + i * 9, 7]]);
  towne(c, scene, paint);
  box(c, dark ? "#7286ad" : "#d3d8d6", 22, 0, 366, 8, 2); box(c, dark ? "#a3b5d6" : "#f0efe8", 22, 0, 366, 3);
  c.save(); c.translate(148, 0); bag(c, scene, paint); c.restore();
  c.save(); c.translate(276, 8); van(c, scene, paint); c.restore();
  // Raised beds, ready to pick.
  for (const [x, kind] of [[84, "carrot"], [154, "lettuce"], [224, "carrot"], [294, "lettuce"]] as const) {
    box(c, paint("#5d3c28"), x + 2, 30, 58, 7, 2);
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(x + 7 + i * 9.6, kind === "carrot" ? 33 : 28); c.beginPath(); c.rect(-9, -20, 18, kind === "carrot" ? 18 : 40); c.clip();
      turned(c, 0, 0, Math.sin(time * 1.6 + i) * .06, () => produce[kind](c)); c.restore();
    }
    box(c, paint("#c98d4e"), x, 33, 62, 13, 1.4);
    box(c, paint("#8f5d31"), x, 39, 62, 1.2);
  }
}
