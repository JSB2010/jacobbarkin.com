// A street with one building for each featured project: a wrapped-up toy shop for Kenzi's Causes,
// Kent Denver's middle school on a snow day, Lucky Sparrow's mahjong room, a brick Tudor in
// Crestmoor Park and a hall held up by pencils for Safe Online Exam.
import { box, clamp, disc, evening, glow, line, mix, mixed, pane, ring, rise, shape, smoke, smooth, tree, turned, words, type Ctx } from "./draw";
import { lawn, type Scene } from "./landmarks";

type Paint = (color: string) => string;
const pale = (dark: boolean, color: string) => dark ? "#b4c6e4" : color;

function bear(c: Ctx, dark: boolean, time: number) {
  const paint = (color: string) => dark ? mix(color, "#3a2a5c", .3) : color;
  const fur = paint("#d18a4d"), light = paint("#ffdcae"), ink = "#2a1c14";
  for (const s of [-1, 1]) { disc(c, fur, s * 13, -56, 6.5); disc(c, light, s * 13, -56, 3.2); }
  disc(c, fur, 0, -17, 20, 19);
  disc(c, light, 0, -15, 11.5, 12);
  turned(c, 15, -25, -1.05 + Math.sin(time * 4) * .3, () => disc(c, fur, 9, 0, 12, 5.5));
  disc(c, fur, -18, -16, 5.5, 11);
  for (const s of [-1, 1]) { disc(c, fur, s * 15, -4, 10, 7); disc(c, light, s * 18, -4, 4.4, 4.6); }
  disc(c, fur, 0, -43, 17, 15);
  disc(c, light, 0, -38, 8, 6);
  disc(c, ink, 0, -41, 2.8, 2);
  for (const s of [-1, 1]) disc(c, ink, s * 6.5, -46, 1.7);
  // Dressed for the holidays.
  box(c, "#d8362f", -11, -31, 22, 5, 2.5);
  turned(c, 7, -28, .25, () => box(c, "#d8362f", -3, 0, 6, 13, 2));
}

function gift(c: Ctx, x: number, w: number, h: number, wrap: string, ribbon: string, y = 0) {
  box(c, wrap, x, y - h, w, h, 1.5);
  box(c, "#00000022", x, y - h + 4, w, 2);
  box(c, ribbon, x + w / 2 - 1.6, y - h, 3.2, h);
  for (const s of [-1, 1]) ring(c, ribbon, 1.8, x + w / 2 + s * 3, y - h - 2.4, 2.6);
}

// The whole shop is a present, bow and all. The toy train runs along its lid.
function toyShop(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const wrap = paint("#d8383f"), deep = paint("#a9262f"), dot = paint("#ef6a68"), gold = dark ? "#d9a432" : "#ffca42", shade = dark ? "#a87a22" : "#e0a21f", cream = pale(dark, "#fff6e2"), teal = paint("#136f74");
  const lit = dark ? "#ffce7a" : "#fff0c9";
  box(c, wrap, 0, -122, 134, 122);
  for (let row = 0; row < 7; row++) for (let i = 0; i < 9 - row % 2; i++) turned(c, 7 + i * 15 + row % 2 * 7.5, -112 + row * 15, Math.PI / 4, () => box(c, dot, -2, -2, 4, 4, .8));
  box(c, gold, 57, -122, 20, 122); box(c, shade, 57, -122, 3, 122); box(c, shade, 74, -122, 3, 122);
  // A bear waves from upstairs, next to blocks and a rocking horse.
  for (const x of [6, 82]) {
    box(c, cream, x - 2, -106, 50, 48, [25, 25, 2, 2]);
    box(c, lit, x + 1.5, -102.5, 43, 42, [21, 21, 0, 0]);
  }
  c.save();
  c.beginPath(); c.roundRect(7.5, -102.5, 43, 42, [21, 21, 0, 0]); c.clip();
  c.translate(29, -48); c.scale(.9, .9);
  bear(c, dark, time);
  c.restore();
  turned(c, 104, -61, Math.sin(time * 3) * .13, () => {
    ring(c, "#2d6fb5", 2.8, 0, -14, 14, .5, 2.64);
    box(c, "#9a5b2f", -11, -19, 20, 8, 4);
    for (const dx of [-9, 5]) box(c, "#9a5b2f", dx, -14, 3, 11);
    shape(c, "#9a5b2f", [[4, -17], [10, -32], [18, -27], [16, -23], [11, -23], [10, -14]]);
    line(c, "#f2b632", 2.4, [[4, -20], [9, -32]]); line(c, "#f2b632", 2.4, [[-11, -17], [-15, -8]]);
    box(c, "#e4392e", -5, -21, 9, 4, 1.4);
  });
  for (const [x, y, color] of [[119, -71, "#1f8fd0"], [119, -80, "#33b27b"]] as const) box(c, color, x - 3, y, 9, 9, 1);
  for (const x of [4, 80]) box(c, cream, x - 2, -60, 54, 4.6, 1);
  // The lid, and a bow as wide as the door is tall.
  box(c, deep, -4, -122, 142, 4);
  box(c, wrap, -7, -141, 148, 20, 2); box(c, "#ffffff24", -7, -141, 148, 3, 2);
  box(c, gold, 55, -141, 24, 20); box(c, shade, 55, -141, 3, 20); box(c, shade, 76, -141, 3, 20);
  const lap = (time * 15 + 50) % 210 - 38;
  c.save();
  c.beginPath(); c.rect(-7, -166, 148, 27); c.clip();
  for (let i = 0; i < 4; i++) {
    const x = lap - i * 14;
    box(c, ["#1f8fd0", "#33a873", "#f2b632", "#8a5bc0"][i], x, -152, 12, 8, 1.4);
    if (!i) { box(c, "#1f8fd0", x, -158, 5.4, 7, 1); box(c, "#26364a", x + 7.4, -157, 2.6, 6); disc(c, "#ffffffb0", x + 5 - time * 9 % 9, -162 - time * 3 % 3, 2.4); }
    for (const dx of [3, 9]) disc(c, "#26364a", x + dx, -143, 2.1);
  }
  c.restore();
  for (const s of [-1, 1]) {
    turned(c, 67, -142, s * .16, () => {
      shape(c, shade, [[0, 0], [s * 27, 18], [s * 17, 20], [s * 13, 27], [s * -2, 4]]);
    });
    c.beginPath(); c.moveTo(67, -145); c.bezierCurveTo(67 + s * 10, -181, 67 + s * 47, -181, 67 + s * 41, -157); c.bezierCurveTo(67 + s * 37, -141, 67 + s * 14, -140, 67, -145); c.fillStyle = gold; c.fill();
    c.beginPath(); c.moveTo(67 + s * 7, -149); c.bezierCurveTo(67 + s * 14, -168, 67 + s * 35, -170, 67 + s * 32, -157); c.bezierCurveTo(67 + s * 28, -148, 67 + s * 15, -146, 67 + s * 7, -149); c.fillStyle = shade; c.fill();
  }
  box(c, gold, 58, -155, 18, 16, 6); box(c, "#ffffff4d", 61, -153, 4, 11, 2);
  // Lights strung along the lid.
  for (let i = 0; i < 3; i++) for (let b = 0; b < 5; b++) {
    const t = b / 5 + .1, x = i * 44.6 + t * 44.6, y = -119 + t * (1 - t) * 34, on = Math.sin(time * 2.6 + i * 5 + b * 2) > -.45;
    disc(c, on ? ["#ffd54d", "#5fd0ff", "#ffffff", "#7de3a8"][(i + b) % 4] : deep, x, y, 2.3);
  }
  // Two window displays, and the door between them.
  box(c, deep, 3, -46, 128, 46);
  for (const x of [8, 87]) { box(c, cream, x - 2, -41, 43, 34, 2); box(c, lit, x, -39, 39, 30); }
  // A top spins in the first one, and a robot marches.
  turned(c, 21, -10, Math.sin(time * 5) * .1, () => { shape(c, "#2f8fd3", [[-10, -13], [10, -13], [0, 0]]); disc(c, "#5fd0ff", 0, -13, 10, 3); box(c, "#e4572e", -1.2, -21, 2.4, 9, 1); });
  c.save(); c.translate(37, -10 - Math.abs(Math.sin(time * 4)) * 1.4);
  box(c, "#8a9aa8", -6, -15, 12, 10, 1.6); box(c, "#b9c6d0", -4.6, -24, 9.2, 8, 1.6); line(c, "#8a9aa8", 1.2, [[0, -24], [0, -27.5]]); disc(c, "#e4392e", 0, -28, 1.4);
  for (const s of [-1, 1]) { disc(c, "#1b7fd0", s * 2.2, -20.4, 1.2); box(c, "#5d6d7b", s * 3.4 - 1.6, -5, 3.2, 5 + s * Math.sin(time * 4) * 1.2, .8); box(c, "#b9c6d0", s * 7.4 - 1.2, -14, 2.4, 8, 1.2); }
  disc(c, "#ffd34f", 0, -10, 2); c.restore();
  gift(c, 90, 12, 13, "#e4572e", gold, -9); gift(c, 102, 10, 19, "#2f8fd3", "#ffffff", -9); gift(c, 112, 12, 11, "#33a873", gold, -9);
  box(c, teal, 54, -41, 26, 41, [2, 2, 0, 0]);
  box(c, lit, 58, -37, 18, 21, 1);
  ring(c, paint("#2c8a57"), 3.4, 67, -27, 5.4);
  disc(c, "#e4392e", 67, -21.4, 1.8);
  disc(c, gold, 76, -13, 1.5);
  for (let i = 0; i < 10; i++) box(c, i % 2 ? "#ffffff" : teal, -1 + i * 13.6, -54, 13.6, 14, [0, 0, 6, 6]);
  if (dark) glow(c, "#ffc86b55", 67, -24, 74);
}

// Kent Denver's middle school, closed by one small cloud, and the text that lets everyone know.
function alerts(c: Ctx, { time, dark, font }: Scene, paint: Paint) {
  const wood = paint("#a5683f"), board = paint("#86502e"), brick = paint("#a4553d"), soffit = dark ? "#d99a4e" : "#d99a5b", roof = dark ? "#38486b" : "#4a545c", snow = dark ? "#cadbf2" : "#ffffff", lit = dark ? "#ffce7a" : "#a8d8e8", frame = dark ? "#22304f" : "#34404a", white = pale(dark, "#f8f4ea");
  // The glass link between the wings.
  box(c, lit, 28, -66, 24, 66); for (const x of [33.4, 39.4, 45.4]) box(c, frame, x, -66, 1.4, 66); for (const y of [-46, -24]) box(c, frame, 28, y, 24, 1.4);
  shape(c, roof, [[26, -70], [54, -74], [54, -69], [26, -65]]); shape(c, snow, [[26, -73], [54, -77], [54, -73], [26, -69]]);
  // Each wing is clad in wood, with brick piers and a roof like a wing.
  shape(c, wood, [[-8, 0], [-8, -100], [30, -86], [30, 0]]);
  for (let x = -4; x < 30; x += 5) line(c, board, 1, [[x, -30], [x, -97 + (x + 8) * .36]]);
  shape(c, wood, [[48, -32], [48, -112], [86, -96], [86, -32]]);
  for (let x = 52; x < 86; x += 5) line(c, board, 1, [[x, -33], [x, -109 + (x - 48) * .42]]);
  for (const [x, w] of [[-8, 5], [24, 7], [47, 7], [80, 6]]) { box(c, brick, x, -34, w, 34); for (let y = -31; y < 0; y += 5) box(c, "#4d1c1430", x, y, w, 1); }
  for (const [x, w] of [[-3, 27], [54, 26]]) { box(c, lit, x, -29, w, 29); for (let i = 1; i < 4; i++) box(c, frame, x + i * w / 4 - .7, -29, 1.4, 29); box(c, frame, x, -30.5, w, 2.4); }
  for (const [x, y, w, h] of [[-3, -76, 12, 22], [14, -72, 10, 20], [54, -82, 11, 24], [70, -78, 10, 22]]) { pane(c, x, y, w, h, frame, lit); box(c, snow, x - 2.6, y + h + 1.4, w + 5, 3, 1.5); }
  for (const [left, right, low, high] of [[-15, 36, -84, -106], [40, 94, -92, -120]]) {
    shape(c, soffit, [[left, high + 4], [right, low + 4], [right, low + 7], [left + 9, high + 12]]);
    shape(c, roof, [[left, high], [right, low], [right, low + 4.6], [left, high + 4.6]]);
    shape(c, snow, [[left - 1, high - 5], [left + 14, high - 1.4], [mixed(left, right, .55), mixed(high, low, .55) - 7], [right + 1, low - 5], [right + 1, low + .6], [left - 1, high + .6]]);
    for (const [t, h] of [[.12, 7], [.2, 4], [.82, 5], [.9, 8]]) shape(c, "#dff1ff", [[mixed(left, right, t) - 1.4, mixed(high, low, t) + 4], [mixed(left, right, t) + 1.4, mixed(high, low, t) + 5], [mixed(left, right, t), mixed(high, low, t) + 5 + h]]);
  }
  disc(c, snow, 4, 0, 24, 4.4); disc(c, snow, 72, 0, 22, 4.4); box(c, white, 30, -2, 20, 4, 1);
  for (let i = 0; i < 18; i++) {
    const t = (time * .22 + i * .618) % 1;
    c.globalAlpha = clamp((1 - t) * 5) * clamp(t * 8);
    disc(c, "#ffffff", 38 + Math.sin(i * 91.7) * 47 + Math.sin(time + i) * 3, -168 + t * 158, 1.9);
  }
  c.globalAlpha = 1;
  const cloud = dark ? "#8fa2cc" : "#eef6fb";
  for (const [x, y, r] of [[2, -174, 11], [23, -182, 16], [49, -180, 15], [72, -174, 11]]) disc(c, cloud, x, y, r);
  box(c, cloud, -9, -176, 92, 13, 6);

  // The same news in the languages families speak at home.
  const beat = (time + 5) % 8;
  turned(c, 116, 0, .035, () => {
    if (dark) glow(c, "#7fd0ff48", 0, -70, 96);
    box(c, "#131d2a", -30, -136, 60, 136, 10);
    box(c, paint("#2f86c8"), -26, -131, 52, 126, 7);
    shape(c, paint("#5fb0dc"), [[-26, -34], [-8, -62], [4, -46], [13, -58], [26, -38], [26, -5], [-26, -5]]);
    box(c, "#131d2a", -9, -128.5, 18, 5, 2.5);
    words(c, "#ffffff", font, 15, "5:42", 0, -113);
  });
  (["Snow day", "Día de nieve", "下雪停课"] as const).forEach((text, i) => {
    const show = smooth(beat, .4 + i * 1.1, .8 + i * 1.1) * smooth(beat, 7.9, 7.4), y = -100 + i * 24 + (1 - show) * 8;
    c.globalAlpha = show;
    box(c, "#0b223845", 71, y + 2, 86, 20, 6);
    box(c, "#ffffff", 71, y, 86, 20, 6);
    box(c, ["#1c3f6e", "#d23f3a", "#1c3f6e"][i], 75, y + 4, 12, 12, 3.5);
    for (let k = 0; k < 3; k++) turned(c, 81, y + 10, k * Math.PI / 3, () => box(c, "#ffffff", -4, -.6, 8, 1.2));
    words(c, "#17212c", font, 10, text, 91, y + 10.5, "left");
  });
  c.globalAlpha = 1;
}

const face = {
  dots(c: Ctx) { for (const [x, y, color] of [[-4.5, -8, "#1f62ad"], [4.5, -8, "#1f8f62"], [0, 0, "#d0382f"], [-4.5, 8, "#1f8f62"], [4.5, 8, "#1f62ad"]] as const) { ring(c, color, 1.8, x, y, 2.6); disc(c, color, x, y, .9); } },
  bamboo(c: Ctx) { for (const [x, y] of [[0, -7], [-5, 6], [0, 6], [5, 6]]) { box(c, x ? "#1f8f62" : "#d0382f", x - 1.5, y - 5, 3, 10, 1.5); } },
  dragon(c: Ctx) { ring(c, "#d0382f", 2, 0, 0, 6.4, .5, 5.4); disc(c, "#d0382f", 5, -4.6, 2.3); line(c, "#1f8f62", 1.8, [[-3, 3], [0, -2], [4, 2]]); },
  flower(c: Ctx) { for (let i = 0; i < 5; i++) disc(c, "#d81b72", Math.sin(i * 1.257) * 4.6, -2 - Math.cos(i * 1.257) * 4.6, 2.8); disc(c, "#ffc542", 0, -2, 2); line(c, "#1f8f62", 1.6, [[0, 5], [0, 11]]); },
};
function tile(c: Ctx, x: number, y: number, dark: boolean, print: (c: Ctx) => void) {
  c.save();
  c.translate(x, y);
  box(c, dark ? "#1a6660" : "#0f7a63", -8, -32, 21, 32, 3.5);
  box(c, dark ? "#d3def2" : "#fffaf0", -11, -32, 21, 32, 3.5);
  c.translate(-.5, -16);
  print(c);
  c.restore();
}

function mahjong(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const navy = paint("#1b2a52"), deep = paint("#121d3c"), pink = dark ? "#d2307a" : "#de2a7c", cream = pale(dark, "#fff4e2"), lit = dark ? "#ffc56e" : "#ffe9bd", wood = paint("#9b5f38");
  box(c, navy, 0, -112, 130, 112);
  for (let x = 10; x < 130; x += 11) box(c, "#ffffff0d", x, -112, 1.4, 112);
  // The parapet is a rack of tiles, with a lucky sparrow on top.
  [face.dots, face.bamboo, face.dragon, face.flower].forEach((print, i) => { c.save(); c.translate(21 + i * 30, -114); c.scale(1.26, 1.26); tile(c, 0, 0, dark, print); c.restore(); });
  box(c, wood, -4, -117, 138, 8, 3);
  box(c, paint("#6f4127"), -4, -111, 138, 3, 1);
  const hop = Math.abs(Math.sin(time * 2.2)) * (Math.sin(time * .55) > 0 ? 7 : 0);
  c.save();
  c.translate(50, -154 - hop);
  c.scale(1.12, 1.12);
  for (const x of [-2, 3]) line(c, "#8a5a2b", 1.4, [[x, -6], [x, 0]]);
  shape(c, paint("#8f5a3a"), [[-9, -13], [-25, -18 - hop * .4], [-23, -10], [-8, -8]]);
  disc(c, paint("#b57a4c"), 0, -13, 12.5, 9);
  disc(c, paint("#f5e2c8"), 4, -10, 8, 5.4);
  disc(c, paint("#8f5a3a"), 9, -21, 7, 6.4);
  disc(c, paint("#f5e2c8"), 11, -19, 4, 3.4);
  shape(c, "#f2b632", [[15, -23], [22, -20], [15, -18]]);
  disc(c, "#1b1410", 11.4, -22.6, 1.3);
  turned(c, -3, -15, hop ? Math.sin(time * 30) * .5 : .1, () => disc(c, paint("#7a4a2e"), -3, 0, 8.5, 4.4));
  c.restore();
  // Lanterns sway under a pink awning.
  for (let i = 0; i < 11; i++) box(c, i % 2 ? cream : pink, 2 + i * 11.5, -106, 11.6, 16, [0, 0, 6, 6]);
  box(c, pink, 0, -108, 130, 4, 1);
  for (const [i, x] of [16, 41, 90, 115].entries()) turned(c, x, -92, Math.sin(time * 1.6 + i) * .1, () => {
    if (dark) glow(c, "#ff7a5a70", 0, 9, 18);
    line(c, "#f2b632", 1.2, [[0, -2], [0, 3]]);
    disc(c, paint("#e4392e"), 0, 9, 7.4, 6.4); disc(c, dark ? "#ff9b6a" : "#ff6a54", 0, 9, 3, 6.2); box(c, "#f2b632", -3, 2.4, 6, 1.8, .6); box(c, "#f2b632", -3, 14, 6, 1.8, .6); line(c, "#f2b632", 1.2, [[0, 15.6], [0, 20]]);
  });

  // Four seats around a table under the lamp. They fill up as people book.
  box(c, cream, 8, -72, 82, 58, 2);
  box(c, lit, 11, -69, 76, 52);
  box(c, paint("#e9b98a"), 11, -26, 76, 9);
  line(c, deep, 1.4, [[49, -69], [49, -60]]);
  shape(c, pink, [[40, -54], [45, -61], [53, -61], [58, -54]]);
  shape(c, "#fff6cc70", [[41, -53], [57, -53], [70, -36], [28, -36]]);
  const seats = Math.floor(time / 1.3) % 6;
  for (let i = 0; i < 4; i++) {
    const x = [19, 33, 65, 79][i], taken = seats > i;
    box(c, taken ? pink : paint("#9fb0c4"), x - 5, -45, 10, 14, [5, 5, 1, 1]);
    for (const dx of [-4, 2.6]) box(c, wood, x + dx, -32, 1.6, 13);
  }
  box(c, paint("#177a60"), 24, -37, 50, 5, 1);
  box(c, wood, 22, -33, 54, 3, 1);
  for (const x of [28, 67]) box(c, wood, x, -31, 3, 13);
  for (let i = 0; i < 8; i++) { box(c, "#fffaf0", 28 + i * 5.4, -42, 4.8, 5.4, 1); box(c, "#0f7a63", 28 + i * 5.4, -38.2, 4.8, 1.6); }
  box(c, cream, 48, -72, 2, 11);
  // A pink door, and a plum branch growing over it.
  box(c, cream, 97, -58, 27, 58, 2);
  box(c, pink, 100, -55, 21, 55, 1);
  box(c, lit, 103.5, -50, 14, 21, 7);
  disc(c, "#ffc542", 117.5, -23, 1.7);
  line(c, paint("#7a4a33"), 2.4, [[128, -76], [115, -71], [104, -73], [95, -67]]);
  line(c, paint("#7a4a33"), 1.6, [[115, -71], [109, -64]]);
  for (const [x, y, r] of [[122, -74, 3], [113, -70, 3.4], [103, -74, 3], [96, -66, 2.7], [109, -63, 2.4]]) { disc(c, "#ff9cc6", x, y, r); disc(c, "#ffffff", x, y, r * .36); }
  for (const [x, w] of [[12, 34], [50, 34]]) { box(c, wood, x, -13, w, 8, 1); for (let i = 0; i < 5; i++) disc(c, i % 2 ? "#ff9cc6" : paint("#2f9460"), x + 4 + i * 6.6, -14, 3.4); }
  if (dark) glow(c, "#ffbf5e4d", 49, -42, 66);
}

// Brick and half-timber, like the neighborhood's Tudors.
function crestmoor(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const brick = paint("#b0614a"), row = "#54201c22", slate = paint("#56616f"), edge = paint("#3f4855"), plaster = pale(dark, "#f6ead2"), timber = paint("#5b3d2c");
  const lit = dark ? "#ffce7a" : "#cfeaf5", leaf = paint("#2c8a57");
  tree(c, 112, 0, 158, paint("#46a866"), paint("#6c5545"));
  // Chimney, main roof and the long wall below it.
  box(c, brick, 88, -124, 15, 60);
  box(c, plaster, 86, -126, 19, 5, 1);
  smoke(c, dark ? "#8fa0c6" : "#ffffff", 95, -128, time);
  box(c, brick, 6, -52, 112, 52);
  shape(c, slate, [[-1, -50], [19, -98], [105, -98], [125, -50]]);
  for (let y = -92; y < -52; y += 8) line(c, edge, 1.2, [[19 - (y + 98) * .417, y], [105 + (y + 98) * .417, y]]);
  // The tall front gable.
  shape(c, brick, [[6, 0], [6, -56], [36, -112], [66, -56], [66, 0]]);
  for (let y = -48; y < 0; y += 6) box(c, row, 6, y, 112, 1.4);
  shape(c, plaster, [[13, -66], [36, -108], [59, -66]]);
  for (const x of [24, 36, 48]) box(c, timber, x - 1.5, x === 36 ? -106 : -84, 3, x === 36 ? 40 : 18);
  line(c, timber, 2.6, [[24, -68], [36, -82], [48, -68]]);
  box(c, timber, 8, -69, 56, 4);
  line(c, edge, 6, [[0, -51], [36, -116], [72, -51]]);
  for (const x of [16, 37]) {
    pane(c, x, -53, 17, 25, plaster, lit);
    for (const y of [-47, -34]) box(c, plaster, x, y, 17, 1);
  }
  box(c, plaster, 12, -27, 46, 3.4, 1);
  // An arched front door under its own little gable.
  shape(c, brick, [[72, 0], [72, -42], [86, -66], [100, -42], [100, 0]]);
  line(c, edge, 4.6, [[68, -38], [86, -69], [104, -38]]);
  box(c, plaster, 76, -40, 20, 40, [10, 10, 0, 0]);
  box(c, paint("#1f6a52"), 78.5, -37, 15, 37, [7.5, 7.5, 0, 0]);
  box(c, lit, 82, -32, 8, 9, [4, 4, 1, 1]);
  disc(c, "#ffc542", 91, -17, 1.4);
  pane(c, 104, -40, 9, 17, plaster, lit);
  box(c, plaster, 72, -3, 28, 4, 1);
  for (const [x, r] of [[13, 8], [27, 10], [42, 9], [56, 8], [109, 9], [121, 8]]) disc(c, leaf, x, -3, r, r * .92);
  for (let i = 0; i < 9; i++) disc(c, ["#ffbc35", "#f26377", "#ffffff"][i % 3], 10 + i * 6, -5 + i % 2 * 3, 1.7);
  if (dark) glow(c, "#ffbf5e4d", 36, -40, 60);
  // One of the neighborhood's stone gateposts, with a lantern and a tree on its plaque.
  const stone = paint("#cbbfa9");
  box(c, paint("#a99c85"), -27, -46, 27, 46, 1);
  for (let row = 0; row < 6; row++) for (let i = 0; i < 3; i++) box(c, (row + i) % 3 ? stone : paint("#b9ac95"), -26 + i * 9 - row % 2 * 3 + (i ? 0 : row % 2 * 3), -45 + row * 7.6, i === 2 ? 7 + row % 2 * 2.4 : 8, 6.6, 1.4);
  box(c, plaster, -30, -51, 33, 6, 1.5);
  disc(c, "#1c3a34", -13.5, -28, 10); box(c, "#ffe3a0", -14.4, -28, 1.8, 7); for (const [x, y] of [[-16.6, -28], [-10.4, -28], [-13.5, -32]]) disc(c, "#ffe3a0", x, y, 3.4);
  if (dark) glow(c, "#ffcb6b99", -13.5, -60, 34);
  box(c, "#27394a", -15.5, -55, 4, 5); shape(c, "#fff0b8", [[-19, -68], [-8, -68], [-10, -55], [-17, -55]]); shape(c, "#27394a", [[-21, -68], [-13.5, -75], [-6, -68]]);
}

// Pencils hold up the exam hall. Once every answer is in, the lock opens.
function examHall(c: Ctx, { time, dark }: Scene) {
  const stone = pale(dark, "#ece7db"), shade = dark ? "#8da2c8" : "#cbc6ba", navy = dark ? "#143a63" : "#12486f", blue = dark ? "#3c86c9" : "#1b6fc0", screen = dark ? "#dfe9f6" : "#ffffff";
  const beat = time % 9, done = (i: number) => smooth(beat, .7 + i * .8, 1.1 + i * .8), open = smooth(beat, 6, 6.5) * smooth(beat, 9, 8.6);
  box(c, stone, 6, -116, 128, 116);
  // Two tall windows onto the quiz.
  for (const side of [0, 1]) {
    const x = 20 + side * 66;
    box(c, navy, x - 3, -103, 40, 82, 3);
    box(c, screen, x, -100, 34, 76, 1.5);
    box(c, blue, x, -100, 34, 9, [1.5, 1.5, 0, 0]);
    for (let i = 0; i < 3; i++) disc(c, "#ffffff", x + 4 + i * 4, -95.5, 1.1);
    for (let i = 0; i < 3; i++) {
      const y = -83 + i * 20, tick = done(side * 3 + i);
      box(c, "#c4d0db", x + 3, y, 9, 9, 2);
      if (tick) {
        c.globalAlpha = tick;
        box(c, "#0f9d74", x + 3, y, 9, 9, 2);
        line(c, "#ffffff", 1.7, [[x + 5, y + 4.6], [x + 6.9, y + 6.6], [x + 10, y + 2.6]]);
        c.globalAlpha = 1;
      }
      box(c, "#4a6076", x + 15, y + .5, [16, 12, 15][i], 2.6, 1.3);
      box(c, "#b9c7d4", x + 15, y + 5.4, [10, 15, 8][i], 2.4, 1.2);
    }
  }
  box(c, navy, 58, -62, 24, 62, [2, 2, 0, 0]);
  box(c, blue, 61, -58, 18, 58, 1);
  // The padlock across the doors.
  turned(c, 78, -36, open * .45, () => ring(c, "#8fa3b5", 3.2, -8, 0 - open * 2, 6, Math.PI, 0));
  for (const x of [64, 76]) line(c, "#8fa3b5", 3.2, x === 64 ? [[64, -36 + open * -4], [64, -31]] : open ? [] : [[76, -36], [76, -31]]);
  box(c, open > .5 ? "#35c08a" : "#f2b632", 60, -32, 20, 16, 3);
  disc(c, "#5a3b06", 70, -25.6, 2);
  box(c, "#5a3b06", 69.1, -25, 1.8, 5, .9);
  for (const x of [12, 52, 88, 128]) {
    const w = 13, left = x - w / 2;
    box(c, "#f7c52d", left, -99, w, 82);
    box(c, "#ffdc6b", left, -99, w * .3, 82);
    box(c, "#dda31a", left + w * .7, -99, w * .3, 82);
    shape(c, "#f4dcb4", [[left, -98], [x, -117], [left + w, -98]]);
    shape(c, "#2b343d", [[x - 2.3, -110], [x, -117], [x + 2.3, -110]]);
    box(c, "#cfd8df", left, -17, w, 6);
    box(c, "#ef8c9b", left, -11, w, 6, [0, 0, 2, 2]);
  }
  box(c, stone, -2, -132, 144, 17, 1);
  box(c, shade, -2, -118, 144, 3);
  // Three questions, four bubbles each. One gets filled in as every answer lands.
  for (let q = 0; q < 3; q++) for (let i = 0; i < 4; i++) {
    const x = 9 + q * 46 + i * 10, filled = i === [2, 0, 3][q] ? done(q * 2 + 1) : 0;
    ring(c, navy, 1.4, x, -124.6, 3.6); if (filled) { c.globalAlpha = filled; disc(c, navy, x, -124.6, 3.6); c.globalAlpha = 1; }
  }
  shape(c, stone, [[-8, -133], [70, -170], [148, -133]]);
  line(c, shade, 4, [[-6, -134], [70, -170], [146, -134]]);
  box(c, shade, -8, -136, 156, 4, 1);
  shape(c, blue, [[70, -162], [81, -158], [80, -147], [70, -140], [60, -147], [59, -158]]);
  line(c, "#ffffff", 2.4, [[65, -151], [69, -147], [76, -156]]);
  for (let i = 0; i < 3; i++) box(c, i % 2 ? shade : stone, 0 - i * 4, -6 + i * 3, 140 + i * 8, 3.4, 1);
  if (dark) glow(c, "#8fd4ff3d", 70, -60, 90);
}

export function featured(c: Ctx, scene: Scene) {
  const { dark, anchor } = scene, paint = evening(dark), size = clamp(anchor / 385, .7, 1);
  rise(c, lawn(dark), 360 * size, 76);
  c.translate(0, -74);
  c.scale(size, size);
  c.lineCap = c.lineJoin = "round";
  // Front walks lead down to the track.
  const walk = dark ? "#8397bd" : "#e6e2d4";
  for (const [x, w, to] of [[-303, 13, -292], [-6, 13, 14], [190, 10, 178], [293, 15, 280]]) shape(c, walk, [[x - w, 2], [x + w, 2], [to + w * 1.7, 70 / size], [to - w * 1.7, 70 / size]]);
  box(c, dark ? "#7286ad" : "#c9d2d6", -384, -3, 768, 10, 4);
  box(c, dark ? "#a3b5d6" : "#eef0ea", -384, -3, 768, 4, 2);
  for (let x = -362; x < 380; x += 33) box(c, "#3b4a5830", x, -2, 1.4, 8);
  for (const [building, x] of [[toyShop, -370], [crestmoor, 104], [examHall, 236], [mahjong, -61], [alerts, -217]] as const) {
    c.save();
    c.translate(x, 0);
    building(c, scene, paint);
    c.restore();
  }
  const post = paint("#27394a"), leaf = paint("#2c8a57");
  for (const x of [226]) {
    box(c, post, x - 1.6, -56, 3.2, 58);
    box(c, post, x - 4, -8, 8, 10, 2);
    if (dark) glow(c, "#ffcb6b90", x, -62, 34);
    disc(c, "#fff2b6", x, -62, 6.5);
    box(c, post, x - 5, -57, 10, 3.4, 1);
  }
  // It only snowed on the school. That was enough for a snowman.
  const snow = dark ? "#cadbf2" : "#ffffff";
  disc(c, snow, -182, 35, 58, 9);
  for (const [y, r] of [[25, 11], [10, 8], [-2, 6]]) disc(c, snow, -200, y, r);
  for (const [x, y] of [[-202, -3.4], [-198, -3.4], [-200, 7], [-200, 12]]) disc(c, "#26364a", x, y, .9);
  shape(c, "#f08a2c", [[-200, -2.2], [-191, -.6], [-200, .6]]);
  box(c, "#26364a", -205, -9, 10, 2);
  box(c, "#26364a", -203, -15, 6, 7, 1);
  for (const [x, y] of [[-213, 3], [-188, 2]]) line(c, "#6c4a34", 1.4, [[x < -200 ? -207 : -193, 9], [x, y]]);
  // Beds along the lawn, and somewhere to wait for a table.
  for (const x of [-262, 100, 232, 338]) {
    disc(c, leaf, x, 34, 26, 7);
    for (let i = 0; i < 9; i++) disc(c, ["#ffbc35", "#f26377", "#ffffff"][i % 3], x - 20 + i * 5, 31 + i % 2 * 3.4, 2);
  }
  for (const y of [18, 23]) box(c, paint("#a8683a"), -110, y, 46, 3.4, 1);
  box(c, paint("#a8683a"), -112, 30, 50, 4, 1);
  for (const x of [-106, -71]) box(c, post, x, 21, 2.6, 21);
}
