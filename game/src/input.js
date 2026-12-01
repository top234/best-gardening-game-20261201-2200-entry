// Sunpetal Garden — mouse and keyboard input, mapped to canvas coordinates.
import { TOOLS, CROPS, GRID_COLS, GRID_ROWS } from './config.js';
import { plotFromPoint } from './world.js';
import { till, plant, water, harvest, refillCan, buySeed, endDay } from './crops.js';
import { sfx, setMuted } from './audio.js';

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

// Clickable UI rectangles the renderer draws; filled in by render.js.
export const ui = {
  endDay: null,
  well: null,
  mute: null,
  tools: [],
  seedRows: [],
};

function inside(x, y, r) {
  return r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function handleClick(world, x, y, onAction) {
  if (inside(x, y, ui.endDay)) { endDay(world); sfx.night(); onAction('endday'); return; }
  if (inside(x, y, ui.well)) { if (refillCan(world)) sfx.water(); else sfx.error(); onAction('well'); return; }
  if (inside(x, y, ui.mute)) { world.muted = !world.muted; setMuted(world.muted); onAction('mute'); return; }
  for (const t of ui.tools) {
    if (inside(x, y, t.rect)) { world.tool = t.id; sfx.click(); onAction('tool'); return; }
  }
  for (const s of ui.seedRows) {
    if (inside(x, y, s.buyRect)) { if (buySeed(world, s.id)) sfx.buy(); else sfx.error(); onAction('buy'); return; }
    if (inside(x, y, s.rect)) { world.selectedSeed = s.id; world.tool = 'seed'; sfx.click(); onAction('seed'); return; }
  }
  const hit = plotFromPoint(world, x, y);
  if (hit) {
    let ok = false;
    if (world.tool === 'hoe') ok = till(world, hit.plot);
    else if (world.tool === 'seed') ok = plant(world, hit.plot);
    else if (world.tool === 'water') ok = water(world, hit.plot);
    else if (world.tool === 'harvest') ok = harvest(world, hit.plot);
    if (ok) {
      if (world.tool === 'hoe') sfx.till();
      else if (world.tool === 'seed') sfx.plant();
      else if (world.tool === 'water') sfx.water();
      else if (world.tool === 'harvest') sfx.harvest();
      spawnPuff(world, x, y);
    } else {
      sfx.error();
    }
    onAction('plot');
    return;
  }
  onAction('none');
}

function spawnPuff(world, x, y) {
  for (let i = 0; i < 8; i++) {
    world.particles.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, life: 0.6, max: 0.6 });
  }
}

export function handleKey(world, key, onAction) {
  const k = key.toLowerCase();
  if (k === ' ') { endDay(world); sfx.night(); onAction('endday'); return true; }
  if (k === 'm') { world.muted = !world.muted; setMuted(world.muted); onAction('mute'); return true; }
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) { world.tool = tool.id; sfx.click(); onAction('tool'); return true; }
  const seedIndex = ['5', '6', '7', '8', '9'].indexOf(k);
  if (seedIndex >= 0 && seedIndex < CROPS.length) {
    world.selectedSeed = CROPS[seedIndex].id;
    world.tool = 'seed';
    sfx.click();
    onAction('seed');
    return true;
  }
  return false;
}

export function gridSize() {
  return { cols: GRID_COLS, rows: GRID_ROWS };
}
