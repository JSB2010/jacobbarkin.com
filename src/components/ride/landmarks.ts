// Everything the train passes. Each landmark is drawn around x = 0 with the
// track at y = 0. A stopped train covers the lowest 95 units.
import { aspen, box, clamp, disc, glow, line, mix, person, pine, random, ring, rise, shape, smoke, smooth, tree, turned, words, type Ctx, type Point } from "./draw";

export const lawn = (dark: boolean) => dark ? "#24564f" : "#4fae6c";

export interface Scene {
  time: number;
  dark: boolean;
  font: string;
}

export function tower(c: Ctx, x: number, w: number, h: number, kind: string, wall: string, side: string, dark: boolean, seed: number) {
  if (kind === "vault") {
    // The curved crown of Denver's "cash register" building.
    c.fillStyle = wall;
    c.beginPath();
    c.moveTo(x, 0); c.lineTo(x, -h * .84);
    c.quadraticCurveTo(x + w * .1, -h, x + w * .55, -h);
    c.lineTo(x + w * .55, -h * .9);
    c.quadraticCurveTo(x + w * .95, -h * .9, x + w, -h * .74);
    c.lineTo(x + w, 0);
    c.fill();
  } else box(c, wall, x, -h, w, h + 60);
  if (kind === "clock") {
    shape(c, wall, [[x - 3, -h], [x + w / 2, -h - w * 1.5], [x + w + 3, -h]]);
    disc(c, dark ? "#ffd48a" : "#ffffff", x + w / 2, -h + w * .62, w * .3);
  }
  box(c, side, x + w * .72, -h * (kind === "vault" ? .72 : 1), w * .28, h + 60);
  const lit = random(seed);
  for (let y = -h + (kind === "clock" ? 36 : kind === "vault" ? h * .28 : 12); y < -40; y += 13) {
    for (let wx = x + 6; wx < x + w - 7; wx += 10) {
      const on = lit();
      if (dark ? on > .5 : on > .25) box(c, dark ? (on > .8 ? "#ffcf7d" : "#d98f45") : "#ffffff40", wx, y, 5, 7);
    }
  }
}

export function unionStation(c: Ctx, dark: boolean, font: string) {
  const stone = dark ? "#41568a" : "#efe6d3", shadow = dark ? "#33477a" : "#d9cbb1", trim = dark ? "#5a72ab" : "#fbf6ea";
  const glass = dark ? "#ffc56b" : "#2d5877", neon = dark ? "#ff8a3c" : "#f0641e";
  box(c, stone, -262, -104, 524, 104);
  box(c, trim, -268, -110, 536, 8);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) box(c, glass, side * (140 + i * 34) - 8, -92, 16, 22, 1);
  box(c, stone, -122, -178, 244, 178);
  box(c, shadow, -122, -166, 244, 5);
  box(c, trim, -130, -186, 260, 10);
  box(c, trim, -44, -200, 88, 15);
  for (const x of [-66, 0, 66]) {
    c.fillStyle = glass;
    c.beginPath();
    c.arc(x, -126, 23, Math.PI, 0);
    c.lineTo(x + 23, -40); c.lineTo(x - 23, -40);
    c.fill();
    for (const m of [-8, 8]) box(c, stone, x + m - 1, -148, 2, 108);
    box(c, stone, x - 23, -112, 46, 2.5);
  }
  for (const x of [-108, 103]) box(c, trim, x, -160, 5, 160);
  // The roof sign, on its scaffold.
  const center = -52, radius = 188;
  for (let i = -6; i <= 6; i++) {
    const a = i * .085;
    line(c, dark ? "#25355f" : "#8c6b54", 1.5, [[Math.sin(a) * radius, center - Math.cos(a) * radius], [Math.sin(a) * radius, -186]]);
  }
  if (dark) glow(c, "#ff7a2aa8", 0, -214, 170);
  disc(c, neon, 0, -206, 20);
  disc(c, dark ? "#fff3d6" : "#ffffff", 0, -206, 16);
  line(c, "#1d2b3d", 2, [[0, -217], [0, -206], [8, -202]]);
  c.fillStyle = neon;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.font = `800 25px ${font}`;
  Array.from("UNION STATION").forEach((letter, i) => {
    c.save();
    c.translate(0, center);
    c.rotate((i - 6) * .092);
    c.fillText(letter, 0, -radius);
    c.restore();
  });
  c.font = `800 15px ${font}`;
  c.fillText("TRAVEL", -66, -194);
  c.fillText("TRAIN", 62, -194);
}

function colorado(c: Ctx, x: number, y: number, size: number, time: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  for (let i = 0; i < 12; i++) {
    const wave = Math.sin(time * 4 - i * .6) * i * .32;
    box(c, "#1c4fa0", i * 5, wave, 5.4, 42);
    box(c, "#ffffff", i * 5, wave + 14, 5.4, 14);
  }
  const wave = Math.sin(time * 4 - 2.7) * 1.4;
  ring(c, "#c8202f", 7, 25, 21 + wave, 9, .7, Math.PI * 2 - .7);
  disc(c, "#f7c52d", 25, 21 + wave, 5.5);
  c.restore();
}

export function stateCapitol(c: Ctx, { time, dark }: Scene) {
  const stone = dark ? "#4a5f92" : "#eef1f4", shadow = dark ? "#364a7c" : "#c9d3dc", glass = dark ? "#ffc56b" : "#5d7f98";
  const gold = dark ? "#e7a637" : "#f2b632";
  box(c, stone, -210, -98, 420, 98);
  box(c, shadow, -216, -104, 432, 7);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) box(c, glass, side * (104 + i * 28) - 6, -86, 12, 18, 1);
  box(c, shadow, -84, -112, 168, 112);
  for (let i = 0; i < 6; i++) box(c, stone, -78 + i * 30, -112, 9, 112);
  shape(c, stone, [[-94, -110], [0, -142], [94, -110]]);
  box(c, stone, -62, -156, 124, 26);
  box(c, shadow, -46, -196, 92, 42);
  for (let i = 0; i < 7; i++) box(c, stone, -46 + i * 14.4, -196, 5, 42);
  box(c, stone, -52, -201, 104, 7);
  if (dark) glow(c, "#ffbe4d80", 0, -222, 110);
  c.fillStyle = gold;
  c.beginPath();
  c.ellipse(0, -200, 45, 54, 0, Math.PI, 0);
  c.fill();
  for (const x of [-24, 0, 24]) {
    c.strokeStyle = dark ? "#b97a22" : "#d2931c";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, -200, Math.abs(x), 54, 0, x < 0 ? Math.PI : -Math.PI / 2, x < 0 ? Math.PI * 1.5 : 0);
    c.stroke();
  }
  box(c, stone, -9, -272, 18, 20);
  shape(c, gold, [[-11, -272], [0, -292], [11, -272]]);
  line(c, dark ? "#8fa3cc" : "#8595a3", 3, [[-168, -98], [-168, -214]]);
  colorado(c, -167, -212, 1, time);
}

// Kent Denver's folded roofs, tall glass and brick, between a cottonwood and a spruce.
const roof: Point[] = [[-352, -72], [-204, -150], [-62, -112], [66, -136]];
export function school(c: Ctx, { time, dark }: Scene) {
  const brick = dark ? "#7a4459" : "#a9563f", band = dark ? "#63374f" : "#8d4432", frame = dark ? "#1a2240" : "#27343f";
  const glass = dark ? "#ffc56b" : "#4d8299", sheen = dark ? "#ffd995" : "#6fa6ba", trunk = dark ? "#2c2c4c" : "#6d5242", edge = dark ? "#c3cfe6" : "#ffffff";
  aspen(c, -352, 0, 176, dark ? "#8f6a2c" : "#f0b429", trunk);
  aspen(c, -318, 0, 140, dark ? "#7c5a28" : "#e09a22", trunk);
  const wall = (x: number, w: number, color: string, top = 0) => {
    c.save();
    c.beginPath();
    roof.forEach(([rx, ry]) => c.lineTo(rx, ry + 4));
    c.lineTo(66, 0); c.lineTo(-352, 0);
    c.clip();
    box(c, color, x, -170 + top, w, 170 - top);
    c.restore();
  };
  wall(-318, 368, glass);
  for (const x of [-272, -196, -30]) wall(x, 20, sheen);
  for (let x = -318; x <= 50; x += 26) wall(x, 3.4, frame);
  box(c, frame, -318, -64, 368, 3.4);
  // Brick, laid in bands.
  for (const [x, w] of [[-166, 92], [-318, 50]]) {
    wall(x, w, brick, x < -200 ? 128 : 0);
    for (let y = -132; y < 0; y += 13) {
      if (x < -200 && y <= -42) continue;
      wall(x, w, band, 170 + y);
      wall(x, w, brick, 173 + y);
    }
  }
  box(c, brick, 50, -158, 46, 158);
  for (let y = -146; y < 0; y += 13) box(c, band, 50, y, 46, 3);
  // The roof and the porch under it.
  for (const x of [-338, -296]) line(c, frame, 4, [[x, 0], [x, x < -300 ? -76 : -98]]);
  shape(c, dark ? "#8493b3" : "#cfd8dd", [...roof.map(([x, y]): Point => [x, y + 9]), [50, -118], [-62, -96], [-204, -134], [-318, -76]]);
  line(c, edge, 11, roof);
  // The front door.
  box(c, dark ? "#ffe0a0" : "#8fc0cf", -14, -44, 36, 44);
  line(c, frame, 3, [[4, -44], [4, 0]]);
  for (const step of [0, 1]) box(c, dark ? "#7d88a5" : "#d8d2c6", -26 - step * 8, -8 + step * 4, 60 + step * 16, 4);
  line(c, dark ? "#8fa3cc" : "#8595a3", 3, [[-238, 0], [-238, -208]]);
  colorado(c, -237, -206, .8, time);
}

// The marks an editor makes, in order. Circle it, add what's missing, question it.
const marks: Point[][] = [
  Array.from({ length: 29 }, (_, i): Point => [-34 + Math.cos(i * .24 - 2.4) * 44, -157 + Math.sin(i * .24 - 2.4) * (11 + i * .1)]),
  [[46, -128], [54, -144], [62, -128]],
  Array.from({ length: 23 }, (_, i): Point => [8 + i * 3.1, -61 + (i % 2) * 5]),
];
/** The front page of my school newspaper, taller than the school, with my red pencil at work on it. */
export function frontPage(c: Ctx, { time, dark, font }: Scene) {
  const paper = dark ? "#d5deee" : "#fffdf7", ink = dark ? "#26345a" : "#1f3344", gray = dark ? "#9aa9c6" : "#c3ccd3", red = "#e23b30";
  shape(c, dark ? "#a3b1cc" : "#dfe3e2", [[-84, 0], [-77, -246], [101, -240], [101, 6]]);
  box(c, paper, -88, -250, 180, 252, 2);
  words(c, ink, font, 14, "The Sun Devils’", 2, -234);
  words(c, ink, font, 33, "Advocate", 2, -210);
  for (const y of [-190, -186]) box(c, ink, -78, y, 160, 1.6);
  // A headline, a photo and two columns.
  for (const [x, y, w] of [[-72, -164, 76], [10, -164, 62], [-72, -147, 116]]) box(c, ink, x, y, w, 10, 2);
  box(c, dark ? "#4a7fb8" : "#3f9fd0", -72, -130, 74, 60, 2);
  shape(c, dark ? "#dfe9fb" : "#ffffff", [[-72, -86], [-46, -116], [-32, -98], [-20, -110], [2, -86], [2, -70], [-72, -70]]);
  disc(c, "#f7c52d", -12, -119, 5.5);
  for (let i = 0; i < 9; i++) box(c, gray, 10, -129 + i * 9, i === 5 ? 44 : 72, 4, 2);
  for (let i = 0; i < 6; i++) for (const x of [-72, 10]) box(c, gray, x, -60 + i * 9 + (x > 0 ? 9 : 0), i === 5 || x < 0 && i === 2 ? 40 : 72, i === 5 && x > 0 ? 0 : 4, 2);

  const beat = (time * .62 + 3.1) % 5, now = Math.min(Math.floor(beat), marks.length - 1), drawing = 1.5;
  const along = (points: Point[], t: number): Point[] => {
    const reach = clamp(t) * (points.length - 1), i = Math.min(Math.floor(reach), points.length - 2), [x, y] = points[i], [nx, ny] = points[i + 1];
    return [...points.slice(0, i + 1), [x + (nx - x) * (reach - i), y + (ny - y) * (reach - i)]];
  };
  c.lineCap = c.lineJoin = "round";
  c.globalAlpha = 1 - smooth(beat, 4.2, 4.7);
  marks.forEach((points, i) => { if (beat > i) line(c, red, 3.4, along(points, (beat - i) * drawing)); });
  c.globalAlpha = 1;
  // Between marks, the pencil lifts and moves to the next one.
  const [x, y] = along(marks[now], (beat - now) * drawing).at(-1)!, [nx, ny] = marks[(now + 1) % marks.length][0];
  const move = now < marks.length - 1 ? smooth(beat - now, .68, 1) : smooth(beat, 3.6, 5);
  turned(c, x + (nx - x) * move, y + (ny - y) * move - Math.sin(move * Math.PI) * 16, 1.2, () => {
    shape(c, dark ? "#d9c19c" : "#f4dcb4", [[0, 0], [-9, -23], [9, -23]]);
    shape(c, red, [[0, 0], [-3.6, -9], [3.6, -9]]);
    box(c, red, -9, -96, 18, 73);
    box(c, "#b92a22", 3, -96, 6, 73);
    box(c, dark ? "#a7b5c9" : "#dfe5e9", -9, -104, 18, 9);
    box(c, "#f3a0ad", -9, -116, 18, 13, [5, 5, 0, 0]);
  });
  c.lineCap = "butt";
}

export function runner(c: Ctx, x: number, y: number, time: number, cold = false) {
  const stride = time * 11, skin = "#f3cdb5", leg = cold ? "#22365c" : skin, arm = cold ? "#e8622a" : skin;
  c.lineCap = "round";
  for (const phase of [0, Math.PI]) {
    const swing = Math.sin(stride + phase), knee: Point = [x + swing * 9, y - 15];
    line(c, leg, 4.5, [[x, y - 26], knee, [x + swing * 13 - Math.max(-swing, 0) * 5 - 2, y - 2 - Math.max(-swing, 0) * 9]]);
    line(c, arm, cold ? 4.4 : 3.4, [[x + 1, y - 43], [x - swing * 7, y - 35], [x - swing * 7 + 7, y - 38]]);
  }
  box(c, cold ? leg : "#c8242f", x - 5.5, y - 31, 11, 9, 2);
  box(c, cold ? arm : "#17284a", x - 5, y - 46, 11, 17, 3);
  if (!cold) box(c, "#ffffff", x - 2.6, y - 41, 6.6, 6, 1);
  disc(c, skin, x + 2, y - 52, 5.6);
  box(c, "#17284a", x - 4, y - 58.5, cold ? 11.5 : 12.5, cold ? 6 : 5, [4, cold ? 4 : 1, 0, 0]);
  box(c, "#e8622a", x + 3, y - 54, 5.4, 3, 1);
  c.lineCap = "butt";
}

export function cyclist(c: Ctx, x: number, y: number, time: number, dark: boolean) {
  const turn = time * 7, frame = dark ? "#4fc3ff" : "#0b84d0", tire = dark ? "#0c1326" : "#1f2a36";
  c.save();
  c.translate(x, y);
  c.lineCap = c.lineJoin = "round";
  for (const wheel of [-22, 22]) {
    ring(c, tire, 5.4, wheel, -14.5, 12);
    for (let i = 0; i < 3; i++) {
      const a = turn + i * Math.PI / 3;
      line(c, dark ? "#7f90b8" : "#8b99a6", 1, [[wheel - Math.cos(a) * 9, -14.5 - Math.sin(a) * 9], [wheel + Math.cos(a) * 9, -14.5 + Math.sin(a) * 9]]);
    }
  }
  // Each knee sits where the thigh and the shin meet.
  const hip: Point = [-9, -43], leg = (phase: number, color: string) => {
    const foot: Point = [Math.cos(turn * .55 + phase) * 7, -13 + Math.sin(turn * .55 + phase) * 7];
    const dx = foot[0] - hip[0], dy = foot[1] - hip[1], span = Math.hypot(dx, dy), bend = Math.sqrt(Math.max(19 ** 2 - (span / 2) ** 2, 0)) / span;
    line(c, color, 5, [hip, [hip[0] + dx / 2 + dy * bend, hip[1] + dy / 2 - dx * bend], foot]);
  };
  leg(Math.PI, "#1a2746");
  line(c, frame, 3.4, [[-22, -14.5], [-9, -36], [14, -37], [0, -13], [-22, -14.5]]);
  line(c, frame, 3.4, [[-9, -36], [0, -13]]);
  line(c, frame, 3.4, [[22, -14.5], [13, -42], [18, -45]]);
  line(c, tire, 4, [[-14, -39], [-4, -39]]);
  leg(0, "#2a3c66");
  line(c, "#f2b632", 11, [[-7, -47], [3, -60]]);
  box(c, "#d8442f", -17, -66, 11, 18, 4);
  line(c, "#f2b632", 4.4, [[4, -59], [10, -50], [18, -46]]);
  disc(c, "#f3cdb5", 10, -70, 5.6);
  c.fillStyle = "#d8442f";
  c.beginPath(); c.arc(9.4, -71.4, 7, Math.PI * .94, .12); c.fill();
  box(c, "#ff8a2b", 11, -71.6, 5.4, 3, 1);
  c.restore();
}

// Colorado in the winter. Main Street, and a trail for whoever isn't on the mountain.
export function outdoors(c: Ctx, { time, dark }: Scene) {
  const snow = dark ? "#6f86b8" : "#f4faff";
  rise(c, snow, 440, 104);
  line(c, dark ? "#8ba1cf" : "#cfe2ee", 7, [[-150, -99], [420, -99]]);
  // They come out from behind the houses, and head off into the trees.
  runner(c, -110 + (time * 58 + 250) % 580, -100, time, true);
  cyclist(c, -110 + (time * 104 + 150) % 580, -95, time, dark);
  c.save();
  c.translate(-262, -98);
  c.scale(.88, .88);
  mainStreet(c, dark);
  c.restore();
  for (const [x, y, h] of [[402, -90, 104], [478, -90, 122], [440, -90, 150], [-424, -6, 76], [-372, -2, 98], [-314, -6, 66], [372, -4, 80], [424, 0, 104]])
    pine(c, x, y, h, dark ? "#1b4158" : "#17716f", .8);
}

const code = [[0, 58, 40], [1, 34, 82], [2, 70, 26], [2, 46, 60, 22], [1, 92], [1, 28, 50, 34], [2, 64, 44], [0, 24]];
export function computer(c: Ctx, time: number, dark: boolean, font: string) {
  rise(c, lawn(dark), 300, 58);
  if (dark) glow(c, "#4fc3ff50", -20, -160, 280);
  box(c, dark ? "#8d9db4" : "#dbe3ea", -188, -262, 336, 200, 14);
  box(c, "#0b1b2c", -178, -252, 316, 182, 6);
  shape(c, dark ? "#a7b5c9" : "#f3f6f9", [[-188, -64], [148, -64], [190, -48], [-230, -48]]);
  box(c, dark ? "#66758d" : "#b7c3ce", -230, -49, 420, 6, [0, 0, 6, 6]);
  // Type for a while, hold, and start over. The clock starts at 8, with the code all there.
  const typed = (time * 95 + 950) % 1150, colors = ["#66d0ff", "#4adeb3", "#ffb35c", "#c9d9e8"];
  let budget = typed;
  code.forEach(([indent, ...words], row) => {
    let x = -158 + indent * 20;
    words.forEach((width, i) => {
      const shown = clamp(budget, 0, width);
      budget -= width;
      if (shown > 0) box(c, colors[(row + i * 2) % 4], x, -234 + row * 20, shown, 8, 4);
      if (shown > 0 && budget <= 0 && Math.floor(time * 2) % 2) box(c, "#ffffff", x + shown + 4, -237 + row * 20, 3, 14);
      x += width + 9;
    });
  });
  // An iPad, zoomed in.
  c.save();
  c.translate(262, -56);
  c.rotate(.07);
  box(c, dark ? "#d3dceb" : "#ffffff", -56, -156, 112, 156, 10);
  box(c, "#0676b6", -47, -138, 94, 120, 2);
  c.fillStyle = "#ffffff";
  c.font = `800 ${76 + Math.sin(time * .8) * 16}px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.beginPath(); c.rect(-47, -138, 94, 120); c.clip();
  c.fillText("Aa", 0, -74);
  c.restore();
  c.strokeStyle = "#a9b6c4"; c.lineWidth = 1.5;
  c.beginPath(); c.arc(262, -65, 5, 0, Math.PI * 2); c.stroke();
}

export function turbine(c: Ctx, x: number, h: number, time: number, color: string) {
  shape(c, color, [[x - 3.5, 40], [x - 1.5, -h], [x + 1.5, -h], [x + 3.5, 40]]);
  for (let i = 0; i < 3; i++) {
    const a = time * .9 + i * Math.PI * 2 / 3 + x;
    line(c, color, 4, [[x, -h], [x + Math.cos(a) * h * .4, -h + Math.sin(a) * h * .4]]);
  }
  disc(c, color, x, -h, 5);
}

const homes = [["#c9553c", 58, 100], ["#3f82ad", 50, 118], ["#e3ad3d", 64, 94], ["#4f9271", 54, 112], ["#8d5b8a", 60, 98], ["#d9784b", 52, 116], ["#4b6fb0", 62, 102]] as const;
function mainStreet(c: Ctx, dark: boolean) {
  let x = -236;
  for (const [color, w, h] of homes) {
    const wall = dark ? mix(color, "#152347", .5) : color;
    box(c, wall, x, -h + 22, w, h - 22);
    shape(c, wall, [[x, -h + 24], [x + w / 2, -h - 8], [x + w, -h + 24]]);
    line(c, dark ? "#c9d8f0" : "#ffffff", 8, [[x - 4, -h + 26], [x + w / 2, -h - 9], [x + w + 4, -h + 26]]);
    for (const wx of [w * .27, w * .73]) box(c, dark ? "#ffc56b" : "#f3fbff", x + wx - 6, -h + 34, 12, 16, 1);
    x += w + 7;
  }
}

export function skiHill(c: Ctx, time: number, dark: boolean) {
  // Wide, easy turns that stay on the face of the mountain.
  const swing = (u: number) => u * 17 + .6;
  const at = (u: number): Point => [-22 + u * 44 + Math.sin(swing(u)) * Math.min(5 + u * 74, 48), -266 + u * 142];
  const run = (time * .085) % 1.25, last = Math.min(run, 1);
  c.lineCap = c.lineJoin = "round";
  const tracks: Point[] = [];
  for (let u = 0; u < last; u += .01) tracks.push(at(u));
  const [x, y] = at(last), turn = clamp(Math.cos(swing(last)) * 8, -1, 1);
  if (tracks.length) line(c, dark ? "#62c6fb" : "#0b84d0", 3, [...tracks, [x, y]]);
  c.save();
  c.globalAlpha *= clamp((1.25 - run) * 12);
  c.translate(x, y);
  c.scale(turn * 1.6, 1.6);
  c.rotate(.3);
  line(c, "#d5402e", 2.4, [[-11, 1], [12, 1]]);
  line(c, "#1b6aa8", 5.5, [[1, -1], [4, -5], [-2, -9]]);
  line(c, "#16202c", 7, [[-2, -10], [2, -16]]);
  line(c, "#16202c", 3, [[2, -15], [8, -11]]);
  line(c, dark ? "#c3cfe6" : "#5b6b78", 1, [[8, -12], [2, 1]]);
  disc(c, "#16202c", 3, -21.5, 4.4);
  box(c, "#ff8a2b", 3.4, -23.4, 5, 3.4, 1);
  c.restore();
  // The lift climbs away from town.
  const wire = dark ? "#8ea6cf" : "#31485e", foot: Point = [-420, -96], top: Point = [-52, -250];
  for (const u of [.12, .5, .86]) {
    const tx = foot[0] + (top[0] - foot[0]) * u, ty = foot[1] + (top[1] - foot[1]) * u;
    line(c, wire, 4, [[tx, ty + 4], [tx, ty + 66]]);
    line(c, wire, 3, [[tx - 9, ty], [tx + 9, ty]]);
  }
  line(c, wire, 1.6, [foot, top]);
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + time * .022) % 1, cx = foot[0] + (top[0] - foot[0]) * u, cy = foot[1] + (top[1] - foot[1]) * u;
    line(c, wire, 1.8, [[cx, cy], [cx, cy + 13]]);
    line(c, dark ? "#ffb35c" : "#e4572e", 3.4, [[cx - 7, cy + 9], [cx - 7, cy + 16], [cx + 7, cy + 16]]);
  }
  c.lineCap = "butt";
}

// Where I opened my first account, at five.
// Young Americans, where I bank and serve on the board, and MidFirst, where I'm a
// teller. Both signs are redrawn from the banks' own logos.
export function banks(c: Ctx, { time, dark }: Scene) {
  const wall = dark ? "#3d5488" : "#f0e2c8", glass = dark ? "#ffc56b" : "#3d7894", sign = dark ? "#e3eaf8" : "#ffffff";
  const board = (x: number, y: number, w: number, h: number, paint: () => void) => {
    if (dark) glow(c, "#dfeaff40", x, y + h / 2, w * .8);
    box(c, dark ? "#2a3c68" : "#c9d3dc", x - w / 2 - 3, y - 3, w + 6, h + 6, 5);
    box(c, sign, x - w / 2, y, w, h, 3);
    c.save();
    c.translate(x, y + h / 2);
    paint();
    c.restore();
  };

  const stone = dark ? "#4d6094" : "#e3e9ee", band = dark ? "#364a7c" : "#c3ced8";
  box(c, stone, 160, -126, 128, 126);
  for (let y = -112; y < -10; y += 34) box(c, band, 160, y + 24, 128, 5);
  for (let i = 0; i < 4; i++) for (let y = -112; y < -10; y += 34) box(c, glass, 169 + i * 29, y, 22, 24, 1);
  board(224, -176, 118, 50, () => {
    c.scale(1.12, 1.12);
    c.translate(-18.5, -19);
    shape(c, "#ff5b00", [[.5, 1.3], [18.4, 10.8], [36.5, 1.3], [36.5, 36.6], [.5, 36.6]]);
    for (const pane of [[[14.8, 16.4], [18.3, 14.6], [21.8, 16.4], [21.8, 32.8], [14.8, 32.8]], [[4, 7.3], [14.8, 12.7], [11, 14.6], [11, 32.8], [4, 32.8]], [[32.6, 7.3], [21.8, 12.7], [25.6, 14.6], [25.6, 32.8], [32.6, 32.8]]] as Point[][]) shape(c, sign, pane);
  });

  box(c, wall, 8, -100, 140, 100);
  for (let i = 0; i < 5; i++) box(c, dark ? "#5470ab" : "#fffaf0", 13 + i * 29.2, -97, 12, 97);
  box(c, glass, 64, -84, 28, 84, [14, 14, 0, 0]);
  board(78, -144, 144, 44, () => {
    c.scale(.5, .5);
    c.translate(-71.5, -33.6);
    shape(c, "#74bc41", [[0, 0], [33, 0], [47, 20.2], [61, 0], [83, 0], [55.8, 38.5], [66.4, 38.5], [46.4, 67.2], [14.4, 67.2], [30.4, 43.8]]);
    shape(c, "#74bc41", [[95.4, 0], [143, 67.2], [110.6, 67.2], [95.4, 46.4], [80.2, 67.2], [51.8, 67.2], [78.4, 38.5], [67.4, 38.5]]);
  });
  // The piggy bank takes a coin every few seconds.
  c.save();
  c.translate(78, -66);
  c.scale(.74, .74);
  const pink = dark ? "#c97c9b" : "#f59ab5", deep = dark ? "#a55f80" : "#e27898";
  const drop = (time * .42) % 1, squash = drop > .62 ? Math.sin((drop - .62) * 22) * (1 - drop) * 7 : 0;
  if (dark) glow(c, "#ff9ec04d", 0, -160, 130);
  for (const x of [-34, -16, 20, 38]) box(c, deep, x, -128, 13, 18, 3);
  disc(c, pink, 0, -156, 58 + squash, 38 - squash);
  shape(c, deep, [[26, -186], [46, -200], [47, -176]]);
  box(c, deep, 50, -164, 17, 20, 7);
  for (const y of [-157, -151]) disc(c, dark ? "#6d3a56" : "#b44d70", 60, y, 1.9);
  disc(c, "#2b2030", 36, -165, 3);
  ring(c, deep, 4, -61, -160, 7, .6, 5);
  box(c, dark ? "#6d3a56" : "#b44d70", -13, -194 + squash, 26, 4, 2);
  if (drop < .62) {
    const y = -228 + (drop / .62) ** 2 * 32;
    disc(c, "#f7c52d", 0, y, Math.abs(Math.cos(time * 6)) * 10 + 1.5, 10);
    disc(c, "#d99a1b", 0, y, Math.abs(Math.cos(time * 6)) * 6 + .5, 6);
  }
  c.restore();
}

export function newsstand(c: Ctx, { time, dark, font }: Scene) {
  const wood = dark ? "#2f4a6e" : "#0f6f8e", deep = dark ? "#233a5a" : "#0b5873", paper = dark ? "#cdd8ea" : "#fffdf6";
  box(c, wood, -104, -170, 208, 170);
  box(c, dark ? "#ffce82" : "#f7e6c0", -92, -132, 184, 62);
  // Copies clipped along the counter.
  for (let i = 0; i < 5; i++) {
    const x = -84 + i * 35;
    turned(c, x + 14, -128, Math.sin(time * 1.7 + i) * .035, () => {
      box(c, paper, -14, 0, 28, 38, 1);
      box(c, "#0676b6", -10, 5, 20, 3.4);
      box(c, i % 2 ? "#9fc7bb" : "#e9b27b", -10, 11, 20, 11);
      for (const y of [25, 29, 33]) box(c, "#a9b6c4", -10, y, 20, 1.6);
    });
  }
  box(c, deep, -112, -72, 224, 9, 2);
  for (let i = 0; i < 9; i++) box(c, i % 2 ? "#ffffff" : "#e4572e", -117 + i * 26, -166, 26, 30, [0, 0, 11, 11]);
  box(c, deep, -96, -206, 192, 38, 5);
  words(c, "#ffffff", font, 21, "The Advocate", 0, -187);
  // Hot off the press.
  for (let i = 0; i < 4; i++) turned(c, 150, -9 - i * 15, (i % 2 ? .02 : -.03), () => {
    box(c, i % 2 ? (dark ? "#aebcd4" : "#e6ebf0") : paper, -32, -7, 64, 14, 3);
    line(c, "#c18a4e", 2, [[-6, -7], [-6, 7]]);
  });
}

// Giant books, with my three research papers among them.
const spines = [["", -214, 38, 168, "#8d5b8a"], ["Airlines", -172, 58, 232, "#0f6f8e"], ["", -110, 34, 196, "#e3ad3d"], ["Gaza", -72, 62, 250, "#c9553c"],
  ["", -6, 40, 206, "#2f9f7c"], ["Transit", 38, 60, 238, "#1f5da6"]] as const;
export function library(c: Ctx, { time, dark, font }: Scene) {
  const cream = dark ? "#cdd8ea" : "#fff6e2";
  for (const [title, x, w, h, color] of spines) {
    const cover = dark ? mix(color, "#0d1840", .45) : color;
    box(c, cover, x, -h, w, h, [5, 5, 0, 0]);
    box(c, "#00000022", x + w - 7, -h, 7, h, [0, 5, 0, 0]);
    for (const y of [12, 20]) box(c, cream, x, -h + y, w, 3);
    if (title) turned(c, x + w / 2 - 2, -h + 34, Math.PI / 2, () => words(c, cream, font, 27, title, 0, 0, "left"));
  }
  // One more leans on the rest.
  turned(c, 146, 0, -.19, () => {
    box(c, dark ? "#8a6231" : "#e98a3c", -30, -206, 40, 206, [5, 5, 0, 0]);
    for (const y of [-194, -186]) box(c, cream, -30, y, 40, 3);
  });
  // A globe, slowly turning.
  c.save();
  c.translate(216, -156);
  line(c, dark ? "#8a6231" : "#9d6b3d", 9, [[0, 52], [0, 156]]);
  box(c, dark ? "#8a6231" : "#9d6b3d", -34, 144, 68, 14, 5);
  c.rotate(.35);
  ring(c, dark ? "#c9a25e" : "#d9a441", 5, 0, 0, 56, -Math.PI / 2, Math.PI / 2);
  disc(c, dark ? "#2c5f9c" : "#3fa3d8", 0, 0, 48);
  c.beginPath(); c.arc(0, 0, 48, 0, Math.PI * 2); c.clip();
  for (let i = 0; i < 6; i++) {
    const x = ((i * 52 + time * 9) % 208) - 104;
    disc(c, dark ? "#3f8a6b" : "#59b96f", x, -18 + (i * 29) % 46, 19 + (i % 3) * 5, 13 + (i % 2) * 7);
  }
  disc(c, "#ffffff30", -16, -18, 20, 14);
  c.restore();
}

// The light rail shop. I got to visit in July 2026.
export function workshop(c: Ctx, { time, dark, font }: Scene) {
  const steel = dark ? "#3b5077" : "#d5dfe6", rib = dark ? "#31446a" : "#bccad4";
  const glass = dark ? "#ffd48a" : "#8fd0e8", inside = dark ? "#fdc977" : "#22384b";
  rise(c, lawn(dark), 310, 86);
  c.save();
  c.translate(0, -84);
  for (let i = 0; i < 5; i++) {
    const x = -300 + i * 120;
    shape(c, steel, [[x, -128], [x, -176], [x + 120, -128]]);
    shape(c, glass, [[x + 5, -132], [x + 5, -166], [x + 23, -159], [x + 23, -132]]);
  }
  box(c, steel, -300, -130, 600, 130);
  for (let x = -290; x < 300; x += 20) box(c, rib, x, -130, 2, 130);
  box(c, "#1f5da6", -300, -128, 600, 25);
  words(c, "#ffffff", font, 18, "LIGHT RAIL WORKSHOP", 0, -115);
  for (let i = 0; i < 4; i++) {
    const x = -282 + i * 145;
    box(c, inside, x, -96, 128, 96, [4, 4, 0, 0]);
    if (i === 2) {
      // Sparks from the welder in the third bay.
      if (dark) glow(c, "#bfe7ff80", x + 64, -30, 60);
      if (Math.sin(time * 2.1) > -.2) for (let s = 0; s < 9; s++) {
        const t = (time * 1.9 + s / 9) % 1;
        disc(c, s % 2 ? "#fff3b0" : "#8fe0ff", x + 64 + Math.sin(s * 9) * t * 46, -34 - Math.cos(s * 5) * 24 * t + t * t * 40, 2.2 * (1 - t) + .6);
      }
      box(c, "#e4572e", x + 26, -92, 76, 6);
      line(c, "#8595a3", 2, [[x + 64 + Math.sin(time * .5) * 26, -88], [x + 64 + Math.sin(time * .5) * 26, -62]]);
      continue;
    }
    // A light rail car, nose first.
    box(c, dark ? "#cdd6e6" : "#fbf9f3", x + 26, -84, 76, 84, [16, 16, 0, 0]);
    box(c, "#13202c", x + 33, -76, 62, 36, [9, 9, 3, 3]);
    box(c, "#1f5da6", x + 26, -30, 76, 7);
    box(c, "#e4482d", x + 26, -23, 76, 4);
    for (const lamp of [38, 90]) disc(c, "#fff2c4", x + lamp, -34.5, 3.6);
  }
  c.restore();
}

export function washPark(c: Ctx, { time, dark }: Scene) {
  const water = dark ? "#274f86" : "#3ba9d6", red = dark ? "#8a4048" : "#c9503c", wall = dark ? "#8b9cc4" : "#fdf6e8";
  const trunk = dark ? "#24304f" : "#6c5545";
  [[-330, 130], [-268, 96], [312, 138], [372, 104]].forEach(([x, h], i) =>
    tree(c, x, -6, h, dark ? ["#1f5650", "#2a6a5a"][i % 2] : ["#2f9f6c", "#5cba63"][i % 2], trunk));
  box(c, water, -250, -34, 540, 34);
  for (let i = 0; i < 16; i++) {
    const x = -238 + ((i * 67 + time * 9) % 500);
    line(c, dark ? "#7fa9e0" : "#d3f1fb", 1.6, [[x, -28 + (i % 4) * 7], [x + 16, -28 + (i % 4) * 7]]);
  }
  // The boathouse on Smith Lake.
  for (let i = 0; i < 6; i++) box(c, wall, 30 + i * 32, -86, 6, 62);
  box(c, wall, 22, -92, 184, 9);
  box(c, wall, 22, -40, 184, 6);
  shape(c, red, [[8, -91], [44, -128], [184, -128], [220, -91]]);
  box(c, red, 92, -146, 44, 20);
  shape(c, red, [[84, -145], [114, -164], [144, -145]]);
  // Geese own this park.
  for (let i = 0; i < 3; i++) {
    const x = -200 + i * 44 + Math.sin(time * .3 + i) * 12, y = -22 - (i % 2) * 5;
    disc(c, dark ? "#7d88a5" : "#8a7a66", x, y, 11, 5.4);
    line(c, "#1f262d", 3.4, [[x + 8, y - 2], [x + 12, y - 14]]);
    disc(c, "#1f262d", x + 14, y - 15, 3.4);
  }
}

// Old hardware that I taught new tricks.
export function workbench(c: Ctx, { time, dark, font }: Scene) {
  rise(c, lawn(dark), 260, 84);
  c.save();
  c.translate(0, -84);
  box(c, dark ? "#5b4a52" : "#c08a55", -256, -14, 512, 14, 3);
  box(c, dark ? "#47394a" : "#9d6b3d", -256, -3, 512, 5, 3);
  // A MacBook Pro running a version of macOS it was never meant to.
  shape(c, dark ? "#8fa0b8" : "#c6d0d9", [[-232, -20], [-88, -20], [-78, -14], [-242, -14]]);
  box(c, dark ? "#a4b2c6" : "#d9e1e8", -228, -118, 136, 98, 7);
  box(c, "#101c33", -221, -111, 122, 80, 3);
  c.save();
  c.beginPath(); c.rect(-221, -111, 122, 80); c.clip();
  for (let i = 0; i < 4; i++) disc(c, ["#1e6fd0", "#7a4fd0", "#d2588f", "#ff9a5a"][i], -205 + i * 32 + Math.sin(time * .5 + i) * 10, -30 + i * 3, 46, 34);
  box(c, "#ffffff8c", -190, -44, 60, 9, 4);
  c.restore();
  // A Raspberry Pi, larger than life.
  turned(c, 4, -14, -.05, () => {
    box(c, dark ? "#1c7a50" : "#1f9d5f", -58, -128, 116, 128, 7);
    for (let i = 0; i < 13; i++) for (const y of [-122, -115]) box(c, "#f2c14b", -50 + i * 6.4, y, 3.6, 4.6);
    box(c, "#20262d", -30, -92, 42, 42, 3);
    box(c, "#c8d1d8", -24, -86, 30, 30, 2);
    box(c, "#20262d", 22, -90, 26, 36, 2);
    for (let i = 0; i < 2; i++) box(c, "#d5dce2", -48 + i * 40, -26, 32, 30, 2);
    for (const [x, y] of [[-50, -8], [50, -8], [-50, -106], [50, -106]]) disc(c, "#f2c14b", x, y, 3.4);
    if (Math.sin(time * 9) > 0) disc(c, "#7dff9b", 38, -40, 3.4);
    disc(c, "#ff5b4d", 28, -40, 3.4);
  });
  // The first Apple TV.
  box(c, dark ? "#a9b7ca" : "#e8edf1", 88, -46, 116, 32, 8);
  box(c, "#fafcfd", 88, -46, 116, 9, [8, 8, 0, 0]);
  disc(c, "#ffffff", 194, -28, 2);
  words(c, dark ? "#5b6c86" : "#8494a2", font, 13, "tv", 146, -27);
  // Soldering iron.
  smoke(c, dark ? "#8fa3c8" : "#ffffff", 226, -74, time);
  line(c, "#39434d", 3, [[226, -72], [232, -50]]);
  line(c, "#e4572e", 9, [[232, -50], [244, -14]]);
  c.restore();
}

export function toyShop(c: Ctx, { time, dark, font }: Scene) {
  const wall = dark ? "#8d3f5a" : "#e0503f", deep = dark ? "#6d2f49" : "#bb3b2e", glass = dark ? "#ffd382" : "#fff0c9";
  box(c, wall, -168, -168, 336, 168);
  box(c, deep, -176, -178, 352, 13, 3);
  // Upstairs windows, above the train.
  for (let i = 0; i < 4; i++) {
    const x = -146 + i * 78;
    box(c, glass, x, -156, 58, 40, 3);
    if (i === 0) for (let b = 0; b < 3; b++) box(c, ["#1f8fd0", "#f2b632", "#33b27b"][b], x + 9 + (b % 2) * 18 + (b > 1 ? 9 : 0), b > 1 ? -147 : -131, 15, 15, 2);
    if (i === 1) { disc(c, "#e4572e", x + 29, -129, 12); line(c, "#fff", 3, [[x + 17, -129], [x + 41, -129]]); }
    if (i === 2) {
      const bob = Math.sin(time * 3) * .16;
      turned(c, x + 29, -118, bob, () => { box(c, "#9a5b2f", -14, -18, 24, 9, 4); shape(c, "#9a5b2f", [[6, -14], [15, -30], [21, -24], [12, -10]]); ring(c, "#2d6fb5", 3, 0, -13, 16, .5, 2.64); });
    }
    if (i === 3) { shape(c, "#8a5bc0", [[x + 29, -152], [x + 42, -136], [x + 29, -120], [x + 16, -136]]); line(c, "#8a5bc0", 1.6, [[x + 29, -120], [x + 34, -116]]); }
  }
  for (let i = 0; i < 12; i++) box(c, i % 2 ? "#ffffff" : (dark ? "#3a7f86" : "#12a0a0"), -168 + i * 28, -112, 28, 22, [0, 0, 11, 11]);
  // A teddy bear big enough to run the place.
  const fur = dark ? "#8c6248" : "#b97a45", light = dark ? "#c29a78" : "#e9c294", wave = Math.sin(time * 4) * .3;
  for (const s of [-1, 1]) disc(c, fur, s * 26 - 84, -262, 11);
  disc(c, fur, -84, -206, 37, 34);
  for (const s of [-1, 1]) { disc(c, fur, s * 28 - 84, -186, 16, 11); disc(c, light, s * 34 - 84, -184, 7, 7); }
  disc(c, light, -84, -204, 21, 21);
  disc(c, fur, -84, -244, 29, 26);
  disc(c, light, -84, -236, 13, 10);
  disc(c, "#2a1c14", -84, -241, 4.4, 3.2);
  for (const s of [-1, 1]) disc(c, "#2a1c14", s * 11 - 84, -249, 2.8);
  turned(c, -58, -220, -.9 + wave, () => disc(c, fur, 14, 0, 19, 9));
  disc(c, fur, -116, -204, 9, 18);
  box(c, deep, -22, -214, 176, 38, 6);
  words(c, "#ffffff", font, 25, "TOY SHOP", 66, -194);
  // It opens for the holidays.
  c.strokeStyle = dark ? "#26375f" : "#35607c"; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const x = -172 + i * 86;
    c.beginPath(); c.moveTo(x, -170); c.quadraticCurveTo(x + 43, -152, x + 86, -170); c.stroke();
    for (let b = 1; b < 5; b++) {
      const t = b / 5, on = Math.sin(time * 3 + i * 5 + b * 2) > -.3;
      disc(c, on ? ["#ffd54d", "#5fd0ff", "#ff7d6b", "#7de3a8"][b % 4] : "#8f5a52", x + t * 86, -170 + t * (1 - t) * 36 + 3, 3.6);
    }
  }
}

// A phone as tall as the school, on a snowy morning.
export function lateStart(c: Ctx, { time, dark, font }: Scene) {
  const brick = dark ? "#73405a" : "#b9583c", deep = dark ? "#57314d" : "#96412c", cap = dark ? "#c9d6ee" : "#ffffff";
  box(c, brick, -190, -118, 150, 118);
  box(c, cap, -197, -128, 164, 13, 6);
  for (let i = 0; i < 4; i++) box(c, dark ? "#ffc56b" : "#35607c", -178 + i * 34, -108, 20, 22, 1);
  // The bell rings with each message.
  box(c, brick, -148, -172, 58, 90);
  box(c, dark ? "#1a2746" : "#5e2a1d", -138, -160, 38, 44, [19, 19, 0, 0]);
  shape(c, deep, [[-156, -170], [-119, -210], [-82, -170]]);
  line(c, cap, 7, [[-156, -171], [-119, -211], [-82, -171]]);
  const beat = time % 5, ringing = beat < 1.6 ? Math.sin(beat * 16) * (1.6 - beat) * .3 : 0;
  turned(c, -119, -156, ringing, () => { shape(c, "#f2b632", [[-5, 2], [5, 2], [13, 28], [-13, 28]]); disc(c, "#a86f12", 0, 30, 4); });
  if (dark) glow(c, "#7fd0ff52", 92, -160, 190);
  turned(c, 92, 0, .04, () => {
    box(c, dark ? "#0b1220" : "#17212c", -66, -262, 132, 270, 20);
    box(c, dark ? "#1c4c82" : "#2f86c8", -58, -254, 116, 254, 14);
    box(c, dark ? "#0b1220" : "#17212c", -18, -249, 36, 9, 5);
    words(c, "#ffffff", font, 30, "6:00", 0, -218);
    const slide = clamp(beat * 3), ease = 1 - (1 - slide) ** 3;
    c.globalAlpha = ease * clamp((5 - beat) * 3);
    box(c, "#ffffff", -50, -200 + (1 - ease) * -16, 100, 46, 9);
    disc(c, "#e4572e", -37, -186 + (1 - ease) * -16, 7);
    words(c, "#17212c", font, 12, "Late start", 11, -186 + (1 - ease) * -16);
    for (const w of [76, 52]) box(c, "#b9c6d2", -40, (w > 60 ? -174 : -166) + (1 - ease) * -16, w, 4, 2);
    c.globalAlpha = clamp(beat * 2 - 1.4) * clamp((5 - beat) * 3) * .9;
    box(c, "#e6f4ff", -50, -147, 100, 32, 9);
    for (const w of [70, 44]) box(c, "#8fb6d6", -40, w > 60 ? -138 : -128, w, 4, 2);
    c.globalAlpha = 1;
  });
  // One small cloud with a job to do.
  const cloud = dark ? "#7f92bd" : "#eaf4fa";
  for (const [x, y, r] of [[-176, -240, 16], [-148, -249, 23], [-112, -245, 20], [-84, -239, 14]]) disc(c, cloud, x, y, r);
  box(c, cloud, -192, -243, 124, 18, 9);
  for (let i = 0; i < 20; i++) {
    const t = (time * .24 + i * .618) % 1;
    c.globalAlpha = clamp((1 - t) * 5) * .95;
    disc(c, dark ? "#ffffff" : "#f6fcff", -130 + Math.sin(i * 91.7) * 54 + Math.sin(time + i) * 5, -222 + t * 100, 2.4);
  }
  c.globalAlpha = 1;
}

function tile(c: Ctx, dark: boolean, x: number, y: number, paint: () => void, angle = 0) {
  turned(c, x, y, angle, () => {
    box(c, dark ? "#1f7a5d" : "#1c9a72", -31, -84, 68, 84, 9);
    box(c, dark ? "#d6dcea" : "#fffdf4", -37, -84, 66, 84, 9);
    c.translate(-4, -42);
    paint();
  });
}
export function mahjong(c: Ctx, { time, dark, font }: Scene) {
  const red = "#d0382f", green = "#1f8f62", blue = "#1f62ad";
  const dots = (n: number) => () => [[-13, -22], [13, 22], [0, 0], [13, -22], [-13, 22]].slice(0, n).forEach(([x, y], i) => {
    disc(c, i === 2 ? red : blue, x, y, 9.5); disc(c, "#ffffff", x, y, 5.6); disc(c, i === 2 ? red : green, x, y, 2.6);
  });
  const bamboo = (n: number) => () => { for (let i = 0; i < n; i++) box(c, i === 1 ? red : green, -20 + i * 15, -26, 8, 52, 4); };
  const wind = (letter: string) => () => words(c, letter === "E" ? red : blue, font, 46, letter, 0, 3);
  c.scale(.92, .92);
  box(c, dark ? "#1c4a48" : "#1b7d68", -224, -96, 448, 96, 12);
  box(c, dark ? "#6a4a3c" : "#a8683a", -232, -104, 464, 16, 8);
  tile(c, dark, -166, -104, dots(5));
  tile(c, dark, -94, -104, bamboo(3));
  tile(c, dark, -22, -104, wind("E"));
  tile(c, dark, 50, -104, dots(3));
  tile(c, dark, 122, -104, wind("S"));
  tile(c, dark, -130, -188, wind("N"));
  // The next tile keeps almost landing.
  const lift = Math.max(Math.sin(time * 1.2), 0) * 22;
  tile(c, dark, 88, -188 - lift, bamboo(3), Math.sin(time * 1.2) * .08);
  // The sparrow. A lucky one.
  const hop = Math.abs(Math.sin(time * 2.2)) * (Math.sin(time * .55) > 0 ? 14 : 0);
  turned(c, -22, -188 - hop, 0, () => {
    for (const x of [-4, 6]) line(c, "#8a5a2b", 2.4, [[x, -12], [x, 0]]);
    shape(c, dark ? "#7a5644" : "#8f5a3a", [[-18, -26], [-48, -34 - hop * .5], [-44, -20], [-16, -16]]);
    disc(c, dark ? "#96705a" : "#b57a4c", 0, -26, 24, 17);
    disc(c, dark ? "#d8c4b0" : "#f5e2c8", 7, -20, 15, 10);
    disc(c, dark ? "#7a5644" : "#8f5a3a", 17, -42, 13, 12);
    disc(c, dark ? "#d8c4b0" : "#f5e2c8", 21, -38, 7, 6);
    shape(c, "#f2b632", [[28, -45], [41, -40], [28, -36]]);
    disc(c, "#1b1410", 21, -45, 2.3);
    turned(c, -6, -30, hop ? Math.sin(time * 30) * .5 : .1, () => disc(c, dark ? "#6a4839" : "#7a4a2e", -6, 0, 16, 8));
  });
}

export function crestmoor(c: Ctx, { time, dark }: Scene) {
  const trunk = dark ? "#24304f" : "#6c5545", glass = dark ? "#ffd083" : "#cfeefa";
  rise(c, lawn(dark), 300, 84);
  c.save();
  c.translate(0, -82);
  ([[-250, "#e8d9bd", "#8d5b45", 116], [-116, "#7fb0c9", "#3e5c74", 104], [20, "#f0efe9", "#b0503f", 122], [160, "#d8a86a", "#5d6b4c", 108]] as const).forEach(([x, wall, roof, w], i) => {
    const front = dark ? mix(wall, "#152347", .5) : wall, top = dark ? mix(roof, "#152347", .45) : roof;
    box(c, dark ? "#6d3f45" : "#a8523c", x + w - 28, -92, 14, 40);
    smoke(c, dark ? "#7f90b8" : "#ffffff", x + w - 21, -96, time + i * 1.7);
    box(c, front, x, -50, w, 50);
    shape(c, top, [[x - 12, -48], [x + 20, -80], [x + w - 20, -80], [x + w + 12, -48]]);
    if (i % 2 === 0) { box(c, front, x + 12, -70, 40, 24); shape(c, top, [[x + 6, -68], [x + 32, -94], [x + 58, -68]]); box(c, glass, x + 23, -66, 18, 17, 2); }
    box(c, glass, x + 12, -38, 34, 20, 2);
    box(c, top, x + w - 42, -36, 17, 36, 2);
  });
  tree(c, -286, 0, 118, dark ? "#2c6a58" : "#2f9f6c", trunk);
  tree(c, 4, 0, 92, dark ? "#7c5638" : "#eaa934", trunk);
  tree(c, 292, 0, 130, dark ? "#2c6a58" : "#4bae62", trunk);
  c.restore();
}

export function examRoom(c: Ctx, { time, dark, font }: Scene) {
  if (dark) glow(c, "#8fd4ff40", 0, -150, 210);
  box(c, dark ? "#8d9db4" : "#dbe3ea", -156, -258, 292, 262, 14);
  box(c, dark ? "#0f2c4a" : "#0f5c94", -156, -258, 292, 34, [14, 14, 0, 0]);
  for (let i = 0; i < 3; i++) disc(c, ["#ff6d5a", "#ffc94d", "#45cf8a"][i], -138 + i * 15, -241, 4.6);
  words(c, "#ffffff", font, 15, "Physics quiz", 8, -240.5);
  box(c, dark ? "#dbe4f2" : "#ffffff", -146, -218, 272, 222, 5);
  // Someone is working through it.
  const pace = (time * .55) % 5;
  for (let i = 0; i < 3; i++) {
    const y = -192 + i * 38, done = clamp((pace - i) * 3);
    box(c, "#c4d0db", -130, y - 9, 22, 22, 6);
    if (done > 0) {
      c.save(); c.beginPath(); c.rect(-134, y - 14, 34 * done, 32); c.clip();
      box(c, "#0f9d74", -130, y - 9, 22, 22, 6);
      line(c, "#ffffff", 3.6, [[-125, y + 2], [-120.5, y + 7], [-113, y - 4]]);
      c.restore();
    }
    box(c, "#33485c", -96, y - 8, [150, 118, 136][i], 7, 3.5);
    box(c, "#c4d0db", -96, y + 5, [96, 130, 84][i], 6, 3);
  }
  // The lock on the browser.
  const x = 128, y = -170;
  ring(c, dark ? "#9fb0cc" : "#7f93a5", 11, x, y - 34, 22, Math.PI, 0);
  line(c, dark ? "#9fb0cc" : "#7f93a5", 11, [[x - 22, y - 35], [x - 22, y - 18]]);
  line(c, dark ? "#9fb0cc" : "#7f93a5", 11, [[x + 22, y - 35], [x + 22, y - 18]]);
  box(c, "#f2b632", x - 40, y - 24, 80, 66, 12);
  box(c, "#d99a1b", x - 40, y + 30, 80, 12, [0, 0, 12, 12]);
  disc(c, "#7a4f06", x, y + 2, 8);
  box(c, "#7a4f06", x - 3.4, y + 4, 6.8, 18, 3);
  // A pencil that means business.
  turned(c, -190, -6, .1, () => {
    box(c, "#f7c52d", -13, -204, 26, 176);
    box(c, "#e0a91c", 3, -204, 10, 176);
    shape(c, "#f4dcb4", [[-13, -204], [13, -204], [0, -238]]);
    shape(c, "#2b343d", [[-5, -225], [5, -225], [0, -238]]);
    box(c, "#e67f8e", -13, -28, 26, 24, [0, 0, 6, 6]);
  });
}

// Under the Continental Divide, with the near side cut away.
export function tunnel(c: Ctx, { time, dark }: Scene) {
  const rock = dark ? "#33436f" : "#5d87a3", deep = dark ? "#26345a" : "#4a7290", snow = dark ? "#c3d2ee" : "#f4fbff";
  c.save();
  c.scale(1, .86);
  shape(c, rock, [[-520, 60], [-430, -70], [-350, -170], [-262, -212], [-190, -272], [-96, -218], [-10, -256], [70, -312], [172, -240], [262, -264], [352, -172], [440, -80], [520, 60]]);
  shape(c, deep, [[70, -312], [172, -240], [262, -264], [352, -172], [440, -80], [520, 60], [150, 60], [96, -160], [128, -210]]);
  shape(c, deep, [[-190, -272], [-96, -218], [-60, -60], [-130, 60], [-168, -160], [-150, -210]]);
  shape(c, snow, [[-190, -275], [-140, -243], [-160, -224], [-178, -237], [-200, -217], [-226, -240]]);
  shape(c, snow, [[70, -316], [132, -268], [108, -248], [88, -266], [60, -240], [40, -268], [18, -274]]);
  shape(c, snow, [[262, -267], [302, -223], [280, -228], [262, -214], [226, -255]]);
  c.restore();
  box(c, dark ? "#182340" : "#24384a", -372, -128, 744, 130, [26, 26, 0, 0]);
  c.save();
  c.beginPath(); c.rect(-372, -128, 744, 128); c.clip();
  for (let i = 0; i < 9; i++) glow(c, "#ffc86bb0", -332 + i * 83, -112, 66);
  c.restore();
  for (let i = 0; i < 9; i++) {
    const x = -332 + i * 83;
    box(c, "#fff1c9", x - 9, -119, 18, 5, 2);
    line(c, dark ? "#24335a" : "#33506a", 5, [[x + 41, -128], [x + 41, 0]]);
  }
  for (const x of [-372, 372]) {
    box(c, dark ? "#7f90b8" : "#d9cfbd", x - 15, -140, 30, 142, 4);
    for (let y = -120; y < 0; y += 24) box(c, dark ? "#66779f" : "#bfb29b", x - 15, y, 30, 2);
  }
  // Water finds its way down.
  c.globalAlpha = .7;
  for (let i = 0; i < 3; i++) disc(c, "#a9d8ef", -210 + i * 190, -126 + ((time * .7 + i / 3) % 1) ** 2 * 122, 2.2, 3.4);
  c.globalAlpha = 1;
}

// Boreas Pass had a railroad of its own once. The section house is still there.
export function boreas(c: Ctx, { time, dark }: Scene) {
  const snow = dark ? "#8fa6d6" : "#f6fbff", log = dark ? "#5a4452" : "#8c5b38", gap = dark ? "#453347" : "#6b4328", glass = dark ? "#ffcf7d" : "#ffe3a1";
  rise(c, dark ? "#7389bb" : "#e9f4fb", 300, 74);
  c.save();
  c.translate(0, -72);
  if (dark) glow(c, "#ffbe5c66", -110, -40, 170);
  box(c, dark ? "#7d6a72" : "#9a8f86", -62, -150, 24, 60);
  smoke(c, dark ? "#9db0d6" : "#ffffff", -50, -154, time);
  box(c, log, -214, -72, 208, 72);
  for (let y = -60; y < 0; y += 12) box(c, gap, -214, y, 208, 2.4);
  shape(c, log, [[-214, -72], [-110, -134], [-6, -72]]);
  line(c, snow, 15, [[-230, -68], [-110, -140], [10, -68]]);
  for (const x of [-196, -58]) { box(c, gap, x - 3, -56, 40, 34, 2); box(c, glass, x, -53, 34, 28, 1); line(c, gap, 2.4, [[x + 17, -53], [x + 17, -25]]); }
  box(c, gap, -126, -52, 32, 52, 2);
  box(c, glass, -119, -46, 18, 15, 1);
  // Letters come and go through a mailbox the size of the house.
  box(c, gap, 122, -56, 16, 58);
  const flag = Math.sin(time * 1.1) > -.4 ? 0 : 1.2;
  c.fillStyle = dark ? "#2f6fb4" : "#0f7fc4";
  c.beginPath();
  c.moveTo(72, -54); c.lineTo(72, -104); c.arc(104, -104, 32, Math.PI, Math.PI * 1.5); c.lineTo(172, -136); c.arc(172, -104, 32, -Math.PI / 2, 0); c.lineTo(204, -54);
  c.fill();
  c.fillStyle = dark ? "#1d4c80" : "#0a5f97";
  c.beginPath();
  c.moveTo(72, -54); c.lineTo(72, -104); c.arc(104, -104, 32, Math.PI, 0); c.lineTo(136, -54);
  c.fill();
  box(c, "#0a2f4d", 80, -96, 48, 42, [20, 20, 0, 0]);
  turned(c, 168, -92, flag, () => { box(c, "#e4482d", -3, -62, 6, 62, 2); box(c, "#e4482d", -3, -64, 30, 19, 2); });
  for (let i = 0; i < 4; i++) {
    const t = (time * .16 + i / 4) % 1, x = 104 - t * 40 + Math.sin(t * 7 + i) * 34, y = -88 - t * 104;
    c.globalAlpha = clamp(t * 6) * clamp((1 - t) * 4);
    turned(c, x, y, Math.sin(t * 9 + i) * .35, () => {
      box(c, dark ? "#dfe8f7" : "#ffffff", -17, -11, 34, 22, 3);
      line(c, dark ? "#8397bd" : "#7fa9c4", 2, [[-16, -10], [0, 3], [16, -10]]);
    });
  }
  c.globalAlpha = 1;
  c.restore();
}

export function endOfLine(c: Ctx, { time, dark, font }: Scene) {
  if (dark) glow(c, "#ff5a4570", 262, -70, 120);
  for (const x of [236, 288]) line(c, dark ? "#7d8db0" : "#39434d", 9, [[x, 0], [262, -62]]);
  box(c, "#e4482d", 222, -78, 80, 24, 4);
  for (let i = 0; i < 4; i++) shape(c, "#ffffff", [[228 + i * 19, -54], [238 + i * 19, -78], [247 + i * 19, -78], [237 + i * 19, -54]]);
  disc(c, Math.sin(time * 4) > 0 ? "#ff5a45" : "#7a2a22", 262, -90, 8);
  box(c, dark ? "#7d8db0" : "#6c5545", -4, -210, 8, 210);
  box(c, "#0f5c94", -128, -236, 256, 62, 8);
  words(c, "#ffffff", font, 23, "End of the line", 0, -204);
}

export function balloon(c: Ctx, x: number, y: number, size: number, colors: string[], dark: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.save();
  c.beginPath();
  c.arc(0, -40, 30, Math.PI * .92, Math.PI * .08);
  c.quadraticCurveTo(24, -14, 7, 0); c.lineTo(-7, 0); c.quadraticCurveTo(-24, -14, -29, -33);
  c.clip();
  for (let i = 0; i < 6; i++) box(c, dark ? mix(colors[i % colors.length], "#152347", .38) : colors[i % colors.length], -30 + i * 10, -72, 10.5, 74);
  c.restore();
  line(c, "#57636f", 1, [[-6, 0], [-4, 9]]);
  line(c, "#57636f", 1, [[6, 0], [4, 9]]);
  box(c, "#8a5a35", -5.5, 9, 11, 8, 2);
  c.restore();
}

export function plane(c: Ctx, x: number, y: number, time: number, dark: boolean) {
  const trail = c.createLinearGradient(x - 260, 0, x - 20, 0);
  trail.addColorStop(0, "#ffffff00"); trail.addColorStop(1, dark ? "#ffffff30" : "#ffffffa0");
  c.fillStyle = trail;
  c.fillRect(x - 260, y - 1.5, 240, 3);
  box(c, dark ? "#a9b7d6" : "#f7fbff", x - 24, y - 4.4, 50, 8.8, [5, 9, 9, 5]);
  shape(c, "#e4572e", [[x - 24, y - 2], [x - 32, y - 16], [x - 24, y - 16], [x - 13, y - 3]]);
  shape(c, dark ? "#7f90b8" : "#c3d5e2", [[x + 5, y + 1], [x - 12, y + 14], [x - 5, y + 14], [x + 15, y + 1]]);
  if (dark && time % 1.2 < .15) disc(c, "#ff6a55", x - 8, y + 14, 3);
}

/** Me, in the front window. The curls and the fleece are from my photo on Boreas Pass. */
export function jacob(c: Ctx, x: number) {
  box(c, "#343b49", x - 5.5, -45, 11, 5, [4, 4, 0, 0]);
  line(c, "#2f8ae0", 1.3, [[x - 2.6, -45], [x, -42.4], [x + 2.6, -45]]);
  disc(c, "#fbdccb", x, -49, 3.9);
  for (const [dx, dy, r] of [[-3.6, -50.6, 1.7], [-2.6, -53, 2], [0, -54, 2.2], [2.6, -53, 2], [3.6, -50.6, 1.7]]) disc(c, dx % 2 ? "#e6bf73" : "#f1d28e", x + dx, dy, r);
}

/** My dog. He's at every station on the main line, in one of his bandanas. */
export function hagen(c: Ctx, { time, dark, font }: Scene, x: number, bandana: string, said: number, edge: number) {
  const coat = dark ? "#96634b" : "#52301f", deep = dark ? "#6f4534" : "#3b2116", light = dark ? "#b07d63" : "#6b4331";
  const hop = said < .8 ? Math.abs(Math.sin(said / .8 * Math.PI * 2)) * 15 : 0, happy = said < 2.6, wag = Math.sin(time * (happy ? 22 : 9)) * (happy ? 8 : 5);
  c.save();
  c.translate(x, -hop);
  c.scale(1.14, 1.14);
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = coat;
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(13, -5); c.quadraticCurveTo(23, -4, 27, -13 + wag); c.stroke();
  // Sitting up straight, the way he does for a photo.
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-10, -1); c.quadraticCurveTo(-15, -20, -12, -36); c.lineTo(1, -37); c.quadraticCurveTo(13, -25, 17, -8); c.quadraticCurveTo(18, 0, 11, 0);
  c.fill();
  disc(c, light, 8, -9, 8.6, 8);
  line(c, deep, 1, [[1, -4], [2, -12]]);
  line(c, coat, 5, [[4, -2], [11, -2]]);
  line(c, deep, 5, [[-3, -18], [-3.6, -2.4], [-6, -2.2]]);
  line(c, coat, 5.4, [[-9, -20], [-9.4, -2.4], [-12, -2.2]]);
  shape(c, bandana, [[-16, -34], [-13, -38], [3, -38], [5, -33], [-3, -28], [-11, -19]]);
  shape(c, bandana, [[3, -37], [10, -38], [8, -32]]);
  for (const [dx, dy] of [[-10.5, -32], [-5, -33], [0, -34.4], [-9.4, -26.6], [-5.6, -28.6]]) disc(c, "#ffffff", dx, dy, .9);
  disc(c, "#d5dbe3", -10.6, -16.8, 1.9);
  // Head, muzzle and one soft ear.
  disc(c, coat, -7, -46, 9.6, 9);
  box(c, coat, -23, -48, 17, 9.6, [4.4, 3, 4, 4.4]);
  box(c, light, -22.4, -47.6, 12, 4, 2);
  disc(c, "#a06f62", -22.6, -45.8, 2.6, 2.1);
  if (happy) box(c, "#f0879a", -17.4, -39.4, 4.6, 6.4, [0, 0, 2.4, 2.4]);
  line(c, deep, 1.1, [[-20.6, -40.6], [-15, -39.4], [-11, -41.6]]);
  disc(c, "#d59a45", -11.6, -49, 1.7);
  disc(c, "#1c100b", -11.9, -49, 1);
  turned(c, -1.6, -51, happy ? .35 : .1, () => { c.fillStyle = deep; c.beginPath(); c.moveTo(-4, -1.6); c.quadraticCurveTo(5, -3, 6, 6); c.quadraticCurveTo(5.4, 14, 1.4, 14); c.quadraticCurveTo(-4, 9, -4, -1.6); c.fill(); });
  c.restore();
  c.lineCap = "butt";
  c.lineJoin = "round";
  if (!happy) return;
  // His own introduction, kept inside the edge of the screen.
  const show = clamp(said * 7) * clamp((2.6 - said) * 5), at = Math.min(x - 8, edge - 68);
  c.globalAlpha = show;
  box(c, "#0c1a2a26", at - 61.5, -115, 123, 33, 11);
  box(c, "#ffffff", at - 60, -115, 120, 30, 10);
  shape(c, "#ffffff", [[x - 15, -87], [x - 1, -87], [x - 10, -70]]);
  words(c, "#0c1a2a", font, 14.5, "Hi, I’m Hagen.", at, -99.5);
  c.globalAlpha = 1;
}

/** A few people waiting for the next train. */
export function riders(c: Ctx, seed: number, time: number) {
  const next = random(seed), shirts = ["#e4572e", "#1f7fc0", "#f2b632", "#2f9f7c", "#8a5bc0"], hair = ["#2b2019", "#7a4a2a", "#d9a441", "#1d1d22"];
  for (let i = 0; i < 3; i++) {
    person(c, 298 + i * 27 + next() * 9, 0, shirts[(seed + i * 2) % 5], hair[Math.floor(next() * 4)], time + i, i === seed % 3);
  }
}

export function grow(c: Ctx, kind: "pine" | "tree" | "aspen", x: number, y: number, size: number, cold: number, tint: number, fall: boolean, dark: boolean) {
  const trunk = dark ? "#24304f" : "#6c5545";
  if (kind === "pine") pine(c, x, y, 70 + size * 74, mix(dark ? "#123a4a" : "#0f6f6a", dark ? "#1f466b" : "#2a7a80", tint), cold);
  else if (kind === "aspen") aspen(c, x, y, 92 + size * 44, dark ? "#8c6a35" : ["#f2b632", "#e99a2b"][tint > .5 ? 1 : 0], dark ? "#8b9cc4" : "#f3f1ea");
  else tree(c, x, y, 62 + size * 60, fall ? (dark ? "#7c5638" : "#e3a434") : mix(dark ? "#1b5254" : "#2fa37a", dark ? "#26645a" : "#57b769", tint), trunk);
}
