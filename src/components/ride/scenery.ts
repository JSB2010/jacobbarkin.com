// Draws the railway. The scene is always 572 units tall, with the track at 520.
import { box, clamp, disc, line, mix, peaks, random, range, rise, shape, smooth, type Ctx, type Point } from "./draw";
import * as mark from "./landmarks";
import { branches, mainLine, stops, type Branch } from "./stops";

export const sceneHeight = 572;
const track = 520;
/** How far down the line from each station Hagen sits. */
export const hagenAt = 272;
/** Pixels per unit, so the tallest landmark just fits in the room under the words
 *  and the whole train and Hagen fit across a phone. */
export const zoom = (width: number, room: number) => Math.max(Math.min(room / (276 + sceneHeight - track), width / 556), .2);
const at = (place: string) => stops.find(stop => stop.place === place)!.x;
const union = 0, capitol = at("State Capitol"), kent = at("Kent Denver"), laptop = at("My laptop"), breck = at("Breckenridge"), pass = at("Boreas Pass"), end = at("End of the line");
const park = 5400, divide = 14000;
const forks = Object.keys(branches) as Branch[];

export interface View {
  width: number; // Visible units from left to right.
  anchor: number; // Where the camera's position falls, in units from the left.
  x: number; // Position of the camera on the line.
  train?: number; // Position of the train, when the camera isn't following it.
  time: number; // Seconds, for everything that moves by itself.
  intro: number; // 0 to 1 as the landscape first rises.
  doors: number; // 0 closed, 1 open.
  forward: boolean;
  on: Record<Branch, number>; // 0 on the main line, 1 on the branch.
  lit?: { x: number; t: number }; // The stop under the pointer.
  head: number; // Sky above the top of the scene. Negative when it's zoomed in past that.
  floor: number; // How far down the page's title and button reach. Nothing flies above that.
  hop?: { x: number; t: number } | null; // The stop where someone said hello to Hagen, and how many seconds ago.
  dark: boolean;
  page: string;
  font: string;
}

// Flat around every stop, climbing between them. A climb over 40 would take
// the track out of the bottom of the scene on wide screens.
const ground = (x: number) =>
  smooth(x, 1950, 2950) * 24 + smooth(x, 7000, 7350) * 14 + smooth(x, 14550, 15150) * 34 + smooth(x, 16050, 16850) * 34;
// How far a branch runs below the main line. They stay side by side, so there's
// always a second track in view and neither one just stops.
const ramp = 340;
const dip = (x: number, [from, to]: readonly [number, number]) => 30 * (smooth(x, from, from + ramp) - smooth(x, to - ramp, to));

interface Sight {
  x: number;
  clear: number; // Half the width to keep free of trees.
  reach: number; // Half the width of everything it draws.
  branch?: Branch; // Only there for trains on this branch...
  bypass?: Branch; // ...or only for the ones passing it on the main line.
  paint: (c: Ctx, scene: mark.Scene) => void;
}
const sights: Sight[] = [
  { x: union, clear: 330, reach: 420, paint(c, { dark, font }) { c.scale(.96, .96); mark.unionStation(c, dark, font); } },
  { x: capitol, clear: 372, reach: 540, paint(c, scene) {
    rise(c, mark.lawn(scene.dark), 350, 36);
    c.translate(0, -34);
    c.save();
    c.translate(-172, 0);
    c.scale(.74, .74);
    mark.stateCapitol(c, scene);
    c.restore();
    mark.banks(c, scene);
  } },
  { x: kent, clear: 384, reach: 540, paint(c, scene) {
    rise(c, mark.lawn(scene.dark), 350, 48);
    c.translate(0, -46);
    mark.grow(c, "pine", 112, 0, 1.5, 0, .3, false, scene.dark);
    c.save();
    c.translate(-14, 0);
    mark.school(c, scene);
    c.restore();
    c.translate(214, 8);
    c.rotate(.03);
    c.scale(.88, .88);
    mark.frontPage(c, scene);
  } },
  { x: at("Newsstand"), clear: 190, reach: 240, branch: "writing", paint: mark.newsstand },
  { x: at("Library"), clear: 280, reach: 320, branch: "writing", paint: mark.library },
  { x: at("RTD’s workshop"), clear: 390, reach: 560, branch: "writing", paint: mark.workshop },
  { x: park, clear: 420, reach: 460, bypass: "writing", paint: mark.washPark },
  { x: laptop, clear: 450, reach: 560, paint(c, { dark, time, font }) { mark.computer(c, time, dark, font); } },
  { x: at("Toy Shop"), clear: 210, reach: 240, branch: "projects", paint: mark.toyShop },
  { x: at("Late start"), clear: 240, reach: 260, branch: "projects", paint: mark.lateStart },
  { x: at("Mahjong table"), clear: 270, reach: 280, branch: "projects", paint: mark.mahjong },
  { x: at("Crestmoor Park"), clear: 380, reach: 540, branch: "projects", paint: mark.crestmoor },
  { x: at("Exam room"), clear: 240, reach: 240, branch: "projects", paint: mark.examRoom },
  { x: at("Workbench"), clear: 320, reach: 480, branch: "projects", paint: mark.workbench },
  { x: divide, clear: 560, reach: 560, paint: mark.tunnel },
  { x: breck, clear: 500, reach: 620, paint: mark.outdoors },
  { x: pass, clear: 360, reach: 540, paint: mark.boreas },
  { x: end, clear: 330, reach: 360, paint: mark.endOfLine },
];
const waiting = stops.filter(stop => stop.place !== "End of the line");
const bandanas = ["#f79a1c", "#2f5fd0", "#d9262f", "#86c5ee"];

// RTD's light rail livery: blue, two warm stripes and a pair of peaks.
function car(c: Ctx, front: boolean, dark: boolean, wheel: number, doors: number) {
  const white = dark ? "#cdd6e6" : "#fbf9f3", glass = dark ? "#ffc873" : "#18242f";
  box(c, "#1a232d", -84, -15, 168, 9);
  for (const x of [-66, -46, 46, 66]) {
    disc(c, "#2c3843", x, -6.5, 6.5);
    line(c, "#93a1ae", 1.4, [[x - Math.cos(wheel) * 4, -6.5 - Math.sin(wheel) * 4], [x + Math.cos(wheel) * 4, -6.5 + Math.sin(wheel) * 4]]);
  }
  box(c, dark ? "#9fabc0" : "#dcdcd6", -46, -74, 78, 9, 3);
  c.fillStyle = white;
  c.beginPath();
  c.moveTo(-94, -14); c.lineTo(-94, -67); c.lineTo(82, -67);
  c.quadraticCurveTo(91, -67, 93, -58); c.lineTo(97, -36); c.lineTo(97, -18); c.lineTo(90, -14);
  c.fill();
  box(c, "#1f5da6", -94, -35, 190, 6.5);
  box(c, "#e4482d", -94, -28.5, 190.5, 3);
  box(c, "#f2992e", -94, -25.5, 190.5, 3);
  c.lineJoin = "miter";
  line(c, "#f7a52d", 3, [[-90, -24], [-82, -34], [-74, -24]]);
  line(c, "#e4482d", 3, [[-80, -24], [-72, -34], [-64, -24]]);
  const riders = front ? ["#e9b795", "", "#8a5a3c", "#fbdccb"] : ["", "#c98f68", "#f0c9ab", ""];
  [-58, -36, 12, 34].forEach((x, i) => {
    box(c, glass, x, -60, 18, 20, 3);
    if (!riders[i]) return;
    if (front && i === 3) return mark.jacob(c, x + 9);
    box(c, i % 2 ? "#1f7fc0" : "#8a4a5e", x + 3.5, -45, 11, 5, [4, 4, 0, 0]);
    disc(c, riders[i], x + 9, -49, 3.9);
    box(c, i ? "#2b2019" : "#a8783a", x + 5, -53.6, 8, 3.2, [3, 3, 0, 0]);
  });
  for (const x of [-14, 58]) {
    box(c, white, x - 1, -61, 23, 46);
    if (doors > 0) box(c, dark ? "#ffe2a6" : "#f7dfae", x, -59, 21, 44, 1);
    for (const side of [0, 1]) {
      const slide = x + side * 11 + (side ? 1 : -1) * doors * 9.5;
      if (doors > 0) box(c, white, slide, -61, 10, 46);
      box(c, glass, slide + 1, -58, 8, 28, 2);
    }
    if (doors < .05) line(c, "#39434d", 1.4, [[x + 10.5, -61], [x + 10.5, -15]]);
  }
  shape(c, glass, [[82, -60], [88, -60], [93.5, -38], [82, -38]]);
}

function survey() {
  const next = random(77);
  return {
    far: range(peaks(11, -2700, 3900, [70, 95], [64, 62]), .82, 7),
    middle: range(peaks(5, -2700, 5000, [120, 130], [52, 66]), .74, 12),
    hills: range(peaks(23, -2700, 10500, [150, 210], [36, 52]), .5, 34),
    resort: range([[-640, 170], [-420, 226], [-190, 190], [-20, 268], [180, 214], [370, 262], [600, 200], [800, 236], [1010, 160]], .92, 9),
    summit: range([[-560, 150], [-330, 232], [-120, 176], [110, 250], [330, 190], [560, 226], [800, 150]], .8, 9),
    plants: Array.from({ length: 338 }, (_, i) => ({ x: -2300 + i * 62 + next() * 44, size: next(), kind: next() }))
      .flatMap(plant => {
        const near = sights.filter(({ x, clear }) => Math.abs(plant.x - x) < clear);
        // Leave room to see the two tracks part, too.
        const split = forks.find(fork => branches[fork].some((end, i) => clamp((plant.x - end) * (i ? -1 : 1), 0, 600) % 600));
        const branch = near.find(sight => sight.branch)?.branch ?? split, bypass = near.find(sight => sight.bypass)?.bypass;
        // A tree in a landmark's way grows wherever that landmark isn't.
        const blocked = near.some(sight => !sight.branch && !sight.bypass) || branch && bypass || plant.x > end + 190;
        return blocked ? [] : [{ ...plant, bypass: branch, branch: bypass }];
      }),
    forest: Array.from({ length: 74 }, (_, i) => ({ x: i * 38 + next() * 28 - 720, size: next(), kind: next() })),
    flakes: Array.from({ length: 90 }, () => [next(), next(), .6 + next()]),
  };
}
let land: ReturnType<typeof survey> | undefined;

const city = [["", -640, 46, 150], ["", -585, 60, 206], ["clock", -506, 26, 196], ["", -470, 70, 176], ["", -392, 52, 236], ["vault", -330, 74, 262],
  ["", 262, 66, 254], ["", 336, 48, 190], ["", 392, 72, 226], ["", 474, 44, 166], ["", 528, 64, 204], ["", 606, 50, 140]] as const;

export function draw(c: Ctx, { width, anchor, x: cam, train = cam, time, intro, doors, forward, on, lit, head, floor, hop, dark, page, font }: View) {
  const { far, middle, hills, resort, summit, plants, forest, flakes } = land ??= survey();
  const scene = { time, dark, font };
  // Everything stands on the rail the train is using.
  const own = (x: number) => forks.reduce((y, fork) => y - dip(x, branches[fork]) * on[fork], ground(x));
  const climb = own(cam);
  const journey = smooth(cam, 1200, breck);
  const winter = smooth(cam, 13800, 15000);
  const surface = (x: number) => track + climb - own(x);
  // Nearer layers arrive later and rise further.
  const layer = (depth: number, order: number, paint: () => void) => {
    const wait = 1 - clamp(intro * 1.7 - order * .13);
    c.save();
    c.translate(0, track + climb * depth * .12 + wait ** 3 * 260);
    paint();
    c.restore();
  };
  const present = ({ branch, bypass }: { branch?: Branch; bypass?: Branch }) => branch ? on[branch] : bypass ? 1 - on[bypass] : 1;
  const place = (stop: number, depth: number, reach: number, paint: () => void, shown = 1) => {
    const sx = anchor + (stop - cam) * depth;
    if (sx < -reach || sx > width + reach || shown < .01) return;
    c.save();
    // Landmarks on the other line sink out of sight.
    c.translate(sx, depth === 1 ? surface(stop) - track + (1 - shown) ** 2 * 340 : 0);
    if (depth === 1 && lit?.x === stop) c.scale(1 + lit.t * .04, 1 + lit.t * .04);
    paint();
    c.restore();
  };
  const mountains = (r: ReturnType<typeof range>, color: string, shade: string, snow: string) => {
    c.fillStyle = color;
    c.fill(r.body);
    c.save();
    c.clip(r.body);
    c.fillStyle = snow;
    c.fill(r.snow);
    c.fillStyle = shade;
    c.fill(r.shade);
    c.restore();
  };

  // Both tracks run the whole way. A bold line marks the one the train is using,
  // and swings across when the switch is thrown.
  const main = (x: number) => track + climb - ground(x);
  const lower = (x: number) => Math.min(forks.reduce((y, fork) => y + dip(x, branches[fork]), main(x)), sceneHeight - 7);
  const along = (height: (x: number) => number, from = cam - anchor - 30, to = cam - anchor + width + 30) => {
    const points: Point[] = [];
    for (let x = from; x < to; x += 15) points.push([anchor + x - cam, height(x)]);
    return points.concat([[anchor + to - cam, height(to)]]);
  };
  const rails = along(surface), low = along(lower);
  const brand = c.createLinearGradient(0, 0, width, 0);
  brand.addColorStop(0, "#0b8fe0"); brand.addColorStop(.5, "#00a5ad"); brand.addColorStop(1, "#2cc08a");
  const verge = mix(mark.lawn(dark), dark ? "#6f86b8" : "#dcebf5", winter);
  const drawn = smooth(intro, .1, .8) * (width + 60), built = anchor + end + 262 - cam;
  const lay = (weight: number, style: string | CanvasGradient, points: Point[]) => {
    c.save();
    c.beginPath(); c.rect(-30, 0, Math.min(drawn, built + 30), 700); c.clip();
    c.lineWidth = weight;
    c.strokeStyle = style;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.stroke();
    c.restore();
  };
  // Where a branch is in view, as far as it's in view.
  const inView = (fork: Branch) => {
    const from = Math.max(branches[fork][0], cam - anchor - 30), to = Math.min(branches[fork][1], cam - anchor + width + 30);
    return from < to ? [from, to] as const : null;
  };

  c.lineJoin = "round";
  if (dark && time % 13 < .7) {
    const t = time % 13 / .7, x = width * (.62 + Math.floor(time / 13) % 3 * .12) + t * 190, y = floor + 30 + t * 74;
    const tail = c.createLinearGradient(x - 90, y - 35, x, y);
    tail.addColorStop(0, "#ffffff00"); tail.addColorStop(1, "#ffffff");
    shape(c, tail, [[x - 90, y - 35], [x, y - 1.6], [x + 2, y + 1.6]]);
  }
  // It has just cleared Union Station when the homepage opens.
  mark.plane(c, (time * 46 + width * .3 + 340) % (width + 900) - 300, floor + 34, time, dark);

  // The Front Range gets taller as the train gets closer.
  layer(.1, 0, () => {
    c.translate(anchor - cam * .05, -26);
    const near = 1 + journey * .55;
    c.scale(near, near);
    mountains(far, dark ? "#2b3f75" : "#6fb4da", dark ? "#16244e66" : "#2379ad45", dark ? "#8ca3d3" : "#f4fbff");
  });
  layer(.2, 1, () => {
    c.translate(anchor - cam * .12, -12);
    const near = 1 + journey * .5;
    c.scale(near, near);
    mountains(middle, mix(dark ? "#223765" : "#3b93bf", dark ? "#42588f" : "#a9d2e8", winter), dark ? "#0d184055" : "#0b5c8a38", dark ? "#6f88bd" : "#e6f5fc");
  });
  layer(.35, 2, () => {
    place(pass, .42, 1300, () => mountains(summit, dark ? "#6a82b8" : "#d3e8f4", dark ? "#22336690" : "#4f93bd66", dark ? "#dfe9fb" : "#ffffff"));
    // The tunnel hides the ski country behind it until the train is almost there.
    place(breck, .5, 1300, () => {
      c.globalAlpha = smooth(cam, 12700, 13500);
      c.scale(.88, .88);
      mountains(resort, dark ? "#7f97c9" : "#e9f4fb", dark ? "#27396e90" : "#5c9cc466", dark ? "#dfe9fb" : "#ffffff");
      for (const { x, size, kind } of forest) {
        const band = Math.floor(kind * 3);
        if (Math.abs(x + band * 40) % 210 < 118) mark.grow(c, "pine", x, -14 - band * 24 - size * 12, -.65 + size * .16, .35, 0, false, dark);
      }
      mark.skiHill(c, time, dark);
    });
    for (const [x, y, size, colors] of [[4420, -330, 1, ["#e4572e", "#f2b632"]], [9150, -352, .8, ["#0f8fc9", "#ffd66b"]], [9960, -340, 1.15, ["#e4572e", "#ffd66b", "#2cb58a"]], [10350, -372, .7, ["#8a5bc0", "#f7a6c0"]]] as const) {
      const sx = anchor + (x - cam) * .42;
      if (sx > -60 && sx < width + 60) mark.balloon(c, sx, Math.max(y, floor - track + 20 + size * 72) + Math.sin(time * .5 + x) * 9, size, [...colors], dark);
    }
  });
  layer(.4, 3, () => {
    c.translate(anchor - cam * .32, 4);
    c.fillStyle = mix(dark ? "#1a3a5c" : "#1d8c98", dark ? "#5870a6" : "#d3e8f3", winter);
    c.fill(hills.body);
  });
  layer(.6, 4, () => {
    for (const [stop, shift] of [[union, 0], [capitol, 1]] as const) {
      place(stop, .55, 900, () => city.forEach(([kind, x, w, h], i) => {
        const tall = shift ? h * .74 : h, wall = i % 2 ? (dark ? "#2a4275" : "#2a86bd") : (dark ? "#22376a" : "#1f74ab");
        mark.tower(c, shift ? x * 1.12 : x, w, tall, shift && kind ? "" : kind, wall, dark ? "#1b2c58" : "#176396", dark, i * 13 + shift);
      }));
    }
    place(laptop - 300, .7, 500, () => [[-190, 150], [-60, 184], [90, 164], [220, 132]].forEach(([x, h]) => mark.turbine(c, x, h, time, dark ? "#a9b9d6" : "#ffffff")));
    // On a good morning the pass is above the clouds.
    place(pass, .7, 1200, () => {
      for (let i = 0; i < 26; i++) {
        const x = ((i * 137 + time * 7) % 1700) - 850;
        c.globalAlpha = .55 * clamp((850 - Math.abs(x)) / 200);
        disc(c, dark ? "#8ea3d3" : "#ffffff", x, -18 - (i * 53) % 52, 74 + (i * 29) % 46, 20 + (i * 17) % 12);
      }
      c.globalAlpha = 1;
    });
  });
  layer(0, 5, () => {
    // From a branch, the main line runs behind everything on the grass above it.
    c.translate(0, -track);
    for (const fork of forks) {
      const view = on[fork] > .01 && inView(fork);
      if (!view) continue;
      const above = along(main, ...view);
      shape(c, verge, [...above, ...along(surface, ...view).reverse()]);
      lay(11, page, above);
      lay(5, brand, above);
    }
    c.translate(0, track);
    for (const sight of sights) place(sight.x, 1, sight.reach, () => sight.paint(c, scene), present(sight));
    // In front of the hills, so none of them end in a bare slope.
    for (const plant of plants) {
      const { x, size, kind } = plant, sx = anchor + x - cam, shown = present(plant);
      if (sx < -90 || sx > width + 90 || shown < .01) continue;
      const alpine = smooth(x, 6800, 11500), cold = smooth(x, 13500, 15000);
      const golden = x > 11200 && x < 13500 || (x > 4400 && x < 6900 || x > 8600 && x < 11200) && kind > .72;
      mark.grow(c, golden && kind > .3 ? "aspen" : kind < alpine * (cold > .1 ? 1.2 : .7) + .1 ? "pine" : cold > .4 ? "pine" : "tree",
        sx, surface(x) - track + (1 - shown) ** 2 * 200, size, cold, size, x > 2700 && x < 7000 && kind > .55, dark);
    }
  });

  // Below the rails is the page itself. From the main line, there's a branch on the way down to it.
  shape(c, verge, [...rails, ...low.slice().reverse()]);
  shape(c, page, [[-30, 700], ...low, [width + 30, 700]]);

  const wire = dark ? "#9fb3d8" : "#284257";
  const mast = 290;
  for (let i = Math.floor((cam - anchor) / mast) - 1; i * mast < cam + width - anchor; i++) {
    const from = i * mast + 145, sx = anchor + from - cam, y = surface(from), next = surface(from + mast);
    if (from > end + 262 - mast) break;
    if (Math.abs(from - divide) > 380) {
      line(c, wire, 4, [[sx, y], [sx, y - 134]]);
      line(c, wire, 2, [[sx, y - 130], [sx + 26, y - 123]]);
    }
    c.strokeStyle = wire;
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(sx + 26, y - 122);
    c.quadraticCurveTo(sx + 26 + mast / 2, (y + next) / 2 - 118, sx + 26 + mast, next - 122);
    c.stroke();
  }

  layer(0, 5, () => waiting.forEach((stop, i) => place(stop.x, 1, 480, () => {
    mark.riders(c, i + 3, time);
    // About is where he wore the red one.
    if (stop.text) mark.hagen(c, scene, hagenAt, bandanas[stop.x === breck ? 2 : mainLine.indexOf(stop) % 4], hop?.x === stop.x ? hop.t : 9, width - anchor + cam - stop.x);
  }, present(stop))));

  // Every edge goes down before any color, so the tracks join cleanly where they part.
  const others = forks.flatMap(fork => {
    const view = inView(fork);
    if (!view) return [];
    const [from, to] = branches[fork], [left, right] = view, near = 320;
    return [along(lower, left, right), ...on[fork] < .01 ? [] : [[left, Math.min(from + near, right)], [Math.max(to - near, left), right]]
      .flatMap(([a, b]) => a < b ? [along(main, a, b)] : [])];
  });
  for (const other of others) lay(11, page, other);
  lay(15, page, rails);
  for (const other of others) lay(5, brand, other);
  lay(7.5, brand, rails);
  if (built < width) {
    // Transit maps draw track that isn't built yet with dashes.
    c.save();
    c.beginPath(); c.rect(built, 0, width, 700); c.clip();
    c.setLineDash([20, 16]);
    c.lineWidth = 7.5;
    c.strokeStyle = brand;
    c.beginPath();
    rails.forEach(([x, y]) => c.lineTo(x, y));
    c.stroke();
    c.restore();
  }
  for (const stop of waiting) {
    const sx = anchor + stop.x - cam, size = present(stop) * (1 + (lit?.x === stop.x ? lit.t * .4 : 0));
    if (sx < -20 || sx > width + 20 || sx > drawn || size < .01) continue;
    disc(c, page, sx, surface(stop.x), 14 * size);
    disc(c, "#0a94b4", sx, surface(stop.x), 11 * size);
    disc(c, page, sx, surface(stop.x), 6 * size);
  }

  const run = (from: number, length: number, speed: number, delay: number) => {
    const gone = (time * speed + delay) % length, x = from + gone, sx = anchor + x - cam;
    if (sx < -40 || sx > width + 40) return;
    c.globalAlpha = clamp(Math.min(gone, length - gone) / 70);
    mark.runner(c, sx, surface(x) - 4, time + delay);
    c.globalAlpha = 1;
  };
  run(kent + 250, 900, 74, 0);
  // My teammates and I at the Wash Park Invite.
  if (on.writing < .5) for (const [speed, delay] of [[82, 0], [82, 62], [82, 118]]) run(park - 420, 860, speed, delay);

  const late = (1 - smooth(intro, .25, 1)) * (width * .6 + 260);
  const size = 1.22;
  for (const front of [false, true]) {
    const center = train - late + (front ? 98 : -98) * size, sx = anchor + center - cam;
    if (sx < -500 || sx > width + 500) continue;
    const a = surface(center - 66 * size), b = surface(center + 66 * size);
    c.save();
    c.translate(sx, (a + b) / 2 - 3);
    c.rotate(Math.atan2(b - a, 132 * size));
    c.scale(size, size);
    const lead = front === forward;
    if (dark && lead) {
      const nose = front ? 1 : -1, beam = c.createLinearGradient(nose * 96, 0, nose * 380, 0);
      beam.addColorStop(0, "#ffe7b0a0"); beam.addColorStop(1, "#ffe7b000");
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(nose * 96, -30); c.lineTo(nose * 380, -78); c.lineTo(nose * 380, 4); c.lineTo(nose * 96, -22);
      c.fill();
    }
    c.save();
    if (!front) c.scale(-1, 1);
    car(c, front, dark, (train / 6.5) * (front ? 1 : -1), doors);
    c.restore();
    disc(c, lead ? "#fff2c4" : "#e8412d", (front ? 1 : -1) * 94, -26, 3.4);
    if (!front) {
      box(c, "#2a343f", 93, -64, 10, 48, 2);
      line(c, "#25313c", 2.4, [[40, -72], [58, -86], [42, -99], [28, -99], [56, -99]]);
    }
    c.restore();
  }

  if (winter > .02) {
    c.fillStyle = "#ffffff";
    for (const [fx, fy, speed] of flakes) {
      const y = (fy * (505 + head) + time * 34 * speed) % (505 + head) - head, x = (fx * width + Math.sin(time * speed + fy * 9) * 16 - cam * .3 * speed) % width;
      c.globalAlpha = winter * .85 * smooth(505 - y, 0, 60);
      c.beginPath();
      c.arc(x < 0 ? x + width : x, y, 1.1 + speed, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
}
