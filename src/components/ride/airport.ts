import { box, disc, glow, line, rise, shape, turned, type Ctx, type Point } from "./draw";
import type { Scene } from "./landmarks";

// The Westin's glass wings curve down over the station plaza.
function hotel(c: Ctx, dark: boolean) {
  const frame = dark ? "#526d94" : "#164562";
  const wings = new Path2D();
  wings.moveTo(-347, -199);
  wings.quadraticCurveTo(-302, -210, -273, -202);
  wings.bezierCurveTo(-240, -196, -243, -161, -218, -165);
  wings.bezierCurveTo(-197, -168, -196, -204, -166, -205);
  wings.lineTo(-102, -199);
  wings.lineTo(-129, -67);
  wings.lineTo(-323, -67);
  wings.closePath();
  c.save();
  c.clip(wings);
  box(c, dark ? "#183961" : "#317999", -350, -215, 250, 155);
  shape(c, "#a4e5ff42", [[-337, -210], [-279, -210], [-209, -65], [-270, -65]]);
  for (let x = -334; x < -108; x += 15) box(c, frame, x, -210, 1.5, 145);
  for (let i = 0; i < 12; i++) {
    const y = -200 + i * 12;
    box(c, frame, -348, y, 248, 2);
    if (dark) for (let j = 0; j < 5; j++) box(c, "#f7c775", -332 + ((i * 7 + j * 11) % 15) * 15, y + 3, 11, 7);
  }
  c.restore();
  c.strokeStyle = frame;
  c.lineWidth = 3;
  c.stroke(wings);
}

// Two staggered ranks of fabric peaks on Jeppesen Terminal. The tips
// are steel rings, with seams radiating down the tensioned panels.
function roof(c: Ctx, dark: boolean, back: boolean) {
  const white = back ? (dark ? "#7f97c7" : "#cedfeb") : (dark ? "#d3def6" : "#ffffff");
  const shadow = back ? (dark ? "#657caa" : "#a0c4d9") : (dark ? "#92a9d2" : "#dcecf6");
  for (let i = 0; i < (back ? 6 : 7); i++) {
    const x = (back ? -111 : -149) + i * 76, y = (back ? -251 : -225) + Math.abs(i - 3) * 5;
    const hem = -134;
    c.beginPath();
    c.moveTo(x - 57, hem);
    c.quadraticCurveTo(x - 19, hem - 17, x - 5, y);
    c.lineTo(x + 5, y);
    c.quadraticCurveTo(x + 20, hem - 13, x + 56, hem);
    c.fillStyle = white;
    c.fill();
    c.beginPath();
    c.moveTo(x + 4, y);
    c.quadraticCurveTo(x + 20, hem - 13, x + 56, hem);
    c.lineTo(x + 11, hem);
    c.fillStyle = shadow;
    c.fill();
    line(c, shadow, 1.6, [[x - 3, y], [x - 22, hem]]);
    box(c, "#65788e", x - 6, y - 2, 12, 4, 2);
    box(c, "#65788e", x - 1, y - 12, 2, 10);
  }
}

// Luis Jiménez's Blue Mustang has reared up beside the airport road since 2008. Its eyes glow.
function mustang(c: Ctx, dark: boolean, time: number) {
  const blue = dark ? "#2458b8" : "#1f66d6", deep = dark ? "#183d86" : "#1748a0", sun = dark ? "#4a80dc" : "#5b9bf5", black = dark ? "#0b1330" : "#13213f";
  c.lineCap = c.lineJoin = "round";
  // The far legs, then the tail.
  line(c, deep, 9, [[2, -40], [16, -24]]); line(c, deep, 6.4, [[16, -24], [9, -3]]); shape(c, black, [[4, 0], [6, -6], [13, -6], [14, 0]]);
  line(c, deep, 7.4, [[-24, -78], [-46, -84]]); line(c, deep, 5.6, [[-46, -84], [-44, -66]]); shape(c, black, [[-49, -60], [-47, -67], [-40, -66], [-41, -59]]);
  const swish = Math.sin(time * 1.4) * 2;
  c.beginPath(); c.moveTo(11, -58); c.bezierCurveTo(26, -68, 38, -58 + swish, 33, -46); c.bezierCurveTo(40, -42 + swish, 30, -34, 32, -26 + swish); c.bezierCurveTo(24, -30, 22, -20, 18, -24); c.bezierCurveTo(20, -36, 20, -46, 11, -50); c.fillStyle = black; c.fill();
  // Hindquarters, barrel, chest and neck in one sweep.
  c.beginPath();
  c.moveTo(-21, -134); c.bezierCurveTo(-8, -132, -2, -118, -5, -104); c.bezierCurveTo(-6, -94, -4, -86, 4, -74); c.bezierCurveTo(14, -64, 21, -52, 15, -38);
  c.bezierCurveTo(12, -30, 6, -26, 1, -24); c.bezierCurveTo(-8, -26, -12, -34, -13, -42); c.bezierCurveTo(-20, -54, -33, -64, -34, -80); c.bezierCurveTo(-34, -90, -28, -96, -25, -103);
  c.bezierCurveTo(-28, -108, -34, -106, -40, -104); c.bezierCurveTo(-46, -105, -46, -111, -42, -114); c.bezierCurveTo(-38, -120, -34, -130, -21, -134);
  c.fillStyle = blue; c.fill();
  c.beginPath(); c.moveTo(-13, -42); c.bezierCurveTo(-20, -54, -33, -64, -34, -80); c.bezierCurveTo(-24, -70, -12, -58, 0, -48); c.bezierCurveTo(-4, -44, -8, -42, -13, -42); c.fillStyle = deep; c.fill();
  // Near hind leg.
  line(c, blue, 12, [[4, -40], [-4, -27]]); line(c, blue, 7, [[-4, -27], [5, -20]]); line(c, blue, 6.4, [[5, -20], [-5, -4]]); shape(c, black, [[-12, 0], [-9, -6], [-1, -6], [0, 0]]);
  // Near foreleg, striking out.
  line(c, blue, 9, [[-26, -84], [-48, -96]]); line(c, blue, 6.4, [[-48, -96], [-55, -78]]); shape(c, black, [[-61, -73], [-58, -80], [-51, -78], [-52, -71]]);
  // Light along its shoulder, neck and haunch.
  for (const [x, y, w, h, a] of [[-19, -86, 10, 4.4, .9], [7, -52, 9, 4.4, 1.1], [-14, -116, 9, 3, 1.5], [-31, -117, 7, 2.6, -.9]]) turned(c, x, y, a, () => disc(c, sun, 0, 0, w, h));
  // A mane like a row of flames.
  for (let i = 0; i < 9; i++) { const t = i / 8, x = -22 + 18 * Math.sin(t * 1.9), y = -134 + t * 44; shape(c, black, [[x - 3, y - 4], [x + 12 + i % 2 * 5, y - 6 + Math.sin(time * 2 + i) * 1.4], [x + 1, y + 6]] as Point[]); }
  for (const x of [-25, -20]) shape(c, x < -22 ? blue : deep, [[x - 3, -131], [x + 1, -143], [x + 4, -131]]);
  disc(c, black, -42, -110, 1.3);
  glow(c, "#ff3b2ee0", -31, -121, dark ? 20 : 11); disc(c, "#ff4a35", -31, -121, 2.3); disc(c, "#ffd2a8", -31, -121, .9);
}

export function terminal(c: Ctx, { time, dark, anchor }: Scene) {
  const steel = dark ? "#8196b9" : "#a2b8c6", glass = dark ? "#ffcb74" : "#366587";
  rise(c, dark ? "#455879" : "#b5cbd3", 450, 74);
  c.save();
  const size = Math.min(1, anchor / 446);
  c.scale(size, 1);
  // Air traffic control, above the glass hotel. A slow beacon on top.
  shape(c, steel, [[-413, -68], [-405, -217], [-384, -217], [-376, -68]]);
  box(c, "#5b7692", -397, -220, 8, 152);
  box(c, steel, -397, -271, 4, 44);
  box(c, steel, -418, -218, 46, 10, 2);
  shape(c, dark ? "#ffdc96" : "#193b59", [[-426, -242], [-364, -242], [-373, -218], [-417, -218]]);
  for (const x of [-413, -395, -377]) line(c, steel, 2, [[x, -243], [x, -218]]);
  box(c, steel, -429, -246, 68, 6, 2);
  disc(c, "#ff7251", -395, -269, 3);
  if (dark) glow(c, "#ff773f99", -395, -269, 14 + Math.sin(time * 2) * 5);
  hotel(c, dark);
  box(c, glass, -188, -146, 538, 79);
  for (let x = -180; x < 350; x += 19) box(c, steel, x, -138, 3, 70);
  box(c, steel, -188, -111, 538, 5);
  roof(c, dark, true);
  roof(c, dark, false);
  box(c, dark ? "#889ec3" : "#e3ecf1", -201, -136, 565, 6);
  for (let x = -185; x < 350; x += 76) line(c, steel, 5, [[x - 19, -133], [x, -82], [x + 19, -133]]);
  // A baggage tug on the elevated road behind the A Line.
  box(c, dark ? "#344967" : "#667b8c", -447, -75, 894, 14, 3);
  c.save();
  c.beginPath(); c.rect(-444, -114, 888, 40); c.clip();
  c.translate((time * 47) % 1060 - 475, -80);
  line(c, "#26344e", 3, [[-105, -3], [0, -3]]);
  for (const x of [-96, -55, -14]) {
    box(c, "#f7b636", x - 16, -10, 33, 9, 2);
    if (x === -14) {
      box(c, "#ffffff", x, -24, 14, 16, 2);
      box(c, "#28455c", x + 3, -21, 10, 8);
    } else {
      box(c, "#dc5946", x - 13, -21, 13, 11, 2);
      box(c, "#254785", x + 1, -26, 12, 16, 2);
    }
    for (const dx of [-10, 10]) disc(c, "#172530", x + dx, 1, 4);
  }
  c.restore();
  c.restore();
  c.save();
  c.translate(Math.min(412, anchor - 46), -70);
  c.scale(1.12, 1.12);
  disc(c, dark ? "#54688c" : "#9db7bd", 0, 1, 34, 6);
  mustang(c, dark, time);
  c.restore();
}

// Arched glass over the platform, with the steel ribs exposed underneath.
export function airportPlatform(c: Ctx, dark: boolean) {
  const steel = dark ? "#a8bcdc" : "#f7fbff", rib = dark ? "#607592" : "#506d80";
  for (const side of [-1, 1]) {
    const x = side * 185;
    line(c, rib, 7, [[x, -16], [x, -89]]);
    line(c, steel, 4, [[x - 50, -94], [x, -48], [x + 50, -94]]);
    c.beginPath();
    c.moveTo(x - 112, -69);
    c.quadraticCurveTo(x, -163, x + 112, -69);
    c.quadraticCurveTo(x, -131, x - 112, -69);
    c.fillStyle = dark ? "#7facc8" : "#9ad8e8";
    c.fill();
    c.strokeStyle = steel;
    c.lineWidth = 4;
    c.stroke();
    for (let i = -4; i <= 4; i++) {
      const t = i / 5;
      line(c, rib, 2, [[x + 112 * t, -116 + 47 * t * t], [x + 112 * t, -100 + 31 * t * t]]);
    }
    box(c, "#ffefb6", x - 23, -96, 46, 4, 2);
    if (dark) glow(c, "#ffce7180", x, -96, 60);
    for (const dx of [-63, 63]) box(c, rib, x + dx - 18, -36, 36, 17, 3);
  }
}
