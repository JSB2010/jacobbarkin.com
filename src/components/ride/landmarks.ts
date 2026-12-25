// Everything the train passes. Each landmark is drawn around x = 0 with the
// track at y = 0. A stopped train or bus covers the lowest 140 units.
import { aspen, box, clamp, disc, glow, line, mix, pine, random, ring, rise, shape, smoke, smooth, tree, turned, words, type Ctx, type Point } from "./draw";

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
export function school(c: Ctx, { time, dark }: Scene, winter = false) {
  const brick = dark ? "#7a4459" : "#a9563f", band = dark ? "#63374f" : "#8d4432", frame = dark ? "#1a2240" : "#27343f";
  const glass = dark ? "#ffc56b" : "#4d8299", sheen = dark ? "#ffd995" : "#6fa6ba", trunk = dark ? "#2c2c4c" : "#6d5242", edge = dark ? "#c3cfe6" : "#ffffff";
  if (winter) {
    pine(c, -338, 0, 167, dark ? "#1b4158" : "#17716f", .85);
  } else {
    aspen(c, -352, 0, 176, dark ? "#8f6a2c" : "#f0b429", trunk);
    aspen(c, -318, 0, 140, dark ? "#7c5a28" : "#e09a22", trunk);
  }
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
  if (winter) {
    box(c, edge, 46, -164, 54, 11, 5);
    for (const [x, y] of roof) disc(c, edge, x, y - 3, 14, 6);
  }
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

  box(c, wall, 8, -128, 140, 128);
  for (let i = 0; i < 5; i++) box(c, dark ? "#5470ab" : "#fffaf0", 13 + i * 29.2, -97, 12, 97);
  box(c, glass, 64, -84, 28, 84, [14, 14, 0, 0]);
  board(78, -171, 144, 44, () => {
    c.scale(.5, .5);
    c.translate(-71.5, -33.6);
    shape(c, "#74bc41", [[0, 0], [33, 0], [47, 20.2], [61, 0], [83, 0], [55.8, 38.5], [66.4, 38.5], [46.4, 67.2], [14.4, 67.2], [30.4, 43.8]]);
    shape(c, "#74bc41", [[95.4, 0], [143, 67.2], [110.6, 67.2], [95.4, 46.4], [80.2, 67.2], [51.8, 67.2], [78.4, 38.5], [67.4, 38.5]]);
  });
  // The piggy bank takes a coin every few seconds.
  c.save();
  c.translate(78, -105);
  c.scale(.63, .63);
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
  // Recessed panels underneath the counter.
  for (const x of [-93, -29, 35]) {
    box(c, deep, x, -55, 58, 42, 3);
    box(c, wood, x + 4, -51, 50, 34, 2);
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
  shape(c, steel, [[-300, 0], [300, 0], [318, 24], [-318, 24]]);
  box(c, rib, -318, 23, 636, 4);
  for (let i = 0; i < 4; i++) {
    const x = -282 + i * 145;
    box(c, inside, x, -96, 128, 96, [4, 4, 0, 0]);
    // The overhead truss, guard rails and inspection tracks in each bay.
    for (let j = 0; j < 4; j++) {
      const left = x + 32 * j;
      line(c, rib, 2, [[left, -94], [left + 16, -84], [left + 32, -94]]);
    }
    for (const side of [-1, 1]) {
      const rail = x + 64 + side * 51;
      const safety = dark ? "#af5126" : "#ebac32";
      box(c, safety, rail - 2, -68, 4, 68);
      box(c, safety, rail - 11, -68, 22, 3);
      line(c, dark ? "#8295b6" : "#607586", 3, [[x + 64 + side * 16, -8], [x + 64 + side * 32, 22]]);
    }
    if (i === 2) {
      box(c, "#445667", x + 28, -34, 72, 34);
      box(c, "#9eaeb8", x + 22, -37, 84, 6);
      for (const dx of [40, 88]) disc(c, "#152739", x + dx, -15, 11);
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
    box(c, "#667b8d", x + 63, -75, 2, 34);
    for (const dx of [43, 70]) line(c, "#adbdc9", 1.6, [[x + dx, -44], [x + dx + 12, -57]]);
    box(c, "#243344", x + 48, -14, 32, 9, 2);
    ["#f6ae2d", "#ee6b26", "#c93431"].forEach((stripe, n) => box(c, stripe, x + 26, -31 + n * 4, 76, 4.2));
    for (const lamp of [38, 90]) disc(c, "#fff2c4", x + lamp, -34.5, 3.6);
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
  // Double doors between two holiday window displays.
  const trim = dark ? "#216067" : "#136568", ribbon = "#ffca42";
  box(c, deep, -165, -90, 330, 7);
  for (const side of [-1, 1]) {
    const x = side * 102;
    box(c, trim, side * 21 - 20, -74, 40, 74, 2);
    box(c, glass, side * 21 - 14, -68, 28, 43, 1);
    box(c, ribbon, side * 9 - 2, -42, 4, 14, 2);
    box(c, trim, x - 49, -75, 98, 64, 5);
    box(c, glass, x - 44, -70, 88, 54, 2);
    for (const dx of [-26, 0, 26]) {
      const h = dx === 0 ? 30 : 18;
      box(c, dx === 0 ? wall : trim, x + dx - 11, -16 - h, 22, h, 1);
      box(c, ribbon, x + dx - 2, -16 - h, 4, h);
      for (const bow of [-4, 4]) ring(c, wall, 2, x + dx + bow, -19 - h, 3);
    }
    box(c, trim, x - 44, -60, 88, 3);
  }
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
export function lateStart(c: Ctx, scene: Scene) {
  const { time, dark, font } = scene, beat = time % 5;
  // The same campus as the writing stop, under fresh snow.
  rise(c, dark ? "#8299c4" : "#eaf5fc", 186, 56);
  c.save();
  c.translate(-38, -54);
  c.scale(.58, .7);
  school(c, scene, true);
  c.restore();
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
    // Shutters, porch, front walk and clipped hedges.
    for (const dx of [5, 48]) box(c, top, x + dx, -39, 5, 23);
    box(c, glass, x + 12, -38, 34, 20, 2);
    box(c, top, x + 28, -38, 2, 20);
    box(c, top, x + 12, -31, 34, 2);
    const door = x + w - 34;
    box(c, top, door - 9, -36, 18, 36, 2);
    box(c, glass, door - 5, -32, 10, 12, 1);
    box(c, top, door - 18, -41, 36, 5, 1);
    for (const dx of [-16, 14]) box(c, top, door + dx, -36, 2, 36);
    const path = dark ? "#909cb7" : "#efe4c9";
    shape(c, path, [[door - 8, 0], [door + 8, 0], [door + 30, 48], [door + 6, 48]]);
    box(c, path, door - 18, -3, 36, 6, 2);
    for (const dx of [9, 25, 41]) disc(c, dark ? "#164743" : "#23754d", x + dx, -3, 11, 8);
  });
  box(c, dark ? "#7988a5" : "#d8ceb9", -295, 47, 590, 8, 4);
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
  c.save();
  c.translate(-146, -72);
  c.scale(.63, .63);
  if (dark) glow(c, "#ffbe5c66", -110, -40, 170);
  box(c, dark ? "#7d6a72" : "#9a8f86", -62, -150, 24, 60);
  smoke(c, dark ? "#9db0d6" : "#ffffff", -50, -154, time);
  box(c, log, -214, -72, 208, 72);
  for (let y = -60; y < 0; y += 12) box(c, gap, -214, y, 208, 2.4);
  shape(c, log, [[-214, -72], [-110, -134], [-6, -72]]);
  line(c, snow, 15, [[-230, -68], [-110, -140], [10, -68]]);
  for (const x of [-196, -58]) {
    box(c, gap, x - 3, -56, 40, 34, 2);
    box(c, glass, x, -53, 34, 28, 1);
    box(c, gap, x + 16, -53, 2, 28);
    box(c, gap, x, -41, 34, 2);
    box(c, snow, x - 4, -25, 42, 5, 2);
  }
  box(c, gap, -124, -103, 28, 24, 2);
  box(c, glass, -120, -99, 20, 16, 1);
  box(c, gap, -111, -99, 2, 16);
  box(c, gap, -126, -52, 32, 52, 2);
  box(c, glass, -119, -46, 18, 15, 1);
  box(c, log, -135, -3, 50, 8);
  box(c, snow, -140, 4, 60, 5, 2);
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

export function grow(c: Ctx, kind: "pine" | "tree" | "aspen", x: number, y: number, size: number, cold: number, tint: number, fall: boolean, dark: boolean) {
  const trunk = dark ? "#24304f" : "#6c5545";
  if (kind === "pine") pine(c, x, y, 70 + size * 74, mix(dark ? "#123a4a" : "#0f6f6a", dark ? "#1f466b" : "#2a7a80", tint), cold);
  else if (kind === "aspen") aspen(c, x, y, 92 + size * 44, dark ? "#8c6a35" : ["#f2b632", "#e99a2b"][tint > .5 ? 1 : 0], dark ? "#8b9cc4" : "#f3f1ea");
  else tree(c, x, y, 62 + size * 60, fall ? (dark ? "#7c5638" : "#e3a434") : mix(dark ? "#1b5254" : "#2fa37a", dark ? "#26645a" : "#57b769", tint), trunk);
}
