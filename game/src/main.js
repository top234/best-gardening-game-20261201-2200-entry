// Sunpetal Garden — entry point: canvas setup, game loop, input wiring and
// the ?shot= staging mode used for the entry's screenshots.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld } from './world.js';
import { drawScene } from './render.js';
import { handleClick, handleKey, toGameCoords } from './input.js';
import { createShotWorld } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = shotName ? createShotWorld(shotName, seed) : createWorld(seed);
let lastMessage = '';

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function announce() {
  if (world.message !== lastMessage) {
    lastMessage = world.message;
    status.textContent = world.message;
  }
}

function frame(t) {
  // Fit the 1280x720 garden into the window, letterboxed.
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const ox = (canvas.width - VIEW_W * scale) / 2;
  const oy = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1d331f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawScene(ctx, world, t);
  // Decay particles and the night fade.
  for (const p of world.particles) {
    p.life -= 1 / 60;
    p.x += p.vx / 60;
    p.y += p.vy / 60;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  if (world.night > 0) world.night = Math.max(0, world.night - 0.01);
  announce();
  if (!shotName) requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  world.mouse.x = p.x;
  world.mouse.y = p.y;
  world.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { world.mouse.inside = false; });
canvas.addEventListener('click', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  handleClick(world, p.x, p.y, (action) => {
    if (action === 'endday' && world.goalReached) sfx.goal();
  });
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  handleKey(world, e.key, (action) => {
    if (action === 'endday' && world.goalReached) sfx.goal();
  });
});

if (shotName) {
  // Staging mode: render one deterministic frame for the screenshot.
  frame(0);
  document.title = `Sunpetal Garden — shot ${shotName}`;
} else {
  requestAnimationFrame(frame);
}
