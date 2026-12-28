import { spec } from "./data";
import type { Voice, Pair } from "./audio_synth";
let edits = 0;
export function flip(i: number) {
  edits ^= 1 << i;
}
export function resetPattern() {
  edits = 0;
}
export function hit(i: number, k: number) {
  return (i * k) % 16 < k !== Boolean((edits >> i) & 1);
}
export function pattern(k: number) {
  return Array.from({ length: 16 }, (_, i) => hit(i, k));
}
export function arrange(n: Voice, k: number) {
  const tune = [
    [
      [0.26, 69, 0.24],
      [0.51, 74, 1.71],
      [2.55, 76, 0.4],
      [3, 78, 1.12],
    ],
    [
      [0, 76, 1.64],
      [1.63, 74, 0.38],
      [2.03, 69, 1.84],
    ],
    [
      [0.06, 71, 0.69],
      [0.76, 74, 0.74],
      [1.53, 76, 0.47],
      [2, 78, 1.12],
      [3.22, 81, 0.87],
    ],
    [
      [0, 79, 1.31],
      [1.52, 78, 0.48],
      [2, 76, 0.46],
      [2.56, 74, 1.32],
    ],
    [
      [0.02, 69, 0.24],
      [0.29, 74, 0.72],
      [1, 76, 0.27],
      [1.29, 78, 1.09],
      [2.5, 81, 1.09],
      [3.57, 83, 0.56],
    ],
    [
      [0, 81, 1.18],
      [1.25, 78, 0.7],
      [2, 76, 1.33],
      [3.42, 74, 0.52],
    ],
    [
      [0, 69, 0.96],
      [1.04, 71, 0.57],
      [1.65, 69, 0.31],
      [2, 64, 1.03],
      [3.08, 66, 0.68],
    ],
    [[0.04, 62, 3.23]],
  ];
  spec.roots.forEach((root, bar) => {
    const b = bar * 4;
    for (let i = 0; i < 16; i++)
      if (hit(i, k)) {
        const pitch = spec.motif[(i + bar * 2) % 16];
        n(
          2,
          "bell",
          b + i * 0.25,
          pitch,
          0.217,
          i % 4 ? 0.043 : 0.071,
          0.49 * Math.cos(i * 1.47),
          0.055,
        );
      }
    for (const [at, key, d] of tune[bar])
      n(3, "flute", b + at, key, d + 0.1, d < 0.5 ? 0.063 : 0.114, 0.17, 0.122);
    const tones = [
      [0, 7, 12, 16],
      [0, 7, 12, 17],
      [0, 7, 12, 15],
      [0, 7, 12, 16],
    ][bar % 4];
    for (let i = 0; i < (bar === 7 ? 4 : 8); i++) {
      const v = [0, 1, 2, 3, 1, 2, 3, 2][i];
      n(
        1,
        "zither",
        b + i * (bar === 7 ? 0.141 : 0.5) + 0.018 * Math.sin(i) ** 2,
        root + tones[v],
        2.87,
        i === 0 ? 0.176 : i % 2 ? 0.069 : 0.093,
        -0.41 + 0.12 * v,
        0.24,
      );
    }
    if (bar === 3 || bar === 6)
      [64, 66, 69, 71, 74].forEach((key, i) =>
        n(
          1,
          "zither",
          b + 3.41 + 0.097 * i,
          key,
          0.87,
          0.063 + i * 0.006,
          -0.54,
        ),
      );
    if (bar !== 1) n(0, "kick", b, 40, 1.13, 0.231);
    if (bar > 1 && bar < 7) {
      n(0, "rim", b + 1.54, 0, 0.45, 0.113, 0.3);
      n(0, "kick", b + 2.5, 43, 0.84, 0.14);
      if (bar % 2) n(0, "rim", b + 3.51, 0, 0.38, 0.079, 0.32);
    }
  });
}
export function processBus(_parts: Pair[], _k: number) {}
