// Yates Pavilion, Kent Denver's gym, on a game night. Access unlocks the lobby, Café Checkout runs
// the snack counter, Emergency takes over the screen outside, and Phones lets a desk phone sleep.
import { aspen, box, clamp, disc, evening, glow, line, mix, mixed, rise, ring, shape, smooth, tree, turned, words, type Ctx, type Point } from "./draw";
import { colorado, lawn, type Scene } from "./landmarks";

type Paint = (color: string) => string;
const navy = "#1d3c70", red = "#d8393b", white = "#ffffff", ink = "#17212c";

// Two games, an hour apart. The lobby unlocks for each one and locks in between.
const schedule = (time: number) => {
  const beat = (time + 8.5) % 14;
  return {
    game: beat < 5.4 ? 0 : beat > 7 && beat < 12.4 ? 1 : -1,
    open: smooth(beat, .3, 1) * smooth(beat, 5.4, 4.8) + smooth(beat, 7, 7.7) * smooth(beat, 12.4, 11.8),
  };
};

// The ponderosa by the front door is taller than the gym.
function ponderosa(c: Ctx, x: number, y: number, dark: boolean) {
  const bark = dark ? "#5b4152" : "#9c5f3c", light = dark ? "#74526a" : "#bd7a4e", deep = dark ? "#17414c" : "#1f6a55", leaf = dark ? "#20545a" : "#2f8463", sun = dark ? "#2c6a68" : "#4a9f72";
  shape(c, bark, [[x - 6.5, y], [x - 3, y - 196], [x + 2, y - 196], [x + 6.5, y]]);
  shape(c, light, [[x - 6.5, y], [x - 3, y - 196], [x - 1.4, y - 196], [x - 2.6, y]]);
  for (const [dy, tx, ty] of [[-70, -26, -86], [-84, 28, -98], [-112, -28, -126]]) line(c, bark, 3.4, [[x, y + dy], [x + tx, y + ty]]);
  // Clumps of long needles, bunched toward the top.
  const clumps = [[-34, -88, 20], [36, -100, 22], [-8, -108, 22], [-36, -124, 24], [28, -130, 26], [-10, -142, 28], [38, -152, 20], [-30, -160, 24], [14, -170, 26], [-12, -188, 22], [8, -204, 16]];
  for (const [color, lift, grow] of [[deep, 4, 1], [leaf, -1, .92]] as const) for (const [dx, dy, w] of clumps) for (const [ox, oy, r] of [[-.55, .1, .58], [.55, .12, .58], [0, -.14, .72]]) disc(c, color, x + dx + ox * w, y + dy + oy * w + lift, w * r * grow, w * r * .74 * grow);
  for (const [dx, dy, w] of clumps) for (const [ox, oy] of [[-.5, -.18], [.06, -.42], [.5, -.12]]) disc(c, sun, x + dx + ox * w - 1, y + dy + oy * w, w * .26, w * .13);
}

// The older gym next door, with its folded roof and brick chimney.
function oldGym(c: Ctx, paint: Paint, dark: boolean) {
  const wall = paint("#d9cfbd"), metal = paint("#8f9ba5"), light = paint("#c3ccd3"), brick = paint("#b4563c");
  box(c, brick, -358, -122, 15, 70);
  box(c, paint("#94422d"), -360, -124, 19, 5, 1);
  box(c, wall, -374, -62, 120, 62);
  for (let i = 0; i < 4; i++) {
    const x = -378 + i * 32;
    shape(c, metal, [[x, -60], [x + 16, -84], [x + 32, -60]]);
    shape(c, light, [[x, -60], [x + 16, -84], [x + 16, -60]]);
    line(c, dark ? "#c3cfe6" : white, 2.4, [[x, -60], [x + 16, -84], [x + 32, -60]]);
    box(c, dark ? "#ffc56b" : "#5d97b0", x + 9, -44, 14, 26, 1);
    box(c, wall, x + 15.2, -44, 1.6, 26);
  }
  box(c, paint("#b9ad98"), -374, -8, 120, 8);
}

// Snacks behind the lobby glass. A tap opens the gate, and the kiosk adds up the order.
function cafe(c: Ctx, { time, font }: Scene) {
  const oak = "#c98d4e", deep = "#935f30", beat = (time + 3.9) % 8;
  box(c, "#ffe9bf", 0, -62, 84, 62);
  // A popcorn machine, going all night.
  box(c, "#d8393b", 4, -55, 24, 31, 2); box(c, "#fff6d6", 6.5, -49, 19, 18, 1);
  shape(c, "#d8393b", [[2, -55], [16, -62], [30, -55]]);
  disc(c, "#aeb9c4", 16, -46, 5, 2.6);
  for (let i = 0; i < 7; i++) disc(c, i % 2 ? "#ffe08a" : white, 8.6 + i * 2.5, -33 - i % 3, 2.3);
  for (let i = 0; i < 4; i++) { const t = (time * 1.1 + i / 4) % 1; disc(c, "#fff3c4", 16 + (i - 1.5) * 6 * t, -45 - Math.sin(t * Math.PI) * 3 + t * 11, 1.7); }
  // Iced tea, chips and coffee.
  for (const y of [-45]) {
    box(c, oak, 33, y, 48, 3, 1);
    for (let i = 0; i < 7; i++) {
      const x = 35 + i * 6.6;
      if (i < 3) { box(c, "#2fb59b", x, y - 12, 5.4, 12, 1); disc(c, "#ff9cc6", x + 2.7, y - 6.4, 1.6); }
      else if (i < 5) { box(c, "#e4392e", x, y - 14, 5.4, 14, 1); box(c, "#f7d23e", x, y - 14, 5.4, 2.4, 1); }
      else { shape(c, white, [[x, y - 9], [x + 5.6, y - 9], [x + 4.8, y], [x + .8, y]]); box(c, "#5d3c22", x - .4, y - 10.6, 6.4, 2, 1); }
    }
  }
  box(c, deep, 0, -21, 84, 21);
  for (let x = 3; x < 78; x += 20) box(c, oak, x, -16, 17, 13, 1);
  box(c, white, -2, -25, 88, 5, 1);
  const total = beat < 2.2 ? "$1.25" : beat < 3 ? "$3.00" : "$4.50", paid = beat > 4.4;
  box(c, ink, 57, -28, 5, 4);
  box(c, ink, 42, -46, 36, 20, 2.4);
  box(c, paid ? "#0f9d74" : white, 44, -44, 32, 16, 1.2);
  if (paid) line(c, white, 2.8, [[54, -36], [58.4, -32], [66, -40.5]]);
  else words(c, ink, font, 10, total, 60, -35.4);
}

// The middle of the wall is cut away, so everyone can watch.
function court(c: Ctx, { time, font }: Scene, w: number, h: number) {
  box(c, "#f3ede2", 0, -h, w, h);
  // White roof trusses, with the night glow behind them.
  box(c, "#fff8e8", 0, -h, w, 20);
  line(c, "#c9cfd2", 2.2, [[0, -h + 3], [w, -h + 3]]); line(c, "#c9cfd2", 2.2, [[0, -h + 17], [w, -h + 17]]);
  line(c, "#d4d9db", 1.8, Array.from({ length: 21 }, (_, i): Point => [i * w / 20, i % 2 ? -h + 17 : -h + 3]));
  for (const x of [w * .2, w * .8]) { box(c, "#fffbe9", x - 13, -h + 18, 26, 4, 1); glow(c, "#fff0b880", x, -h + 26, 36); }
  // Bleachers in the school colors, doing the wave.
  const top = -58, cell = 6.2, wave = (time * 62 + 39) % (w * 1.8) - w * .3;
  for (let row = 0; row < 7; row++) for (let i = 0; i * cell < w; i++) {
    const x = i * cell, up = smooth(Math.abs(x + row * 2 - wave), 26, 0), side = x < 30 || x > w - 36;
    box(c, side ? red : mix(navy, "#f0574f", up), x, top + row * cell - up * 3, cell - .5, cell - .8, .8);
  }
  // The floor, shined for tonight.
  box(c, "#d9964f", 0, -15, w, 15);
  box(c, "#e6ab66", 0, -15, w, 3);
  for (let x = 8; x < w; x += 19) line(c, "#b8773880", 1, [[x, 0], [x + 6, -12]]);
  shape(c, navy, [[0, -12], [21, -12], [13, 0], [0, 0]]); shape(c, navy, [[w, -12], [w - 21, -12], [w - 13, 0], [w, 0]]);
  c.save();
  c.translate(w / 2, -6.4); c.scale(1, .23);
  for (let i = 0; i < 16; i++) turned(c, 0, 0, i * Math.PI / 8, () => shape(c, navy, [[-3.4, -11], [0, -30], [3.4, -11]]));
  disc(c, red, 0, 0, 12);
  c.restore();

  // The scoreboard.
  const seconds = 443 - Math.floor(time) % 240, home = 42 + Math.floor(time / 3.23) % 7 * 2;
  box(c, "#b92a2c", w / 2 - 47, -92, 94, 31, 3);
  box(c, "#101824", w / 2 - 44, -89, 88, 25, 2);
  words(c, "#ffd34f", font, 14, String(home), w / 2 - 29, -76); words(c, "#ffd34f", font, 14, "38", w / 2 + 29, -76);
  words(c, white, font, 9.4, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`, w / 2, -79);
  for (let i = 0; i < 4; i++) disc(c, i < 3 ? "#ff6d5a" : "#3a4558", w / 2 - 7.5 + i * 5, -69, 1.4);
  // A shot that always goes in.
  const rim = w - 27;
  line(c, "#8f9ba5", 3, [[w, -40], [w - 13, -50]]);
  box(c, "#ffffffd0", w - 14, -66, 4, 27, 1); box(c, red, w - 15, -52, 2, 10);
  line(c, "#f0762b", 2.6, [[rim - 7, -43], [w - 14, -43]]);
  const t = (time * .31) % 1, fall = clamp((t - .6) / .4);
  for (const x of [0, 4.4, 8.8]) line(c, white, 1, [[rim - 6 + x, -42], [rim - 4 + x * .7 + (fall > 0 && fall < .3 ? Math.sin(fall * 40) : 0), -31]]);
  const ball: Point = t < .6 ? [mixed(38, rim - 1, t / .6), -16 - Math.sin(t / .6 * 2.55) * 56] : [rim - 1 - fall * (rim - 39), -Math.max(9, Math.abs(Math.cos(fall * 8)) * 34 * (1 - fall) + 9)];
  disc(c, "#00000026", ball[0], -5, 5, 1.6);
  disc(c, "#ec7a2c", ball[0], ball[1], 5);
  line(c, "#8c3f12", .9, [[ball[0] - 4.8, ball[1]], [ball[0] + 4.8, ball[1]]]);
  ring(c, "#8c3f12", .9, ball[0] - 5.2, ball[1], 4.6, -.8, .8);
}

// Every screen and speaker gets the message together. A blue flask means it's only a drill.
function alert(c: Ctx, { time, dark }: Scene) {
  const beat = (time + 7) % 11, drill = beat < 7.4, color = drill ? "#1f6fd6" : "#0f9d74", pop = smooth(beat, 0, .4) * smooth(beat, 7.4, 7.1) + smooth(beat, 7.4, 7.8) * smooth(beat, 11, 10.7);
  if (dark) glow(c, color + "59", 0, -64, 62);
  box(c, "#131d2a", -39, -88, 78, 47, 3);
  box(c, "#dcebfa", -36, -85, 72, 41, 1.5);
  c.globalAlpha = pop;
  box(c, color, -36, -85, 72, 41, 1.5);
  if (drill) {
    shape(c, white, [[-24, -78], [-16, -78], [-16, -69], [-8, -52], [-32, -52], [-24, -69]]);
    shape(c, "#7db8ff", [[-26.6, -63], [-13.4, -63], [-9.6, -54], [-30.4, -54]]);
    box(c, white, -26, -80.6, 12, 3.2, 1.4);
    disc(c, white, -21.4, -58.6 - Math.sin(time * 3) * 1.6, 1.4); disc(c, white, -17, -57.4 + Math.sin(time * 3) * 1.6, 1);
    // This way out.
    box(c, white, 14, -78, 17, 26, 1.5); box(c, color, 16.8, -75.4, 11.4, 23.4, 1);
    const push = Math.sin(time * 5) * 1.6;
    line(c, white, 3.4, [[-1 + push, -64], [20 + push, -64]]); line(c, white, 3.4, [[13.6 + push, -70], [20 + push, -64], [13.6 + push, -58]]);
  } else { disc(c, white, 0, -64.5, 14); line(c, color, 4.4, [[-7, -64.4], [-1.8, -59.2], [7.4, -69.6]]); }
  c.globalAlpha = 1;
  // The speaker over it.
  box(c, "#6f7d89", -3, -101, 6, 6);
  shape(c, "#f3f6f8", [[-7, -106], [7, -106], [12, -95], [-12, -95]]);
  box(c, "#4a5a68", -12, -96, 24, 3, 1);
  if (drill) for (let i = 0; i < 3; i++) for (const s of [0, 1]) {
    const t = (time * .8 + i / 3) % 1;
    c.globalAlpha = Math.sin(t * Math.PI) * .95;
    ring(c, dark ? "#8fc0ff" : "#1f6fd6", 2.2, 0, -99, 16 + t * 17, s ? Math.PI - .5 : -.5, s ? Math.PI + .5 : .5);
  }
  c.globalAlpha = 1;
}

// At five, the desk phone turns in for the night.
function phone(c: Ctx, { time, dark, font }: Scene) {
  const beat = (time + 8.4) % 10, quiet = smooth(beat, 4.2, 4.9) * smooth(beat, 10, 9.6), ringing = clamp((4.1 - beat) * 5) * clamp(beat * 5) * (Math.sin(beat * 4.4) > -.35 ? 1 : 0);
  const shell = dark ? "#2c3d5c" : "#2b3a4b", deep = dark ? "#1f2c46" : "#1d2936", breath = quiet * Math.sin(time * 1.8) * .8;
  disc(c, dark ? "#1b3f45" : "#3c8f5b", 0, 1, 60, 6);
  shape(c, shell, [[-53, 0], [-38, -47 - breath], [38, -47 - breath], [53, 0]]);
  box(c, deep, -53, -4, 106, 6, 2);
  // A sleepy face, on the display.
  box(c, "#0e1824", -24, -43 - breath, 48, 16, 2.4);
  box(c, mix("#8fd8f0", "#5a55b8", quiet), -22, -41 - breath, 44, 12, 1.4);
  for (const s of [-1, 1]) {
    if (quiet > .5) ring(c, white, 1.7, s * 8, -37 - breath, 3, .3, Math.PI - .3);
    else if (time % 3.7 < .14) box(c, ink, s * 8 - 2.6, -36, 5.2, 1.4); else disc(c, ink, s * 8, -35.4 - ringing, 2);
  }
  if (quiet > .5) disc(c, white, 0, -32 - breath, 1.4, 1 + breath * .4); else ring(c, ink, 1.5, 0, -36, 3.4, .5, Math.PI - .5);
  for (let i = 0; i < 12; i++) box(c, dark ? "#a9bbda" : "#e6edf2", -19 + i % 4 * 10, -23 + Math.floor(i / 4) * 6, 7.6, 4, 1.2);
  box(c, "#3fd98a", 26, -22, 12, 5, 1.4); box(c, "#ff6d5a", 27, -14, 12.6, 5, 1.4);
  // The handset jumps while it can still ring.
  turned(c, 0, -49.5 - ringing * 3 - breath, ringing * Math.sin(time * 40) * .1, () => {
    box(c, deep, -48, -8, 96, 12, 6);
    box(c, "#ffffff1f", -40, -7, 80, 2.4, 1.2);
    for (const s of [-1, 1]) box(c, deep, s * 37 - 14, -8, 28, 19, [7, 7, 4, 4]);
  });
  c.globalAlpha = ringing;
  for (const r of [9, 16, 23]) for (const s of [0, Math.PI]) ring(c, red, 2.8, s ? -52 : 52, -56, r, s - .55, s + .55);
  c.globalAlpha = 1;
  // Its nightcap, and the call it's sleeping through.
  if (quiet > .02) {
    c.globalAlpha = quiet;
    turned(c, -20, -60 - breath - (1 - quiet) * 26, -.12, () => {
      c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-13, -27, 9, -25); c.quadraticCurveTo(27, -23, 32, -7); c.quadraticCurveTo(20, -14, 17, 0); c.fillStyle = "#4a51b5"; c.fill();
      for (const [x, y] of [[-6, -9], [4, -17], [9, -7]]) disc(c, "#ffe08a", x, y, 1.8);
      box(c, white, -20, -4, 40, 8, 4); disc(c, white, 32, -5, 5);
    });
    (["z", "z", "z"] as const).forEach((z, i) => {
      const t = (time * .32 + i / 3) % 1;
      c.globalAlpha = quiet * Math.sin(t * Math.PI);
      words(c, dark ? "#cfd8ff" : "#4a51b5", font, 11 + t * 9, z, 24 + t * 24 + Math.sin(t * 6) * 4, -68 - t * 44);
    });
    c.globalAlpha = 1;
  }
}

export function campus(c: Ctx, scene: Scene) {
  const { time, dark, anchor, font } = scene, paint = evening(dark), size = clamp(anchor / 376, .7, 1), { game, open } = schedule(time);
  const frame = dark ? "#1a2240" : "#2a333b", concrete = paint("#aaa69d"), groove = paint("#858178"), light = paint("#bcb8ae"), brick = paint("#a87a5b"), mortar = paint("#8d6348"), glass = dark ? "#ffd68c" : "#a9d6e6";
  rise(c, lawn(dark), 354 * size, 70);
  c.translate(0, -68);
  c.scale(size, size);
  c.lineJoin = c.lineCap = "round";
  aspen(c, 372, 4, 128, dark ? "#8f6a2c" : "#f0b429", dark ? "#8b9cc4" : "#f3f1ea");
  oldGym(c, paint, dark);

  // The pavilion: concrete, wrapped in panels that let the light through.
  const left = -96, right = 352, tall = 172, band = c.createLinearGradient(0, -tall, 0, 0);
  if (dark) { band.addColorStop(0, "#ffe9cf"); band.addColorStop(.5, "#ffdcae"); band.addColorStop(1, "#fff4df"); }
  else { band.addColorStop(0, "#b4d6f3"); band.addColorStop(.35, "#d9ecfa"); band.addColorStop(1, "#c3dff4"); }
  if (dark) { glow(c, "#ffcf9440", 20, -150, 170); glow(c, "#ffcf9440", 236, -150, 170); };
  box(c, band, left, -tall, right - left, tall);
  // The steel shows through as a shadow.
  c.save();
  c.beginPath(); c.rect(left, -tall, right - left, tall); c.clip();
  c.globalAlpha *= dark ? .3 : .34;
  for (let i = 0; i < 6; i++) line(c, dark ? "#c08a58" : "#7ba6cc", 3.4, [[left + 4 + i * 75, -tall + 4], [left + 41 + i * 75, -124], [left + 79 + i * 75, -tall + 4]]);
  c.restore();
  for (let x = left + 11; x < right; x += 11.2) box(c, dark ? "#d9a878" : "#94bbdc", x, -tall, 1.3, tall);
  for (const y of [-136, -62]) box(c, dark ? "#e6bd90" : "#a6c8e4", left, y, right - left, 1.4);
  // A drill sends a pulse of blue across the building.
  const pulse = ((time + 7) % 11) / 1.9;
  if (pulse < 1) {
    c.save();
    c.beginPath(); c.rect(left, -tall, right - left, tall); c.clip();
    glow(c, "#2f8cffb0", mixed(-60, right + 100, pulse), -140, 110);
    c.restore();
  }
  const wall = { x: -60, w: 376, h: 122 };
  box(c, dark ? "#f3f6ff" : white, wall.x - 3, -wall.h - 3, wall.w + 6, wall.h + 3);
  box(c, concrete, wall.x, -wall.h, wall.w, wall.h);
  for (const [x, y, h, w] of [[8, 14, 46, 0], [18, 8, 28, 8], [38, 8, 102, 0], [70, 12, 26, 0], [86, 8, 84, 9], [104, 30, 80, 0], [330, 10, 74, 0], [340, 22, 52, 9], [359, 8, 100, 0], [366, 60, 40, 0]] as const)
    if (w) { box(c, groove, wall.x + x, -wall.h + y, w, h); box(c, light, wall.x + x + w - 1.4, -wall.h + y, 1.4, h); }
    else box(c, groove, wall.x + x, -wall.h + y, 1.8, h);
  box(c, frame, left - 4, -tall - 5, right - left + 8, 7, 1);
  box(c, frame, left - 1, -tall, 4, tall);

  // Inside, through the cut.
  const cut = { x: 56, w: 212, h: 110 };
  box(c, light, cut.x - 5, -cut.h - 5, cut.w + 10, cut.h + 5, [4, 4, 0, 0]);
  box(c, groove, cut.x - 5, -cut.h, 5, cut.h); box(c, groove, cut.x - 5, -cut.h - 1, cut.w + 5, 3);
  c.save();
  c.translate(cut.x, 0);
  c.beginPath(); c.rect(0, -cut.h, cut.w, cut.h); c.clip();
  court(c, scene, cut.w, cut.h);
  if (dark) box(c, "#241d5a1f", 0, -cut.h, cut.w, cut.h);
  c.restore();
  c.save(); c.translate(-3, 0); alert(c, scene); c.restore();

  // The lobby, between brick piers under a dark canopy.
  box(c, brick, -256, -72, 160, 72);
  c.save(); c.translate(-246, 0); cafe(c, scene); c.restore();
  c.globalAlpha = dark ? .1 : .2;
  shape(c, white, [[-232, -62], [-214, -62], [-236, 0], [-246, 0], [-246, -22]]); shape(c, white, [[-186, -62], [-176, -62], [-198, 0], [-208, 0]]);
  c.globalAlpha = 1;
  for (const x of [-247, -205, -163]) box(c, frame, x, -64, 2.4, 64);
  for (const x of [-257, -162, -103]) {
    box(c, brick, x, -72, x > -110 ? 9 : 11, 72);
    for (let y = -66; y < 0; y += 6) box(c, mortar, x, y, x > -110 ? 9 : 11, 1.3);
  }
  // The doors slide open for whoever has the next game.
  box(c, dark ? "#ffe3a8" : "#fff1cf", -150, -62, 46, 62);
  box(c, "#d9964f", -150, -11, 46, 11);
  box(c, navy, -150, -40, 46, 4); box(c, red, -150, -34, 46, 2);
  for (const s of [0, 1]) {
    const leaf = 23 - open * 16, x = s ? -104 - leaf : -150;
    box(c, frame, x, -62, leaf, 62);
    box(c, glass, x + 2, -59.6, leaf - 4, 57, 1);
    if (leaf > 14) { shape(c, "#ffffff59", [[x + 5, -24], [x + leaf - 5, -50], [x + leaf - 5, -38], [x + 5, -12]]); box(c, white, s ? x + 3 : x + leaf - 5, -36, 2, 14, 1); }
  }
  if (open > .1) { c.globalAlpha = open; glow(c, "#ffdf9470", -127, -20, 58); c.globalAlpha = 1; }
  box(c, frame, -270, -82, 178, 16, 1.5);
  box(c, dark ? "#3a4870" : "#4a5660", -270, -82, 178, 3, 1.5);
  for (const x of [-226, -184]) { box(c, "#fff1c9", x, -67, 16, 2, 1); if (dark) glow(c, "#ffd98a59", x + 8, -62, 26); }
  // The lock, and the hours it keeps.
  const lamp = open > .5 ? "#35d08a" : "#ffb32e";
  if (dark) glow(c, lamp + "80", -127, -80, 32);
  disc(c, frame, -127, -80, 14); disc(c, lamp, -127, -80, 11.4);
  turned(c, -123, -81, open * .6, () => ring(c, ink, 2.4, -4, -1.4, 3.7, Math.PI, 0));
  box(c, ink, -132.6, -81.6, 11.2, 8.6, 1.8); disc(c, lamp, -127, -77.6, 1.3);
  (["4–6", "7–9"] as const).forEach((hours, i) => {
    const on = game === i;
    box(c, on ? "#35d08a" : "#46546a", -224 + i * 34, -78.6, 30, 10, 3);
    words(c, on ? "#0b2a1c" : "#a9bdd4", font, 8, hours, -209 + i * 34, -73.2);
  });

  // The front walk, planting and path lights.
  box(c, paint("#d6d3c9"), -276, -1, 634, 8, 2);
  box(c, paint("#b9b5a9"), -276, 5, 634, 3, [0, 0, 2, 2]);
  shape(c, paint("#d6d3c9"), [[-152, 6], [-102, 6], [-74, 66], [-140, 66]]);
  if (open > .1) { c.globalAlpha = open * .55; shape(c, "#ffe5a3", [[-148, 6], [-106, 6], [-88, 46], [-134, 46]]); c.globalAlpha = 1; }
  ponderosa(c, -276, 8, dark);
  // The state flag, by the front walk.
  line(c, dark ? "#8fa3cc" : "#8595a3", 3, [[-78, 14], [-78, -212]]);
  disc(c, "#f2b632", -78, -213, 3);
  colorado(c, -77, -210, .72, time);
  const leaf = paint("#2c8a57"), grass = paint("#c9a94f");
  for (const [x, h] of [[-46, 46], [34, 42], [332, 50]]) tree(c, x, 5, h, paint("#6db35c"), paint("#6c5545"));
  for (const x of [-196, -58, 18, 296]) {
    for (let i = 0; i < 7; i++) line(c, i % 2 ? grass : leaf, 1.8, [[x + (i - 3) * 2, 9], [x + (i - 3) * 4.6 + Math.sin(time * 1.4 + i) * 1.2, -7 - i % 3 * 3]]);
  }
  for (const x of [-166, -86, 60, 270]) { box(c, frame, x - 2, -9, 4, 18, 1); box(c, "#ffeeb8", x - 2, -7, 4, 4); if (dark) glow(c, "#ffdf8a80", x, -4, 18); }
  for (let i = 0; i < 9; i++) { disc(c, leaf, -44 + i * 9, 30 + i % 2 * 2, 7, 5); disc(c, ["#ffbc35", red, white][i % 3], -44 + i * 9, 26 + i % 2 * 3, 2); }
  c.save(); c.translate(300, 54); phone(c, scene); c.restore();
}
