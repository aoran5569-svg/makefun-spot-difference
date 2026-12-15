// Small canvas drawing helpers shared by every scene painter.
// All scenes are painted in a fixed 600x500 logical space and scaled by the
// panel that shows them, so a difference has one coordinate pair everywhere.

export const SCENE_W = 600;
export const SCENE_H = 500;

/** Deterministic RNG so both panels get identical decoration. */
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function triangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Vertical gradient filling the whole scene. */
export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

/** Soft ground shadow under an object. */
export function groundShadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(20,16,40,0.18)');
}

/** A puffy cartoon cloud centred on (x, y), roughly `w` wide. */
export function cloud(ctx, x, y, w, color = 'rgba(255,255,255,0.95)') {
  ctx.fillStyle = color;
  const h = w * 0.32;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.26, y + h * 0.12, w * 0.3, h * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.27, y + h * 0.1, w * 0.32, h * 0.46, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.02, y - h * 0.3, w * 0.3, h * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A tiny distant bird: two arcs. */
export function bird(ctx, x, y, s, color = 'rgba(40,50,80,0.75)') {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.5, y, s * 0.5, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + s * 0.5, y, s * 0.5, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Four-point sparkle star. */
export function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** Five-point star. */
export function star5(ctx, x, y, r, color, rotation = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Heart shape centred on (x, y). */
export function heart(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 1.25, y + s * 0.05, x - s * 0.72, y - s * 0.95, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.72, y - s * 0.95, x + s * 1.25, y + s * 0.05, x, y + s * 0.85);
  ctx.fill();
}

/** A pine tree: trunk plus three stacked foliage triangles. */
export function pineTree(ctx, x, groundY, h, dark, light) {
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(x - h * 0.035, groundY - h * 0.14, h * 0.07, h * 0.14);
  const tiers = [
    [0.42, 0.1],
    [0.34, 0.38],
    [0.25, 0.64],
  ];
  tiers.forEach(([halfW, base], i) => {
    const yBase = groundY - h * base;
    const yTop = groundY - h * (base + 0.42);
    triangle(ctx, x - h * halfW, yBase, x + h * halfW, yBase, x, yTop, i % 2 ? light : dark);
  });
}

/** String of triangular bunting flags along a sagging line. */
export function bunting(ctx, x1, y1, x2, y2, sag, colors, flagW = 16, skipIndex = -1) {
  ctx.strokeStyle = 'rgba(60,45,35,0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const n = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / (flagW * 1.25)));
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t0 = (i + 0.12) / n;
    const t1 = (i + 0.88) / n;
    const p = (t) => {
      const mx = (x1 + x2) / 2;
      const my = Math.max(y1, y2) + sag;
      return [
        (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
        (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
      ];
    };
    const [ax, ay] = p(t0);
    const [bx, by] = p(t1);
    triangle(ctx, ax, ay, bx, by, (ax + bx) / 2, Math.max(ay, by) + flagW * 1.15, colors[i % colors.length]);
  }
}

/** Glowing round lantern hanging from (x, topY). */
export function lantern(ctx, x, topY, r, color, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, topY + r + 6, 2, x, topY + r + 6, r * 3.1);
    g.addColorStop(0, 'rgba(255,190,90,0.4)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, topY + r + 6, r * 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
  line(ctx, x, topY, x, topY + 7, 'rgba(40,30,25,0.8)', 2);
  ellipse(ctx, x, topY + 7 + r, r, r * 0.86, color);
  ctx.strokeStyle = 'rgba(120,40,20,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x + r * f, topY + 7 + r, r * 0.34, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRounded(ctx, x - r * 0.42, topY + 4, r * 0.84, 5, 2, '#8a5a2b');
  fillRounded(ctx, x - r * 0.42, topY + 7 + r * 2 - 4, r * 0.84, 5, 2, '#8a5a2b');
  line(ctx, x, topY + 7 + r * 2 + 1, x, topY + 7 + r * 2 + 12, '#d8a03c', 2.4);
}

/** Scattered dots (stars, flowers, pebbles) from a seed, identical per panel. */
export function scatter(ctx, seed, count, region, drawOne) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = region.x + rnd() * region.w;
    const y = region.y + rnd() * region.h;
    drawOne(x, y, rnd, i);
  }
}
