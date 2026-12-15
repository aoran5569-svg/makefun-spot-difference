// The four hand-painted scenes. Each painter draws the whole 600x500 picture;
// `changed` is the set of difference ids applied to the right-hand panel
// (empty for the original). Every difference is one deliberate, fair change:
// a colour, a missing guest, an extra mushroom, a door left open.

import {
  SCENE_W, SCENE_H, seededRandom, roundedRect, fillRounded, circle, ellipse,
  triangle, line, skyGradient, groundShadow, cloud, bird, sparkle, star5,
  heart, pineTree, bunting, lantern, scatter,
} from './draw-helpers.js';

/* ------------------------------------------------------------------ */
/* Level 1 — Harbor Morning                                            */
/* ------------------------------------------------------------------ */

function harborHouse(ctx, x, w, h, wall, roof, changed) {
  const base = 308;
  const top = base - h;
  fillRounded(ctx, x, top, w, h, 3, wall);
  // Roof with a slight overhang.
  triangle(ctx, x - 7, top + 4, x + w + 7, top + 4, x + w / 2, top - h * 0.34, roof);
  fillRounded(ctx, x - 7, top + 1, w + 14, 6, 3, 'rgba(90,50,30,0.35)');
  // Windows: two columns, lit warm on the ground floor.
  const cols = w > 76 ? 3 : 2;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 10 + c * ((w - 20) / Math.max(1, cols - 1)) - 7;
      const wy = top + 16 + r * (h * 0.34);
      if (r === 1 && c === Math.floor(cols / 2)) continue; // door slot
      fillRounded(ctx, wx, wy, 15, 19, 3, r === 0 ? '#bfe6f5' : '#ffd98a');
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      roundedRect(ctx, wx, wy, 15, 19, 3);
      ctx.stroke();
      line(ctx, wx + 7.5, wy + 1, wx + 7.5, wy + 18, 'rgba(255,255,255,0.7)', 1.6);
    }
  }
  // Door.
  fillRounded(ctx, x + w / 2 - 10, base - 34, 20, 34, 8, '#7a4a2e');
  circle(ctx, x + w / 2 + 5, base - 17, 2.4, '#ffd98a');
  return top;
}

function sailboat(ctx, x, y, s, sailColor, hullColor) {
  // Hull.
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, y);
  ctx.lineTo(x + 34 * s, y);
  ctx.lineTo(x + 24 * s, y + 15 * s);
  ctx.lineTo(x - 22 * s, y + 15 * s);
  ctx.closePath();
  ctx.fill();
  fillRounded(ctx, x - 34 * s, y - 4 * s, 68 * s, 6 * s, 3 * s, 'rgba(255,255,255,0.55)');
  // Mast and sails.
  line(ctx, x, y - 2 * s, x, y - 74 * s, '#6b4a2f', 3.4 * s);
  triangle(ctx, x + 4 * s, y - 70 * s, x + 4 * s, y - 8 * s, x + 36 * s, y - 8 * s, sailColor);
  triangle(ctx, x - 4 * s, y - 64 * s, x - 4 * s, y - 8 * s, x - 30 * s, y - 8 * s, 'rgba(255,255,255,0.92)');
  // Pennant.
  triangle(ctx, x, y - 74 * s, x, y - 64 * s, x + 15 * s, y - 69 * s, '#e4572e');
  // Wake.
  ellipse(ctx, x, y + 19 * s, 40 * s, 5 * s, 'rgba(255,255,255,0.35)');
}

function paintHarbor(ctx, changed) {
  skyGradient(ctx, [[0, '#7ec8f2'], [0.45, '#cdeffb'], [0.62, '#fff0cd'], [1, '#ffe3b3']]);
  // Sun with a soft halo.
  const sunGlow = ctx.createRadialGradient(80, 74, 6, 80, 74, 95);
  sunGlow.addColorStop(0, 'rgba(255,214,110,0.85)');
  sunGlow.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 220, 220);
  circle(ctx, 80, 74, 33, '#ffd66e');
  circle(ctx, 80, 74, 27, '#ffe49a');
  cloud(ctx, 205, 62, 118);
  cloud(ctx, 428, 50, 142);
  cloud(ctx, 322, 112, 88, 'rgba(255,255,255,0.85)');
  cloud(ctx, 540, 108, 92, 'rgba(255,255,255,0.8)');
  bird(ctx, 258, 96, 13);
  bird(ctx, 292, 112, 10);
  bird(ctx, 486, 140, 11);

  // Sea.
  const sea = ctx.createLinearGradient(0, 308, 0, 445);
  sea.addColorStop(0, '#3fa7c4');
  sea.addColorStop(1, '#1f7ea6');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 308, SCENE_W, 140);
  scatter(ctx, 41, 46, { x: 8, y: 322, w: 584, h: 112 }, (x, y, rnd) => {
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, 6 + rnd() * 9, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  });
  // Sun glitter path.
  scatter(ctx, 42, 26, { x: 34, y: 318, w: 110, h: 118 }, (x, y, rnd) => {
    fillRounded(ctx, x, y, 10 + rnd() * 16, 3, 2, 'rgba(255,224,150,0.55)');
  });

  // Quay the houses stand on.
  ctx.fillStyle = '#c9b8a3';
  ctx.fillRect(0, 300, 392, 16);
  ctx.fillStyle = 'rgba(120,95,70,0.5)';
  ctx.fillRect(0, 312, 392, 4);

  // Town houses. The middle roof is difference d3.
  harborHouse(ctx, 26, 78, 92, '#fdf3e0', '#c65b39');
  harborHouse(ctx, 112, 86, 122, '#ffe3ec', '#a34a63');
  harborHouse(ctx, 206, 78, 104, '#e6f4ea', changed.has('d3') ? '#3e7cb1' : '#c65b39');
  harborHouse(ctx, 292, 72, 86, '#fff6d8', '#8a6d3b');
  // Chimney with smoke on the third house.
  fillRounded(ctx, 258, 168, 14, 26, 2, '#9a6a52');
  cloud(ctx, 272, 150, 40, 'rgba(255,255,255,0.75)');
  cloud(ctx, 288, 132, 30, 'rgba(255,255,255,0.55)');
  // Shop awning on the pink house.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#e4572e';
    ctx.beginPath();
    ctx.moveTo(118 + i * 13, 252);
    ctx.lineTo(131 + i * 13, 252);
    ctx.lineTo(128 + i * 13, 266);
    ctx.lineTo(115 + i * 13, 266);
    ctx.closePath();
    ctx.fill();
  }
  bunting(ctx, 34, 196, 362, 190, 30, ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a', '#4a7fc9'], 15);

  // Lighthouse on its rocks. The bands are difference d1.
  ellipse(ctx, 508, 368, 62, 20, '#7d8a99');
  ellipse(ctx, 486, 356, 38, 16, '#93a3b5');
  ellipse(ctx, 534, 358, 34, 15, '#6d7c8d');
  const band = changed.has('d1') ? '#1f9e8f' : '#d64545';
  const towerX = 508;
  const towerTop = 176;
  const towerBase = 362;
  for (let i = 0; i < 5; i++) {
    const y0 = towerTop + 26 + i * ((towerBase - towerTop - 26) / 5);
    const y1 = towerTop + 26 + (i + 1) * ((towerBase - towerTop - 26) / 5);
    const w0 = 21 + i * 2.6;
    const w1 = 21 + (i + 1) * 2.6;
    ctx.fillStyle = i % 2 ? '#ffffff' : band;
    ctx.beginPath();
    ctx.moveTo(towerX - w0, y0);
    ctx.lineTo(towerX + w0, y0);
    ctx.lineTo(towerX + w1, y1);
    ctx.lineTo(towerX - w1, y1);
    ctx.closePath();
    ctx.fill();
  }
  fillRounded(ctx, towerX - 9, 292, 18, 30, 8, '#5d4030'); // door
  circle(ctx, towerX, 248, 7, '#ffe49a'); // window
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(towerX, 248, 7, 0, Math.PI * 2);
  ctx.stroke();
  // Lamp room and cap.
  fillRounded(ctx, towerX - 26, towerTop + 18, 52, 9, 3, '#43536b');
  fillRounded(ctx, towerX - 17, towerTop - 6, 34, 26, 4, '#ffe9a8');
  ctx.strokeStyle = '#43536b';
  ctx.lineWidth = 3;
  roundedRect(ctx, towerX - 17, towerTop - 6, 34, 26, 4);
  ctx.stroke();
  line(ctx, towerX, towerTop - 6, towerX, towerTop + 20, '#43536b', 3);
  triangle(ctx, towerX - 24, towerTop - 6, towerX + 24, towerTop - 6, towerX, towerTop - 34, '#43536b');
  circle(ctx, towerX, towerTop - 38, 4.5, '#43536b');

  // Boats. The big mainsail is difference d2.
  sailboat(ctx, 152, 382, 1.05, changed.has('d2') ? '#ffd23f' : '#ffffff', '#b84a39');
  sailboat(ctx, 336, 352, 0.72, '#ffffff', '#2a6f97');
  sailboat(ctx, 428, 402, 0.55, '#ffe3ec', '#e07a3f');

  // Wooden pier in the foreground.
  const pier = ctx.createLinearGradient(0, 438, 0, SCENE_H);
  pier.addColorStop(0, '#a97c50');
  pier.addColorStop(1, '#7d5836');
  ctx.fillStyle = pier;
  ctx.fillRect(0, 438, SCENE_W, SCENE_H - 438);
  for (let x = 6; x < SCENE_W; x += 46) line(ctx, x, 440, x - 8, SCENE_H, 'rgba(80,52,28,0.45)', 2.4);
  line(ctx, 0, 458, SCENE_W, 458, 'rgba(80,52,28,0.35)', 2);
  line(ctx, 0, 482, SCENE_W, 482, 'rgba(80,52,28,0.35)', 2);
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  ctx.fillRect(0, 438, SCENE_W, 4);

  // Crates and a barrel, bottom left.
  groundShadow(ctx, 66, 492, 52);
  fillRounded(ctx, 34, 452, 44, 40, 3, '#c98f4e');
  ctx.strokeStyle = 'rgba(110,70,35,0.8)';
  ctx.lineWidth = 2.4;
  roundedRect(ctx, 34, 452, 44, 40, 3);
  ctx.stroke();
  line(ctx, 34, 452, 78, 492, 'rgba(110,70,35,0.55)', 2.4);
  line(ctx, 78, 452, 34, 492, 'rgba(110,70,35,0.55)', 2.4);
  fillRounded(ctx, 44, 424, 34, 30, 3, '#dda55e');
  roundedRect(ctx, 44, 424, 34, 30, 3);
  ctx.stroke();
  ellipse(ctx, 104, 470, 17, 23, '#9a6a3e');
  ctx.strokeStyle = 'rgba(70,45,25,0.8)';
  for (const dy of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.ellipse(104, 470 + dy, 17, 5, 0, 0, Math.PI);
    ctx.stroke();
  }

  // Ice-cream cart. The umbrella stripes are difference d5.
  groundShadow(ctx, 248, 494, 58);
  line(ctx, 248, 486, 248, 428, '#6b4a2f', 4);
  const stripe = changed.has('d5') ? '#37b8a2' : '#ef6f9c';
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i * Math.PI) / 8;
    const a1 = Math.PI + ((i + 1) * Math.PI) / 8;
    ctx.fillStyle = i % 2 ? '#ffffff' : stripe;
    ctx.beginPath();
    ctx.moveTo(248, 428);
    ctx.arc(248, 428, 52, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  circle(ctx, 248, 372, 5, '#f2b134');
  fillRounded(ctx, 204, 452, 88, 36, 6, '#fdf3e0');
  fillRounded(ctx, 204, 452, 88, 12, 6, '#e4572e');
  // Three scoops on the counter.
  for (const [sx, c] of [[222, '#ef6f9c'], [248, '#8fd0a8'], [274, '#f6d365']]) {
    triangle(ctx, sx - 8, 452, sx + 8, 452, sx, 470, '#d9a05b');
    circle(ctx, sx, 446, 10, c);
  }
  circle(ctx, 222, 492, 9, '#43536b');
  circle(ctx, 276, 492, 9, '#43536b');
  circle(ctx, 222, 492, 3.6, '#cfd8e3');
  circle(ctx, 276, 492, 3.6, '#cfd8e3');

  // Lamp post on the pier.
  groundShadow(ctx, 398, 496, 26);
  line(ctx, 398, 494, 398, 404, '#33415c', 6);
  fillRounded(ctx, 384, 488, 28, 8, 3, '#33415c');
  circle(ctx, 398, 392, 15, '#fff3c4');
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(398, 392, 15, 0, Math.PI * 2);
  ctx.stroke();
  triangle(ctx, 378, 382, 418, 382, 398, 364, '#33415c');

  // Seagull on its post — difference d4: it flies away.
  fillRounded(ctx, 458, 404, 11, 44, 3, '#7d5836');
  ellipse(ctx, 463, 448, 26, 6, 'rgba(255,255,255,0.4)');
  if (!changed.has('d4')) {
    ellipse(ctx, 463, 392, 19, 12, '#ffffff', -0.18);
    circle(ctx, 480, 382, 8.5, '#ffffff');
    triangle(ctx, 487, 380, 487, 386, 499, 384, '#f2a03d');
    circle(ctx, 482, 380, 1.9, '#26303f');
    ctx.fillStyle = '#c7d3e0';
    ctx.beginPath();
    ctx.ellipse(458, 390, 13, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
    triangle(ctx, 446, 396, 432, 404, 448, 404, '#aebfd2');
    line(ctx, 460, 403, 460, 410, '#f2a03d', 2.4);
    line(ctx, 468, 403, 468, 410, '#f2a03d', 2.4);
  }

  // A bucket and fishing rod resting on the pier, bottom right.
  groundShadow(ctx, 540, 494, 44);
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(518, 458);
  ctx.lineTo(556, 458);
  ctx.lineTo(550, 492);
  ctx.lineTo(524, 492);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 537, 458, 19, 5, '#8fd8cd');
  line(ctx, 556, 492, 596, 416, '#6b4a2f', 3.4);
  line(ctx, 596, 416, 592, 452, 'rgba(255,255,255,0.75)', 1.6);
  circle(ctx, 592, 456, 3.4, '#e4572e');
}

/* ------------------------------------------------------------------ */
/* Level 2 — Forest Camp                                               */
/* ------------------------------------------------------------------ */

function stringLights(ctx, changed) {
  const x1 = 64, y1 = 138, x2 = 536, y2 = 128, sag = 74;
  ctx.strokeStyle = 'rgba(25,20,35,0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const colors = ['#ffd66e', '#ef6f9c', '#7fd8c9', '#ffb35c', '#9db8ff'];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const mx = (x1 + x2) / 2;
    const my = Math.max(y1, y2) + sag;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    // The middle bulb is difference d4.
    const color = i === 6 && changed.has('d4') ? '#3fd2ff' : colors[i % colors.length];
    const glow = ctx.createRadialGradient(x, y + 9, 1, x, y + 9, 20);
    glow.addColorStop(0, 'rgba(255,205,120,0.5)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y + 9, 20, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, x, y, x, y + 5, 'rgba(25,20,35,0.9)', 2);
    circle(ctx, x, y + 11, 6.4, color);
    circle(ctx, x - 2, y + 8.6, 2, 'rgba(255,255,255,0.85)');
  }
}

function mushroom(ctx, x, y, s, capColor) {
  fillRounded(ctx, x - 4.5 * s, y - 12 * s, 9 * s, 13 * s, 4 * s, '#f3e5cf');
  ctx.fillStyle = capColor;
  ctx.beginPath();
  ctx.arc(x, y - 10 * s, 13 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 6 * s, y - 16 * s, 2.6 * s, 'rgba(255,255,255,0.9)');
  circle(ctx, x + 4 * s, y - 19 * s, 2 * s, 'rgba(255,255,255,0.9)');
  circle(ctx, x + 8 * s, y - 13 * s, 1.7 * s, 'rgba(255,255,255,0.9)');
}

function paintCamp(ctx, changed) {
  skyGradient(ctx, [[0, '#232c52'], [0.42, '#5c4a7d'], [0.66, '#c96f5e'], [0.78, '#e89a68'], [1, '#3c5a44']]);
  scatter(ctx, 71, 90, { x: 6, y: 8, w: 588, h: 190 }, (x, y, rnd) => {
    circle(ctx, x, y, 0.9 + rnd() * 1.5, `rgba(255,255,255,${0.35 + rnd() * 0.6})`);
  });
  sparkle(ctx, 128, 66, 7, 'rgba(255,240,200,0.9)');
  sparkle(ctx, 392, 44, 6, 'rgba(255,240,200,0.8)');

  // Moon — difference d1: crescent becomes full.
  const moonGlow = ctx.createRadialGradient(508, 76, 8, 508, 76, 80);
  moonGlow.addColorStop(0, 'rgba(255,238,190,0.55)');
  moonGlow.addColorStop(1, 'rgba(255,238,190,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(420, 0, 180, 180);
  circle(ctx, 508, 76, 30, '#f7e8bd');
  if (!changed.has('d1')) {
    circle(ctx, 522, 66, 26, '#2c3560');
  } else {
    circle(ctx, 498, 66, 5, 'rgba(210,190,140,0.7)');
    circle(ctx, 516, 88, 6.5, 'rgba(210,190,140,0.6)');
    circle(ctx, 520, 62, 3.6, 'rgba(210,190,140,0.6)');
  }

  // Mountain silhouettes and the back pine ridge.
  ctx.fillStyle = '#3d4470';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(110, 238);
  ctx.lineTo(205, 316);
  ctx.lineTo(320, 226);
  ctx.lineTo(430, 318);
  ctx.lineTo(520, 252);
  ctx.lineTo(600, 326);
  ctx.lineTo(600, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  triangle(ctx, 96, 252, 124, 252, 110, 238, 'rgba(255,255,255,0.75)');
  triangle(ctx, 304, 242, 336, 242, 320, 226, 'rgba(255,255,255,0.75)');
  for (let x = 8; x < 600; x += 34) {
    const h = 78 + ((x * 37) % 40);
    pineTree(ctx, x + ((x * 13) % 12), 356, h, '#274435', '#2f5240');
  }

  // Clearing.
  const ground = ctx.createLinearGradient(0, 348, 0, SCENE_H);
  ground.addColorStop(0, '#3f6b4a');
  ground.addColorStop(1, '#274435');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 348, SCENE_W, SCENE_H - 348);
  ellipse(ctx, 300, 452, 235, 46, 'rgba(240,220,170,0.14)');
  scatter(ctx, 73, 70, { x: 10, y: 368, w: 580, h: 122 }, (x, y, rnd) => {
    line(ctx, x, y, x - 2, y - 6 - rnd() * 5, 'rgba(140,200,140,0.5)', 1.8);
    line(ctx, x + 3, y, x + 5, y - 5 - rnd() * 5, 'rgba(140,200,140,0.45)', 1.8);
  });
  // Fireflies.
  scatter(ctx, 79, 22, { x: 24, y: 300, w: 552, h: 150 }, (x, y, rnd) => {
    circle(ctx, x, y, 2 + rnd() * 1.6, `rgba(255,230,140,${0.5 + rnd() * 0.5})`);
  });

  // Framing pines, left and right.
  pineTree(ctx, 44, 470, 350, '#1e3a2c', '#27503a');
  pineTree(ctx, 556, 478, 368, '#1e3a2c', '#27503a');
  pineTree(ctx, 104, 452, 230, '#244636', '#2f5a44');
  pineTree(ctx, 498, 446, 215, '#244636', '#2f5a44');

  stringLights(ctx, changed);

  // Owl on a branch — difference d3: it flies off.
  line(ctx, 500, 262, 548, 250, '#4a3423', 7);
  if (!changed.has('d3')) {
    ellipse(ctx, 522, 238, 17, 21, '#8a6a4a');
    ellipse(ctx, 522, 246, 11, 13, '#e8d3ae');
    circle(ctx, 514, 226, 8, '#f3e5cf');
    circle(ctx, 530, 226, 8, '#f3e5cf');
    circle(ctx, 514, 226, 3.6, '#26303f');
    circle(ctx, 530, 226, 3.6, '#26303f');
    circle(ctx, 515.4, 224.6, 1.3, '#ffffff');
    circle(ctx, 531.4, 224.6, 1.3, '#ffffff');
    triangle(ctx, 518, 232, 526, 232, 522, 238, '#f2a03d');
    triangle(ctx, 508, 216, 514, 206, 518, 218, '#8a6a4a');
    triangle(ctx, 526, 218, 532, 206, 537, 217, '#8a6a4a');
    ellipse(ctx, 505, 240, 6, 13, '#75573c', 0.25);
    ellipse(ctx, 539, 240, 6, 13, '#75573c', -0.25);
  }

  // Tent. The door is difference d2: zipped shut, or open and glowing.
  groundShadow(ctx, 196, 468, 96);
  triangle(ctx, 104, 466, 288, 466, 196, 344, '#e07a3f');
  triangle(ctx, 196, 344, 288, 466, 196, 466, '#c9642f');
  line(ctx, 196, 344, 196, 466, 'rgba(120,55,20,0.55)', 3);
  if (changed.has('d2')) {
    triangle(ctx, 168, 466, 224, 466, 196, 392, '#5c3418');
    triangle(ctx, 178, 466, 214, 466, 196, 404, '#ffca7a');
    triangle(ctx, 168, 466, 196, 392, 158, 466, '#a34f24');
    triangle(ctx, 224, 466, 196, 392, 234, 466, '#a34f24');
  } else {
    triangle(ctx, 168, 466, 224, 466, 196, 392, '#b85a2a');
    line(ctx, 196, 392, 196, 466, 'rgba(90,40,15,0.8)', 3);
    circle(ctx, 196, 430, 4, '#5c3418');
  }
  // Guy ropes and pegs, a little flag on top.
  line(ctx, 120, 440, 84, 472, 'rgba(240,230,210,0.75)', 2);
  line(ctx, 272, 440, 308, 472, 'rgba(240,230,210,0.75)', 2);
  line(ctx, 196, 344, 196, 322, '#5c4030', 3);
  triangle(ctx, 196, 322, 196, 336, 218, 329, '#ef6f9c');

  // Backpack by the tent — difference d6: its colour.
  groundShadow(ctx, 310, 478, 30);
  fillRounded(ctx, 288, 434, 42, 44, 13, changed.has('d6') ? '#d64545' : '#2a9d8f');
  fillRounded(ctx, 297, 452, 24, 20, 7, 'rgba(255,255,255,0.28)');
  ctx.strokeStyle = 'rgba(30,40,45,0.55)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(309, 436, 11, Math.PI, 0);
  ctx.stroke();
  fillRounded(ctx, 301, 440, 16, 7, 3, '#f2b134');

  // Campfire with a kettle tripod.
  const fireGlow = ctx.createRadialGradient(392, 446, 6, 392, 446, 120);
  fireGlow.addColorStop(0, 'rgba(255,170,70,0.5)');
  fireGlow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(268, 330, 250, 170);
  groundShadow(ctx, 392, 480, 62);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ellipse(ctx, 392 + Math.cos(a) * 44, 468 + Math.sin(a) * 12, 11, 8, i % 2 ? '#8b93a1' : '#6e7684');
  }
  line(ctx, 362, 470, 420, 456, '#6b4a2f', 9);
  line(ctx, 422, 470, 364, 456, '#7d5836', 9);
  // Flames, three layers.
  const flame = (cx, base, h, w, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - w, base);
    ctx.quadraticCurveTo(cx - w * 0.7, base - h * 0.55, cx, base - h);
    ctx.quadraticCurveTo(cx + w * 0.75, base - h * 0.5, cx + w, base);
    ctx.quadraticCurveTo(cx, base + h * 0.12, cx - w, base);
    ctx.fill();
  };
  flame(392, 468, 92, 34, '#e4572e');
  flame(389, 468, 60, 21, '#f28c3c');
  flame(393, 468, 40, 13, '#ffd66e');
  scatter(ctx, 83, 14, { x: 362, y: 384, w: 62, h: 52 }, (x, y, rnd) => {
    circle(ctx, x, y, 1.6 + rnd() * 1.8, `rgba(255,190,90,${0.55 + rnd() * 0.45})`);
  });
  // A kettle warming at the fire's edge.
  ellipse(ctx, 438, 462, 14, 11, '#43536b');
  fillRounded(ctx, 431, 449, 14, 5, 2, '#33415c');
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(438, 452, 9, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // Log seats.
  fillRounded(ctx, 316, 470, 62, 17, 8, '#8a6238');
  ellipse(ctx, 316, 478, 8, 8.5, '#d9b078');
  fillRounded(ctx, 424, 472, 58, 16, 8, '#8a6238');
  ellipse(ctx, 482, 480, 8, 8, '#d9b078');

  // Lantern on a stump.
  fillRounded(ctx, 498, 452, 34, 34, 4, '#7d5836');
  ellipse(ctx, 515, 452, 17, 6, '#c9a06a');
  lantern(ctx, 515, 404, 15, '#ffb35c');

  // Fox sitting by the fire.
  groundShadow(ctx, 452, 490, 34);
  ellipse(ctx, 452, 466, 21, 24, '#e07a3f');
  ellipse(ctx, 452, 476, 12, 15, '#fdf3e0');
  circle(ctx, 452, 436, 16, '#e07a3f');
  triangle(ctx, 439, 426, 436, 406, 450, 420, '#e07a3f');
  triangle(ctx, 465, 426, 468, 406, 454, 420, '#e07a3f');
  triangle(ctx, 441, 422, 439, 412, 447, 419, '#5c3418');
  triangle(ctx, 463, 422, 465, 412, 457, 419, '#5c3418');
  ellipse(ctx, 452, 444, 9, 7, '#fdf3e0');
  circle(ctx, 452, 440, 3.2, '#26303f');
  circle(ctx, 445, 433, 2.6, '#26303f');
  circle(ctx, 459, 433, 2.6, '#26303f');
  // Tail curled round with a white tip.
  ctx.strokeStyle = '#e07a3f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(452, 472, 27, Math.PI * 0.15, Math.PI * 0.95);
  ctx.stroke();
  ctx.strokeStyle = '#fdf3e0';
  ctx.beginPath();
  ctx.arc(452, 472, 27, Math.PI * 0.78, Math.PI * 0.95);
  ctx.stroke();

  // Mushrooms. Difference d5: a big one joins the left cluster.
  mushroom(ctx, 76, 486, 1.05, '#d64545');
  mushroom(ctx, 102, 492, 0.75, '#e07a3f');
  if (changed.has('d5')) mushroom(ctx, 132, 488, 1.35, '#d64545');
  mushroom(ctx, 548, 494, 0.9, '#d64545');
  mushroom(ctx, 570, 488, 0.65, '#b85a8a');
}

/* ------------------------------------------------------------------ */
/* Level 3 — Night Market                                              */
/* ------------------------------------------------------------------ */

function marketStall(ctx, x, w, awningA, awningB, counterColor) {
  const counterTop = 368;
  // Posts.
  fillRounded(ctx, x + 4, 262, 8, 178, 3, '#5d4030');
  fillRounded(ctx, x + w - 12, 262, 8, 178, 3, '#5d4030');
  // Counter with a front panel and trim.
  fillRounded(ctx, x, counterTop, w, 74, 5, counterColor);
  fillRounded(ctx, x, counterTop, w, 14, 5, 'rgba(255,255,255,0.22)');
  for (let i = 1; i < 4; i++) line(ctx, x + (w / 4) * i, counterTop + 18, x + (w / 4) * i, counterTop + 68, 'rgba(0,0,0,0.18)', 2.4);
  // Striped scalloped awning.
  const awnY = 232;
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + ((w + 16) / stripes) * i;
    const sw = (w + 16) / stripes;
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.beginPath();
    ctx.moveTo(sx, awnY);
    ctx.lineTo(sx + sw, awnY);
    ctx.lineTo(sx + sw - 4, awnY + 34);
    ctx.arc(sx + sw / 2 - 2, awnY + 34, sw / 2 - 2, 0, Math.PI);
    ctx.lineTo(sx + 4, awnY + 34);
    ctx.closePath();
    ctx.fill();
  }
  fillRounded(ctx, x - 8, awnY - 6, w + 16, 9, 4, 'rgba(40,26,40,0.55)');
}

function fruitPile(ctx, x, y, color, highlight) {
  const rows = [5, 4, 3];
  rows.forEach((count, r) => {
    for (let i = 0; i < count; i++) {
      const fx = x + (i - (count - 1) / 2) * 21;
      const fy = y - r * 16;
      circle(ctx, fx, fy, 11.5, color);
      circle(ctx, fx - 3.6, fy - 3.6, 3.4, highlight);
    }
  });
  // Leaves on top.
  ellipse(ctx, x - 6, y - 44, 8, 4, '#4a9e5c', -0.5);
  ellipse(ctx, x + 7, y - 45, 8, 4, '#57b06a', 0.5);
}

function vendor(ctx, x, y, shirt, hat) {
  ellipse(ctx, x, y + 34, 27, 30, shirt);
  circle(ctx, x, y, 17, '#f2c49b');
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.arc(x, y - 6, 18, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  fillRounded(ctx, x - 24, y - 9, 48, 6, 3, hat);
  circle(ctx, x - 6, y + 2, 2.2, '#26303f');
  circle(ctx, x + 6, y + 2, 2.2, '#26303f');
  ctx.strokeStyle = '#a35a3a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y + 6, 6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, x - 12, y + 7, 4, 'rgba(240,130,130,0.55)');
  circle(ctx, x + 12, y + 7, 4, 'rgba(240,130,130,0.55)');
}

function paintMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#171d38'], [0.5, '#33294f'], [0.78, '#5c3a54'], [1, '#2c2138']]);
  scatter(ctx, 97, 80, { x: 6, y: 6, w: 588, h: 150 }, (x, y, rnd) => {
    circle(ctx, x, y, 0.8 + rnd() * 1.4, `rgba(255,255,255,${0.3 + rnd() * 0.6})`);
  });
  circle(ctx, 66, 58, 21, '#f7e8bd');
  circle(ctx, 76, 50, 18, '#1c2342');

  // Rooftops and lit windows behind the stalls.
  const buildings = [
    [0, 128, 96, 210], [92, 96, 84, 242], [172, 140, 78, 198],
    [352, 108, 88, 230], [436, 146, 74, 192], [506, 102, 94, 236],
  ];
  for (const [bx, by, bw, bh] of buildings) {
    ctx.fillStyle = '#232040';
    ctx.fillRect(bx, by, bw, bh);
    triangle(ctx, bx - 4, by, bx + bw + 4, by, bx + bw / 2, by - 22, '#1a1732');
  }
  // Windows from a seed, identical in both panels.
  const rnd = seededRandom(101);
  for (const [bx, by, bw, bh] of buildings) {
    for (let wy = by + 18; wy < by + bh - 22; wy += 30) {
      for (let wx = bx + 12; wx < bx + bw - 16; wx += 26) {
        const lit = rnd() > 0.42;
        fillRounded(ctx, wx, wy, 14, 18, 2, lit ? 'rgba(255,205,120,0.92)' : 'rgba(90,100,140,0.5)');
      }
    }
  }
  // One window is difference d7: lit, then dark. Drawn over the seeded grid.
  fillRounded(ctx, 118, 158, 16, 20, 2, changed.has('d7') ? 'rgba(70,80,120,0.85)' : '#ffd98a');
  ctx.strokeStyle = 'rgba(20,16,40,0.6)';
  ctx.lineWidth = 2;
  roundedRect(ctx, 118, 158, 16, 20, 2);
  ctx.stroke();

  // Ground with warm pools of light.
  const ground = ctx.createLinearGradient(0, 400, 0, SCENE_H);
  ground.addColorStop(0, '#4a3550');
  ground.addColorStop(1, '#2e2138');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 400, SCENE_W, SCENE_H - 400);
  for (const gx of [112, 300, 488]) {
    const pool = ctx.createRadialGradient(gx, 452, 8, gx, 452, 118);
    pool.addColorStop(0, 'rgba(255,190,110,0.34)');
    pool.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(gx, 452, 118, 40, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  scatter(ctx, 103, 40, { x: 8, y: 448, w: 584, h: 44 }, (x, y, r) => {
    ellipse(ctx, x, y, 9 + r() * 13, 3.4, 'rgba(255,255,255,0.06)');
  });

  // Lantern strings overhead. One big lantern is difference d3.
  const stringRow = (y, sag, lanterns) => {
    ctx.strokeStyle = 'rgba(15,12,28,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, y);
    ctx.quadraticCurveTo(300, y + sag, 606, y);
    ctx.stroke();
    for (const [lx, r, color] of lanterns) {
      const t = lx / SCENE_W;
      const ly = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag) + t * t * y;
      lantern(ctx, lx, ly, r, color);
    }
  };
  stringRow(58, 64, [
    [58, 17, '#e4572e'], [150, 15, '#f2b134'], [242, 17, '#ef6f9c'],
    [338, 15, '#e4572e'], [452, 19, changed.has('d3') ? '#1f9e8f' : '#d64545'],
    [548, 15, '#f2b134'],
  ]);
  stringRow(132, 52, [
    [104, 13, '#f2b134'], [206, 12, '#7fd8c9'], [300, 13, '#ef6f9c'],
    [398, 12, '#f2b134'], [500, 13, '#e4572e'],
  ]);

  // Three stalls. The right awning is difference d5.
  marketStall(ctx, 34, 158, '#2a9d8f', '#fdf3e0', '#7a4a3a');
  marketStall(ctx, 220, 164, '#d64545', '#fdf3e0', '#8a4a5e');
  marketStall(ctx, 408, 158, changed.has('d5') ? '#e07a3f' : '#7a5fa8', '#fdf3e0', '#4a5a7a');

  // Vendors behind the counters.
  vendor(ctx, 118, 308, '#2a9d8f', '#f2b134');
  vendor(ctx, 302, 308, '#d64545', '#fdf3e0');

  // Left stall goods: fruit piles. The orange pile is difference d2.
  fruitPile(ctx, 82, 360, changed.has('d2') ? '#7fc24a' : '#f28c3c', 'rgba(255,255,255,0.5)');
  fruitPile(ctx, 152, 362, '#c94a6a', 'rgba(255,255,255,0.45)');
  // Jars of sweets on the left counter edge.
  for (const [jx, jc] of [[44, '#ef6f9c'], [66, '#7fd8c9']]) {
    fillRounded(ctx, jx, 330, 18, 34, 5, 'rgba(220,240,250,0.75)');
    circle(ctx, jx + 9, 352, 6.4, jc);
    circle(ctx, jx + 6, 342, 5, jc);
    fillRounded(ctx, jx + 1, 326, 16, 6, 3, '#8a5a2b');
  }

  // Centre stall: steamer baskets and a soup pot. The steam is d6.
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 252, 360 - i * 15, 27, 9, i % 2 ? '#d9b078' : '#c9a06a');
    fillRounded(ctx, 225, 352 - i * 15, 54, 10, 4, i % 2 ? '#c9a06a' : '#b8905a');
  }
  ellipse(ctx, 252, 314, 27, 9, '#e8c88f');
  circle(ctx, 252, 308, 5, '#8a6238');
  ellipse(ctx, 348, 364, 30, 10, '#43536b');
  fillRounded(ctx, 320, 336, 56, 28, 8, '#5a6b85');
  ellipse(ctx, 348, 337, 28, 8, '#f2c98a');
  circle(ctx, 338, 336, 4.4, '#e07a3f');
  circle(ctx, 356, 338, 4.4, '#7fc24a');
  if (!changed.has('d6')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const sx of [334, 348, 362]) {
      ctx.beginPath();
      ctx.moveTo(sx, 326);
      ctx.bezierCurveTo(sx - 7, 314, sx + 7, 306, sx, 292);
      ctx.stroke();
    }
  }
  // Hanging sign over the centre stall. Its emblem is difference d1.
  line(ctx, 282, 226, 282, 240, 'rgba(20,16,30,0.8)', 2.4);
  line(ctx, 322, 226, 322, 240, 'rgba(20,16,30,0.8)', 2.4);
  fillRounded(ctx, 268, 238, 68, 46, 8, '#fdf3e0');
  ctx.strokeStyle = '#b84a39';
  ctx.lineWidth = 3.4;
  roundedRect(ctx, 268, 238, 68, 46, 8);
  ctx.stroke();
  if (changed.has('d1')) heart(ctx, 302, 262, 15, '#e4577a');
  else star5(ctx, 302, 261, 16, '#f2b134');

  // Right stall goods: paper fans and flower buckets.
  for (let i = 0; i < 4; i++) {
    const fx = 436 + i * 30;
    const fc = ['#ef6f9c', '#f2b134', '#7fd8c9', '#9db8ff'][i];
    ctx.fillStyle = fc;
    ctx.beginPath();
    ctx.moveTo(fx, 366);
    ctx.arc(fx, 366, 24, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    for (let rib = 0; rib < 5; rib++) {
      const a = Math.PI * (1.16 + rib * 0.17);
      line(ctx, fx, 366, fx + Math.cos(a) * 23, 366 + Math.sin(a) * 23, 'rgba(90,50,30,0.5)', 1.6);
    }
  }
  for (const [bx, blooms] of [[428, '#ef6f9c'], [548, '#f2b134']]) {
    ctx.fillStyle = '#5a6b85';
    ctx.beginPath();
    ctx.moveTo(bx - 15, 396);
    ctx.lineTo(bx + 15, 396);
    ctx.lineTo(bx + 11, 434);
    ctx.lineTo(bx - 11, 434);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, bx + Math.cos(a) * 11, 388 + Math.sin(a) * 7, 7.4, blooms);
      circle(ctx, bx + Math.cos(a) * 11, 388 + Math.sin(a) * 7, 2.8, '#fff3c4');
    }
    circle(ctx, bx, 388, 7.4, blooms);
    circle(ctx, bx, 388, 2.8, '#fff3c4');
  }

  // Cat on the right counter — difference d4.
  if (!changed.has('d4')) {
    const cx = 512;
    const cy = 356;
    ctx.strokeStyle = '#3a3f52';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 4, 15, Math.PI * 0.4, Math.PI * 1.45);
    ctx.stroke();
    ellipse(ctx, cx, cy - 8, 17, 15, '#454b63');
    ellipse(ctx, cx - 2, cy - 2, 10, 9, '#5a6178');
    circle(ctx, cx - 8, cy - 26, 12, '#454b63');
    triangle(ctx, cx - 18, cy - 34, cx - 16, cy - 48, cx - 7, cy - 37, '#454b63');
    triangle(ctx, cx - 2, cy - 37, cx + 3, cy - 49, cx + 6, cy - 34, '#454b63');
    triangle(ctx, cx - 15.4, cy - 36.4, cx - 14.6, cy - 43.4, cx - 9.4, cy - 37.4, '#ef9db8');
    // Content closed eyes.
    ctx.strokeStyle = '#f3e5cf';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx - 13, cy - 27, 3.6, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 3, cy - 27, 3.6, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    circle(ctx, cx - 8, cy - 21, 1.8, '#ef9db8');
    fillRounded(ctx, cx - 16, cy + 2, 9, 12, 4, '#454b63');
    fillRounded(ctx, cx - 4, cy + 2, 9, 12, 4, '#454b63');
  }

  // Stools and crates in front of the stalls.
  for (const sx of [96, 300, 470]) {
    fillRounded(ctx, sx - 17, 456, 34, 9, 4, '#b84a39');
    line(ctx, sx - 12, 465, sx - 15, 488, '#7a4a2e', 4.4);
    line(ctx, sx + 12, 465, sx + 15, 488, '#7a4a2e', 4.4);
  }
  fillRounded(ctx, 196, 452, 38, 36, 3, '#a97c50');
  ctx.strokeStyle = 'rgba(80,52,28,0.8)';
  ctx.lineWidth = 2.4;
  roundedRect(ctx, 196, 452, 38, 36, 3);
  ctx.stroke();
  line(ctx, 196, 452, 234, 488, 'rgba(80,52,28,0.55)', 2.4);
  fillRounded(ctx, 368, 458, 34, 30, 3, '#c98f4e');
  roundedRect(ctx, 368, 458, 34, 30, 3);
  ctx.stroke();
}

/* ------------------------------------------------------------------ */
/* Level 4 — Starlight Observatory                                     */
/* ------------------------------------------------------------------ */

function paintObservatory(ctx, changed) {
  skyGradient(ctx, [[0, '#070d24'], [0.55, '#14234a'], [0.8, '#27406b'], [1, '#1d2c46']]);
  // Milky way: a soft diagonal band of star dust.
  ctx.save();
  ctx.translate(300, 150);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -70, 0, 70);
  band.addColorStop(0, 'rgba(190,205,255,0)');
  band.addColorStop(0.5, 'rgba(190,205,255,0.16)');
  band.addColorStop(1, 'rgba(190,205,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-380, -70, 760, 140);
  ctx.restore();
  scatter(ctx, 131, 170, { x: 4, y: 4, w: 592, h: 330 }, (x, y, rnd) => {
    circle(ctx, x, y, 0.7 + rnd() * 1.5, `rgba(255,255,255,${0.3 + rnd() * 0.7})`);
  });
  sparkle(ctx, 96, 168, 7, 'rgba(255,240,200,0.9)');
  sparkle(ctx, 420, 196, 6, 'rgba(210,225,255,0.85)');
  sparkle(ctx, 556, 240, 6.4, 'rgba(255,240,200,0.8)');

  // Small moon, top left.
  circle(ctx, 70, 62, 22, '#eef1f8');
  circle(ctx, 63, 55, 4.6, 'rgba(180,190,210,0.8)');
  circle(ctx, 78, 70, 3.4, 'rgba(180,190,210,0.7)');
  circle(ctx, 72, 50, 2.6, 'rgba(180,190,210,0.7)');

  // Constellation. Difference d6: an extra bright star joins it.
  const constellation = [[150, 96], [188, 74], [226, 102], [258, 78], [292, 112]];
  ctx.strokeStyle = 'rgba(170,195,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of constellation) {
    circle(ctx, x, y, 3.6, '#ffffff');
    sparkle(ctx, x, y, 9, 'rgba(200,220,255,0.75)');
  }
  if (changed.has('d6')) {
    line(ctx, 226, 102, 214, 140, 'rgba(170,195,255,0.45)', 1.6);
    circle(ctx, 214, 140, 4.2, '#ffffff');
    sparkle(ctx, 214, 140, 12, 'rgba(255,230,170,0.95)');
  }

  // Comet with a tail.
  const cometTail = ctx.createLinearGradient(330, 52, 268, 96);
  cometTail.addColorStop(0, 'rgba(170,225,255,0.85)');
  cometTail.addColorStop(1, 'rgba(170,225,255,0)');
  ctx.fillStyle = cometTail;
  ctx.beginPath();
  ctx.moveTo(330, 46);
  ctx.lineTo(262, 104);
  ctx.lineTo(336, 60);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 334, 53, 7.5, '#dff4ff');
  circle(ctx, 334, 53, 4.4, '#ffffff');

  // Ringed planet — difference d1: the ring is gone.
  const planetGlow = ctx.createRadialGradient(484, 96, 10, 484, 96, 86);
  planetGlow.addColorStop(0, 'rgba(150,190,255,0.35)');
  planetGlow.addColorStop(1, 'rgba(150,190,255,0)');
  ctx.fillStyle = planetGlow;
  ctx.fillRect(392, 4, 190, 190);
  if (!changed.has('d1')) {
    ctx.strokeStyle = 'rgba(240,214,170,0.9)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(484, 96, 58, 16, -0.32, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  }
  const planet = ctx.createLinearGradient(452, 64, 516, 128);
  planet.addColorStop(0, '#f2c98a');
  planet.addColorStop(0.5, '#e8a56b');
  planet.addColorStop(1, '#c97e52');
  circle(ctx, 484, 96, 33, planet);
  ctx.save();
  ctx.beginPath();
  ctx.arc(484, 96, 33, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  ctx.fillRect(448, 82, 74, 8);
  ctx.fillStyle = 'rgba(170,95,55,0.4)';
  ctx.fillRect(448, 102, 74, 7);
  ellipse(ctx, 498, 112, 11, 6, 'rgba(214,90,70,0.75)');
  ctx.restore();
  if (!changed.has('d1')) {
    ctx.strokeStyle = 'rgba(248,226,185,0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(484, 96, 58, 16, -0.32, Math.PI * 0.02, Math.PI * 0.98);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(210,175,130,0.8)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(484, 96, 68, 19, -0.32, Math.PI * 0.05, Math.PI * 0.95);
    ctx.stroke();
  }
  circle(ctx, 540, 150, 8, '#b8cdea'); // little moon of the planet

  // Satellite. Its panels are difference d3.
  ctx.save();
  ctx.translate(368, 158);
  ctx.rotate(-0.28);
  const panel = changed.has('d3') ? '#f28c3c' : '#3e7cb1';
  fillRounded(ctx, -52, -11, 40, 22, 3, panel);
  fillRounded(ctx, 12, -11, 40, 22, 3, panel);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  for (const px of [-42, -32, -22, 22, 32, 42]) line(ctx, px, -11, px, 11, 'rgba(255,255,255,0.45)', 1.4);
  fillRounded(ctx, -13, -14, 26, 28, 5, '#d8dee9');
  fillRounded(ctx, -13, -14, 26, 9, 5, '#f2b134');
  circle(ctx, 0, 5, 5.4, '#43536b');
  line(ctx, 0, 14, 0, 26, '#d8dee9', 3);
  circle(ctx, 0, 29, 3.6, '#ef6f9c');
  ctx.restore();

  // Hills and ground.
  ctx.fillStyle = '#22355a';
  ctx.beginPath();
  ctx.moveTo(0, 384);
  ctx.quadraticCurveTo(150, 336, 320, 378);
  ctx.quadraticCurveTo(470, 412, 600, 372);
  ctx.lineTo(600, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  const ground = ctx.createLinearGradient(0, 404, 0, SCENE_H);
  ground.addColorStop(0, '#2c4a63');
  ground.addColorStop(1, '#1a2c42');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 428);
  ctx.quadraticCurveTo(300, 398, 600, 430);
  ctx.lineTo(600, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  scatter(ctx, 137, 46, { x: 8, y: 420, w: 584, h: 72 }, (x, y, rnd) => {
    ellipse(ctx, x, y, 4 + rnd() * 9, 2.4, 'rgba(255,255,255,0.07)');
  });
  // Path lights.
  for (let i = 0; i < 7; i++) {
    const x = 120 + i * 62;
    const y = 470 + Math.sin(i * 1.2) * 7;
    circle(ctx, x, y, 3.6, '#ffd98a');
    circle(ctx, x, y, 7.5, 'rgba(255,205,120,0.25)');
  }
  // A few pines on the hill.
  pineTree(ctx, 34, 438, 108, '#16283e', '#1d3550');
  pineTree(ctx, 566, 432, 96, '#16283e', '#1d3550');
  pineTree(ctx, 330, 420, 74, '#16283e', '#1d3550');

  // Rocket on its pad, left. Difference d4: an extra porthole.
  groundShadow(ctx, 92, 446, 46);
  fillRounded(ctx, 52, 436, 80, 10, 4, '#43536b');
  const rocketBody = ctx.createLinearGradient(72, 0, 112, 0);
  rocketBody.addColorStop(0, '#dfe6f2');
  rocketBody.addColorStop(0.5, '#ffffff');
  rocketBody.addColorStop(1, '#b9c6da');
  ctx.fillStyle = rocketBody;
  ctx.beginPath();
  ctx.moveTo(74, 436);
  ctx.lineTo(74, 330);
  ctx.quadraticCurveTo(74, 282, 92, 258);
  ctx.quadraticCurveTo(110, 282, 110, 330);
  ctx.lineTo(110, 436);
  ctx.closePath();
  ctx.fill();
  triangle(ctx, 74, 436, 54, 436, 74, 388, '#d64545');
  triangle(ctx, 110, 436, 130, 436, 110, 388, '#d64545');
  ctx.fillStyle = '#d64545';
  ctx.beginPath();
  ctx.moveTo(76, 322);
  ctx.quadraticCurveTo(80, 288, 92, 268);
  ctx.quadraticCurveTo(104, 288, 108, 322);
  ctx.quadraticCurveTo(92, 312, 76, 322);
  ctx.fill();
  fillRounded(ctx, 74, 404, 36, 10, 3, '#f2b134');
  const porthole = (y) => {
    circle(ctx, 92, y, 9.5, '#43536b');
    circle(ctx, 92, y, 7, '#9fd8f2');
    circle(ctx, 89.4, y - 2.6, 2.2, '#ffffff');
  };
  porthole(342);
  porthole(372);
  if (changed.has('d4')) porthole(312);
  // Flag beside the rocket.
  line(ctx, 142, 444, 142, 384, '#aebfd2', 3.4);
  ctx.fillStyle = '#2a6f97';
  ctx.beginPath();
  ctx.moveTo(142, 384);
  ctx.quadraticCurveTo(158, 378, 172, 386);
  ctx.quadraticCurveTo(158, 394, 142, 400);
  ctx.closePath();
  ctx.fill();
  star5(ctx, 156, 390, 6, '#ffd66e');

  // Observatory: drum building, dome, slit and telescope (d2: its angle).
  groundShadow(ctx, 238, 462, 104);
  fillRounded(ctx, 160, 356, 156, 104, 8, '#cdd8ea');
  fillRounded(ctx, 160, 356, 156, 16, 8, '#aebfd2');
  for (let i = 0; i < 5; i++) line(ctx, 186 + i * 27, 376, 186 + i * 27, 452, 'rgba(90,110,140,0.35)', 2.4);
  fillRounded(ctx, 222, 404, 32, 56, 14, '#43536b');
  circle(ctx, 246, 434, 3, '#ffd98a');
  fillRounded(ctx, 178, 392, 24, 28, 5, '#ffd98a');
  fillRounded(ctx, 276, 392, 24, 28, 5, '#ffd98a');
  ctx.strokeStyle = '#7d8fae';
  ctx.lineWidth = 2.6;
  roundedRect(ctx, 178, 392, 24, 28, 5);
  ctx.stroke();
  roundedRect(ctx, 276, 392, 24, 28, 5);
  ctx.stroke();
  // Dome.
  const dome = ctx.createLinearGradient(160, 268, 316, 360);
  dome.addColorStop(0, '#eef3fb');
  dome.addColorStop(1, '#a9bcd6');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(238, 358, 80, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,130,165,0.55)';
  ctx.lineWidth = 2.4;
  for (const r of [58, 36]) {
    ctx.beginPath();
    ctx.arc(238, 358, r, Math.PI, 0);
    ctx.stroke();
  }
  // Slit opening.
  ctx.fillStyle = '#1c2b4a';
  ctx.beginPath();
  ctx.moveTo(248, 358);
  ctx.lineTo(262, 284);
  ctx.quadraticCurveTo(276, 278, 284, 290);
  ctx.lineTo(282, 358);
  ctx.closePath();
  ctx.fill();
  // Telescope tube poking out of the slit.
  ctx.save();
  ctx.translate(262, 344);
  ctx.rotate(changed.has('d2') ? -1.02 : -0.62);
  fillRounded(ctx, -13, -96, 26, 104, 9, '#f2b134');
  fillRounded(ctx, -16, -104, 32, 20, 7, '#d64545');
  fillRounded(ctx, -13, -58, 26, 10, 4, '#c97e2b');
  fillRounded(ctx, -8, 4, 16, 20, 5, '#43536b');
  ctx.restore();
  circle(ctx, 262, 344, 11, '#5a6b85');

  // Control house. One window is difference d5.
  groundShadow(ctx, 428, 462, 76);
  fillRounded(ctx, 366, 386, 124, 74, 6, '#e8dcc8');
  triangle(ctx, 356, 390, 500, 390, 428, 344, '#8a4a5e');
  fillRounded(ctx, 356, 384, 144, 10, 4, 'rgba(60,35,45,0.5)');
  fillRounded(ctx, 414, 416, 28, 44, 12, '#6b4a2f');
  circle(ctx, 435, 440, 2.8, '#ffd98a');
  fillRounded(ctx, 380, 402, 24, 26, 4, '#ffd98a');
  fillRounded(ctx, 452, 402, 24, 26, 4, changed.has('d5') ? '#3a4a68' : '#ffd98a');
  ctx.strokeStyle = '#9a7a5a';
  ctx.lineWidth = 2.6;
  roundedRect(ctx, 380, 402, 24, 26, 4);
  ctx.stroke();
  roundedRect(ctx, 452, 402, 24, 26, 4);
  ctx.stroke();
  line(ctx, 392, 402, 392, 428, '#9a7a5a', 2);
  line(ctx, 464, 402, 464, 428, '#9a7a5a', 2);
  // Chimney smoke curls.
  fillRounded(ctx, 462, 346, 15, 28, 2, '#9a6a52');
  cloud(ctx, 478, 330, 36, 'rgba(220,230,245,0.5)');
  cloud(ctx, 494, 314, 27, 'rgba(220,230,245,0.38)');

  // Dish antenna. Difference d7: it tilts the other way.
  groundShadow(ctx, 538, 466, 42);
  line(ctx, 538, 462, 538, 404, '#8fa3bd', 7);
  line(ctx, 538, 462, 514, 466, '#8fa3bd', 5);
  line(ctx, 538, 462, 562, 466, '#8fa3bd', 5);
  ctx.save();
  ctx.translate(538, 396);
  ctx.rotate(changed.has('d7') ? 0.62 : -0.5);
  ctx.fillStyle = '#eef3fb';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a9bcd6';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 0, 2, 0, -26, '#8fa3bd', 3.4);
  circle(ctx, 0, -28, 5.4, '#d64545');
  ctx.restore();

  // Astronaut waving by the dome door.
  const ax = 330;
  const ay = 452;
  groundShadow(ctx, ax, ay + 26, 24);
  fillRounded(ctx, ax - 15, ay - 26, 30, 36, 12, '#eef3fb');
  fillRounded(ctx, ax - 9, ay - 18, 18, 16, 5, '#c3d2e8');
  circle(ctx, ax - 4, ay - 12, 2.6, '#d64545');
  circle(ctx, ax + 4, ay - 12, 2.6, '#2a9d8f');
  fillRounded(ctx, ax - 14, ay + 8, 11, 18, 5, '#dfe8f5');
  fillRounded(ctx, ax + 3, ay + 8, 11, 18, 5, '#dfe8f5');
  // Raised waving arm and resting arm.
  ctx.strokeStyle = '#eef3fb';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 13, ay - 20);
  ctx.quadraticCurveTo(ax + 28, ay - 34, ax + 30, ay - 50);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax - 13, ay - 18);
  ctx.quadraticCurveTo(ax - 24, ay - 6, ax - 22, ay + 8);
  ctx.stroke();
  circle(ctx, ax + 30, ay - 52, 6.4, '#eef3fb');
  // Helmet.
  circle(ctx, ax, ay - 42, 17, '#eef3fb');
  ellipse(ctx, ax, ay - 42, 12.5, 11, '#2c4a7a');
  ellipse(ctx, ax - 4, ay - 47, 5, 3.4, 'rgba(190,225,255,0.85)', -0.5);
  circle(ctx, ax + 6, ay - 38, 2.2, 'rgba(255,255,255,0.8)');

  // Little rover, bottom right.
  groundShadow(ctx, 468, 492, 52);
  fillRounded(ctx, 428, 452, 76, 26, 8, '#d8dee9');
  fillRounded(ctx, 428, 452, 76, 10, 8, '#f2b134');
  fillRounded(ctx, 442, 460, 20, 12, 3, '#3e7cb1');
  line(ctx, 488, 452, 488, 420, '#aebfd2', 4.4);
  fillRounded(ctx, 474, 406, 28, 17, 5, '#eef3fb');
  circle(ctx, 483, 414, 4.4, '#26303f');
  circle(ctx, 495, 414, 4.4, '#26303f');
  circle(ctx, 484.4, 412.6, 1.5, '#ffffff');
  circle(ctx, 496.4, 412.6, 1.5, '#ffffff');
  for (const wx of [440, 468, 496]) {
    circle(ctx, wx, 484, 12, '#33415c');
    circle(ctx, wx, 484, 5.4, '#aebfd2');
  }
  line(ctx, 504, 462, 528, 446, '#aebfd2', 5);
  circle(ctx, 531, 444, 5, '#d64545');
}

/** Paint one level's scene. `changed` holds the applied difference ids. */
export function paintScene(ctx, levelId, changed) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  if (levelId === 'harbor') paintHarbor(ctx, changed);
  else if (levelId === 'camp') paintCamp(ctx, changed);
  else if (levelId === 'market') paintMarket(ctx, changed);
  else paintObservatory(ctx, changed);
  // Gentle vignette so both panels share one photographic feel.
  const v = ctx.createRadialGradient(300, 240, 240, 300, 250, 470);
  v.addColorStop(0, 'rgba(10,10,30,0)');
  v.addColorStop(1, 'rgba(10,10,30,0.16)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.restore();
}
