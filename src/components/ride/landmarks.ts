// Everything the train passes. Each landmark is drawn around x = 0 with the
// track at y = 0. A stopped train or bus covers the lowest 140 units.
import { aspen, box, clamp, disc, evening, glow, line, mix, mixed, pine, random, ring, rise, shape, smoke, smooth, tree, turned, words, type Ctx, type Point } from "./draw";

export const lawn = (dark: boolean) => dark ? "#24564f" : "#4fae6c";

export interface Scene {
  time: number;
  dark: boolean;
  font: string;
  anchor: number; // Room to the left of a stop when the camera is there.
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

export function colorado(c: Ctx, x: number, y: number, size: number, time: number) {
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
  box(c, frame, -24, -48, 56, 5);
  for (const x of [-3, 9]) box(c, frame, x, -27, 2, 9);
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

export function turbine(c: Ctx, x: number, h: number, time: number, color: string) {
  shape(c, color, [[x - 3.5, 40], [x - 1.5, -h], [x + 1.5, -h], [x + 3.5, 40]]);
  for (let i = 0; i < 3; i++) {
    const a = time * .9 + i * Math.PI * 2 / 3 + x;
    line(c, color, 4, [[x, -h], [x + Math.cos(a) * h * .4, -h + Math.sin(a) * h * .4]]);
  }
  disc(c, color, x, -h, 5);
}

// Where I opened my first account, at five.
// Young Americans, where I bank and serve on the board, and MidFirst, where I'm a
// teller. Both signs are redrawn from the banks' own logos.
export function banks(c: Ctx, { time, dark }: Scene) {
  const glass = dark ? "#ffc56b" : "#3d7894", sign = dark ? "#e3eaf8" : "#ffffff";
  const board = (x: number, y: number, w: number, h: number, paint: () => void) => {
    if (dark) glow(c, "#dfeaff40", x, y + h / 2, w * .8);
    box(c, dark ? "#2a3c68" : "#c9d3dc", x - w / 2 - 3, y - 3, w + 6, h + 6, 5);
    box(c, sign, x - w / 2, y, w, h, 3);
    c.save();
    c.translate(x, y + h / 2);
    paint();
    c.restore();
  };

  const paint = evening(dark), stone = dark ? "#4d6094" : "#e3e9ee", band = dark ? "#364a7c" : "#c3ced8", pale = dark ? "#8fa4d2" : "#ffffff";
  box(c, stone, 160, -126, 128, 126);
  for (let i = 0; i < 4; i++) for (const y of [-114, -80]) { box(c, band, 167 + i * 29, y - 2, 26, 29, 1); box(c, glass, 169 + i * 29, y, 22, 24, 1); if (!dark) shape(c, "#ffffff2e", [[169 + i * 29, y + 24], [169 + i * 29, y + 12], [181 + i * 29, y], [189 + i * 29, y]]); }
  // A lobby with an orange canopy, and the drive-up window around the side.
  box(c, dark ? "#ffd58c" : "#cfe6ef", 166, -42, 116, 42);
  for (let i = 0; i < 6; i++) box(c, band, 166 + i * 22.8, -42, 2.4, 42);
  box(c, dark ? "#e8b465" : "#9cc4d3", 212, -34, 24, 34); box(c, pale, 223, -34, 2, 34);
  box(c, "#ff5b00", 204, -45, 40, 7, 1.5); box(c, band, 160, -49, 128, 5);
  board(224, -176, 118, 50, () => {
    c.scale(1.12, 1.12);
    c.translate(-18.5, -19);
    shape(c, "#ff5b00", [[.5, 1.3], [18.4, 10.8], [36.5, 1.3], [36.5, 36.6], [.5, 36.6]]);
    for (const pane of [[[14.8, 16.4], [18.3, 14.6], [21.8, 16.4], [21.8, 32.8], [14.8, 32.8]], [[4, 7.3], [14.8, 12.7], [11, 14.6], [11, 32.8], [4, 32.8]], [[32.6, 7.3], [21.8, 12.7], [25.6, 14.6], [25.6, 32.8], [32.6, 32.8]]] as Point[][]) shape(c, sign, pane);
  });

  // Young Americans' own building: a white steel frame, tan block and a pyramid of glass.
  const tan = paint("#c9b392"), seam = paint("#b39c7a"), warm = dark ? "#ffb866" : "#f3c078", bluish = dark ? "#ffd890" : "#a9d3e3";
  shape(c, dark ? "#ffe2a8" : "#bfe3f0", [[84, -129], [96, -150], [118, -150], [130, -129]]);
  for (const [from, to] of [[84, 96], [99.5, 103], [114.5, 111], [130, 118]]) line(c, pale, 2, [[from, -129], [to, -150]]);
  line(c, pale, 2.4, [[84, -129], [96, -150], [118, -150], [130, -129]]); line(c, pale, 1.6, [[90, -139.5], [124, -139.5]]);
  box(c, tan, 10, -112, 106, 50);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 6; i++) box(c, seam, 12 + i * 18 + row % 2 * 8, -103 + row * 9, 10, 1.2);
  box(c, bluish, 10, -124, 106, 12); for (let x = 20; x < 116; x += 9) box(c, pale, x, -124, 1.4, 12);
  // The bank inside: a curved ceiling, red walls and a long counter.
  box(c, warm, 10, -58, 106, 58); box(c, paint("#b63a2a"), 10, -58, 26, 58); box(c, paint("#d8552f"), 36, -44, 80, 18);
  shape(c, dark ? "#ffe9bf" : "#fff3da", [[10, -58], [116, -58], [116, -50], [64, -44], [10, -50]]);
  box(c, paint("#8f5d31"), 44, -20, 64, 20, [6, 6, 0, 0]); box(c, pale, 42, -22, 68, 4, 1);
  for (const x of [54, 74, 94]) { box(c, "#2c5f9c", x, -31, 10, 9, 2); box(c, "#2b3442", x + 3.6, -22, 2.4, 2); }
  for (let x = 23; x < 116; x += 13) box(c, "#ffffff90", x, -58, 1.2, 58);
  // The glass stair tower on the corner.
  box(c, bluish, 116, -128, 32, 128);
  for (let i = 0; i < 3; i++) line(c, dark ? "#a97a45" : "#5f93a8", 3.4, i % 2 ? [[144, -8 - i * 38], [120, -44 - i * 38]] : [[120, -8 - i * 38], [144, -44 - i * 38]]);
  for (const x of [116, 126.4, 137, 146]) box(c, pale, x, -128, 2.2, 128);
  for (let y = -128; y < 0; y += 18) box(c, pale, 116, y, 32, 1.6);
  for (const x of [8, 60, 112]) box(c, pale, x, -128, 4.4, 128, .5);
  box(c, pale, 5, -130, 146, 5, 1); box(c, pale, 8, -63, 108, 5);
  board(60, -104, 58, 34, () => {
    c.scale(.7, .7);
    c.scale(.5, .5);
    c.translate(-71.5, -33.6);
    shape(c, "#74bc41", [[0, 0], [33, 0], [47, 20.2], [61, 0], [83, 0], [55.8, 38.5], [66.4, 38.5], [46.4, 67.2], [14.4, 67.2], [30.4, 43.8]]);
    shape(c, "#74bc41", [[95.4, 0], [143, 67.2], [110.6, 67.2], [95.4, 46.4], [80.2, 67.2], [51.8, 67.2], [78.4, 38.5], [67.4, 38.5]]);
  });
  // The piggy bank takes a coin every few seconds.
  c.save();
  c.translate(43, -63);
  c.scale(.6, .6);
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

// A newsstand under the biggest paper in town.
export function newsstand(c: Ctx, { time, dark }: Scene) {
  const paint = evening(dark), green = paint("#0f6f68"), deep = paint("#0a524e"), gold = dark ? "#d9a94e" : "#f2c14b", paper = dark ? "#cdd8ea" : "#fffdf6", fold = dark ? "#a3b2d2" : "#e2dfd2", ink = dark ? "#7f90b4" : "#a9b0b8", lit = dark ? "#ffd58c" : "#fbeccb";
  c.lineCap = c.lineJoin = "round";
  // The kiosk, open at the front.
  box(c, green, -108, -158, 216, 158, 2);
  box(c, deep, -98, -142, 196, 82); box(c, lit, -94, -138, 188, 76);
  if (dark) glow(c, "#ffc86b55", 0, -100, 150);
  // Magazines on the back wall, two shelves of them.
  const covers = ["#d8432f", "#2f8fd3", "#f2b632", "#33a873", "#8a5bc0", "#e98a3c", "#1f5da6", "#d02a7d"];
  for (const [row, y] of [-134, -106].entries()) {
    for (let i = 0; i < 8; i++) {
      const x = -90 + i * 22.8, color = covers[(i * 3 + row * 5) % 8];
      box(c, color, x, y, 18, 23, 1); box(c, "#ffffff", x + 2, y + 2, 14, 3.4, .6);
      if (i % 3 === 0) disc(c, "#ffffffc0", x + 9, y + 13.6, 5); else if (i % 3 === 1) shape(c, "#ffffffc0", [[x + 3, y + 20], [x + 9, y + 9], [x + 15, y + 20]]); else for (const dy of [9, 13, 17]) box(c, "#ffffffb0", x + 3, y + dy, 12, 1.8, .9);
    }
    box(c, paint("#8f5d31"), -94, y + 23, 188, 3.4);
  }
  // Fresh copies clipped along a line.
  line(c, "#5b6672", 1.4, [[-104, -80], [104, -80]]);
  for (let i = 0; i < 6; i++) {
    const x = -86 + i * 34;
    turned(c, x, -80, Math.sin(time * 1.7 + i) * .06, () => {
      box(c, paper, -13, 0, 26, 33, 1); box(c, "#17212c", -10, 3.4, 20, 3.4, .6);
      box(c, ["#8fc0d8", "#e9b27b", "#9fc7bb"][i % 3], -10, 9, 11, 10); for (const y of [9.4, 13, 16.6]) box(c, ink, 3, y, 7, 1.5); for (const y of [22, 25.6, 29]) box(c, ink, -10, y, 20, 1.5);
      box(c, "#d8432f", -1.6, -2.6, 3.2, 5, .8);
    });
  }
  // A counter with today's stacks on it, and a bell.
  box(c, deep, -118, -46, 236, 9, 2);
  for (const [x, n] of [[-96, 4], [-52, 2], [56, 5]] as const) for (let i = 0; i < n; i++) box(c, i % 2 ? fold : paper, x + i % 2, -50 - i * 4.4, 36, 4.4, 1);
  disc(c, gold, 32, -46, 7, 6); box(c, gold, 31, -54, 2, 3); box(c, "#5b6672", 24, -47.4, 16, 2, 1);
  for (const x of [-98, -32, 34]) { box(c, deep, x, -33, 64, 28, 3); box(c, green, x + 4, -29, 56, 20, 2); }
  box(c, deep, -112, -4, 224, 4);
  // The awning.
  for (let i = 0; i < 9; i++) box(c, i % 2 ? (dark ? "#c3cfe6" : "#ffffff") : paint("#e4572e"), -122 + i * 27.2, -166, 27.3, 28, [0, 0, 12, 12]);
  box(c, gold, -124, -170, 248, 5, 1.5);
  // The morning edition, rolled up and as long as the roof.
  const roll = Math.sin(time * .9) * 1.4;
  for (const x of [-72, 72]) shape(c, deep, [[x - 14, -168], [x - 9, -180], [x + 9, -180], [x + 14, -168]]);
  turned(c, 0, -205, -.035, () => {
    box(c, fold, -118, -28, 236, 56, 27); box(c, paper, -118, -28, 226, 52, 26);
    c.save(); c.beginPath(); c.roundRect(-118, -28, 226, 52, 26); c.clip();
    // Columns, a photo and a headline, bending around the roll.
    box(c, "#17212c", -78, -21, 62, 9, 1.5); box(c, "#17212c", 26, -21, 62, 9, 1.5);
    for (const [x, w] of [[-78, 29], [-45, 29], [58, 30]]) for (let i = 0; i < 5; i++) box(c, ink, x, -7 + i * 5.6, w - (i === 4 ? 9 : 0), 2.4, 1.2);
    box(c, paint("#8fc0d8"), 26, -7, 28, 25, 1); shape(c, paint("#4f86a8"), [[26, 18], [26, 10], [35, 0], [42, 8], [47, 3], [54, 11], [54, 18]]); disc(c, "#ffd98a", 48, -2, 2.8);
    box(c, "#ffffff40", -118, -28, 226, 6); box(c, "#0b1c3a14", -118, 12, 226, 14);
    c.restore();
    // The spiral at the end, and a rubber band.
    disc(c, fold, 104, -1, 13, 27); disc(c, paper, 104, -1, 10.6, 24);
    for (const [w, h] of [[8, 18], [5.4, 12], [2.8, 6]]) { c.beginPath(); c.ellipse(104, -1 + roll * .2, w, h, 0, .4, 6); c.strokeStyle = ink; c.lineWidth = 1.5; c.stroke(); }
    box(c, paint("#d8432f"), -9, -30, 11, 59, 4); box(c, "#ffffff38", -7, -30, 3, 59, 1.5);
  });
  // A coin box for whoever comes by after closing.
  c.save();
  c.translate(162, 0);
  const red = paint("#d8332f");
  box(c, "#39434d", -3, -24, 6, 24); box(c, "#39434d", -15, -3, 30, 4, 1);
  box(c, red, -23, -82, 46, 60, 4); box(c, paint("#a8231f"), -23, -29, 46, 7, [0, 0, 4, 4]);
  shape(c, red, [[-23, -80], [-15, -93], [15, -93], [23, -80]]);
  box(c, dark ? "#ffd58c" : "#cfe6ef", -18, -76, 36, 32, 2);
  box(c, paper, -14, -73, 28, 29); box(c, "#17212c", -11, -70, 22, 4, .6); box(c, "#e9b27b", -11, -63, 11, 12); for (const y of [-63, -59, -55]) box(c, ink, 2, y, 9, 1.8);
  box(c, "#dfe5ea", -12, -39, 24, 4, 2); box(c, "#17212c", -1, -89, 2, 5, .6);
  const drop = (time * .3) % 1; if (drop < .4) disc(c, gold, 0, -101 + drop * 30, 3.4 * Math.abs(Math.cos(time * 6)) + .8, 3.4);
  c.restore();
  // Bundles from the truck, still tied up.
  for (let i = 0; i < 3; i++) turned(c, 218, -8 - i * 14, i % 2 ? .03 : -.03, () => {
    box(c, i % 2 ? fold : paper, -24, -7, 48, 14, 2);
    for (const y of [-3, 1]) box(c, ink, -24, y, 48, 1);
    line(c, "#c18a4e", 2, [[-5, -7], [-5, 7]]);
  });
}

// Denver's Central Library, the way Michael Graves drew it: a pyramid, a drum and a copper crown.
// My three papers are in the stack on the lawn, on airlines, rebuilding Gaza and transit.
const papers = [
  ["#0f6f8e", 104, (c: Ctx) => shape(c, "#fff6e2", [[-13, 1], [-3, -2], [3, -9], [6.6, -9], [4, -2], [11, -2], [14, -6], [16.6, -6], [15, 0], [16.6, 4], [14, 4], [11, 1.6], [4, 1.6], [6.6, 8], [3, 8], [-3, 1.8]])],
  ["#c9553c", 116, (c: Ctx) => { line(c, "#fff6e2", 1.8, [[-16, 4], [-4, 1], [15, -5]]); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) turned(c, -11 + i * 6, 2.6 - i * 1.6, s * .8 - .25, () => disc(c, "#fff6e2", 4, 0, 4.4, 2)); }],
  ["#1f5da6", 126, (c: Ctx) => { box(c, "#fff6e2", -17, -7, 34, 11, [6, 3, 1, 1]); for (let i = 0; i < 4; i++) box(c, "#1f5da6", -11 + i * 6.8, -4.4, 4.6, 4, .8); for (const x of [-10, 9]) disc(c, "#fff6e2", x, 5.4, 2.4); line(c, "#fff6e2", 1.4, [[-4, -7], [0, -10], [6, -10]]); }],
] as const;
export function library(c: Ctx, { time, dark }: Scene) {
  const paint = evening(dark), lit = dark ? "#ffce7a" : "#48718c", cream = dark ? "#cdd8ea" : "#fff6e2";
  const lime = paint("#ead9b4"), shade = paint("#cfbb90"), clay = paint("#d07a52"), rust = paint("#b0603d"), slate = paint("#66807b"), moss = paint("#6f8f82"), fog = paint("#c3cbce"), wood = paint("#a8623a"), copper = paint("#6d3f2a"), band = paint("#b8452f");
  rise(c, lawn(dark), 330, 40);
  c.save();
  c.translate(0, -38);
  c.lineCap = c.lineJoin = "round";
  const windows = (x: number, y: number, across: number, down: number, dx: number, dy: number, w: number, h: number) => {
    for (let i = 0; i < across; i++) for (let j = 0; j < down; j++) { box(c, dark && (i * 5 + j * 3) % 4 === 0 ? "#33497c" : lit, x + i * dx, y + j * dy, w, h, .6); box(c, "#ffffff40", x + i * dx + w / 2 - .5, y + j * dy, 1, h); }
  };
  // The dark blocks at the back, and the tower with a pyramid for a roof.
  box(c, slate, -154, -154, 88, 154); box(c, slate, 88, -142, 60, 142); box(c, rust, 146, -122, 24, 122); windows(151, -114, 2, 2, 9, 14, 5, 8);
  for (let y = -146; y < -100; y += 9) for (const [x, w] of [[-154, 88], [88, 60]]) box(c, "#0b1c3a1a", x, y, w, 1.2);
  shape(c, moss, [[-272, 0], [-272, -128], [-243, -194], [-214, -128], [-214, 0]]);
  shape(c, "#0b1c3a1f", [[-243, 0], [-243, -194], [-214, -128], [-214, 0]]);
  line(c, dark ? "#56709c" : "#5b7a6e", 1.6, [[-272, -128], [-214, -128]]);
  for (const [n, y] of [[1, -172], [2, -156], [3, -140]]) for (let i = 0; i < n; i++) box(c, lit, -245 + (i - (n - 1) / 2) * 13, y, 4.4, 4.4, .4);
  windows(-265, -119, 4, 4, 13, 22, 8, 14); box(c, "#22344a", -254, -26, 22, 26, 1);
  // A red block with a round gray tower in front.
  box(c, clay, -210, -118, 34, 118); windows(-205, -110, 1, 5, 9, 20, 6, 9);
  box(c, fog, -196, -112, 42, 112); disc(c, dark ? "#a9b8d8" : "#dfe4e6", -175, -112, 21, 5); box(c, "#0b1c3a1f", -166, -110, 12, 110);
  windows(-190, -99, 3, 5, 12, 20, 6, 9);

  // The drum. Its windows bend with it, and its crown opens like a book.
  if (dark) glow(c, "#ffb36a55", 24, -170, 150);
  box(c, clay, -42, -152, 132, 152);
  const side = c.createLinearGradient(-42, 0, 90, 0);
  side.addColorStop(0, "#5a1e1450"); side.addColorStop(.28, "#ffffff22"); side.addColorStop(.6, "#ffffff00"); side.addColorStop(1, "#5a1e1466");
  box(c, side, -42, -152, 132, 152);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) {
    const a = (i - 3) * .42, x = 24 + Math.sin(a) * 66, w = 12 * Math.cos(a);
    box(c, dark && (i + row * 3) % 5 === 0 ? "#33497c" : lit, x - w / 2, -140 + row * 24 + Math.cos(a) * 3, w, 11, .6); box(c, "#ffffff40", x - .5, -140 + row * 24 + Math.cos(a) * 3, 1, 11);
  }
  box(c, rust, -26, -184, 100, 32); for (let i = 0; i < 9; i++) box(c, lit, -19 + i * 10.6, -178, 3.4, 20);
  disc(c, paint("#dd8d66"), 24, -152, 66, 5);
  for (let i = 0; i < 9; i++) {
    const t = (i - 4) / 4, foot = 24 + t * 60, head = 24 + t * 98;
    line(c, copper, 5.4, [[foot, -152], [head, -204]]); line(c, wood, 3.4, [[foot, -152], [head, -204]]);
    for (const s of [-1, 1]) line(c, wood, 2.6, [[mixed(foot, head, .4), -173], [head + s * 9, -204]]);
  }
  shape(c, copper, [[-90, -203], [138, -203], [146, -214], [-98, -214]]); box(c, wood, -100, -217, 248, 5, 1); box(c, "#ffffff30", -100, -217, 248, 1.6, 1);

  // Pale stone, over a colonnade that runs the length of the block.
  box(c, lime, -152, -104, 122, 104); box(c, shade, -36, -104, 6, 104); windows(-144, -96, 6, 2, 18, 21, 10, 14);
  box(c, lime, 104, -76, 170, 76); windows(112, -69, 9, 1, 18, 16, 9, 12);
  box(c, lime, -152, -50, 426, 50); box(c, band, -152, -44, 426, 6);
  box(c, dark ? "#e8b465" : "#7b6f5b", -148, -38, 418, 38);
  for (let x = -152; x < 274; x += 15.2) { box(c, lime, x, -38, 7.4, 38); box(c, shade, x + 5, -38, 2.4, 38); }
  box(c, shade, -154, -106, 126, 3); box(c, shade, 102, -78, 174, 3);
  if (dark) glow(c, "#ffc86b48", 60, -16, 190);
  box(c, paint("#d9d5c8"), -286, -2, 572, 7, 2);
  c.restore();

  // Three papers and a globe, checked out for the afternoon.
  c.save();
  c.translate(182, -4);
  let y = 0;
  for (const [color, w, icon] of [...papers].reverse()) {
    const cover = dark ? mix(color, "#0d1840", .4) : color, x = -w / 2 + (w % 7) * 2 - 4;
    box(c, cover, x, y - 25, w, 25, [4, 3, 3, 4]); box(c, "#00000022", x, y - 5, w, 5, [0, 0, 3, 4]);
    for (const dx of [7, 12, w - 14, w - 9]) box(c, cream, x + dx, y - 25, 2, 25);
    c.save(); c.translate(x + w / 2, y - 13); icon(c); c.restore();
    y -= 25;
  }
  c.translate(2, y - 36);
  box(c, paint("#9d6b3d"), -2, 22, 4, 12); box(c, paint("#9d6b3d"), -16, 31, 32, 5, 2);
  c.rotate(.35);
  ring(c, dark ? "#c9a25e" : "#d9a441", 3, 0, 0, 27, -Math.PI / 2, Math.PI / 2);
  disc(c, dark ? "#2c5f9c" : "#3fa3d8", 0, 0, 23);
  c.beginPath(); c.arc(0, 0, 23, 0, Math.PI * 2); c.clip();
  for (let i = 0; i < 6; i++) disc(c, dark ? "#3f8a6b" : "#59b96f", ((i * 25 + time * 4.4) % 100) - 50, -9 + i * 14 % 22, 9 + i % 3 * 2.4, 6 + i % 2 * 3.4);
  disc(c, "#ffffff30", -8, -9, 10, 7);
  c.restore();
}

// The light rail shop. I got to visit in July 2026.
export function workshop(c: Ctx, { time, dark }: Scene) {
  const paint = evening(dark), steel = paint("#e4e3dc"), rib = paint("#c5c6c2"), brick = paint("#b06a4f"), mortar = paint("#96563e"), mast = paint("#2e6b57"), metal = paint("#8b99a3"), roof = paint("#6f7f8a"), white = dark ? "#c3cfe6" : "#ffffff";
  const glass = dark ? "#ffd48a" : "#7fb9d2", frame = dark ? "#33466f" : "#3f5a6b", inside = dark ? "#fdc977" : "#22384b", rail = dark ? "#9aa9c6" : "#607586";
  rise(c, lawn(dark), 330, 86);
  c.save();
  c.translate(0, -84);
  c.lineCap = c.lineJoin = "round";
  // The apron, and four tracks that swing in from the main line.
  shape(c, paint("#cfd3d2"), [[-322, 0], [326, 0], [344, 26], [-340, 26]]);
  shape(c, paint("#a9adb0"), [[-196, 26], [330, 26], [352, 74], [-120, 74]]);
  // The shop's long roof curves up over a strip of windows.
  const arch = (x: number) => -160 - 22 * (1 - ((x - 66) / 262) ** 2);
  const top = Array.from({ length: 25 }, (_, i): Point => { const x = -192 + i * 21.5; return [x, arch(x)]; });
  shape(c, steel, [[-184, 0], ...top, [316, 0]]);
  shape(c, glass, [[-176, -142], ...top.slice(1, -1).map(([x, y]): Point => [x, y + 10]), [308, -142]]);
  for (let x = -164; x < 306; x += 16) line(c, white, 1.6, [[x, arch(x) + 8], [x, -142]]);
  box(c, steel, -184, -144, 500, 6); line(c, roof, 8, [[-200, arch(-200) + 2], ...top, [330, arch(330) + 2]]); line(c, dark ? "#a9b8d8" : "#aebac2", 2, [[-200, arch(-200) - 1], ...top.map(([x, y]): Point => [x, y - 3]), [330, arch(330) - 1]]);
  for (let x = -176; x < 316; x += 41.5) box(c, rib, x, -138, 1.4, 138);
  for (let i = 0; i < 4; i++) {
    const mid = -118 + i * 123, left = mid - 48;
    // Louvers over each door, and brick at its feet.
    for (let j = 0; j < 4; j++) box(c, metal, mid - 26, -132 + j * 4.4, 52, 2.8, .6);
    box(c, frame, left - 4, -110, 104, 110, 2); box(c, inside, left, -106, 96, 106);
    for (let j = 0; j < 3; j++) line(c, dark ? "#d99a4e" : "#4a6478", 2, [[left + 32 * j, -104], [left + 16 + 32 * j, -94], [left + 32 + 32 * j, -104]]);
    for (const x of [left - 13, left + 100]) { box(c, brick, x, -30, 9, 30); for (let y = -26; y < 0; y += 6) box(c, mortar, x, y, 9, 1.2); }
    for (const s of [-1, 1]) { box(c, "#ebac32", mid + s * 43 - 2, -62, 4, 62); box(c, "#ebac32", mid + s * 43 - 5, -62, 10, 3); }
    if (i === 2) {
      // Up on the jacks, with its wheels rolled out and a welder underneath.
      for (const s of [-1, 1]) { box(c, "#e4572e", mid + s * 34 - 3, -92, 6, 92); box(c, "#e4572e", mid + s * 34 - 8, -5, 16, 5, 1); box(c, "#a83a1c", mid + s * 34 - 5, -48, 10, 6, 1); }
      box(c, dark ? "#cdd6e6" : "#fbf9f3", mid - 31, -101, 62, 56, [13, 13, 2, 2]); box(c, "#13202c", mid - 25, -95, 50, 26, [7, 7, 2, 2]); box(c, "#667b8d", mid - 1, -95, 2, 26);
      ["#f6ae2d", "#ee6b26", "#c93431"].forEach((stripe, n) => box(c, stripe, mid - 31, -61 + n * 3.4, 62, 3.5));
      box(c, "#39434d", mid - 26, -45, 52, 4);
      line(c, "#9eaeb8", 5, [[mid - 14, -11], [mid + 14, -11]]);
      for (const s of [-1, 1]) { disc(c, "#4a5a68", mid + s * 14, -11, 5, 11); disc(c, "#9eaeb8", mid + s * 14, -11, 2.6, 6); }
      if (dark) glow(c, "#bfe7ff80", mid, -36, 50);
      if (Math.sin(time * 2.1) > -.4) for (let n = 0; n < 11; n++) {
        const t = (time * 1.9 + n / 11) % 1;
        disc(c, n % 2 ? "#fff3b0" : "#8fe0ff", mid + Math.sin(n * 9) * t * 40, -40 + Math.abs(Math.cos(n * 5)) * -9 * t + t * t * 38, 2.3 * (1 - t) + .6);
      }
    } else {
      // A light rail car, nose first.
      box(c, dark ? "#cdd6e6" : "#fbf9f3", mid - 36, -80, 72, 80, [15, 15, 0, 0]);
      box(c, "#13202c", mid - 29, -72, 58, 34, [9, 9, 3, 3]); box(c, "#667b8d", mid - 1, -72, 2, 33);
      for (const dx of [-20, 6]) line(c, "#adbdc9", 1.6, [[mid + dx, -42], [mid + dx + 11, -54]]);
      box(c, "#243344", mid - 15, -14, 30, 9, 2);
      ["#f6ae2d", "#ee6b26", "#c93431"].forEach((stripe, n) => box(c, stripe, mid - 36, -30 + n * 4, 72, 4.2));
      for (const s of [-1, 1]) disc(c, "#fff2c4", mid + s * 25, -33.4, 3.4);
      line(c, "#4a5a68", 2, [[mid - 11, -92], [mid, -82], [mid + 11, -92]]); line(c, "#4a5a68", 2.4, [[mid - 13, -93], [mid + 13, -93]]);
    }
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(mid + s * 12, 0); c.bezierCurveTo(mid + s * 15, 30, mid + 16 + s * 18, 48, mid + 66 + s * 24, 74); c.strokeStyle = rail; c.lineWidth = 3; c.stroke(); }
  }
  // Green poles carry the wire over the yard.
  for (const x of [-56, 190]) { box(c, mast, x - 2.6, -150, 5.2, 168, 1); box(c, mast, x - 6, 14, 12, 5, 1); line(c, mast, 2.6, [[x - 32, -124], [x + 32, -124]]); line(c, mast, 1.6, [[x, -142], [x - 32, -124]]); line(c, mast, 1.6, [[x, -142], [x + 32, -124]]); }

  // The front door: a wing of a roof, held up by leaning columns.
  box(c, brick, -318, -58, 66, 58); for (let y = -52; y < 0; y += 6) box(c, mortar, -318, y, 66, 1.2);
  box(c, frame, -310, -44, 50, 26, 1); box(c, glass, -308, -42, 46, 22); for (const x of [-297, -285, -273]) box(c, frame, x, -42, 1.6, 22);
  box(c, white, -320, -61, 70, 4, 1);
  shape(c, frame, [[-254, 0], [-254, -112], [-192, -140], [-192, 0]]); shape(c, glass, [[-251, 0], [-251, -108], [-195, -134], [-195, 0]]);
  for (const x of [-240, -226, -210]) line(c, frame, 1.8, [[x, 0], [x, -112 - (x + 252) * .44]]); for (const y of [-26, -54, -82]) box(c, frame, -254, y, 62, 1.8);
  box(c, steel, -256, -60, 66, 7); box(c, dark ? "#ffe3a8" : "#d6eef7", -234, -25, 26, 25); box(c, frame, -222, -25, 1.8, 25);
  for (const [from, to] of [[-266, -246], [-196, -214]]) line(c, paint("#8a4a36"), 5, [[from, 0], [to, from < -230 ? -114 : -128]]);
  shape(c, steel, [[-284, -108], [-176, -156], [-172, -148], [-280, -101]]); line(c, roof, 4, [[-286, -109], [-176, -158]]);
  if (dark) glow(c, "#ffd48a66", -224, -60, 90);
  // Its flags.
  for (const [i, x] of [-338, -326].entries()) {
    line(c, metal, 2, [[x, 8], [x, -124 - i * 14]]);
    if (i) colorado(c, x + 1, -136, .5, time); else { const wave = Math.sin(time * 3) * 1.6; for (let n = 0; n < 5; n++) shape(c, n % 2 ? "#ffffff" : "#c8303a", [[x - 1, -122 + n * 4], [x - 32, -120 + n * 4 + wave], [x - 32, -116 + n * 4 + wave], [x - 1, -118 + n * 4]]); shape(c, "#22418a", [[x - 1, -122], [x - 14, -121], [x - 14, -111], [x - 1, -111]]); }
  }
  c.restore();
}

// The three children and their wooden shoe, carved in marble by Mabel Landrum Torrey.
function wynken(c: Ctx, dark: boolean) {
  const stone = dark ? "#a6b6d5" : "#fff6e4", shade = dark ? "#778bad" : "#dbd2c0";
  const deep = dark ? "#53698e" : "#afa99f";
  disc(c, deep, 0, -6, 82, 9);
  box(c, shade, -76, -23, 152, 18, 7);
  disc(c, stone, 0, -22, 76, 7);
  for (let i = 0; i < 7; i++) {
    const x = -57 + i * 19;
    disc(c, shade, x, -28, 15, 11);
    ring(c, stone, 4, x, -29, 9, 3, 6.5);
  }
  // Curled toe, high heel, and a paddle trailing in the waves.
  c.fillStyle = stone;
  c.beginPath();
  c.moveTo(-50, -36);
  c.quadraticCurveTo(-90, -87, -56, -77);
  c.bezierCurveTo(-31, -59, 25, -83, 57, -64);
  c.lineTo(63, -36);
  c.quadraticCurveTo(0, -25, -50, -36);
  c.fill();
  line(c, shade, 4, [[-56, -72], [-28, -66], [29, -68], [56, -61]]);
  for (const [x, y, color] of [[-2, -115, shade], [-27, -98, stone], [32, -81, stone]] as const) {
    disc(c, shade, x + 6, y + 20, 16, 17);
    disc(c, color, x, y + 15, 14, 19);
    disc(c, color, x - 5, y, 13, 14);
    disc(c, color, x - 17, y + 3, 2);
    disc(c, deep, x + 2, y + 3, 3);
    disc(c, color, x + 1, y + 3, 2.5);
    line(c, deep, 1.6, [[x - 15, y], [x - 12, y + 2], [x - 9, y + 1]]);
    line(c, deep, 1.5, [[x - 15, y + 7], [x - 11, y + 6]]);
    // A wave of hair across the brow.
    line(c, deep, 2, [[x - 16, y - 5], [x - 8, y - 8], [x - 2, y - 4], [x + 6, y - 3]]);
  }
  line(c, deep, 5, [[-27, -79], [45, -24]]);
  line(c, shade, 10, [[26, -37], [51, -17]]);
  line(c, shade, 10, [[-21, -84], [-30, -73], [-41, -74]]);
  line(c, stone, 8, [[-22, -86], [-31, -76], [-41, -76]]);
  disc(c, stone, -43, -76, 5);
  line(c, shade, 6, [[41, -75], [36, -69], [17, -70]]);
  disc(c, stone, 16, -70, 4);
}

export function washPark(c: Ctx, { time, dark }: Scene) {
  const water = dark ? "#274f86" : "#3ba9d6", wall = dark ? "#a3b5da" : "#fff9eb";
  const trim = dark ? "#193a49" : "#246555", roof = dark ? "#394665" : "#88735f";
  const bank = dark ? "#345f51" : "#89c563";
  rise(c, lawn(dark), 340, 84);
  for (const [x, size] of [[-349, 1.65], [-293, 1], [-213, 1.6], [-126, .75], [-64, 1.15], [245, 1.2], [328, 1.7], [390, .7]]) {
    grow(c, "tree", x, -82, size, 0, size - .7, false, dark);
  }
  disc(c, bank, 0, -81, 389, 7);
  box(c, water, -195, -78, 530, 60, 30);
  disc(c, water, 72, -44, 253, 33);
  disc(c, dark ? "#284675" : "#2495bd", 121, -68, 153, 10);
  // Smith Lake's open pavilion. The green fretwork repeats between the columns.
  box(c, dark ? "#203550" : "#214d50", 10, -154, 236, 75);
  box(c, dark ? "#8c7257" : "#749a84", 15, -146, 226, 50);
  for (let x = 20; x < 246; x += 14) box(c, trim, x, -146, 3, 60);
  box(c, trim, 4, -167, 248, 20);
  for (let x = 12; x <= 244; x += 29) {
    box(c, wall, x - 5, -151, 10, 74);
    box(c, wall, x - 8, -152, 16, 6);
    box(c, wall, x - 7, -85, 14, 8);
    if (x < 244) line(c, "#edebcc", 1.5, [[x + 3, -160], [x + 3, -156], [x + 26, -156], [x + 26, -160]]);
    box(c, "#e0f5ff57", x - 5, -77, 10, 12);
    box(c, "#e0f5ff47", x - 2, -63, 9, 8 + Math.sin(x) * 5);
  }
  shape(c, roof, [[-12, -164], [41, -196], [215, -196], [268, -164]]);
  shape(c, "#16243340", [[215, -196], [268, -164], [203, -164]]);
  line(c, wall, 4, [[-12, -164], [268, -164]]);
  line(c, trim, 3, [[40, -196], [216, -196]]);
  // Blue rental pedal boats tied up together, each with its own sun shade.
  for (const x of [81, 129, 177]) {
    line(c, wall, 2, [[x - 16, -75], [x - 11, -95], [x + 11, -95], [x + 16, -75]]);
    box(c, "#1385da", x - 18, -98, 36, 7, [6, 6, 1, 1]);
    box(c, "#105897", x - 21, -80, 42, 10, 5);
    for (const dx of [-14, 14]) box(c, "#38b9f2", x + dx - 6, -83, 12, 14, 4);
  }
  for (let i = 0; i < 25; i++) {
    const x = -158 + ((i * 67 + time * 9) % 450), y = -65 + (i % 5) * 10;
    line(c, dark ? "#7fa9e0" : "#bdebf6", 1.6, [[x, y], [x + 16, y]]);
  }
  for (let i = 0; i < 3; i++) {
    const x = -135 + i * 45 + Math.sin(time * .3 + i) * 12, y = -41 - (i % 2) * 12;
    disc(c, "#c2e6f6", x, y + 6, 17, 1.5);
    disc(c, dark ? "#7d88a5" : "#8a7a66", x, y, 12, 6);
    line(c, "#1f262d", 4, [[x + 8, y], [x + 12, y - 15], [x + 19, y - 15]]);
    disc(c, "#1f262d", x + 13, y - 16, 4);
    disc(c, "#fff9eb", x + 12, y - 14, 2);
  }
  c.save();
  c.translate(-239, -51);
  wynken(c, dark);
  c.restore();
  // Flower beds on the near shore, behind the running path.
  for (const start of [-344, -249, 245, 338]) {
    disc(c, trim, start, -29, 51, 12);
    disc(c, bank, start, -34, 49, 9);
    for (let i = 0; i < 13; i++) {
      disc(c, ["#ffbc35", "#f26377", "#ffedf2"][i % 3], start - 42 + i * 7, -32 - (i * 7) % 11, 4);
    }
  }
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
  // Ventilation louvers and the green lane arrows at the two portals.
  for (const side of [-1, 1]) {
    const x = side * 326;
    box(c, dark ? "#7f90b8" : "#d9cfbd", x - 50, -159, 100, 34, 3);
    for (let y = -154; y < -132; y += 6) box(c, deep, x - 43, y, 86, 3);
    box(c, "#152437", x - 14, -135, 28, 26, 3);
    line(c, "#64fca3", 3, [[x, -131], [x, -115]]);
    line(c, "#64fca3", 3, [[x - 8, -123], [x, -115], [x + 8, -123]]);
  }
  // Water finds its way down.
  c.globalAlpha = .7;
  for (let i = 0; i < 3; i++) disc(c, "#a9d8ef", -210 + i * 190, -126 + ((time * .7 + i / 3) % 1) ** 2 * 122, 2.2, 3.4);
  c.globalAlpha = 1;
}

// Baker's Tank on the old narrow-gauge line. The delivery spout hangs beside
// the staves, above the frost box and two bays of timber cross-bracing.
function bakersTank(c: Ctx, dark: boolean) {
  const shadow = dark ? "#452e42" : "#733823", beam = dark ? "#8a5048" : "#ac5532";
  const wood = dark ? "#ad6050" : "#d97542", sun = dark ? "#d08063" : "#ed9a61";
  const snow = dark ? "#c1d1ec" : "#ffffff";
  box(c, shadow, -14, -77, 28, 77);
  for (const x of [-48, 0]) {
    line(c, shadow, 6, [[x, -70], [x + 48, -4]]);
    line(c, beam, 6, [[x, -4], [x + 48, -70]]);
  }
  for (const x of [-48, 0, 48]) {
    box(c, beam, x - 5, -74, 10, 76);
    box(c, wood, x - 5, -70, 3, 70);
    box(c, shadow, x - 8, -77, 16, 12);
    box(c, snow, x - 8, -78, 16, 3, 2);
    disc(c, shadow, x, -12, 1.8);
  }
  box(c, beam, -64, -83, 128, 9);
  box(c, wood, -57, -174, 114, 92);
  disc(c, wood, 0, -82, 57, 5);
  // Narrower staves at the edges give the barrel its round profile.
  for (let i = -9; i < 9; i++) {
    const x = 57 * Math.sin(i * Math.PI / 18);
    const right = 57 * Math.sin((i + 1) * Math.PI / 18);
    box(c, i < -5 || i > 2 ? beam : i % 3 ? wood : sun, x, -174, right - x + .3, 92);
    box(c, "#54203638", x, -174, 1, 92);
  }
  for (const y of [-166, -150, -136, -123, -111, -100, -91, -85]) {
    c.beginPath();
    c.ellipse(0, y, 57, 5, 0, Math.PI, 2 * Math.PI);
    c.strokeStyle = beam;
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = sun;
    c.lineWidth = 1.8;
    c.stroke();
  }
  disc(c, shadow, 0, -174, 61, 7);
  disc(c, snow, 0, -177, 62, 7);
  line(c, shadow, 3, [[45, -81], [45, -188], [51, -188], [51, -81]]);
  line(c, beam, 5, [[56, -151], [66, -151], [66, -144]]);
  box(c, beam, 61, -146, 10, 70, 3);
  box(c, sun, 62, -145, 3, 67, 1);
  box(c, shadow, 59, -80, 14, 6, 2);
  disc(c, snow, -40, 1, 35, 5);
  disc(c, snow, 40, 2, 29, 4);
}

// Boreas Pass had a railroad of its own once. The section house is still there.
// Everything is left of the stop, and the right is clear for a jet.
export function boreas(c: Ctx, { time, dark }: Scene) {
  const snow = dark ? "#8fa6d6" : "#f6fbff", log = dark ? "#5a4452" : "#8c5b38", gap = dark ? "#453347" : "#6b4328", glass = dark ? "#ffcf7d" : "#ffe3a1";
  c.save();
  c.translate(-79, -72);
  c.scale(.84, .84);
  bakersTank(c, dark);
  c.restore();
  // Two storeys of hand-hewn logs, with white chinking between them and a tin roof.
  c.save();
  c.translate(-228, -72);
  const tin = dark ? "#6b7fa8" : "#8b979e", chink = dark ? "#8d86a0" : "#e6ddcf";
  const pane = (x: number, y: number, w: number, h: number) => { box(c, chink, x - 2, y - 2, w + 4, h + 4, .8); box(c, glass, x, y, w, h); box(c, chink, x + w / 2 - .7, y, 1.4, h); box(c, chink, x, y + h / 2 - .7, w, 1.4); box(c, snow, x - 3, y + h + 1.6, w + 6, 3, 1.5); };
  if (dark) glow(c, "#ffbe5c66", 6, -40, 100);
  box(c, "#5f6a72", 58, -92, 5, 26); disc(c, snow, 60.5, -93, 5, 2.4); smoke(c, dark ? "#9db0d6" : "#ffffff", 60, -94, time);
  // The wing at the back.
  box(c, log, 34, -50, 54, 50); for (let y = -44; y < 0; y += 7) { box(c, gap, 34, y, 54, 1.6); box(c, chink, 34, y + 1.4, 54, .9); }
  shape(c, tin, [[30, -48], [40, -76], [86, -76], [94, -48]]); for (let x = 46; x < 90; x += 8) line(c, dark ? "#566a94" : "#74818a", 1, [[x - 2, -75], [x + 1, -49]]);
  shape(c, snow, [[36, -66], [40, -78], [86, -78], [91, -60], [80, -64], [66, -58], [52, -65]]);
  pane(62, -34, 14, 15);
  // The gable end.
  shape(c, log, [[-44, 0], [-44, -64], [0, -100], [44, -64], [44, 0]]);
  for (let y = -88; y < 0; y += 7) { const w = y < -64 ? 44 * (y + 100) / 36 : 44; box(c, gap, -w, y, w * 2, 1.8); box(c, chink, -w, y + 1.6, w * 2, 1.1); }
  for (const s of [-1, 1]) for (let y = -62; y < 0; y += 7) box(c, gap, s * 44 - 2.4, y + 1, 4.8, 4.6, 1.4);
  line(c, tin, 6, [[-54, -58], [0, -103], [54, -58]]); line(c, snow, 8, [[-55, -62], [0, -108], [55, -62]]);
  pane(-7, -78, 14, 18); pane(-34, -40, 16, 18); pane(19, -40, 16, 18);
  box(c, chink, -11, -37, 22, 37, 1); box(c, dark ? "#7a4a3e" : "#a4482f", -9, -35, 18, 35, .6); box(c, glass, -5, -31, 10, 10, .6); disc(c, "#ffcf4a", 6, -15, 1.3);
  ring(c, dark ? "#2f6a58" : "#2c8a57", 2.6, 0, -26, 5.4); disc(c, "#e4392e", 0, -20.6, 1.6);
  box(c, snow, -18, -2, 36, 5, 2.5); for (const [x, w] of [[-40, 15], [36, 14], [82, 16]]) disc(c, snow, x, 1, w, 4.6);
  c.restore();
  // Letters come and go from the mailbox beside the path.
  c.save();
  c.translate(-228, -10);
  c.scale(.52, .52);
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

// Nobody knows which way it is from here, least of all the goat.
export function endOfLine(c: Ctx, { time, dark, font, anchor }: Scene) {
  const paint = evening(dark), snow = dark ? "#cadbf2" : "#ffffff", post = paint("#6c5545"), leg = dark ? "#7d8db0" : "#39434d", fur = dark ? "#c3cfe6" : "#fbf7ec", shade = dark ? "#9db0d6" : "#ded5c2";
  c.lineCap = c.lineJoin = "round";
  // A signpost pointing everywhere at once.
  const boards = [[-196, 92, 1, "#0f7fc4", .05], [-166, 78, -1, "#2f9f7c", -.09], [-140, 84, 1, "#e98a3c", .12], [-113, 66, -1, "#8a5bc0", .07]] as const;
  box(c, post, -5, -222, 10, 222, 1); box(c, "#0000001f", 1, -222, 4, 222);
  for (const [i, [y, w, side, color, tilt]] of boards.entries()) turned(c, 0, y, tilt + Math.sin(time * .9 + i * 2) * .035, () => {
    c.scale(side, 1);
    shape(c, paint(color), [[-24, -11], [w - 13, -11], [w, 0], [w - 13, 11], [-24, 11]]);
    shape(c, "#00000024", [[-24, 7], [w - 9, 7], [w - 13, 11], [-24, 11]]);
    shape(c, snow, [[-26, -10], [-24, -14], [w - 14, -14], [w - 9, -8], [w * .55, -9], [w * .4, -6], [w * .2, -9], [4, -7]]);
    for (const x of [-7, 7]) disc(c, "#ffffffa0", x, 1, 1.5);
    // Where it would go: a train, a mountain, home and who knows.
    c.translate(w * .48, 2); c.scale(side, 1);
    if (i === 0) { box(c, "#ffffff", -13, -6, 26, 9, [5, 2, 1, 1]); for (const x of [-7, -1, 5]) box(c, paint(color), x, -4, 4, 3.4, .6); for (const x of [-7, 7]) disc(c, "#ffffff", x, 4.6, 2); }
    if (i === 1) shape(c, "#ffffff", [[-13, 6], [-4, -5], [1, 1], [5, -3], [13, 6]]);
    if (i === 2) { shape(c, "#ffffff", [[-9, 0], [0, -7], [9, 0]]); box(c, "#ffffff", -6, 0, 12, 6); box(c, paint(color), -1.6, 1.4, 3.2, 4.6); }
    if (i === 3) words(c, "#ffffff", font, 15, "?", 0, -.4);
  });
  // The milepost.
  box(c, dark ? "#a9b8d8" : "#ffffff", -34, -256, 68, 37, 5); box(c, "#17212c", -31, -253, 62, 31, 3.4);
  words(c, "#ffffff", font, 22, "404", 0, -236.4);
  shape(c, snow, [[-36, -253], [-32, -262], [-8, -264], [18, -261], [33, -263], [36, -252], [24, -256], [8, -252], [-10, -256], [-24, -252]]);
  disc(c, snow, 0, 0, 34, 7);

  // The barricade, and the goat who got here first. Both move in to fit a phone.
  c.translate(Math.min(0, anchor - 336), 0);
  if (dark) glow(c, "#ff5a4570", 222, -70, 90);
  for (const x of [232, 304]) line(c, leg, 8, [[x, 0], [x < 260 ? 246 : 290, -64]]);
  for (const y of [-78, -44]) {
    box(c, "#e4482d", 212, y, 112, 20, 3);
    for (let i = 0; i < 5; i++) shape(c, "#ffffff", [[217 + i * 22, y + 20], [227 + i * 22, y], [237 + i * 22, y], [227 + i * 22, y + 20]]);
  }
  for (const x of [222, 314]) { box(c, leg, x - 4, -84, 8, 7, 1); disc(c, Math.sin(time * 4 + (x > 300 ? Math.PI : 0)) > 0 ? "#ff5a45" : "#7a2a22", x, -89, 7); }
  c.save();
  c.translate(268, -78);
  const look = Math.sin(time * .7) * .1, chew = Math.sin(time * 6) * .8;
  for (const [x, foot] of [[-14, -11], [-8, -4], [11, 8], [17, 15]]) { line(c, x === -8 || x === 11 ? shade : fur, 4.6, [[x, -20], [foot, -3]]); box(c, "#39434d", foot - 2.6, -4, 5.2, 4, 1); }
  // Shaggy coat, beard and two black horns.
  disc(c, fur, 1, -28, 22, 13); disc(c, fur, -13, -32, 11, 13); shape(c, fur, [[-22, -24], [-16, -10], [-9, -19], [-3, -12], [4, -19], [11, -12], [17, -20], [22, -26]]);
  for (const [x, y] of [[-6, -25], [4, -22], [13, -26]]) line(c, shade, 1.6, [[x, y], [x + 2, y + 6]]);
  turned(c, 22, -34, .5 + Math.sin(time * 5) * .2, () => disc(c, fur, 4, 0, 6, 3));
  turned(c, -18, -40, look, () => {
    shape(c, fur, [[8, 8], [-8, 10], [-10, -8], [2, -13]]);
    turned(c, -8, -10, -.35, () => { disc(c, fur, -5, 0, 12, 7.4); disc(c, shade, -14, 2, 4.4, 4.6); disc(c, "#39434d", -17, 1, 1.4, 1.2); line(c, "#8b7f70", 1, [[-17, 4 + chew * .4], [-11, 4.6 + chew]]); });
    shape(c, fur, [[-20, 0], [-11, 0], [-15, 13 + chew]]);
    disc(c, "#17212c", -13, -10, 1.6); disc(c, fur, 3, -9, 6, 2.6);
    for (const x of [-7, -3]) { c.beginPath(); c.moveTo(x, -15); c.quadraticCurveTo(x + 1, -25, x + 9, -27); c.strokeStyle = "#39434d"; c.lineWidth = 2.8; c.stroke(); }
  });
  c.restore();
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

export function grow(c: Ctx, kind: "pine" | "tree" | "aspen", x: number, y: number, size: number, cold: number, tint: number, fall: boolean, dark: boolean) {
  const trunk = dark ? "#24304f" : "#6c5545";
  if (kind === "pine") pine(c, x, y, 70 + size * 74, mix(dark ? "#123a4a" : "#0f6f6a", dark ? "#1f466b" : "#2a7a80", tint), cold);
  else if (kind === "aspen") aspen(c, x, y, 92 + size * 44, dark ? "#8c6a35" : ["#f2b632", "#e99a2b"][tint > .5 ? 1 : 0], dark ? "#8b9cc4" : "#f3f1ea");
  else tree(c, x, y, 62 + size * 60, fall ? (dark ? "#7c5638" : "#e3a434") : mix(dark ? "#1b5254" : "#2fa37a", dark ? "#26645a" : "#57b769", tint), trunk);
}
