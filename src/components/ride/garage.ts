// Older projects never leave the garage, and all of them still run. Next door is Coors Field,
// where Eli celebrated, and three versions of this site are hung out on the line.
import { box, clamp, disc, evening, glow, line, mix, mixed, ring, rise, shape, smooth, tree, turned, words, type Ctx, type Point } from "./draw";
import { lawn, type Scene } from "./landmarks";

type Paint = (color: string) => string;

function inside(c: Ctx, x: number, y: number, w: number, h: number, r: number, paint: () => void) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
  c.translate(x, y);
  paint();
  c.restore();
}

// A 2010 MacBook Pro picks between the system it shipped with and one it was never offered.
function macbook(c: Ctx, { time, font }: Scene) {
  const w = 88, h = 55, beat = (time + 6) % 12;
  box(c, "#aeb9c4", 0, -h - 9, w + 8, h + 8, 5);
  box(c, "#10151d", 2, -h - 7, w + 4, h + 4, 3.4);
  inside(c, 4, -h - 5, w, h, 1.6, () => {
    if (beat < 5) {
      box(c, "#1a1c20", 0, 0, w, h);
      const pick = smooth(beat, 2.6, 2.9);
      ([["10.7", "#c8742c"], ["12", "#7a3fd0"]] as const).forEach(([name, color], i) => {
        const x = w * (.29 + i * .42);
        box(c, "#c4ccd4", x - 11, 11, 22, 21, 3); box(c, "#8f9aa5", x - 11, 26, 22, 6, [0, 0, 3, 3]);
        disc(c, color, x, 18.6, 5); disc(c, "#61f1a4", x + 7.4, 29, 1.1);
        words(c, "#ffffff", font, 8, name, x, 38.4);
      });
      const x = w * (.29 + pick * .42);
      ring(c, "#ffffff", 1.3, x, 48, 4.2); line(c, "#ffffff", 1.3, [[x, 50], [x, 46]]); line(c, "#ffffff", 1.3, [[x - 1.7, 47.6], [x, 45.8], [x + 1.7, 47.6]]);
    } else if (beat < 7.6) {
      box(c, "#08090c", 0, 0, w, h);
      ring(c, "#ffffff", 2.4, w / 2, 21, 7.4, -1, 4.2); disc(c, "#ffffff", w / 2, 21, 2.4);
      box(c, "#3a3f47", w / 2 - 20, 39, 40, 3, 1.5); box(c, "#ffffff", w / 2 - 20, 39, 40 * smooth(beat, 5, 7.4), 3, 1.5);
    } else {
      const sky = c.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, "#5a2ec4"); sky.addColorStop(.55, "#b03fc0"); sky.addColorStop(1, "#f0719a");
      box(c, sky, 0, 0, w, h);
      shape(c, "#3c1d96", [[0, 34], [24, 14], [42, 32], [60, 20], [w, 42], [w, h], [0, h]]);
      shape(c, "#7a35c8", [[0, 44], [34, 30], [58, 44], [w, 34], [w, h], [0, h]]);
      box(c, "#ffffff40", 0, 0, w, 4);
      box(c, "#ffffff59", 14, h - 9, w - 28, 7.4, 2.4);
      ["#2f8fd3", "#3fc46a", "#f2b632", "#e4572e", "#8a5bc0", "#ffffff"].forEach((color, i) => box(c, color, 18 + i * 9, h - 8, 5.4, 5.4, 1.5));
      const open = smooth(beat, 8.2, 8.6);
      turned(c, w / 2, 24, 0, () => { c.scale(open, open); box(c, "#f7f9fc", -24, -13, 48, 26, 3); box(c, "#dfe5ec", -24, -13, 48, 6, [3, 3, 0, 0]); ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => disc(c, color, -20.6 + i * 4, -10, 1.2)); words(c, "#7a3fd0", font, 14, "12", 0, 4); });
    }
  });
  shape(c, "#d7dee5", [[-3, -1], [w + 11, -1], [w + 17, 4], [-9, 4]]);
  box(c, "#98a4b0", -9, 4, w + 26, 2.4, 1.2);
}

// Mac OS X Leopard, running on the first Apple TV.
function leopard(c: Ctx, w: number, h: number, time: number, font: string) {
  const sky = c.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, "#180b3a"); sky.addColorStop(.5, "#6a2596"); sky.addColorStop(1, "#241056");
  box(c, sky, 0, 0, w, h);
  for (const [y, color, width] of [[42, "#c04fc4", 13], [36, "#f08fd8", 6], [31, "#ffd6f4", 2]] as const) {
    c.globalAlpha = .55;
    c.beginPath(); c.moveTo(-6, y + 20); c.bezierCurveTo(w * .3, y - 32 + Math.sin(time * .5) * 5, w * .55, y + 26, w + 8, y - 26);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 16; i++) disc(c, "#ffffff", i * 47 % w, 8 + i * 29 % (h - 24), .5 + i % 3 * .25);
  box(c, "#ffffffc4", 0, 0, w, 5.4);
  for (const [x, wide] of [[8, 9], [20, 6], [29, 6], [38, 7]]) box(c, "#39424e", x, 1.9, wide, 1.7, .8);
  disc(c, "#39424e", 4, 2.7, 1.3);
  // A Finder window with a folder opening inside it.
  const beat = time % 9, open = smooth(beat, 1.2, 1.6) * smooth(beat, 8.7, 8.4);
  if (open) {
    c.save(); c.translate(w * .56, 32); c.scale(open, open);
    box(c, "#00000040", -31, -17, 64, 38, 2.4); box(c, "#f5f7fa", -32, -19, 64, 38, 2.4); box(c, "#aab4bf", -32, -19, 64, 7, [2.4, 2.4, 0, 0]);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => disc(c, color, -28.6 + i * 4, -15.5, 1.2));
    box(c, "#d9e2ee", -32, -12, 16, 31);
    for (let i = 0; i < 4; i++) box(c, "#8ba1bd", -29.6, -9 + i * 5, 10, 1.6, .8);
    for (let i = 0; i < 6; i++) { const x = -11 + i % 3 * 14, y = -8 + Math.floor(i / 3) * 13; box(c, "#5fa8e6", x, y - 1.4, 5, 3, .8); box(c, "#7dbdf2", x, y, 11, 7.6, 1); }
    c.restore();
  }
  shape(c, "#ffffff4d", [[18, h - 12], [w - 18, h - 12], [w - 11, h - 3], [11, h - 3]]);
  ["#4ea1ec", "#f7f9fc", "#3fc46a", "#f2b632", "#e4572e", "#8a5bc0", "#9fb0c2"].forEach((color, i) => {
    const hop = i === 1 ? Math.abs(Math.sin(time * 4)) * 4 * smooth(beat, .2, .4) * smooth(beat, 1.5, 1.3) : 0;
    box(c, color, 21 + i * 11.4, h - 14.4 - hop, 8.4, 8.4, 2);
  });
  words(c, "#2f7fc4", font, 6.4, "X", 36.6, h - 9.8 - Math.abs(Math.sin(time * 4)) * 4 * smooth(beat, .2, .4) * smooth(beat, 1.5, 1.3));
}

// The home server: music, films and a page that says everything's up.
function server(c: Ctx, { time }: Scene) {
  turned(c, 0, 0, -.035, () => {
    box(c, "#147a4a", 0, -47, 68, 47, 4); box(c, "#1f9d5f", 0, -48, 68, 46, 4);
    line(c, "#5fcf92", .9, [[8, -20], [16, -20], [22, -26]]); line(c, "#5fcf92", .9, [[46, -14], [46, -20], [40, -24]]); line(c, "#5fcf92", .9, [[10, -34], [20, -34]]);
    for (let i = 0; i < 15; i++) for (const y of [-45.4, -42]) box(c, "#f2c14b", 7 + i * 3, y, 1.8, 2.2);
    box(c, "#20262d", 20, -36, 23, 23, 2);
    disc(c, "#3c4650", 31.5, -24.5, 10);
    for (let i = 0; i < 5; i++) turned(c, 31.5, -24.5, time * 9 + i * Math.PI * .4, () => disc(c, "#aeb9c4", 4.6, 0, 4, 1.7));
    disc(c, "#20262d", 31.5, -24.5, 2.4);
    for (const y of [-38, -25, -12]) { box(c, "#d5dce2", 57, y, 14, 10, 1.4); box(c, "#8d99a5", 67.4, y + 1.6, 3, 6.8); }
    box(c, "#d5dce2", 4, -7, 9, 8, 1); for (const x of [18, 27]) box(c, "#d5dce2", x, -4.4, 7, 5, 1);
    for (const [x, y] of [[3.4, -44.4], [54, -44.4], [3.4, -11], [54, -5]]) { disc(c, "#f2c14b", x, y, 2); disc(c, "#0e5a37", x, y, .9); }
    disc(c, Math.sin(time * 11) > -.2 ? "#a4ffb9" : "#2c7a4c", 8, -28, 1.9); disc(c, "#ff6b5d", 13, -28, 1.7);
  });
}
function uptime(c: Ctx, { time }: Scene) {
  box(c, "#5b6672", 20, -9, 8, 9); box(c, "#5b6672", 11, -2.4, 26, 2.4, 1);
  box(c, "#1b2430", 0, -43, 48, 35, 3);
  inside(c, 2.4, -40.6, 43.2, 30.2, 1.4, () => {
    box(c, "#0f2a26", 0, 0, 44, 31);
    disc(c, "#3fd98a", 7.4, 6.8, 4); line(c, "#0f2a26", 1.4, [[5.4, 6.8], [7, 8.4], [9.6, 5.2]]); box(c, "#d9fbe8", 14.6, 4, 23, 2, 1); box(c, "#5f9c86", 14.6, 8, 15, 1.8, .9);
    for (let i = 0; i < 11; i++) box(c, "#3fd98a", 3.6 + i * 3.4, 13, 2, 5, 1);
    const beat: Point[] = [];
    for (let x = 0; x <= 44; x += 2) { const t = (x / 22 - time * .9 % 1 + 2) % 1; beat.push([x, 25 - (t > .4 && t < .5 ? 5 : t >= .5 && t < .58 ? -3 : 0)]); }
    line(c, "#7dffb9", 1.1, beat);
  });
}

function wall(c: Ctx, scene: Scene) {
  const { time, dark, font } = scene;
  // Everything in here is lit, so it keeps its daytime colors.
  box(c, "#f1d9b3", -190, -124, 392, 124);
  for (let x = -166; x < 200; x += 28) box(c, "#dfc094", x, -124, 1.6, 124);
  box(c, "#d9b887", -190, -6, 392, 6);
  // Pegboard and tools, over the bench.
  box(c, "#b98754", -184, -118, 126, 82, 2); box(c, "#d8ab74", -182, -116, 122, 78, 1);
  for (let x = -177; x < -62; x += 8) for (let y = -112; y < -42; y += 8) disc(c, "#a97a49", x, y, .8);
  line(c, "#8d99a5", 3.4, [[-172, -109], [-146, -109]]); ring(c, "#8d99a5", 3, -175, -109, 3.4, .7, 5.6); ring(c, "#8d99a5", 3, -143, -109, 3.4, 3.8, 8.8);
  line(c, "#c3ccd4", 2.6, [[-126, -109], [-112, -109]]); box(c, "#f0762b", -112, -111.6, 14, 5.4, 2.4);
  turned(c, -76, -108, 0, () => { box(c, "#a5663a", -1.8, -2, 3.6, 30, 1.6); box(c, "#5b6672", -8, -6, 14, 7, 1.6); shape(c, "#5b6672", [[5, -6], [11, -3], [5, 1]]); });
  turned(c, -70, -48, 0, () => { ring(c, "#2f8fd3", 3.6, 0, 0, 5.4); });
  // The bench.
  c.save(); c.translate(-176, -38); macbook(c, scene); c.restore();
  box(c, "#a5663a", -188, -31, 132, 6, 1); box(c, "#7f4b29", -184, -25, 6, 25); box(c, "#7f4b29", -67, -25, 6, 25);
  box(c, "#8f5730", -176, -25, 107, 12); for (const x of [-146, -100]) box(c, "#f2c14b", x, -20, 10, 2, 1);
  // Cables get out of one box. The other has a floppy disk and a click wheel in it.
  for (const [x, r, color] of [[-164, 5, "#2b3442"], [-155, 6.4, "#e4572e"], [-146, 5, "#2f8fd3"]] as const) ring(c, color, 2, x, -13, r, Math.PI, 0);
  line(c, "#2b3442", 2, [[-172, -12], [-178, -10], [-178, -1.4], [-171, -1.4]]); box(c, "#aeb9c4", -171, -3, 5, 3.4, .6);
  turned(c, -122, -14, -.14, () => { box(c, "#2f5fb0", -7, -8, 14, 14, 1); box(c, "#dfe5ea", -3.6, -8, 7, 4.6); box(c, "#ffffff", -4.6, -1.6, 9.2, 7); });
  turned(c, -106, -14, .1, () => { box(c, "#f3f6f8", -5.4, -10, 11, 17, 2); box(c, "#8fc3d8", -3.6, -8, 7.4, 5.4, .6); disc(c, "#c3ccd4", 0, 1.4, 3.4); });
  for (const [x, w, color] of [[-172, 34, "#c98d4e"], [-132, 34, "#d8a266"]] as const) { box(c, color, x, -13, w, 13, 1); box(c, "#8f5d31", x + w / 2 - 4, -9, 8, 2.6, 1.3); }
  turned(c, -80, -1, 0, () => { disc(c, "#39434d", 0, -7, 7); disc(c, "#aeb9c4", 0, -7, 3); });

  // The television, and the Apple TV under it.
  box(c, "#151a21", -51, -116, 118, 74, 4);
  inside(c, -47.4, -112.4, 110.8, 64.8, 2, () => leopard(c, 110.8, 64.8, time, font));
  shape(c, "#ffffff14", [[-10, -112], [14, -112], [-16, -48], [-40, -48]]);
  line(c, "#39434d", 1.6, [[8, -42], [8, -34], [32, -32], [32, -28]]);
  box(c, "#f6f8fa", 12, -34, 42, 4, [3, 3, 0, 0]); box(c, "#b9c4ce", 12, -31, 42, 8, [0, 0, 3, 3]); for (let i = 0; i < 3; i++) box(c, "#8fa0ae", 27 + i * 5, -27.8, 3, 1.6, .8); disc(c, "#ffffff", 50, -27, .9);
  box(c, "#ffffff", -36, -26, 6, 3, 1);
  box(c, "#7f4b29", -47, -23, 110, 23, 2); box(c, "#a5663a", -47, -23, 110, 4, 2);
  for (const x of [-42, 11]) { box(c, "#96592f", x, -16, 47, 13, 1); disc(c, "#f2c14b", x + 23.5, -10, 1.4); }

  // The home server's shelves.
  box(c, "#7f4b29", 76, -112, 4, 112); box(c, "#7f4b29", 192, -112, 4, 112);
  for (const y of [-87, -30]) box(c, "#a5663a", 74, y, 124, 5, 1);
  c.save(); c.translate(82, -31); server(c, scene); c.restore();
  c.save(); c.translate(151, -30); c.scale(.86, .86); uptime(c, scene); c.restore();
  // Its speaker plays whatever's on.
  const thump = Math.max(0, Math.sin(time * 6)) * .7;
  box(c, "#2b3442", 84, -110, 17, 23, 2); disc(c, "#4b5866", 92.5, -94.5, 5.4 + thump); disc(c, "#aeb9c4", 92.5, -94.5, 2.2 + thump * .5); disc(c, "#4b5866", 92.5, -104.4, 2.6);
  // Films, on a reel and on discs.
  disc(c, "#5b6672", 122, -97.4, 10.4); disc(c, "#aeb9c4", 122, -97.4, 8.6);
  for (let i = 0; i < 5; i++) { const a = time * .8 + i * Math.PI * .4; disc(c, "#4b5866", 122 + Math.cos(a) * 5, -97.4 + Math.sin(a) * 5, 2); } disc(c, "#4b5866", 122, -97.4, 1.2);
  ["#7a3fd0", "#2f8fd3", "#e4572e", "#1fa474", "#f2b632", "#d02a7d", "#2b3f7c", "#3fb0b9"].forEach((color, i) => { box(c, color, 142 + i * 5.6, -106 + i % 3 * 2, 4.8, 19 - i % 3 * 2, .8); box(c, "#ffffff99", 143 + i * 5.6, -102, 2.8, 2); });
  // Lower shelf: drives that never stop blinking, and a toolbox.
  box(c, "#2b3442", 84, -24, 40, 24, 2);
  for (let i = 0; i < 4; i++) { box(c, "#4b5866", 87 + i * 9, -21, 7.4, 16, 1); disc(c, Math.sin(time * (7 + i * 2.3) + i * 2) > 0 ? "#7dffb9" : "#2c7a5c", 90.7 + i * 9, -8, 1.3); }
  line(c, "#b8332a", 2.4, [[148, -17], [148, -23], [170, -23], [170, -17]]); box(c, "#d8432f", 134, -17, 50, 17, 2); box(c, "#a82f22", 134, -11, 50, 1.6); box(c, "#dfe5ea", 155, -13, 8, 5, 1);

  if (dark) box(c, "#241d5a26", -190, -124, 392, 124);
  // Two work lamps, and the notes on their way out of the door.
  for (const x of [-55, 71]) {
    if (dark) glow(c, "#ffd27a4d", x, -100, 52);
    line(c, "#39434d", 1.4, [[x, -126], [x, -114]]); shape(c, "#2b3f56", [[x - 3, -116], [x + 3, -116], [x + 10, -108], [x - 10, -108]]); disc(c, "#ffefb0", x, -107.4, 4.4, 2.6);
  }
}

// Coors Field's clock corner at 20th and Blake, a block from the gate Eli's guests used. Their
// replies went through the first site I built for a real event.
function ballpark(c: Ctx, { time, dark, font }: Scene, paint: Paint) {
  const brick = paint("#b4563c"), mortar = paint("#94422d"), stone = dark ? "#b4c6e4" : "#ecdcbd", steel = paint("#1c6b50"), rail = paint("#2f8a69"), purple = dark ? "#5a43a8" : "#4b2e91", glass = dark ? "#ffce7a" : "#7fb6d4", frame = paint("#1d4f45");
  // The upper deck and the lights, up behind the brick.
  for (const x of [-12, 146]) {
    line(c, steel, 3, [[x, -60], [x, -186]]);
    box(c, "#2b3442", x - 13, -202, 26, 18, 1.5);
    if (dark) glow(c, "#fff3c480", x, -193, 44);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) disc(c, "#fffbe0", x - 9 + i * 6, -198 + row * 9, 2.3);
  }
  for (const s of [-1, 1]) {
    shape(c, steel, [[66 + s * 24, -118], [66 + s * 78, -118], [66 + s * 90, -152], [66 + s * 24, -146]]);
    for (let i = 0; i < 4; i++) line(c, rail, 1.8, [[66 + s * (28 + i * 15), -119], [66 + s * (40 + i * 14), -147]]);
    line(c, rail, 2.4, [[66 + s * 24, -134], [66 + s * 84, -136]]);
  }
  // Two storeys of brick and blue-green windows on either side.
  for (const x of [-12, 94]) {
    box(c, brick, x, -118, 50, 118);
    for (let row = 0; row < 19; row++) for (let i = 0; i < 4; i++) box(c, mortar, x + 1 + i * 13 + row % 2 * 5, -115 + row * 6.2, 7, 1);
    for (const y of [-120, -62, -8]) { box(c, stone, x - 2, y, 54, y === -8 ? 8 : 5, 1); }
    // Diamonds in the brick, under the cornice.
    for (let i = 0; i < 5; i++) turned(c, x + 6 + i * 9.6, -108, Math.PI / 4, () => box(c, stone, -2.4, -2.4, 4.8, 4.8, .4));
    for (const y of [-100, -53]) for (let i = 0; i < 3; i++) {
      const wx = x + 4.6 + i * 14.6, h = y === -100 ? 34 : 42;
      box(c, frame, wx - 1, y, 13.6, h, y === -100 ? [6, 6, 0, 0] : 0); box(c, glass, wx + .8, y + 1.8, 10, h - 3, y === -100 ? [5, 5, 0, 0] : 0);
      box(c, frame, wx + 5.2, y, 1.2, h); for (const t of [.36, .68]) box(c, frame, wx, y + h * t, 12, 1.2);
    }
  }
  // The clock tower. Through its arch is the field, with one name on the scoreboard.
  box(c, brick, 36, -160, 60, 160);
  for (let row = 0; row < 25; row++) for (let i = 0; i < 5; i++) box(c, mortar, 37 + i * 12 + row % 2 * 5, -157 + row * 6.2, 7, 1);
  inside(c, 43, -84, 46, 85, 0, () => {
    box(c, dark ? "#25386f" : "#8fd0ee", 0, 0, 46, 85);
    shape(c, purple, [[-2, 44], [8, 27], [15, 36], [25, 20], [35, 36], [40, 30], [48, 40], [48, 52], [-2, 52]]);
    box(c, "#1b2430", 7, 30, 32, 17, 2); words(c, "#ffd34f", font, 11, "ELI", 23, 39.2);
    box(c, paint("#17523f"), 0, 49, 46, 13);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) disc(c, paint(i ? "#1f684a" : "#2b7a58"), 3 + j * 6, 52 + i * 5, 2.6, 2.2);
    box(c, paint("#2f9a57"), 0, 61, 46, 26);
    for (let i = 0; i < 3; i++) shape(c, paint("#3aac63"), [[6 + i * 15, 61], [13 + i * 15, 61], [8 + i * 20 - 6, 86], [-6 + i * 20 - 4, 86]]);
    shape(c, paint("#d1945c"), [[23, 64], [38, 73], [23, 82], [8, 73]]); shape(c, paint("#3aac63"), [[23, 68], [31, 73], [23, 78], [15, 73]]);
  });
  c.beginPath(); c.moveTo(43, -86); c.quadraticCurveTo(66, -102, 89, -86); c.lineTo(89, -82); c.quadraticCurveTo(66, -96, 43, -82); c.fillStyle = steel; c.fill();
  c.beginPath(); c.moveTo(43, -84); c.quadraticCurveTo(66, -98, 89, -84); c.fillStyle = dark ? "#25386f" : "#8fd0ee"; c.fill();
  for (const x of [36, 89]) { box(c, stone, x - 1.5, -10, 10, 10, 1); box(c, stone, x - 1.5, -88, 10, 5, 1); }
  c.beginPath(); c.moveTo(39, -85); c.quadraticCurveTo(66, -103, 93, -85); c.strokeStyle = steel; c.lineWidth = 4.4; c.stroke();
  // The big white clock, under its arched green canopy.
  box(c, stone, 32, -164, 68, 6, 1);
  c.beginPath(); c.moveTo(34, -164); c.quadraticCurveTo(66, -196, 98, -164); c.fillStyle = steel; c.fill();
  c.beginPath(); c.moveTo(44, -164); c.quadraticCurveTo(66, -185, 88, -164); c.fillStyle = dark ? "#1a2c55" : "#2f7fb2"; c.fill();
  for (const x of [50, 58, 66, 74, 82]) line(c, rail, 1.8, [[66, -164], [x, -164 - 13 + Math.abs(x - 66) * .36]]);
  if (dark) glow(c, "#fff0c070", 66, -131, 40);
  disc(c, steel, 66, -131, 24); disc(c, "#fffaf0", 66, -131, 20.4);
  for (let i = 0; i < 12; i++) turned(c, 66, -131, i * Math.PI / 6, () => box(c, "#2b3442", -.9, -18.4, 1.8, i % 3 ? 3 : 5));
  line(c, "#2b3442", 2.8, [[66, -131], [57, -137]]); line(c, "#2b3442", 2, [[66, -131], [66 + Math.sin(time * .1) * 14.6, -131 - Math.cos(time * .1) * 14.6]]); disc(c, "#2b3442", 66, -131, 2.2);
  line(c, "#8595a3", 2, [[66, -180], [66, -210]]);
  shape(c, purple, [[67, -210], [91, -205 + Math.sin(time * 3) * 2], [67, -197]]);
}

const versions = [
  // White with blue mountains, then a pale blue panel, then the train you're riding.
  (c: Ctx) => { box(c, "#ffffff", 0, 0, 38, 44); shape(c, "#9cc4ec", [[0, 44], [0, 32], [10, 20], [18, 30], [28, 17], [38, 29], [38, 44]]); shape(c, "#3f7fca", [[0, 44], [0, 38], [14, 28], [24, 37], [32, 31], [38, 36], [38, 44]]); box(c, "#1f3f72", 4, 7, 22, 3, 1.2); box(c, "#9fb0c2", 4, 12, 15, 1.8, .9); },
  (c: Ctx) => { box(c, "#d6eafb", 0, 0, 38, 44); box(c, "#ffffff", 4, 6, 30, 18, 2.4); disc(c, "#5aa4e0", 10.6, 15, 4); box(c, "#1f3f72", 17, 10.6, 14, 2.6, 1.2); box(c, "#9fb0c2", 17, 15.4, 11, 1.8, .9); for (const x of [4, 14.6, 25.2]) box(c, "#8fc3ee", x, 28, 8.8, 11, 1.6); },
  (c: Ctx) => { box(c, "#1267ac", 0, 0, 38, 44); shape(c, "#e6f4fb", [[0, 28], [11, 14], [20, 25], [29, 17], [38, 27], [38, 32], [0, 32]]); box(c, "#4fae6c", 0, 29, 38, 7); box(c, "#ffffff", 0, 35, 38, 9); box(c, "#0a93b8", 0, 35, 38, 2); box(c, "#e4392e", 7, 28.6, 22, 6, 1.6); for (let i = 0; i < 4; i++) box(c, "#dff3fb", 9.4 + i * 4.8, 30, 3, 2.2, .5); box(c, "#ffffff", 4, 5, 19, 3, 1.2); },
];
function clothesline(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const post = paint("#8f5d31"), sag = (x: number) => -100 + 9 * (1 - ((x - 70) / 70) ** 2);
  box(c, post, 138, -112, 6, 116, 1); box(c, post, 128, -108, 26, 5, 1);
  line(c, dark ? "#a9bbda" : "#f4f7fa", 1.6, Array.from({ length: 11 }, (_, i): Point => [i * 14, sag(i * 14)]));
  versions.forEach((draw, i) => {
    const x = 26 + i * 43, y = sag(x);
    turned(c, x, y, Math.sin(time * 1.5 + i * .8) * .055, () => {
      box(c, "#0b1c3a26", -20, 3, 44, 58, 2); box(c, "#fffdf6", -22, 0, 44, 58, 2);
      inside(c, -19, 3, 38, 44, 1, () => draw(c));
      for (let j = 0; j <= i; j++) disc(c, "#d8432f", (j - i / 2) * 6, 52.6, 1.9);
      for (const dx of [-14, 14]) box(c, "#e0a45c", dx - 1.4, -4, 2.8, 9, 1);
      if (dark) box(c, "#15234742", -22, 0, 44, 58, 2);
    });
  });
  // Boxes, still waiting to be sorted.
  for (const [x, y, w, h] of [[6, 4, 46, 30], [60, 4, 40, 25]]) {
    box(c, paint("#c98d4e"), x, y - h, w, h, 1); box(c, paint("#b0763b"), x, y - h, w, 4, 1); box(c, paint("#e8c793"), x + w / 2 - 4, y - h, 8, 11);
  }
}

export function garage(c: Ctx, scene: Scene) {
  const { time, dark, anchor } = scene, paint = evening(dark), size = clamp(anchor / 372, .7, 1);
  const siding = paint("#2f7f86"), groove = paint("#256870"), trim = dark ? "#b4c6e4" : "#fff6e2", roof = paint("#2b4560"), slate = paint("#3a5876");
  rise(c, lawn(dark), 364 * size, 72);
  c.translate(0, -70);
  c.scale(size, size);
  c.lineCap = c.lineJoin = "round";
  tree(c, -206, 0, 150, paint("#46a866"), paint("#6c5545"));
  tree(c, 240, 0, 142, paint("#57b769"), paint("#6c5545"));
  // The driveway.
  shape(c, dark ? "#7286ad" : "#d3d8d6", [[-184, 0], [198, 0], [232, 58], [-218, 58]]);
  for (const t of [.33, .7]) line(c, dark ? "#60749b" : "#bcc4c4", 1.4, [[-184 - 34 * t, 58 * t], [198 + 34 * t, 58 * t]]);
  c.save(); c.translate(-356, 0); ballpark(c, scene, paint); c.restore();
  c.save(); c.translate(216, 0); clothesline(c, scene, paint); c.restore();

  // The garage, with its door up.
  box(c, siding, -202, -138, 416, 138);
  shape(c, siding, [[-202, -136], [6, -197], [214, -136]]);
  c.save(); c.beginPath(); c.moveTo(-202, -136); c.lineTo(6, -197); c.lineTo(214, -136); c.clip();
  for (let y = -184; y < -134; y += 7) box(c, groove, -202, y, 416, 1.2);
  c.restore();
  wall(c, scene);
  if (dark) { const spill = c.createLinearGradient(0, 0, 0, 52); spill.addColorStop(0, "#ffd27a5c"); spill.addColorStop(1, "#ffd27a00"); shape(c, spill, [[-184, 0], [198, 0], [226, 52], [-212, 52]]); }
  box(c, trim, -196, -132, 404, 9, 1); box(c, dark ? "#8297c2" : "#d9dfe2", -190, -125, 392, 7); for (const x of [-92, 6, 104]) box(c, dark ? "#6d82ae" : "#b9c3c8", x - 1, -125, 2, 7);
  for (const x of [-202, 201]) box(c, trim, x, -132, 13, 132, 1);
  // Its roof, sign and vent.
  shape(c, roof, [[-222, -130], [6, -192], [234, -130], [234, -140], [6, -203], [-222, -140]]);
  line(c, slate, 2, [[-220, -139], [6, -201], [232, -139]]);
  // In here, the clock runs backwards.
  if (dark) glow(c, "#ffdf9a66", 6, -164, 46);
  disc(c, paint("#7a4a2e"), 6, -163, 23); disc(c, trim, 6, -163, 20); disc(c, dark ? "#ffe6ae" : "#ffffff", 6, -163, 17.4);
  for (let i = 0; i < 12; i++) turned(c, 6, -163, i * Math.PI / 6, () => box(c, roof, -.8, -16, 1.6, i % 3 ? 2.6 : 4.4, .6));
  for (const [length, width, speed] of [[9, 3, .1], [13, 2.2, 1.2]]) turned(c, 6, -163, 1.9 - time * speed, () => box(c, roof, -width / 2, -length, width, length + 2.4, width / 2));
  disc(c, "#e4392e", 6, -163, 2.4);
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) {
    const x = 6 + s * (34 + i * 10), y = -186 + (34 + i * 10) * .295, on = Math.sin(time * 4 + i * 1.4 + s) > -.3;
    if (dark && on && i % 2) glow(c, "#ffcf7a80", x, y, 7);
    disc(c, on ? ["#ffe29a", "#ff9b8a", "#8fe0ff"][i % 3] : "#a8763f", x, y, 1.9);
  }
  // The music gets out.
  for (let i = 0; i < 3; i++) {
    const t = (time * .22 + i / 3) % 1, x = 92 + t * 46 + Math.sin(t * 9 + i) * 5, y = -112 - t * 60, color = ["#ffd34f", "#ff8fb8", "#7fe0ff"][i];
    c.globalAlpha = smooth(t, 0, .12) * smooth(t, 1, .75);
    turned(c, x, y, Math.sin(time * 2 + i) * .16, () => { disc(c, color, 0, 0, 4, 3); line(c, color, 1.8, [[3.4, -.6], [3.4, -13]]); if (i % 2) { line(c, color, 3, [[3.4, -13], [12.4, -15]]); line(c, color, 1.8, [[12.4, -3], [12.4, -15]]); disc(c, color, 9, -2.4, 4, 3); } else line(c, color, 2.6, [[3.4, -13], [8.4, -8]]); });
  }
  c.globalAlpha = 1;

  // A row of ballpark seats. The purple one is a mile up.
  c.save();
  c.translate(-206, 48);
  for (let i = 0; i < 3; i++) {
    const color = paint(i === 1 ? "#6a45c4" : "#1f7a56"), deep = mix(color, "#0c1526", .28);
    c.save(); c.translate(i * 25, 0);
    box(c, "#39434d", -2, -14, 3, 16, 1); box(c, color, 1, -36, 19, 20, [5, 5, 2, 2]); for (const y of [-31, -26, -21]) box(c, deep, 3, y, 15, 1.4, .7);
    box(c, color, 0, -16, 21, 6, 2); box(c, deep, 0, -11, 21, 2, 1); box(c, "#39434d", 20, -14, 3, 16, 1); box(c, "#39434d", -3, -24, 5, 3, 1.5); box(c, "#39434d", 19, -24, 5, 3, 1.5);
    c.restore();
  }
  c.restore();
  // The replies keep coming.
  c.save();
  c.translate(-272, 46);
  const beat = time * .36 % 1, slide = smooth(beat, .1, .62);
  box(c, paint("#7a4a2e"), -3, -26, 6, 28, 1);
  c.globalAlpha = smooth(beat, 0, .1) * smooth(beat, .7, .62);
  turned(c, mixed(-62, -14, slide), -36 - Math.sin(slide * Math.PI) * 22, mixed(-.4, 0, slide), () => { box(c, "#ffffff", -10, -7, 20, 14, 1.4); line(c, "#aab8c8", 1.2, [[-9, -6], [0, 1.4], [9, -6]]); disc(c, "#6a45c4", 0, 1, 2.6); });
  c.globalAlpha = 1;
  box(c, dark ? "#5a43a8" : "#6a45c4", -20, -48, 42, 23, [11, 3, 3, 3]); box(c, "#1b1038", -20, -44, 5, 17, [2, 0, 0, 2]);
  disc(c, "#ffffff", 4, -36.4, 7.6); for (const s of [-1, 1]) ring(c, "#ce4139", 1.3, 4 + s * 8.6, -36.4, 6, s < 0 ? -.9 : Math.PI - .9, s < 0 ? .9 : Math.PI + .9);
  turned(c, 14, -47, -1.35 * smooth(beat, .62, .72) * smooth(beat, 1, .92), () => { box(c, "#f2b632", 0, -2, 14, 3, 1); box(c, "#f2b632", 9, -6, 6, 7, 1); });
  c.restore();
  // A bat and the ball it hit.
  turned(c, -336, 48, -.5, () => { shape(c, paint("#d9a05b"), [[0, -2], [34, -5], [44, -3.4], [44, 3.4], [34, 5], [0, 2]]); disc(c, paint("#b57a3f"), -1, 0, 2.6, 3.6); });
  disc(c, dark ? "#cadbf2" : "#ffffff", -324, 44, 8); for (const s of [-1, 1]) ring(c, "#ce4139", 1.4, -324 + s * 9, 44, 6.4, s < 0 ? -.9 : Math.PI - .9, s < 0 ? .9 : Math.PI + .9);
}
