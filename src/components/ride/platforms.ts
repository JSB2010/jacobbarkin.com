// Heights are relative to the rails.
import { airportPlatform } from "./airport";
import { box, disc, glow, line, shape, type Ctx } from "./draw";

export const platformHalfWidth = 325;

// Union Station's white fabric train shed, seen end on. Leave the middle
// open so the clock and the tall windows still show between the two wings.
function canopy(c: Ctx, dark: boolean) {
  const steel = dark ? "#c9d7ee" : "#fffef7", shade = dark ? "#778eb6" : "#acc2cb";
  const arch = (x: number) => -77 - 49 * (1 - ((x - 194) / 126) ** 2);
  c.beginPath();
  c.moveTo(68, -77);
  c.quadraticCurveTo(194, -175, 320, -77);
  c.quadraticCurveTo(194, -133, 68, -77);
  c.fillStyle = dark ? "#99aed2" : "#f3efe4";
  c.fill();
  for (let i = 0; i < 12; i++) {
    const x = 68 + 21 * i;
    line(c, shade, 2, [[x, arch(x)], [x + 5, arch(x) + 12], [x + 21, arch(x + 21)]]);
  }
  for (const y of [-77, -65]) {
    c.beginPath();
    c.moveTo(68, y);
    c.quadraticCurveTo(194, y - 98, 320, y);
    c.strokeStyle = steel;
    c.lineWidth = 5;
    c.stroke();
  }
  for (const x of [106, 282]) {
    line(c, shade, 7, [[x, -16], [x, arch(x) + 10]]);
    for (const dx of [-28, 28]) line(c, steel, 5, [[x, -18], [x + dx, arch(x + dx) + 11]]);
  }
}

// Burgundy steel, suspended roof and patterned windscreen like the
// Southeast Corridor platforms at University of Denver.
function shelter(c: Ctx, dark: boolean) {
  const red = dark ? "#b14b60" : "#a52b42", deep = dark ? "#632e47" : "#692337";
  box(c, dark ? "#395579e6" : "#85caddd9", -263, -86, 153, 67);
  for (const x of [-258, -208, -158]) {
    shape(c, "#ffffff42", [[x, -49], [x + 28, -84], [x + 42, -84], [x, -31]]);
    box(c, deep, x - 3, -85, 4, 65);
  }
  for (const y of [-57, -52]) line(c, red, 2, [[-263, y], [-110, y]]);
  for (const x of [-260, -112]) {
    line(c, deep, 2, [[x - 26, -94], [x, -128], [x + 26, -94]]);
    box(c, red, x - 4, -131, 8, 112, 2);
    box(c, deep, x - 7, -29, 14, 11);
  }
  box(c, deep, -289, -94, 206, 11, 3);
  box(c, red, -294, -99, 216, 8, 3);
  line(c, "#ffdf98", 3, [[-243, -83], [-129, -83]]);
  if (dark) glow(c, "#ffcc7560", -186, -77, 75);
}

export function platform(c: Ctx, dark: boolean, station: "airport" | "union" | "capitol") {
  if (station === "airport") airportPlatform(c, dark);
  else cityPlatform(c, dark, station === "union");
  platformEdge(c, dark);
}

function cityPlatform(c: Ctx, dark: boolean, union: boolean) {
  const steel = dark ? "#93a8c4" : "#394e60", trim = union ? steel : dark ? "#b14b60" : "#a52b42";
  if (union) {
    canopy(c, dark);
    c.save();
    c.scale(-1, 1);
    canopy(c, dark);
    c.restore();
  } else shelter(c, dark);

  for (const side of [-1, 1]) {
    const x = side * 186;
    if (union || side < 0) {
      for (const dx of [-30, 30]) box(c, steel, x + dx - 3, -35, 6, 18);
      for (const y of [-48, -41, -33]) box(c, trim, x - 40, y, 80, 5, 2);
    }
    // Twin lamps and the tension rods that hold them up.
    if (!union && side < 0) continue; // The shelter has its own light.
    const post = side * 244;
    box(c, trim, post - 2.5, -136, 5, 119);
    line(c, trim, 1.6, [[post - 20, -120], [post, -134], [post + 20, -120]]);
    box(c, trim, post - 24, -121, 48, 5, 2);
    for (const dx of [-15, 15]) {
      box(c, "#fff1c3", post + dx - 8, -116, 16, 3);
      if (dark) glow(c, "#ffce7180", post + dx, -113, 30);
    }
  }
}

function platformEdge(c: Ctx, dark: boolean) {
  // Concrete slabs and a continuous yellow tactile strip along the edge.
  const half = platformHalfWidth;
  box(c, dark ? "#5e7091" : "#95a5ae", -half, -21, half * 2, 18, 2);
  box(c, dark ? "#96a8c4" : "#e3e6e6", -half, -21, half * 2, 7);
  for (let x = -300; x <= 300; x += 50) box(c, "#36425566", x, -21, 1.5, 14);
  line(c, "#ffbf23", 6, [[-half, -12], [half, -12]]);
  c.setLineDash([2, 5]);
  line(c, "#fff08c", 2, [[-half, -12], [half, -12]]);
  c.setLineDash([]);
}

export function overhead(c: Ctx, dark: boolean, start: number, end: number, commuter = false) {
  const wire = dark ? "#9fb3d8" : "#284257";
  const edge = platformHalfWidth - 22;
  // Keep poles outside the train shed and clear of the Capitol flag.
  const first = start + edge, last = end - (commuter ? edge : 344), span = (last - first) / (commuter ? 4 : 3);
  const posts = commuter
    ? [start - edge, first, first + span, first + 2 * span, last - span, last]
    : [start - edge, first, first + span, last - span, last, end + edge];
  // The pantograph reaches 147 units above the wheels, four above the route line.
  line(c, wire, 1.6, [[posts[0], -151], [posts[posts.length - 1], -151]]);
  posts.forEach((x, i) => {
    if (commuter && x === last) return; // The existing Union Station mast.
    const terminal = i === 0 || i === posts.length - 1, dir = i === 0 ? 1 : -1;
    box(c, wire, x - 2.5, -169, 5, 168);
    line(c, wire, 2, [[x, -166], [x + dir * 31, -151]]);
    // Between the platforms a sagging messenger supports the level contact wire.
    if (x >= first && x < last) {
      c.beginPath();
      c.moveTo(x, -166);
      c.quadraticCurveTo(x + span / 2, -146, x + span, -166);
      c.lineWidth = 1.2;
      c.stroke();
      for (const t of [.25, .5, .75]) line(c, wire, 1, [[x + span * t, -166 + 40 * t * (1 - t)], [x + span * t, -151]]);
    }
    if (terminal) {
      for (let j = 1; j <= 3; j++) box(c, wire, x + dir * j * 5 - 1, -155, 2, 8);
      line(c, wire, 2, [[x, -163], [x - dir * 20, -20]]);
      disc(c, wire, x, -151, 4);
    }
  });
}
