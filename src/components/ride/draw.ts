// Small drawing tools for the scenery. Heights are measured up from the track.

export type Ctx = CanvasRenderingContext2D;
export type Point = [number, number];

export const clamp = (n: number, low = 0, high = 1) => Math.min(Math.max(n, low), high);
export const smooth = (n: number, from: number, to: number) => {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export function mix(a: string, b: string, t: number) {
  const part = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map(i => Math.round(part(a, i) + (part(b, i) - part(a, i)) * t)).join(" ")})`;
}

// The same landscape every visit.
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ridges use the geometry of the transit lines: one constant slope, round corners.
export function range(peaks: Point[], slope: number, radius: number) {
  const points: Point[] = [[peaks[0][0] - peaks[0][1] / slope, 0]];
  peaks.forEach(([x, h], i) => {
    points.push([x, -h]);
    const next = peaks[i + 1];
    if (!next) return points.push([x + h / slope, 0]);
    const vx = (x + next[0] + (h - next[1]) / slope) / 2;
    points.push([vx, -Math.max(h - (vx - x) * slope, 0)]);
  });
  const body = new Path2D(), snow = new Path2D(), shade = new Path2D();
  body.moveTo(points[0][0], 200);
  points.forEach(([x, y], i) => {
    const next = points[i + 1];
    if (next) body.arcTo(x, y, next[0], next[1], radius);
    else body.lineTo(x, y);
  });
  body.lineTo(points[points.length - 1][0], 200);
  body.closePath();
  for (const [x, h] of peaks) {
    const d = h * .4, half = d / slope;
    snow.moveTo(x - half - 12, -h + d);
    for (let i = 1; i <= 6; i++) snow.lineTo(x - half + half * i / 3, -h + d + (i % 2 ? -d * .34 : d * .12));
    snow.lineTo(x + half + 12, -h + d);
    snow.lineTo(x, -h - 30);
    shade.moveTo(x, -h - 10);
    shade.lineTo(x - h * .1, -h * .72);
    shade.lineTo(x + h * .1, -h * .45);
    shade.lineTo(x - h * .06, 0);
    shade.lineTo(x + h / slope + 30, 0);
  }
  return { body, snow, shade };
}

export function peaks(seed: number, from: number, to: number, gap: Point, height: Point) {
  const next = random(seed), result: Point[] = [];
  for (let x = from; x < to; x += gap[0] + next() * gap[1]) result.push([x, height[0] + next() * height[1]]);
  return result;
}

export function box(c: Ctx, color: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) {
  c.fillStyle = color;
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  c.fill();
}
export function disc(c: Ctx, color: string, x: number, y: number, rx: number, ry = rx) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
export function ring(c: Ctx, color: string, width: number, x: number, y: number, r: number, from = 0, to = Math.PI * 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, from, to);
  c.stroke();
}
export function shape(c: Ctx, color: string | CanvasGradient, points: Point[]) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
export function line(c: Ctx, color: string, width: number, points: Point[]) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
}
export function glow(c: Ctx, color: string, x: number, y: number, r: number) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = light;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function words(c: Ctx, color: string, font: string, size: number, text: string, x: number, y: number, align: CanvasTextAlign = "center") {
  c.fillStyle = color;
  c.font = `800 ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(text, x, y);
}
export function turned(c: Ctx, x: number, y: number, angle: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  paint();
  c.restore();
}
// Lift a landmark above the roof of the train.
export function rise(c: Ctx, color: string, half: number, height: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-half - 170, 60);
  c.arcTo(-half - 40, -height, 0, -height, 70);
  c.arcTo(half + 40, -height, half + 170, 60, 70);
  c.lineTo(half + 170, 60);
  c.fill();
}
// Steam and chimney smoke.
export function smoke(c: Ctx, color: string, x: number, y: number, time: number) {
  for (let i = 0; i < 5; i++) {
    const t = (time * .22 + i / 5) % 1;
    c.globalAlpha = (1 - t) * .55;
    disc(c, color, x + Math.sin(t * 5 + i) * 7 + t * 26, y - t * 62, 4 + t * 12);
  }
  c.globalAlpha = 1;
}

export function pine(c: Ctx, x: number, y: number, h: number, color: string, snow: number) {
  for (const [top, bottom, half] of [[1, .55, .19], [.74, .3, .26], [.5, .06, .33]]) {
    shape(c, color, [[x, y - h * top], [x + h * half, y - h * bottom], [x - h * half, y - h * bottom]]);
    if (snow < .1) continue;
    const reach = (top - bottom) * .62, side = half * .62;
    shape(c, `rgb(247 252 255 / ${snow * .92})`, [[x, y - h * top], [x + h * side, y - h * (top - reach)], [x + h * side * .45, y - h * (top - reach * .72)],
      [x, y - h * (top - reach * 1.08)], [x - h * side * .5, y - h * (top - reach * .74)], [x - h * side, y - h * (top - reach)]]);
  }
}
export function tree(c: Ctx, x: number, y: number, h: number, color: string, trunk: string) {
  box(c, trunk, x - 2, y - h * .5, 4, h * .5);
  disc(c, color, x, y - h * .68, h * .3);
  disc(c, color, x - h * .19, y - h * .5, h * .21);
  disc(c, color, x + h * .2, y - h * .52, h * .22);
}
// Aspens grow in stands of thin white trunks.
export function aspen(c: Ctx, x: number, y: number, h: number, color: string, trunk: string) {
  for (const [dx, tall] of [[-h * .13, .86], [h * .12, 1]]) {
    box(c, trunk, x + dx - 1.6, y - h * tall * .7, 3.2, h * tall * .7);
    disc(c, color, x + dx, y - h * tall * .7, h * .13, h * .29);
  }
}

export function person(c: Ctx, x: number, y: number, shirt: string, hair: string, time = 0, waving = false) {
  const skin = "#e9b795";
  c.lineCap = "round";
  line(c, "#27364a", 4.6, [[x - 3, y - 20], [x - 3.6, y - 2]]);
  line(c, "#27364a", 4.6, [[x + 3, y - 20], [x + 3.6, y - 2]]);
  line(c, shirt, 4, [[x - 6, y - 36], [x - 8.5, y - 22]]);
  if (waving) line(c, shirt, 4, [[x + 6, y - 36], [x + 12, y - 44], [x + 12 + Math.sin(time * 7) * 5, y - 56]]);
  else line(c, shirt, 4, [[x + 6, y - 36], [x + 8.5, y - 22]]);
  c.lineCap = "butt";
  box(c, shirt, x - 7, y - 41, 14, 23, 5);
  disc(c, skin, x, y - 48, 6);
  c.fillStyle = hair;
  c.beginPath();
  c.arc(x, y - 49.5, 6.6, Math.PI, 0);
  c.fill();
}
