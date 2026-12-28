import { radiance } from "./light";
import {
  type C,
  type State,
  sin,
  cos,
  exp,
  PI,
  TAU,
  rand,
  dot,
  glow,
  abs,
  floor,
} from "./drawing";
import { pattern, hit } from "./score";
import { grain, fractal } from "./paper";
import { drawBackdrop, applyBackdropFinish } from "./backdrop";
import { drawWaterDisplacement } from "./water";
import {
  drawCloudOcclusion,
  drawFoliageWindSway,
  getPainterlyWash,
} from "./atmosphere";

export const readout = (s: State) =>
  pattern(s.value).filter(Boolean).length + "/16";

const petalSprites = new Map<string, HTMLCanvasElement>();

function getWatercolorPetalSprite(
  key: string,
  tintInner: string,
  tintOuter: string,
  seed: number,
) {
  const cached = petalSprites.get(key);
  if (cached) return cached;
  const w = 72;
  const h = 112;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.translate(w / 2, h - 10);

  const nL = 0.14 * fractal(seed * 2.1, 4);
  const nR = 0.14 * fractal(seed * 3.7, 4);
  const r = h - 22;
  const pw = 21;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    -pw * 0.45,
    -r * 0.34,
    -pw * (1.05 + nL),
    -r * 0.72,
    -pw * 0.22,
    -r * 0.96,
  );
  ctx.quadraticCurveTo(0, -r * (1.04 + nL * 0.5), pw * 0.22, -r * 0.96);
  ctx.bezierCurveTo(pw * (1.05 + nR), -r * 0.72, pw * 0.45, -r * 0.34, 0, 0);
  ctx.closePath();

  const grad = ctx.createRadialGradient(
    -4,
    -r * 0.22,
    2,
    0,
    -r * 0.62,
    r * 0.95,
  );
  grad.addColorStop(0, tintInner);
  grad.addColorStop(0.58, tintOuter);
  grad.addColorStop(1, "#fff6f49e");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(162, 82, 108, 0.18)";
  ctx.lineWidth = 0.9;
  for (let v = -2; v <= 2; v++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(v * 5, -r * 0.48, v * 7.5, -r * 0.94);
    ctx.stroke();
  }
  ctx.restore();

  // Break crisp vector outline: feather boundary pixels with organic watercolor edge erosion + stipple grain!
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const origA = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) origA[i] = d[i * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const a0 = origA[idx];
      if (a0 === 0) continue;
      // Check minimum distance to transparent neighbor -> soften edge 2-3px organically!
      const nearEmpty =
        origA[idx - 1] === 0 ||
        origA[idx + 1] === 0 ||
        origA[idx - w] === 0 ||
        origA[idx + w] === 0 ||
        origA[idx - 2] === 0 ||
        origA[idx + 2] === 0 ||
        origA[idx - 2 * w] === 0 ||
        origA[idx + 2 * w] === 0;
      const erode = nearEmpty ? 0.38 + 0.36 * rand(y * 97 + x * 31 + seed) : 1;
      const gnoise = (rand(y * 131 + x * 17 + seed * 53) - 0.5) * 0.22;
      const wash = 0.86 + 0.18 * fractal(x * 0.14 + y * 0.08 + seed, 3);
      d[idx * 4 + 3] = Math.max(
        0,
        Math.min(255, Math.round(a0 * erode * (wash + gnoise))),
      );
    }
  }
  ctx.putImageData(img, 0, 0);

  petalSprites.set(key, c);
  return c;
}

function animateCourtyardPond(g: C, s: State) {
  const { p, t, beat, energy, value } = s;

  g.save();
  g.beginPath();
  g.moveTo(-250, -340);
  g.lineTo(490, -340);
  g.lineTo(570, 55);
  g.lineTo(410, 290);
  g.lineTo(140, 355);
  g.lineTo(-340, 340);
  g.lineTo(-470, 95);
  g.lineTo(-415, -135);
  g.closePath();
  g.clip();

  drawWaterDisplacement(g, {
    tag: "bloom-pond",
    yMin: -340,
    yMax: 355,
    t,
    ampX: 2.0 + energy * 1.1,
    ampY: 1.2 + energy * 0.65,
    freqX: 0.095,
    freqY: 0.24,
    speed: 1.8,
    shimmer: 0.2 + energy * 0.17,
    shimmerCenterX: 110,
    shimmerTint: [205, 255, 240],
  });

  // Expanding broken concentric water-caustic arcs around koi school & bankside lotus colony.
  g.globalCompositeOperation = "screen";
  for (let k = 0; k < 8; k++) {
    const isKoi = k < 5;
    const rx = isKoi ? -315 + rand(k * 17) * 115 : 230 + rand(k * 31) * 150;
    const ry = isKoi ? -25 + rand(k * 29) * 145 : -175 + rand(k * 37) * 130;
    const u = (t * (0.28 + rand(k) * 0.12) + rand(k * 7)) % 1;
    for (let seg = 0; seg < 3; seg++) {
      const a0 = rand(k * 13 + seg * 7) * TAU + t * 0.08;
      const r = 12 + 42 * u + seg * 6;
      g.globalAlpha = (1 - u) * (isKoi ? 0.24 : 0.16);
      g.beginPath();
      g.ellipse(rx, ry, r, r * 0.68, 0.12, a0, a0 + 0.85 + rand(seg) * 0.7);
      g.strokeStyle = seg === 0 ? "#e8fffdba" : p.b + "52";
      g.lineWidth = 0.9;
      g.stroke();
    }
  }

  for (let i = 0; i < 18; i++) {
    const px = -390 + rand(i * 11 + 3) * 900 + sin(t * 0.62 + i * 2.1) * 24;
    const py =
      (((rand(i * 5 + 9) + t * (0.018 + rand(i) * 0.012)) % 1) - 0.5) * 700;
    const rot = i + t * (0.34 + rand(i + 4) * 0.3);
    const tilt = 0.42 + 0.45 * abs(cos(t * 1.05 + i));
    g.save();
    g.translate(px, py);
    g.rotate(rot);
    g.globalAlpha = 0.38 * (0.65 + 0.35 * sin(t + i));
    g.fillStyle = i % 3 === 0 ? "#ded2ff" : "#fff4f8";
    g.beginPath();
    g.ellipse(
      0,
      0,
      (1.6 + rand(i) * 1.8) * tilt,
      3.8 + rand(i) * 2.4,
      0,
      0,
      TAU,
    );
    g.fill();
    g.restore();
  }

  const tick = beat * 4;
  const step = floor(tick) % 16;
  const on = hit(step, value);
  if (on && s.mask & 4) {
    const pulsePhase = tick - floor(tick);
    const rad = 52 + pulsePhase * 86;
    g.globalAlpha = (1 - pulsePhase) * 0.22;
    for (let seg = 0; seg < 4; seg++) {
      const a0 = seg * (PI / 2) + 0.3 + sin(t + seg) * 0.15;
      g.beginPath();
      g.ellipse(295, -108, rad, rad * 0.66, 0.12, a0, a0 + 0.8);
      g.strokeStyle = "#eafffac8";
      g.lineWidth = 1.05;
      g.stroke();
    }
  }
  g.restore();
}

const padSprites = new Map<string, HTMLCanvasElement>();

function getLilyPadSprite(seed: number): HTMLCanvasElement {
  const key = "pad-" + seed;
  const cached = padSprites.get(key);
  if (cached) return cached;
  const size = 96;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const half = size / 2;
  const r = size * 0.42;

  ctx.translate(half, half);
  const padGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
  padGrad.addColorStop(0, "rgba(74, 124, 96, 0.86)");
  padGrad.addColorStop(0.6, "rgba(34, 78, 66, 0.88)");
  padGrad.addColorStop(1, "rgba(18, 52, 48, 0.58)");
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU;
    const notch =
      1 -
      0.18 * Math.exp(-((a - PI) * (a - PI)) / 0.08) +
      0.09 * fractal(a * 3.5 + seed, 3);
    const rr = r * notch;
    if (i === 0) ctx.moveTo(cos(a) * rr, sin(a) * rr);
    else ctx.lineTo(cos(a) * rr, sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(140, 186, 148, 0.22)";
  ctx.lineWidth = 0.8;
  for (let v = 0; v < 6; v++) {
    const va = (v / 6) * TAU + 0.25 + fractal(v + seed, 2) * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      cos(va + 0.15) * r * 0.45,
      sin(va + 0.15) * r * 0.45,
      cos(va) * r * 0.76,
      sin(va) * r * 0.76,
    );
    ctx.stroke();
  }

  // Gouache pigment mottled texture & eroded soft outer watercolor margin.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (d[i + 3] === 0) continue;
      const gnoise = (rand(y * 131 + x * 17 + seed * 53) - 0.5) * 0.26;
      const wash = 0.84 + 0.2 * fractal(x * 0.15 + y * 0.1 + seed, 3);
      d[i + 3] = Math.max(
        0,
        Math.min(255, Math.round(d[i + 3] * (wash + gnoise))),
      );
    }
  }
  ctx.putImageData(img, 0, 0);
  padSprites.set(key, c);
  return c;
}

function paintedLilyPad(
  g: C,
  x: number,
  y: number,
  r: number,
  rot: number,
  seed: number,
) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.68);
  g.rotate(rot);

  const subWash = getPainterlyWash(
    "pad-sub-shadow",
    128,
    [
      [0, "rgba(7, 36, 40, 0.42)"],
      [0.68, "rgba(10, 48, 48, 0.2)"],
      [1, "rgba(10, 48, 48, 0)"],
    ],
    0.22,
    seed,
  );
  g.drawImage(subWash, -r * 1.2 + 5, -r * 1.2 + 7, r * 2.4, r * 2.4);

  const sprite = getLilyPadSprite(seed);
  const drawSize = r * 2.38;
  g.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
  g.restore();
}

function floatingAsymmetricLotus(
  g: C,
  s: State,
  cx: number,
  cy: number,
  scale: number,
  phaseOffset: number,
) {
  const { p, beat, t, energy, value, mode } = s;
  const tick = beat * 4;
  const step = floor(tick) % 16;

  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale * 0.68);

  // Rippled upside-down petal shadow reflection streaking gently across lower water surface!
  const reflWash = getPainterlyWash(
    "lotus-water-refl-" + Math.round(phaseOffset * 10),
    128,
    [
      [0, "rgba(224, 166, 192, 0.34)"],
      [0.52, "rgba(130, 190, 185, 0.18)"],
      [1, "rgba(8, 38, 42, 0)"],
    ],
    0.36,
    9 + Math.round(phaseOffset * 7),
  );
  g.drawImage(reflWash, -64 + 3 * sin(t * 2.1 + phaseOffset), 26, 132, 68);

  const puddleWash = getPainterlyWash(
    "lotus-water-shadow",
    256,
    [
      [0, "rgba(6, 34, 38, 0.48)"],
      [0.55, "rgba(10, 48, 50, 0.24)"],
      [1, "rgba(10, 48, 50, 0)"],
    ],
    0.24,
    4,
  );
  g.drawImage(puddleWash, -110, -96, 224, 212);

  const spriteA = getWatercolorPetalSprite(
    "petalA-" + (s.theme ? p.b : "rose"),
    "rgba(255, 244, 246, 0.88)",
    s.theme ? p.b + "aa" : "rgba(222, 156, 180, 0.78)",
    11,
  );
  const spriteB = getWatercolorPetalSprite(
    "petalB-" + (s.theme ? p.a : "lavender"),
    "rgba(255, 242, 246, 0.86)",
    s.theme ? p.a + "a2" : "rgba(198, 174, 216, 0.76)",
    29,
  );

  const breath =
    sin(s.progress * PI) * 4 + energy * 10 + 2.2 * sin(t * 0.68 + phaseOffset);

  if (mode) {
    // Mode 1 (花谱): organic detached drifting petals curving loosely along shore eddy!
    for (let i = 0; i < 16; i++) {
      const idx = i;
      const on = hit(idx, value);
      const elapsed = (16 + tick - idx) % 16;
      const force = on && s.mask & 4 ? exp(-elapsed * 0.72) : 0;
      const ang =
        (i * TAU) / 16 + sin(t * 0.4 + i) * 0.05 + (rand(i * 19) - 0.5) * 0.14;
      const dist =
        (on ? 82 + rand(i * 7) * 18 : 60 + rand(i * 11) * 12) + force * 16;
      const px = cos(ang) * dist;
      const py = sin(ang) * dist;
      g.save();
      g.translate(px, py);
      g.rotate(ang + PI / 2 + 0.15 * sin(t + i));
      g.globalAlpha = on ? (idx === step ? 0.92 : 0.68) : 0.24;
      const sp = i % 2 ? spriteA : spriteB;
      const pw = (on ? 22 : 14) + force * 5;
      const ph = (on ? 36 : 22) + force * 7;
      g.drawImage(sp, -pw / 2, -ph, pw, ph);
      if (idx === step) glow(g, 0, -ph * 0.5, 16, "#ffe9b875");
      g.restore();
    }
  }

  // Natural asymmetric petal arrangement (varied lengths & jittered angles so it never forms a geometric star).
  for (let layer = 2; layer >= 0; layer--) {
    const count = layer === 0 ? 6 : layer === 1 ? 8 : 9;
    for (let i = 0; i < count; i++) {
      const seed = layer * 41 + i * 17 + Math.round(phaseOffset * 13);
      const idx = floor((i * 16) / count);
      const on = hit(idx, value);
      const elapsed = (16 + tick - idx) % 16;
      const force = on && s.mask & 4 ? exp(-elapsed * 0.72) : 0;
      const jitterA = (rand(seed + 3) - 0.5) * 0.24;
      const scaleL = 0.78 + rand(seed + 7) * 0.42;
      const rot =
        (i * TAU) / count +
        jitterA +
        layer * 0.37 +
        sin(t * 0.55 + layer) * 0.04 +
        t * 0.024;
      const len =
        (32 +
          layer * 14 +
          breath +
          force * 9 +
          3 * sin(t * 1.3 + i * 2 + layer)) *
        scaleL;
      const wid = (17 + layer * 5.5) * (0.82 + rand(seed + 11) * 0.32);
      g.save();
      g.rotate(rot);
      // Natural side-shading: petals turning down-right softly cooler/dimmer matching courtyard overhang shade!
      const shadeMul = cos(rot - 0.6) > 0.2 ? 0.88 : 1;
      g.globalAlpha = (0.64 + (2 - layer) * 0.08) * shadeMul;
      const sp = on !== !!(layer % 2) ? spriteA : spriteB;
      g.drawImage(sp, -wid, -len, wid * 2, len);
      g.restore();
    }
  }

  g.save();
  g.globalCompositeOperation = "screen";
  glow(g, 0, 0, 22 + energy * 8, "#fff2bd58");
  g.restore();

  const stamen = g.createRadialGradient(-2, -2, 1, 0, 0, 12);
  stamen.addColorStop(0, "rgba(255, 246, 210, 0.9)");
  stamen.addColorStop(0.55, "rgba(232, 174, 102, 0.74)");
  stamen.addColorStop(1, "rgba(229, 139, 160, 0)");
  dot(g, 0, 0, 12, stamen);

  for (let i = 0; i < 16; i++) {
    const r = Math.sqrt(i) * 1.7;
    const a = 2.399963 * i + t * 0.14;
    dot(g, r * cos(a), r * sin(a), 0.7 + rand(i) * 0.5, "#fff8d6");
  }
  g.restore();

  // Horizontal sunlit water ripples passing right over lower pad/petal contact zone!
  g.save();
  g.globalCompositeOperation = "screen";
  for (let r = 0; r < 3; r++) {
    const ry = cy + (14 + r * 8) * scale;
    const rw = (34 + r * 14) * scale;
    const rx = cx + sin(t * 1.9 + r + phaseOffset) * 6;
    g.globalAlpha = 0.24 - r * 0.05;
    g.beginPath();
    g.moveTo(rx - rw, ry);
    g.quadraticCurveTo(rx, ry + 1.5, rx + rw, ry - 0.8);
    g.strokeStyle = "#d9fff8";
    g.lineWidth = 1.1;
    g.stroke();
  }
  g.restore();
}

function foregroundPondStepPetals(g: C, s: State) {
  const { beat, value } = s;
  const step = floor(beat * 4) % 16;
  const spriteA = getWatercolorPetalSprite(
    "petalA-" + (s.theme ? s.p.b : "rose"),
    "rgba(255, 246, 248, 0.9)",
    s.theme ? s.p.b + "aa" : "rgba(222, 156, 180, 0.78)",
    11,
  );

  g.save();
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 32;
    const on = hit(i, value);
    const activeStep = i === step;
    g.save();
    g.translate(x, 312);
    g.shadowBlur = 5;
    g.shadowColor = "#05323cab";
    dot(g, 0, 0, 11.5, on ? "#143b46b0" : "#103e469c");
    g.beginPath();
    g.arc(0, 0, 11.5, 0, TAU);
    g.strokeStyle = activeStep ? "#ffe69e" : on ? "#ffdfd6e0" : "#e4fff982";
    g.lineWidth = activeStep ? 2.4 : 1;
    g.stroke();
    if (on) {
      g.rotate(-0.55 + (i % 5) * 0.24);
      g.drawImage(spriteA, -9, -11, 18, 22);
      dot(g, 0, 0, 3, "#ffe7dd");
    } else dot(g, 0, 0, 2.4, "#dcf5eeae");
    if (activeStep) dot(g, 0, -16, 2.7, "#ffec98");
    g.restore();
  }
  g.restore();
}

export function draw(g: C, s: State) {
  const { progress, t } = s;
  const theme = s.theme ?? 0;

  const zoom = 1 + 0.016 * sin(progress * PI * 0.85);
  const panX = 2.0 * sin(t * 0.3);
  const panY = 1.5 * cos(t * 0.28);
  const bgOpts = {
    zoom,
    panX,
    panY,
    theme,
    tintStrength: 0.2,
    horizonGlowY: -24,
    vignette: 0.09,
    deferFinish: true,
  };
  drawBackdrop(g, s, bgOpts);

  animateCourtyardPond(g, s);

  // Bankside nestled water-lily colony tucked near upper-right rocky garden bank & canopy shade!
  const driftX = 1.8 * sin(t * 0.45);
  const driftY = 1.2 * cos(t * 0.38);

  paintedLilyPad(
    g,
    265 + driftX,
    -98 + driftY,
    36,
    0.55 + 0.03 * sin(t * 0.6),
    11,
  );
  paintedLilyPad(
    g,
    316 + driftX,
    -124 + driftY,
    29,
    -2.1 + 0.02 * cos(t * 0.5),
    19,
  );
  paintedLilyPad(g, 304 + driftX, -76 + driftY, 24, 1.4, 29);
  paintedLilyPad(g, 355 + driftX * 0.7, -144 + driftY * 0.7, 25, 0.85, 37);
  paintedLilyPad(g, 384 + driftX * 0.6, -112 + driftY * 0.6, 18, -1.6, 43);
  paintedLilyPad(g, 232 + driftX * 0.5, -138 + driftY * 0.5, 19, 2.5, 51);

  floatingAsymmetricLotus(g, s, 292 + driftX, -106 + driftY, 0.64, 0);
  floatingAsymmetricLotus(
    g,
    s,
    356 + driftX * 0.7,
    -136 + driftY * 0.7,
    0.34,
    1.5,
  );
  floatingAsymmetricLotus(
    g,
    s,
    252 + driftX * 0.5,
    -134 + driftY * 0.5,
    0.23,
    2.9,
  );

  // Stronger canopy leaf-shadow multiply & moss rock occlusion over bankside cluster!
  drawCloudOcclusion(
    g,
    {
      tag: "bloom-canopy-shadow",
      yMin: -360,
      yMax: 360,
      alphaFn: (_r, _gr, _b, luma, sx, sy) => {
        if (sx < -420 && sy < -40) return 0.92;
        // Overhanging upper-right rocks & leaf-shadow pockets naturally darken bankside cluster edges.
        if (sx > 395 && sy < -150 && luma < 110) return 0.94;
        const inShadow = Math.max(0, Math.min(1, (86 - luma) / 42));
        return inShadow * 0.68;
      },
    },
    { zoom, panX, panY },
  );

  drawFoliageWindSway(
    g,
    {
      tag: "bloom-wisteria-tl",
      x: -640,
      y: -360,
      w: 225,
      h: 225,
      t,
      swayX: 1.7,
      swayY: 0.4,
      speed: 1.25,
      anchor: "top",
      lumaMax: 165,
      lumaFeather: 32,
      alpha: 0.78,
    },
    { zoom, panX, panY },
  );
  drawFoliageWindSway(
    g,
    {
      tag: "bloom-top-twigs",
      x: 55,
      y: -360,
      w: 390,
      h: 135,
      t,
      swayX: 2.1,
      swayY: 0.5,
      speed: 1.4,
      phase: 0.9,
      anchor: "top",
      lumaMax: 95,
      lumaFeather: 24,
      alpha: 0.85,
    },
    { zoom, panX, panY },
  );

  radiance(
    g,
    s,
    292 + driftX,
    -106 + driftY,
    59,
    0.73,
    26,
    -t * 0.065,
    ["#ffe8bb", "#ffd8e0", "#d1f9da"],
    0.88,
  );
  foregroundPondStepPetals(g, s);
  applyBackdropFinish(g, s, bgOpts);
  grain(g, 0.01);
}
