import {
  type State,
  type C,
  cos,
  sin,
  rand,
  TAU,
  PI,
  dot,
  line,
} from "./drawing";
import { oval, shape, grain, grad, type Pt } from "./paper";
// An articulated spine carries the koi's tail wave. Fins and markings
// share the same moving local normals, including when the fish turns.
export function koi(
  g: C,
  s: State,
  x: number,
  y: number,
  a: number,
  size: number,
  seed: number,
) {
  const { p, t } = s;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(size, size);
  const spine = (v: number) =>
    0.18 * v * v * sin(v * 0.022 - 4 * t + seed) * 0.007;
  const at = (v: number, h: number): Pt => [v - 64, spine(v) + h];
  const w = (v: number) =>
    Math.max(1, 32 * Math.sin(((v + 5) / 145) * PI) ** 0.58 * (1 - 0.006 * v));
  for (const d of [-1, 1]) {
    const k = sin(t * 5 + seed) * 6;
    for (const [u, l] of [
      [39, 53],
      [79, 30],
      [123, 44],
    ]) {
      const b = u === 123 ? 3 : u === 79 ? 10 : 15;
      const q = at(u, b * d);
      g.beginPath();
      g.moveTo(...q);
      g.quadraticCurveTo(
        ...at(u + 8, (l + k + 9) * d),
        ...at(u + l, (l + k) * d),
      );
      g.quadraticCurveTo(...at(u + 27, l * 0.42 * d), ...at(u + 17, 6 * d));
      g.closePath();
      g.fillStyle = "#fffaf4ba";
      g.strokeStyle = p.a + "87";
      g.lineWidth = 1;
      g.fill();
      g.stroke();
      for (let j = 0; j < 9; j++) {
        g.beginPath();
        g.moveTo(...q);
        g.quadraticCurveTo(
          ...at(u + 19, (l * 0.41 + j) * d),
          ...at(u + l * 0.69 + j, (l + k - j) * d),
        );
        g.strokeStyle = p.a + "5b";
        g.stroke();
      }
    }
  }
  g.save();
  g.beginPath();
  for (let i = 0; i < 132; i++) g.lineTo(...at(i, -w(i)));
  for (let i = 131; i >= 0; i--) g.lineTo(...at(i, w(i)));
  g.closePath();
  g.fillStyle = grad(g, -25, 26, "#e39662", "#fffcec", "#f8e9c5");
  g.fill();
  g.clip();
  for (let i = 0; i < 11; i++) {
    const b = rand(i + seed) * 117;
    dot(
      g,
      b - 64,
      spine(b) + rand(i - 6) * 28 - 14,
      6 + rand(i - 24) * 11,
      i % 5 ? p.b : p.fg,
    );
  }
  dot(g, -48, 0, 12, p.a);
  for (let i = 0; i < 36; i++)
    for (let j = -3; j <= 3; j++) {
      const v = i * 3.1 + 13 + (j % 2) * 1.6;
      g.beginPath();
      g.arc(...at(v, j * 5), 3, -1.25, 1.25);
      g.strokeStyle = "#fff9cf96";
      g.lineWidth = 0.68;
      g.stroke();
    }
  g.restore();
  for (const d of [-1, 1]) {
    dot(g, -50, d * 13, 3.2, p.fg);
    dot(g, -51, d * 13, 1.3, p.bg);
  }
  g.restore();
}
export function pond(g: C, s: State) {
  const { p, t, progress } = s;
  for (let k = 0; k < 15; k++) {
    const a = rand(k) * TAU,
      x = cos(a) * (350 + rand(k + 8) * 395),
      y = sin(a) * 281,
      u = (t * 0.33 + rand(k)) % 1;
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      g.ellipse(x, y, 22 + 93 * u + j * 11, 22 + 93 * u + j * 11, 0, 0, TAU);
      g.strokeStyle = j % 2 ? "#ffffffad" : "#458a843e";
      g.globalAlpha = 1 - u;
      g.lineWidth = 1.34;
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const a = t * (0.23 + 0.019 * i) + (i * TAU) / 5,
      rx = 412 + rand(i + 8) * 135,
      ry = 257 + rand(i + 42) * 61;
    const x = rx * cos(a),
      y = (ry - 18) * sin(a) - 26;
    koi(
      g,
      s,
      x,
      y,
      Math.atan2(-ry * cos(a), rx * sin(a)),
      0.63 + rand(i + 9) * 0.69,
      i + 4,
    );
  }
}
export function pad(
  g: C,
  x: number,
  y: number,
  r: number,
  a: number,
  n: number,
) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const paint = g.createRadialGradient(0, 0, 0, 0, 0, r);
  paint.addColorStop(0, "#dae4ac");
  paint.addColorStop(0.3, n % 2 ? "#8aaf88" : "#71bbaa");
  paint.addColorStop(1, n % 2 ? "#395f56" : "#206560");
  g.beginPath();
  g.moveTo(0, 0);
  for (let i = 0; i <= 124; i++) {
    const phi = (i * 6.103) / 124,
      l =
        r *
        (1 + 0.05 * sin(phi * 4 + n) + 0.02 * sin(phi * 11) + rand(i) * 0.026);
    g.lineTo(l * cos(phi), l * sin(phi));
  }
  g.closePath();
  g.fillStyle = paint;
  g.fill();
  g.clip();
  for (let i = 0; i < 32; i++) {
    const phi = (TAU * i) / 32;
    line(g, 0, 0, r * cos(phi), r * sin(phi), "#fff8c284", 0.8);
    for (let j = 0; j < 8; j++) {
      const v = 0.31 + j * 0.09;
      line(
        g,
        v * r * cos(phi),
        v * r * sin(phi),
        (v + 0.1) * r * cos(phi + 0.083),
        (v + 0.1) * r * sin(phi + 0.083),
        "#fffad157",
        0.55,
      );
    }
  }
  for (let k = 0; k < 7; k++) {
    const dx = r * (rand(k + 31) - 0.5),
      dy = r * (rand(k + 51) - 0.5),
      rad = 1 + rand(k) * 5;
    dot(g, dx, dy, rad, "#2145396c");
    dot(g, dx - 1, dy - 1, rad * 0.59, "#eaffffde");
  }
  g.restore();
}
