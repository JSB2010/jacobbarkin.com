// A snowy night out for three weekend projects: hide-and-seek for Manhunt Crews, a camera that
// knows how fast I was skiing for POVerlay, and DropSentinel's lookout over everything that lands.
import { box, clamp, disc, evening, glow, line, mixed, pine, ring, rise, shape, smooth, turned, words, type Ctx, type Point } from "./draw";
import type { Scene } from "./landmarks";

type Paint = (color: string) => string;

// The pin shows where they were. The footprints know better, and so does the bush.
function hideAndSeek(c: Ctx, { time, dark, font }: Scene) {
  const fir = dark ? "#1b4158" : "#17716f", back = dark ? "#26507033" : "#2a8a8a", snow = dark ? "#8ea4d2" : "#c9e0ef", bush = dark ? "#1f5a58" : "#1f7f63";
  for (const [x, h] of [[-346, 120], [-240, 134], [-176, 112]]) pine(c, x, -2, h, dark ? "#234e6b" : back, .5);
  // Someone's flashlight, sweeping between the trees.
  const swing = Math.sin(time * .7) * .2;
  turned(c, -330, -40, swing - .06, () => {
    const beam = c.createLinearGradient(0, 0, 190, 0);
    beam.addColorStop(0, dark ? "#fff2b8c0" : "#fff6c9d8"); beam.addColorStop(1, "#fff2b800");
    shape(c, beam, [[4, -4], [190, -40], [190, 34], [4, 4]]);
    box(c, "#26364a", -14, -3.4, 15, 6.8, 1.6); box(c, "#f0762b", -1, -5, 6, 10, 1.4);
  });
  for (const [x, h] of [[-338, 156], [-203, 150], [-152, 92]]) pine(c, x, 2, h, fir, .8);
  // Footprints lead away from the pin.
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = mixed(-264, -178, t), y = 26 + Math.sin(t * 3) * 9;
    turned(c, x, y + (i % 2 ? 3 : -3), .12, () => { disc(c, snow, 0, 0, 3.8, 1.8); disc(c, snow, -5, 0, 1.7, 1.4); });
  }
  const pulse = time * .55 % 1;
  c.globalAlpha = 1 - pulse;
  c.save(); c.translate(-280, 24); c.scale(1, .38); ring(c, "#1f6fe0", 5, 0, 0, 12 + pulse * 30); c.restore();
  c.globalAlpha = 1;
  disc(c, snow, -280, 25, 12, 4);
  if (dark) glow(c, "#4f9bff70", -280, -12, 46);
  line(c, "#ffffff", 4, [[-280, 24], [-280, 2]]);
  turned(c, -280, -16 + Math.sin(time * 2) * 2, Math.PI / 4, () => { box(c, "#ffffff", -15, -15, 30, 30, 5); box(c, "#1f6fe0", -11.4, -11.4, 22.8, 22.8, 3.5); });
  disc(c, "#ffffff", -280, -16 + Math.sin(time * 2) * 2, 4.6);
  // Nobody here.
  for (const [x, y, at, wide] of [[-164, 29, 0, 1], [-318, 6, 1.7, .8], [-130, 4, 3.1, .74]] as const) {
    c.save();
    c.translate(x, y);
    c.scale(wide, wide);
    const peek = smooth(Math.sin(time * .8 + at * 2), -.7, -.1), look = Math.sin(time * 1.1 + at) * 1.3, shut = (time + at) % 3.6 < .13;
    for (const [dx, dy, r] of [[-15, -8, 11], [0, -14, 14], [15, -8, 11]]) disc(c, bush, dx, dy, r);
    box(c, bush, -25, -9, 50, 10, 5);
    disc(c, "#0d2030", 0, -11, 12.5, 6.4 * peek);
    for (const s of [-1, 1]) {
      if (peek < .55 || shut) { if (peek >= .55) box(c, "#ffffff", s * 5 - 3, -11.5, 6, 1.2); continue; }
      disc(c, "#ffffff", s * 5, -11, 3.6); disc(c, "#17212c", s * 5 + look, -11, 1.8);
    }
    for (const [dx, dy, r] of [[-14, -17, 5], [1, -26, 6], [15, -17, 4.6]]) disc(c, dark ? "#cadbf2" : "#ffffff", dx, dy, r, r * .5);
    c.restore();
  }

  // One iPhone per crew. The next ping is never soon enough.
  turned(c, -94, 6, .045, () => {
    if (dark) glow(c, "#7fc4ff40", 0, -76, 100);
    box(c, "#101a26", -39, -152, 78, 156, 12);
    c.save();
    c.beginPath(); c.roundRect(-35, -148, 70, 148, 9); c.clip();
    box(c, dark ? "#2a3950" : "#eef0ea", -35, -148, 70, 148);
    const road = dark ? "#3f5270" : "#ffffff", park = dark ? "#2c5a4c" : "#bfe3b4";
    box(c, park, -35, -94, 27, 30); box(c, park, 13, -40, 22, 28);
    for (const x of [-20, -2, 16]) line(c, road, 3.4, [[x, -120], [x - 5, 0]]);
    for (const y of [-101, -80, -58, -34, -14]) line(c, road, 3.4, [[-35, y], [35, y + 3]]);
    line(c, dark ? "#2d6aa0" : "#8fd0ee", 6, [[-38, -44], [-14, -50], [2, -66], [24, -72], [38, -90]]);
    line(c, dark ? "#a88a3c" : "#ffd97a", 5, [[-38, -20], [38, -28]]);
    // The seekers' own trail runs up to the pin.
    const along: Point[] = [[24, -8], [18, -28], [15, -54], [-3, -56], [-6, -78], [-17, -80]], reach = clamp((time * .11 + .55) % 1.15) * 5, n = Math.min(Math.floor(reach), 4), at: Point = [mixed(along[n][0], along[n + 1][0], reach - n), mixed(along[n][1], along[n + 1][1], reach - n)];
    line(c, "#f0762b", 3, [...along.slice(0, n + 1), at]);
    c.globalAlpha = 1 - pulse; ring(c, "#1f6fe0", 2, -17, -80, 6 + pulse * 13); c.globalAlpha = 1;
    turned(c, -17, -80, Math.PI / 4, () => { box(c, "#ffffff", -6, -6, 12, 12, 2); box(c, "#1f6fe0", -4.4, -4.4, 8.8, 8.8, 1.4); });
    disc(c, "#ffffff", at[0], at[1], 5); disc(c, "#f0762b", at[0], at[1], 3.6);
    box(c, dark ? "#17243a" : "#ffffff", -35, -148, 70, 34);
    const left = 599 - Math.floor(time * 1) % 600;
    words(c, dark ? "#ffffff" : "#17212c", font, 17, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`, 0, -125);
    c.restore();
    box(c, "#101a26", -11, -145, 22, 6, 3);
  });
}

// What the camera saw, with the readings from Slopes on top.
function footage(c: Ctx, w: number, h: number, { time, dark, font }: Scene) {
  const horizon = h * .4, drift = Math.sin(time * .8) * 9, mid = w * .55 + drift, sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, dark ? "#1d3f86" : "#2f86d6"); sky.addColorStop(1, dark ? "#7d8fc8" : "#bfe6f7");
  box(c, sky, 0, 0, w, h);
  disc(c, "#fff3c4", w * .13, 15, 6);
  shape(c, dark ? "#5d74ad" : "#7fb3d6", [[-6, horizon], [22, horizon - 21], [38, horizon - 9], [68, horizon - 31], [94, horizon - 8], [116, horizon - 23], [w + 8, horizon]]);
  shape(c, "#ffffff", [[68, horizon - 31], [56, horizon - 21], [64, horizon - 23], [69, horizon - 18], [76, horizon - 23], [80, horizon - 20]]);
  box(c, dark ? "#1f5560" : "#1d7a74", 0, horizon - 5, w, 8);
  box(c, dark ? "#c3d4ef" : "#f4faff", 0, horizon + 1, w, h);
  shape(c, dark ? "#a9bfe3" : "#dcebf6", [[mid - 6, horizon + 1], [mid + 8, horizon + 1], [w * 1.05, h], [w * .62, h]]);
  // Corduroy, trees and shadows rush past.
  for (let i = -5; i <= 5; i++) line(c, dark ? "#90a9d2" : "#c4dbeb", 1, [[mid + i * 2, horizon + 1], [mid + i * 34, h]]);
  const forest = Array.from({ length: 16 }, (_, i) => ({ i, t: (i * .381 + time * .42) % 1 })).sort((a, b) => a.t - b.t);
  for (const { i, t } of forest) {
    const near = t * t, side = i % 2 ? 1 : -1, x = mid + side * (16 + i % 3 * 7 + near * (112 + i % 4 * 22)), y = horizon + 2 + near * h * .56;
    c.globalAlpha = clamp(t * 6);
    shape(c, dark ? "#90a9d2" : "#bcd6ea", [[x, y], [x + 22 * near + 3, y - 2], [x + 40 * near + 4, y + 9 * near]]);
    pine(c, x, y + 1, 11 + near * 92, dark ? "#17505a" : "#14695f", .6);
    c.globalAlpha = 1;
  }
  // My ski tips.
  for (const s of [-1, 1]) turned(c, w * .55 + s * 10 + drift * .4, h + 4, s * .05 + Math.sin(time * .8) * .1, () => {
    box(c, "#d8362f", -4.4, -27, 8.8, 32, [4.4, 4.4, 0, 0]); box(c, "#ffffff", -4.4, -12, 8.8, 3); disc(c, "#ffffff", 0, -20, 1.6);
  });

  const speed = 20 + Math.sin(time * .8 + 1.2) * 3.4, plate = "#0c1a2ed9";
  box(c, plate, w * .5 - 39, 5, 78, 17, 3);
  words(c, "#ffb648", font, 5, "ALT FT", w * .5 - 20, 9.6); words(c, "#ffffff", font, 8, (10860 - Math.floor(time * 3) % 400).toLocaleString("en-US"), w * .5 - 20, 16.6);
  words(c, "#ffb648", font, 5, "GRADE", w * .5 + 21, 9.6); words(c, "#ffffff", font, 8, `−${(19.8 + Math.sin(time * .5) * 2).toFixed(1)}%`, w * .5 + 21, 16.6);
  const x = 28, y = h - 27, r = 21, from = Math.PI * .8, full = Math.PI * 1.4;
  disc(c, plate, x, y, r + 3.6);
  ring(c, "#ffffff38", 4, x, y, r - 1, from, from + full);
  for (const [a, b, color] of [[0, .5, "#61f1a4"], [.5, .78, "#ffd34f"], [.78, 1, "#ff6d5a"]] as const) { const to = Math.min(b, speed / 40); if (to > a) ring(c, color, 4, x, y, r - 1, from + full * a, from + full * to); }
  const a = from + full * speed / 40;
  line(c, "#ffffff", 1.8, [[x, y], [x + Math.cos(a) * 14, y + Math.sin(a) * 14]]);
  disc(c, "#ffffff", x, y, 2.4);
  words(c, "#ffffff", font, 11, String(Math.round(speed)), x, y + 10.6);
  words(c, "#ffb648", font, 5, "MPH", x, y + 18.4);
  if (Math.sin(time * 4) > -.4) disc(c, "#ff4b3e", w - 27, 10, 2.6);
  words(c, "#ffffff", font, 6.4, "REC", w - 14, 10.4);
}

function camera(c: Ctx, scene: Scene, paint: Paint) {
  const { dark } = scene, body = dark ? "#2c3b52" : "#2f3c4b", edge = dark ? "#1b273a" : "#1c2733", metal = paint("#9fb0bd"), snow = dark ? "#cadbf2" : "#ffffff";
  // The tripod stands in fresh snow.
  for (const [x, w] of [[-52, 7], [0, 8], [52, 7]]) { line(c, edge, w, [[x * .2, -58], [x, 7]]); line(c, metal, w - 4, [[x * .6, -26], [x, 7]]); disc(c, snow, x, 8, 13, 4); }
  box(c, "#f0762b", -9, -63, 18, 9, 2);
  box(c, edge, -14, -69, 28, 8, 2);
  // Skis and poles, planted until the next run.
  for (const [x, a] of [[-94, -.05], [-86, .05]] as const) turned(c, x, 6, a, () => { box(c, "#d8362f", -3.4, -88, 6.8, 88, [3.4, 3.4, 0, 0]); box(c, "#ffffff", -3.4, -60, 6.8, 4); box(c, "#26364a", -3.8, -46, 7.6, 16, 2); });
  disc(c, snow, -90, 7, 15, 4.6);
  // The camera body, screen side out.
  box(c, edge, -88, -190, 176, 124, 15);
  box(c, body, -88, -190, 176, 118, 15);
  box(c, "#ffffff17", -80, -188, 160, 3, 1.5);
  for (let i = 0; i < 6; i++) box(c, edge, 81, -160 + i * 8, 5, 3.4, 1);
  box(c, "#e4392e", 38, -196, 28, 7, [3, 3, 0, 0]);
  box(c, edge, -60, -195, 20, 6, [3, 3, 0, 0]);
  box(c, "#0b1420", -79, -181, 158, 101, 7);
  c.save();
  c.beginPath(); c.roundRect(-76, -178, 152, 95, 5); c.clip();
  c.translate(-76, -178);
  footage(c, 152, 95, scene);
  c.restore();
  shape(c, "#ffffff16", [[20, -178], [50, -178], [-6, -83], [-36, -83]]);
  box(c, "#3fb9ff", -74, -76.5, 22, 3, 1.5);
}

// Files drift down toward the downloads tray. The lookout checks every one: a document, an
// installer and a disk image.
const files = [
  ["#e4392e", true, (c: Ctx) => { for (const [y, w] of [[-4.4, 10], [-1, 12], [2.4, 7]]) box(c, "#ffffff", -6, y, w, 1.7, .8); }],
  ["#8a5bc0", false, (c: Ctx) => { shape(c, "#ffffff", [[0, -5.4], [6, -2.6], [6, 3.4], [0, 6], [-6, 3.4], [-6, -2.6]]); line(c, "#8a5bc0", 1.2, [[-5.4, -2.4], [0, 0], [5.4, -2.4]]); line(c, "#8a5bc0", 1.2, [[0, 0], [0, 5.4]]); }],
  ["#2f8fd3", true, (c: Ctx) => { disc(c, "#ffffff", 0, .4, 5.8); disc(c, "#2f8fd3", 0, .4, 2); disc(c, "#ffffff", 0, .4, .8); }],
] as const;
// Colorado's last staffed fire lookout, Devil's Head: a cabin on a pile of pink granite.
function lookout(c: Ctx, { time, dark }: Scene, paint: Paint) {
  const wall = paint("#8c3f33"), deep = paint("#6a2c26"), snow = dark ? "#cadbf2" : "#ffffff", lit = dark ? "#ffce7a" : "#c4e9f7", cream = dark ? "#b4c6e4" : "#fff1d2", steel = paint("#8d9aa5");
  const rock = paint("#d8957b"), dusk = paint("#b06e58"), sun = paint("#eebfa9"), crack = paint("#93523f");
  shape(c, rock, [[-54, 7], [-60, -22], [-46, -50], [-50, -74], [-34, -90], [-36, -107], [38, -107], [44, -84], [60, -68], [58, -44], [76, -22], [80, 7]]);
  // Sun on the west faces, shade on the east.
  for (const face of [[[-36, -107], [-6, -107], [-16, -84], [-34, -90]], [[-50, -74], [-34, -90], [-16, -84], [-22, -58], [-46, -50]], [[-60, -22], [-46, -50], [-22, -58], [-20, -28], [-40, -12]], [[8, -76], [26, -82], [30, -62], [14, -52]], [[2, -34], [24, -44], [34, -26], [14, -10]]] as Point[][]) shape(c, sun, face);
  for (const face of [[[20, -107], [38, -107], [44, -84], [26, -82]], [[44, -84], [60, -68], [58, -44], [40, -50], [30, -62]], [[58, -44], [76, -22], [80, 7], [52, 7], [46, -22]], [[-40, -12], [-20, -28], [-12, 7], [-54, 7]], [[-16, -84], [-6, -107], [4, -88], [-6, -66]]] as Point[][]) shape(c, dusk, face);
  for (const cut of [[[-22, -58], [-6, -66], [8, -76]], [[-20, -28], [2, -34], [14, -52]], [[34, -26], [46, -22]]] as Point[][]) line(c, crack, 1.5, cut);
  for (const [x, y, w] of [[-52, -73, 9], [-54, -32, 8], [54, -70, 9], [70, -28, 9]]) disc(c, snow, x, y, w, 3.4);
  for (const [x, w] of [[-48, 18], [6, 26], [72, 20]]) disc(c, snow, x, 7, w, 5);
  // Up from the trail by the stairs, one landing on the way.
  const climb: Point[] = [[62, 6], [-24, -48], [-32, -48], [26, -106]];
  for (const [from, to, steps] of [[climb[0], climb[1], 15], [climb[2], climb[3], 12]] as const) {
    line(c, steel, 3, [from, to]);
    for (let i = 0; i < steps; i++) { const t = (i + .5) / steps; box(c, cream, mixed(from[0], to[0], t) - 4, mixed(from[1], to[1], t) - 2, 8, 1.8, .6); }
    for (let i = 0; i < 5; i++) { const x = mixed(from[0], to[0], i / 4), y = mixed(from[1], to[1], i / 4); line(c, cream, 1.4, [[x, y], [x, y - 13]]); }
    line(c, cream, 1.7, [[from[0], from[1] - 13], [to[0], to[1] - 13]]);
  }
  box(c, cream, -40, -49, 20, 3, 1); line(c, cream, 1.7, [[-40, -61], [-24, -61]]); line(c, cream, 1.4, [[-40, -61], [-40, -48]]);

  // The cabin: glass on every side, under shutters propped open for the season.
  if (dark) glow(c, "#ffc86b80", 0, -138, 74);
  box(c, wall, -38, -158, 76, 52);
  for (let y = -122; y < -106; y += 4) box(c, deep, -38, y, 76, 1);
  for (let i = 0; i < 4; i++) { const x = -35 + i * 17.8; box(c, cream, x, -153, 16.6, 28, .8); box(c, lit, x + 1.6, -151.4, 13.4, 25); box(c, cream, x + 7.6, -151.4, 1.3, 25); box(c, cream, x, -140, 16.6, 1.2); }
  // The fire finder, and binoculars that sweep the hills.
  box(c, "#5b3d2c", -5, -134, 10, 8); disc(c, "#c9a227", 0, -135, 6.4, 1.8);
  for (let i = 0; i < 4; i++) { const x = -35 + i * 17.8; shape(c, deep, [[x - .6, -154], [x + 17.2, -154], [x + 18.6, -163], [x - 2, -163]]); shape(c, wall, [[x - .6, -155], [x + 17.2, -155], [x + 18.6, -163], [x - 2, -163]]); }
  for (const s of [-1, 1]) { shape(c, wall, [[s * 38, -154], [s * 53, -161], [s * 53, -158], [s * 38, -151]]); line(c, steel, 1.3, [[s * 39, -136], [s * 51, -158]]); }
  box(c, deep, -48, -107, 96, 5, 1);
  for (let i = 0; i < 9; i++) box(c, cream, -47 + i * 11.5, -121, 1.7, 15);
  for (const y of [-121.6, -114]) box(c, cream, -47, y, 94, 1.9, 1);
  shape(c, paint("#4b5a63"), [[-46, -161], [0, -182], [46, -161]]);
  shape(c, snow, [[-42, -163.4], [0, -184], [42, -163.4], [30, -165], [19, -161], [6, -166], [-9, -161], [-22, -166], [-33, -161.6]]);
  // DropSentinel's shield flies from the roof.
  line(c, "#8595a3", 2.4, [[0, -181], [0, -204]]);
  const wave = Math.sin(time * 3.4) * 1.6, flag = c.createLinearGradient(0, 0, 30, 0);
  flag.addColorStop(0, "#3b82f6"); flag.addColorStop(1, "#8b3ff0");
  shape(c, flag, [[1, -201], [27, -199 + wave], [27, -184 + wave], [1, -185]]);
  shape(c, "#ffffff", [[13, -198], [18, -196.4], [17.4, -190.6], [13, -187.4], [8.6, -190.6], [8, -196.4]]);

  const drop = -92, blue = paint("#2f8fe0");
  const lamp: Point = [-45, -132];
  for (let i = 0; i < files.length; i++) {
    const t = (time * .1 + i / files.length + .06) % 1, [color, clean, mark] = files[i];
    const y = mixed(-188, 0, t), x = drop + Math.sin(time * 1.3 + i * 2) * 7 * (1 - t), checked = smooth(t, .5, .54), scan = smooth(t, .24, .3) * smooth(t, .54, .5);
    if (scan) {
      c.globalAlpha = scan;
      const beam = c.createLinearGradient(lamp[0], lamp[1], x, y);
      beam.addColorStop(0, "#7cc4ffd0"); beam.addColorStop(1, "#7cc4ff30");
      shape(c, beam, [lamp, [x + 13, y - 17], [x + 13, y + 17]]);
      c.globalAlpha = 1;
    }
    c.save();
    c.globalAlpha = smooth(t, 0, .07) * smooth(t, .99, .94);
    c.translate(x, y);
    c.rotate(Math.sin(time * 1.3 + i * 2 + 1) * .12);
    // Under a parachute, until it's nearly there.
    const chute = smooth(t, .88, .8);
    if (chute > .02) {
      for (const dx of [-11, 0, 11]) line(c, dark ? "#a9bbda" : "#5a6d7d", .9, [[dx * chute, -29], [dx * .5, -13]]);
      c.beginPath(); c.ellipse(0, -28, 16 * chute, 12, 0, Math.PI, 0); c.fillStyle = color; c.fill();
      c.beginPath(); c.ellipse(0, -28, 5.4 * chute, 12, 0, Math.PI, 0); c.fillStyle = "#ffffff"; c.fill();
    }
    shape(c, "#ffffff", [[-10, -14], [4, -14], [10, -8], [10, 14], [-10, 14]]);
    shape(c, "#c3d0dc", [[4, -14], [4, -8], [10, -8]]);
    box(c, color, -10, -7, 20, 15);
    c.save(); c.translate(0, .4); c.scale(.95, .95); mark(c); c.restore();
    if (scan) { const y = -12 + (time * 1.7 % 1) * 24; box(c, "#3b9bff", -12, y, 24, 1.8, .9); }
    if (checked) {
      c.translate(9, 11); c.scale(checked, checked);
      disc(c, "#ffffff", 0, 0, 7.4); disc(c, clean ? "#1fa474" : "#e4392e", 0, 0, 6);
      if (clean) line(c, "#ffffff", 1.9, [[-2.8, 0], [-.8, 2.2], [3, -2.2]]); else { box(c, "#ffffff", -.9, -3.6, 1.8, 4.4, .8); disc(c, "#ffffff", 0, 2.7, 1.1); }
    }
    c.restore();
  }
  // The scanner turns on its bracket.
  box(c, "#26364a", -48, -136, 9, 8, 2); disc(c, "#7cc4ff", -48, -132, 3.4); if (dark) glow(c, "#7cc4ff90", -48, -132, 16);
  box(c, paint("#1c66ab"), drop - 31, -10, 26, 9, [3, 3, 0, 0]);
  box(c, blue, drop - 33, -4, 66, 34, 4);
  box(c, "#ffffff2b", drop - 33, -4, 66, 3, [4, 4, 0, 0]);
  const dip = Math.abs(Math.sin(time * 2)) * 2;
  line(c, "#ffffff", 4, [[drop, 3 + dip], [drop, 15 + dip]]); line(c, "#ffffff", 4, [[drop - 6, 10 + dip], [drop, 16 + dip], [drop + 6, 10 + dip]]); line(c, "#ffffff", 3.4, [[drop - 12, 19], [drop - 12, 24], [drop + 12, 24], [drop + 12, 19]]);
  disc(c, snow, drop - 28, 31, 14, 4); disc(c, snow, drop + 27, 31, 16, 4);
}

export function personal(c: Ctx, scene: Scene) {
  const { dark, anchor } = scene, paint = evening(dark), size = clamp(anchor / 368, .7, 1);
  rise(c, dark ? "#6f86b8" : "#edf6fc", 350 * size, 72);
  c.translate(0, -68);
  c.scale(size, size);
  c.lineCap = c.lineJoin = "round";
  // Drifts, and a stand of spruce behind the lookout.
  const drift = dark ? "#7f96c6" : "#ddecf6", fir = dark ? "#1b4158" : "#17716f";
  for (const [x, y, w] of [[-230, 44, 74], [30, 38, 92], [286, 42, 80]]) disc(c, drift, x, y, w, 6);
  for (const [x, h] of [[134, 84], [336, 138], [214, 72], [312, 100]]) pine(c, x, 2, h, fir, .8);
  for (const [draw, x] of [[hideAndSeek, 0], [camera, 54], [lookout, 280]] as const) {
    c.save();
    c.translate(x, 0);
    draw(c, scene, paint);
    c.restore();
  }
  for (const [x, y, h] of [[-354, 42, 66], [350, 44, 74], [122, 48, 40]]) pine(c, x, y, h, fir, .8);
}
