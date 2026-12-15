// Double Take! — game state, input, HUD and the render loop.
// Two panels show the same painted scene; the right one carries the level's
// changes. Click a change on either panel to ring it on both.

import { LEVELS } from './levels.js';
import { paintScene } from './scene-painters.js';
import { SCENE_W, SCENE_H } from './draw-helpers.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const panelCtx = panels.map((c) => c.getContext('2d'));
const SCALE = 2; // canvas pixels per scene unit (1200x1000 backing store)

// Offscreen renders of the two pictures, repainted only when the level changes.
const sceneCache = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of sceneCache) {
  c.width = SCENE_W * SCALE;
  c.height = SCENE_H * SCALE;
}

const state = {
  screen: 'title', // title | playing | paused | won | lost
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(), // diff id -> timestamp, for the ring pop animation
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  levelScore: 0,
  timeLeft: 0,
  streak: 0,
  lastFindAt: -Infinity,
  hintTarget: null, // { diff, until }
  particles: [],
  popups: [],
  wrongMarks: [], // { panel, x, y, at }
  crosshair: { panel: 1, x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  stars: loadStars(),
  shotMode: false,
  shotClock: 0,
  lastTickSecond: -1,
};

function loadStars() {
  try {
    return JSON.parse(localStorage.getItem('double-take-stars') || '{}');
  } catch {
    return {};
  }
}

function saveStars() {
  try {
    localStorage.setItem('double-take-stars', JSON.stringify(state.stars));
  } catch {
    /* storage unavailable (e.g. some file:// setups) — stars just won't persist */
  }
}

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;
const now = () => (state.shotMode ? state.shotClock : performance.now());

/* ------------------------------------------------------------------ */
/* Level setup                                                         */
/* ------------------------------------------------------------------ */

function renderSceneCache() {
  const lvl = level();
  const changed = new Set(lvl.differences.map((d) => d.id));
  sceneCache.forEach((canvas, i) => {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    paintScene(ctx, lvl.id, i === 0 ? new Set() : changed);
  });
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.levelScore = 0;
  if (!keepScore) state.score = 0;
  state.timeLeft = level().time;
  state.streak = 0;
  state.lastFindAt = -Infinity;
  state.hintTarget = null;
  state.particles = [];
  state.popups = [];
  state.wrongMarks = [];
  state.lastTickSecond = -1;
  state.screen = 'playing';
  renderSceneCache();
  buildLevelButtons();
  updateHud();
  hideOverlay();
  announce(`${level().name}. Find ${level().differences.length} differences.`);
}

function buildLevelButtons() {
  const nav = $('levels');
  nav.innerHTML = '';
  LEVELS.forEach((lvl, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-btn' + (i === state.levelIndex ? ' active' : '');
    const stars = state.stars[lvl.id] || 0;
    btn.innerHTML = `${i + 1}. ${lvl.name}` +
      (stars ? `<span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>` : '');
    btn.addEventListener('click', () => {
      sound.playClick();
      startLevel(i);
    });
    nav.appendChild(btn);
  });
}

/* ------------------------------------------------------------------ */
/* HUD                                                                 */
/* ------------------------------------------------------------------ */

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const lvl = level();
  $('level-title').textContent = lvl.name;
  $('level-tagline').textContent = lvl.tagline;
  $('score').textContent = state.score.toLocaleString('en-US');
  $('changed-count').textContent = `${lvl.differences.length} changes hidden here`;
  const pips = $('pips');
  pips.innerHTML = '';
  lvl.differences.forEach((d) => {
    const pip = document.createElement('div');
    pip.className = 'pip' + (state.found.has(d.id) ? ' found' : '');
    pips.appendChild(pip);
  });
  const left = remaining();
  $('remaining').innerHTML = left === 0 ? '<b>All found!</b>' : `<b>${left}</b> to find`;
  $('mistakes').innerHTML = `Mistakes <b>${state.mistakes}</b>`;
  $('hint-count').textContent = `(${state.hintsLeft})`;
  $('hint-btn').disabled = state.hintsLeft <= 0 || state.screen !== 'playing';
  updateTimerHud();
}

function updateTimerHud() {
  const frac = Math.max(0, state.timeLeft / level().time);
  const bar = $('timer-bar');
  bar.style.width = `${frac * 100}%`;
  bar.classList.toggle('low', state.timeLeft <= 20);
  const text = $('timer-text');
  text.textContent = formatTime(state.timeLeft);
  text.classList.toggle('low', state.timeLeft <= 20 && state.screen === 'playing');
}

function announce(message) {
  $('status').textContent = message;
}

/* ------------------------------------------------------------------ */
/* Marking differences                                                 */
/* ------------------------------------------------------------------ */

function burst(x, y) {
  const colors = ['#ffd66e', '#4ade80', '#7fd8c9', '#ef6f9c', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 60,
      born: now(),
      life: 620 + Math.random() * 420,
      size: 2.4 + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

function markAt(panel, x, y) {
  if (state.screen !== 'playing') return;
  const lvl = level();
  // Nearest unfound difference whose ring contains the click.
  let best = null;
  let bestDist = Infinity;
  for (const d of lvl.differences) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= Math.max(d.r, 30) && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (best) {
    const t = now();
    state.streak = t - state.lastFindAt < 8000 ? state.streak + 1 : 0;
    state.lastFindAt = t;
    const points = 100 + state.streak * 20;
    state.found.add(best.id);
    state.foundAt.set(best.id, t);
    state.levelScore += points;
    state.score += points;
    if (state.hintTarget && state.hintTarget.diff.id === best.id) state.hintTarget = null;
    burst(best.x, best.y);
    state.popups.push({ x: best.x, y: best.y - best.r - 8, text: `+${points}`, born: t, color: '#4ade80' });
    if (state.streak >= 2) {
      state.popups.push({ x: best.x, y: best.y - best.r - 34, text: `Streak x${state.streak + 1}!`, born: t, color: '#ffd66e' });
    }
    sound.playFind(state.streak);
    announce(`Found: ${best.label}. ${remaining()} to find.`);
    updateHud();
    if (remaining() === 0) winLevel();
    return;
  }
  // Clicking an already-found ring is free; anywhere else is a mistake.
  const already = lvl.differences.some(
    (d) => state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 30),
  );
  if (already) return;
  state.mistakes += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.levelScore = Math.max(0, state.levelScore - 25);
  state.score = Math.max(0, state.score - 25);
  state.wrongMarks.push({ panel, x, y, at: now() });
  state.popups.push({ x, y: y - 18, text: '−5s', born: now(), color: '#fb7185', panel });
  sound.playWrong();
  announce(`Not a difference. Minus five seconds. ${remaining()} to find.`);
  updateHud();
  if (state.timeLeft <= 0) loseLevel();
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = level().differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.levelScore = Math.max(0, state.levelScore - 50);
  state.score = Math.max(0, state.score - 50);
  state.hintTarget = { diff, until: now() + 2600 };
  sound.playHint();
  announce('Hint: watch the pulsing ring.');
  updateHud();
}

function starsForRun() {
  if (state.mistakes <= 1 && state.hintsUsed === 0) return 3;
  if (state.mistakes <= 3 && state.hintsUsed <= 1) return 2;
  return 1;
}

function winLevel() {
  state.screen = 'won';
  const timeBonus = Math.ceil(state.timeLeft) * 5;
  state.levelScore += timeBonus;
  state.score += timeBonus;
  const stars = starsForRun();
  const id = level().id;
  if (stars > (state.stars[id] || 0)) {
    state.stars[id] = stars;
    saveStars();
  }
  sound.playWin();
  buildLevelButtons();
  updateHud();
  const isLast = state.levelIndex === LEVELS.length - 1;
  const totalStars = LEVELS.reduce((sum, l) => sum + (state.stars[l.id] || 0), 0);
  showOverlay(`
    <div class="big-stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></div>
    <h2>${isLast ? 'Master of the Double Take!' : 'Scene cleared!'}</h2>
    <p>${level().name} — every difference found with ${formatTime(state.timeLeft)} to spare.</p>
    <div class="breakdown">
      <div><span>Finds &amp; streaks</span><span>${state.levelScore - timeBonus}</span></div>
      <div><span>Time bonus</span><span>+${timeBonus}</span></div>
      <div><span>Mistakes / hints</span><span>${state.mistakes} / ${state.hintsUsed}</span></div>
      <div><span>Level score</span><span>${state.levelScore}</span></div>
    </div>
    <ul class="found-list">
      ${level().differences.map((d) => `<li>${d.label}</li>`).join('')}
    </ul>
    ${isLast ? `<p>You hold ${totalStars} of ${LEVELS.length * 3} stars across all four scenes.</p>` : ''}
    <div class="buttons">
      ${isLast
        ? '<button class="primary" data-action="again">Play again from Harbor Morning</button>'
        : `<button class="primary" data-action="next">Next scene: ${LEVELS[state.levelIndex + 1].name} →</button>`}
      <button data-action="replay">Replay this scene</button>
    </div>
  `);
}

function loseLevel() {
  state.screen = 'lost';
  sound.playLose();
  updateHud();
  showOverlay(`
    <h2>Time's up!</h2>
    <p>${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}.
       The rings below show where they were — study them, then take your revenge.</p>
    <div class="buttons">
      <button class="primary" data-action="replay">Try again</button>
      <button data-action="close">Look at the answers</button>
    </div>
  `);
}

/* ------------------------------------------------------------------ */
/* Overlays                                                            */
/* ------------------------------------------------------------------ */

function showOverlay(html) {
  const overlay = $('overlay');
  overlay.innerHTML = `<div class="card">${html}</div>`;
  overlay.classList.add('show');
  overlay.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playClick();
      const action = btn.dataset.action;
      if (action === 'next') startLevel(state.levelIndex + 1);
      else if (action === 'replay') startLevel(state.levelIndex);
      else if (action === 'again') startLevel(0, false);
      else if (action === 'play') startLevel(state.levelIndex, false);
      else if (action === 'resume') resumeGame();
      else if (action === 'close') hideOverlay();
    });
  });
}

function hideOverlay() {
  $('overlay').classList.remove('show');
  $('overlay').innerHTML = '';
}

function showTitle() {
  state.screen = 'title';
  showOverlay(`
    <h2>Double Take!</h2>
    <p>Two pictures, nearly twins. The right one hides a handful of changes —
       a flown-away seagull, a moon that filled in, a cat who wandered off.</p>
    <div class="howto">
      <div><b>👀 Compare</b>Study both panels. Every change is fair, none is tiny.</div>
      <div><b>🎯 Click</b>Mark a difference on either picture to ring it on both.</div>
      <div><b>⏱ Beat the clock</b>Wrong clicks cost 5 seconds. Quick finds build streaks.</div>
    </div>
    <p>Four scenes, rising difficulty: Harbor Morning → Forest Camp → Night Market → Starlight Observatory.</p>
    <div class="buttons">
      <button class="primary" data-action="play">Start hunting</button>
    </div>
  `);
}

function pauseGame() {
  if (state.screen !== 'playing') return;
  state.screen = 'paused';
  showOverlay(`
    <h2>Paused</h2>
    <p>${level().name} · ${remaining()} to find · ${formatTime(state.timeLeft)} left on the clock.</p>
    <div class="buttons">
      <button class="primary" data-action="resume">Keep hunting</button>
      <button data-action="replay">Restart scene</button>
    </div>
  `);
  updateHud();
}

function resumeGame() {
  if (state.screen !== 'paused') return;
  state.screen = 'playing';
  hideOverlay();
  updateHud();
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

function drawFoundRing(ctx, d, t) {
  const age = t - (state.foundAt.get(d.id) ?? t);
  const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.22 : 1;
  const r = d.r * pop;
  ctx.save();
  ctx.strokeStyle = 'rgba(20,60,35,0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Check badge at the ring's top right.
  const bx = d.x + r * 0.72;
  const by = d.y - r * 0.72;
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(bx, by, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.8);
  ctx.lineTo(bx + 6, by - 4.6);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(panelIndex, t) {
  const ctx = panelCtx[panelIndex];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(sceneCache[panelIndex], 0, 0);
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

  // Reveal rings after a loss, so the answers can be studied.
  if (state.screen === 'lost') {
    for (const d of level().differences) {
      if (state.found.has(d.id)) continue;
      const pulse = 1 + Math.sin(t / 260) * 0.06;
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const d of level().differences) {
    if (state.found.has(d.id)) drawFoundRing(ctx, d, t);
  }

  // Hint: a shrinking double ring on one unfound difference.
  if (state.hintTarget && t < state.hintTarget.until) {
    const d = state.hintTarget.diff;
    const phase = (t % 900) / 900;
    for (const offset of [0, 0.5]) {
      const p = (phase + offset) % 1;
      ctx.strokeStyle = `rgba(255,214,110,${0.95 - p * 0.75})`;
      ctx.lineWidth = 4.4 - p * 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r + 34 - p * 30, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd66e';
    ctx.font = '800 21px "Avenir Next", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💡', d.x, d.y - d.r - 16);
  }

  // Wrong-click X marks (only on the panel that was clicked).
  state.wrongMarks = state.wrongMarks.filter((m) => t - m.at < 750);
  for (const m of state.wrongMarks) {
    if (m.panel !== panelIndex) continue;
    const age = (t - m.at) / 750;
    const shake = Math.sin((t - m.at) / 28) * 3 * (1 - age);
    ctx.save();
    ctx.translate(m.x + shake, m.y);
    ctx.globalAlpha = 1 - age * 0.55;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, -13);
    ctx.lineTo(13, 13);
    ctx.moveTo(13, -13);
    ctx.lineTo(-13, 13);
    ctx.stroke();
    ctx.restore();
  }

  // Confetti particles burst on both panels at once.
  for (const p of state.particles) {
    const age = (t - p.born) / 1000;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 210 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - (t - p.born) / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Score popups float up from the find (panel-specific ones stay put).
  for (const pop of state.popups) {
    if (pop.panel !== undefined && pop.panel !== panelIndex) continue;
    const age = (t - pop.born) / 1150;
    if (age > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    ctx.font = '900 27px "Avenir Next", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(15,18,40,0.75)';
    const y = pop.y - age * 44;
    ctx.strokeText(pop.text, pop.x, y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, y);
    ctx.restore();
  }

  // Keyboard crosshair.
  if (state.crosshair.visible && state.crosshair.panel === panelIndex && state.screen === 'playing') {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = 'rgba(15,18,40,0.7)';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd66e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y);
    ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9);
    ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.fillStyle = '#ffd66e';
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ------------------------------------------------------------------ */
/* Main loop                                                           */
/* ------------------------------------------------------------------ */

let lastFrame = performance.now();

function frame(t) {
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (state.screen === 'playing' && !state.shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sound.playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimerHud();
      loseLevel();
    } else {
      updateTimerHud();
    }
  }
  const drawT = state.shotMode ? state.shotClock : t;
  state.particles = state.particles.filter((p) => drawT - p.born < p.life);
  state.popups = state.popups.filter((p) => drawT - p.born < 1150);
  drawPanel(0, drawT);
  drawPanel(1, drawT);
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */

panels.forEach((canvas, panelIndex) => {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * SCENE_W;
    const y = ((event.clientY - rect.top) / rect.height) * SCENE_H;
    state.crosshair.visible = false;
    markAt(panelIndex, x, y);
  });
});

$('hint-btn').addEventListener('click', useHint);
$('pause-btn').addEventListener('click', () => {
  if (state.screen === 'playing') pauseGame();
  else if (state.screen === 'paused') resumeGame();
});
$('restart-btn').addEventListener('click', () => {
  sound.playClick();
  startLevel(state.levelIndex);
});
$('mute-btn').addEventListener('click', (event) => {
  sound.setMuted(!sound.isMuted());
  event.currentTarget.textContent = sound.isMuted() ? '🔇' : '🔊';
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= String(LEVELS.length)) {
    startLevel(Number(key) - 1);
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') {
    if (state.screen === 'playing') pauseGame();
    else if (state.screen === 'paused') resumeGame();
  } else if (key === 'r') startLevel(state.levelIndex);
  else if (key === 'm') $('mute-btn').click();
  else if (key === 'n' && state.screen === 'won' && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1);
  } else if (key === 'tab') {
    event.preventDefault();
    state.crosshair.panel = 1 - state.crosshair.panel;
    state.crosshair.visible = true;
  } else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(key)) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 15;
    const ch = state.crosshair;
    ch.visible = true;
    if (key === 'arrowleft' || key === 'a') ch.x -= step;
    if (key === 'arrowright' || key === 'd') ch.x += step;
    if (key === 'arrowup' || key === 'w') ch.y -= step;
    if (key === 'arrowdown' || key === 's') ch.y += step;
    ch.x = Math.max(8, Math.min(SCENE_W - 8, ch.x));
    ch.y = Math.max(8, Math.min(SCENE_H - 8, ch.y));
  } else if ((key === 'enter' || key === ' ') && state.crosshair.visible) {
    event.preventDefault();
    markAt(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
  }
});

/* ------------------------------------------------------------------ */
/* Screenshot poses (?shot=harbor|camp|market|win)                     */
/* Real game states, frozen mid-hunt, so the maker can photograph     */
/* the game exactly as a player meets it.                             */
/* ------------------------------------------------------------------ */

function poseForScreenshot(name) {
  state.shotMode = true;
  state.shotClock = 4200;
  sound.setMuted(true);
  const poses = {
    harbor: { level: 0, found: ['d1', 'd4'], timeLeft: 97, score: 240, mistakes: 1, hintsLeft: 3 },
    camp: { level: 1, found: ['d1', 'd2', 'd5'], timeLeft: 86, score: 610, mistakes: 0, hintsLeft: 2, hint: 'd3' },
    market: { level: 2, found: ['d1', 'd3', 'd4'], timeLeft: 118, score: 980, mistakes: 2, hintsLeft: 3 },
    win: { level: 3, found: 'all', timeLeft: 64, score: 1740, mistakes: 1, hintsLeft: 3, win: true },
  };
  const pose = poses[name];
  if (!pose) return false;
  startLevel(pose.level, false);
  const lvl = level();
  const foundIds = pose.found === 'all' ? lvl.differences.map((d) => d.id) : pose.found;
  foundIds.forEach((id, i) => {
    state.found.add(id);
    state.foundAt.set(id, state.shotClock - 900 - i * 60);
  });
  state.timeLeft = pose.timeLeft;
  state.score = pose.score;
  state.levelScore = pose.score;
  state.mistakes = pose.mistakes;
  state.hintsLeft = pose.hintsLeft;
  state.hintsUsed = lvl.hints - pose.hintsLeft;
  if (pose.hint) {
    const diff = lvl.differences.find((d) => d.id === pose.hint);
    state.hintTarget = { diff, until: state.shotClock + 60000 };
  }
  // A find in flight: confetti and a score popup over the newest ring.
  const newest = lvl.differences.find((d) => d.id === foundIds[foundIds.length - 1]);
  if (newest && !pose.win) {
    burst(newest.x, newest.y);
    for (const p of state.particles) p.born = state.shotClock - 260;
    state.popups.push({
      x: newest.x, y: newest.y - newest.r - 8,
      text: '+120', born: state.shotClock - 260, color: '#4ade80',
    });
  }
  if (pose.win) {
    state.stars = { harbor: 3, camp: 2, market: 3 };
    state.screen = 'playing';
    winLevel();
  }
  updateHud();
  return true;
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

const shot = new URLSearchParams(location.search).get('shot');
if (!shot || !poseForScreenshot(shot)) {
  state.levelIndex = 0;
  state.timeLeft = level().time;
  state.hintsLeft = level().hints;
  renderSceneCache();
  buildLevelButtons();
  updateHud();
  showTitle();
}
requestAnimationFrame(frame);
