// Sunpetal Garden — all drawing: sky, beds, crops at four growth stages,
// HUD, season calendar, seed shop, harvest basket, tools and the watering
// can in the player's hand. Every picture is drawn on the canvas; no images.
import { CROPS, TOOLS, VIEW_W, VIEW_H, GOAL_COINS, CAN_CAPACITY, SEASONS, SEASON_DAYS, GRID_COLS, GRID_ROWS, PLOT_W, PLOT_H, GRID_X, GRID_Y, seasonOf, dayInSeason, cropById } from './config.js';
import { plotRect, stageOf, isRipe } from './world.js';
import { ui } from './input.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- crops: four visibly different stages ----
function drawCrop(ctx, crop, stage, cx, baseY, t, ripe) {
  const sway = Math.sin(t / 500 + cx) * 1.5;
  if (stage === 0) {
    // Sprout: two tiny leaves on a short stem.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 14); ctx.stroke();
    leaf(ctx, cx + sway, baseY - 12, 14, -0.7, crop.leaf);
    leaf(ctx, cx + sway, baseY - 12, 14, 0.7 + Math.PI, crop.leaf);
    return;
  }
  if (stage === 1) {
    // Young plant: stem with leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - 22, cx + sway * 2, baseY - 36); ctx.stroke();
    leaf(ctx, cx, baseY - 16, 20, -0.9, crop.leaf);
    leaf(ctx, cx, baseY - 24, 20, 0.9 + Math.PI, crop.leaf);
    leaf(ctx, cx + sway, baseY - 34, 16, -0.4, crop.leaf);
    return;
  }
  if (stage === 2) {
    // Flowering / young fruit: taller, with buds in the crop's flower colour.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - 28, cx + sway * 2, baseY - 48); ctx.stroke();
    leaf(ctx, cx, baseY - 20, 24, -0.9, crop.leaf);
    leaf(ctx, cx, baseY - 30, 24, 0.9 + Math.PI, crop.leaf);
    leaf(ctx, cx + sway, baseY - 42, 20, -0.5, crop.leaf);
    for (const [dx, dy] of [[-10, -50], [6, -54], [0, -44]]) {
      circle(ctx, cx + dx + sway, baseY + dy, 5, crop.flower);
      circle(ctx, cx + dx + sway, baseY + dy, 2.5, '#ffffff');
    }
    return;
  }
  // Stage 3: mature and ready — a full plant with fruit, glowing when ripe.
  if (ripe) {
    const pulse = 0.5 + 0.5 * Math.sin(t / 300);
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.2 * pulse;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 26, 34, 30, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (crop.id === 'moonmelon') {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 20, baseY); ctx.quadraticCurveTo(cx, baseY - 26, cx + 22, baseY - 4); ctx.stroke();
    leaf(ctx, cx - 8, baseY - 14, 22, -0.8, crop.leaf);
    leaf(ctx, cx + 10, baseY - 16, 22, 0.8 + Math.PI, crop.leaf);
    circle(ctx, cx + 6, baseY - 12, 17, crop.berry);
    ctx.strokeStyle = '#8bc34a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + 6, baseY - 12, 11, 0.3, 2.4); ctx.stroke();
    return;
  }
  if (crop.id === 'starcarrot') {
    ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 4;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, baseY - 8);
      ctx.quadraticCurveTo(cx + dx + sway, baseY - 30, cx + dx * 1.4, baseY - 44); ctx.stroke();
      leaf(ctx, cx + dx, baseY - 38, 18, -0.6, '#37b24d');
    }
    ctx.fillStyle = crop.berry;
    ctx.beginPath(); ctx.moveTo(cx - 12, baseY - 10); ctx.lineTo(cx + 12, baseY - 10); ctx.lineTo(cx, baseY + 12); ctx.closePath(); ctx.fill();
    return;
  }
  // Bushy fruit crops: sunberry, cloudbean, ember pepper.
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, baseY - 18); ctx.lineTo(cx - 16, baseY - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, baseY - 18); ctx.lineTo(cx + 16, baseY - 34); ctx.stroke();
  leaf(ctx, cx - 14, baseY - 30, 22, -1.1, crop.leaf);
  leaf(ctx, cx + 14, baseY - 30, 22, 1.1 + Math.PI, crop.leaf);
  leaf(ctx, cx + sway, baseY - 40, 20, -0.4, crop.leaf);
  const fruits = crop.id === 'cloudbean'
    ? [[-12, -26], [4, -34], [14, -22]]
    : [[-14, -30], [0, -42], [14, -28], [-4, -20]];
  for (const [dx, dy] of fruits) {
    if (crop.id === 'cloudbean') {
      ctx.fillStyle = crop.berry;
      rr(ctx, cx + dx - 3, baseY + dy - 8, 7, 16, 3); ctx.fill();
    } else if (crop.id === 'emberpepper') {
      ctx.fillStyle = crop.berry;
      ctx.beginPath(); ctx.ellipse(cx + dx, baseY + dy, 5, 9, 0.4, 0, Math.PI * 2); ctx.fill();
    } else {
      circle(ctx, cx + dx, baseY + dy, 6, crop.berry);
      circle(ctx, cx + dx - 2, baseY + dy - 2, 2, '#ffffff');
    }
  }
  if (ripe) {
    ctx.fillStyle = '#fff8c9';
    for (const [dx, dy] of [[-24, -48], [24, -44], [0, -58]]) {
      const tw = 0.5 + 0.5 * Math.sin(t / 200 + dx);
      ctx.globalAlpha = 0.4 + 0.5 * tw;
      ctx.fillRect(cx + dx - 1, baseY + dy - 6, 2, 12);
      ctx.fillRect(cx + dx - 6, baseY + dy - 1, 12, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawPlot(ctx, world, col, row, t) {
  const rect = plotRect(col, row);
  const plot = world.plots[row * GRID_COLS + col];
  const season = seasonOf(world.day);
  // Soil.
  ctx.fillStyle = plot.tilled ? (plot.water > 0 ? '#5a3a22' : '#7a5230') : season.grass;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  if (!plot.tilled) {
    ctx.fillStyle = season.leaf;
    for (const [dx, dy] of [[16, 20], [40, 90], [90, 30], [110, 80], [60, 60]]) {
      ctx.beginPath(); ctx.moveTo(rect.x + dx, rect.y + dy); ctx.lineTo(rect.x + dx + 4, rect.y + dy - 12); ctx.lineTo(rect.x + dx + 8, rect.y + dy); ctx.closePath(); ctx.fill();
    }
    return;
  }
  // Furrows.
  ctx.strokeStyle = plot.water > 0 ? '#3f2716' : '#8a6238';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = rect.y + (rect.h / 4) * i;
    ctx.beginPath(); ctx.moveTo(rect.x + 10, y); ctx.lineTo(rect.x + rect.w - 10, y); ctx.stroke();
  }
  if (plot.water > 0) {
    ctx.fillStyle = 'rgba(77, 171, 255, 0.25)';
    rr(ctx, rect.x + 4, rect.y + rect.h - 22, rect.w - 8, 16, 8); ctx.fill();
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const stage = stageOf(plot);
    drawCrop(ctx, crop, stage, rect.x + rect.w / 2, rect.y + rect.h - 14, t, isRipe(plot));
    // Growth + moisture pips.
    const pct = Math.round(plot.growth * 100);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(ctx, rect.x + 6, rect.y + 6, 52, 16, 8); ctx.fill();
    if (!isRipe(plot)) text(ctx, `${pct}%`, rect.x + 32, rect.y + 18, 11, '#ffffff', 'bold', 'center');
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < plot.water ? '#4dabff' : 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(rect.x + rect.w - 14 - i * 14, rect.y + 14, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (isRipe(plot)) text(ctx, 'READY!', rect.x + 32, rect.y + 18, 12, '#ffd23f', 'bold', 'center');
  }
}

function drawWateringCan(ctx, x, y, scale = 1, tilt = -0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  // Body.
  ctx.fillStyle = '#4dabff';
  rr(ctx, -22, -16, 40, 30, 8); ctx.fill();
  ctx.fillStyle = '#339af0';
  rr(ctx, -22, -16, 40, 10, 8); ctx.fill();
  // Spout.
  ctx.strokeStyle = '#339af0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(38, -22); ctx.stroke();
  circle(ctx, 40, -24, 6, '#1971c2');
  // Handle.
  ctx.strokeStyle = '#1971c2'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-24, 0, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  // Water drops.
  ctx.fillStyle = '#74c0fc';
  circle(ctx, 44, -12, 3, '#74c0fc');
  circle(ctx, 48, -2, 2.5, '#74c0fc');
  ctx.restore();
}

export function drawScene(ctx, world, t) {
  const season = seasonOf(world.day);
  const day = dayInSeason(world.day);
  // Sky and ground.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  circle(ctx, 1240, 82, 22, '#fff3bf');
  circle(ctx, 1240, 82, 16, '#ffd23f');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(240, 70, 60, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(520, 52, 48, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 108, VIEW_W, VIEW_H - 108);
  // Fence behind the beds.
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(316, 128, 744, 8);
  for (let x = 330; x <= 1050; x += 90) ctx.fillRect(x, 116, 10, 34);

  // ---- top HUD bar ----
  ctx.fillStyle = 'rgba(20, 50, 25, 0.88)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  circle(ctx, 30, 28, 13, '#ffd23f');
  text(ctx, 'Sunpetal Garden', 52, 36, 24, '#fff8e1');
  text(ctx, `Day ${world.day}  •  ${season.name} ${day}/${SEASON_DAYS}  •  ${world.weather}`, 300, 36, 18, '#d3f9d8');
  // Coins + goal.
  circle(ctx, 880, 28, 12, '#ffd23f');
  text(ctx, '$', 880, 33, 15, '#7a4a00', 'bold', 'center');
  text(ctx, `${world.coins} coins`, 900, 35, 20, '#ffd23f');
  const goalW = 150;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 1010, 18, goalW, 18, 9); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  rr(ctx, 1010, 18, goalW * Math.min(1, world.coins / GOAL_COINS), 18, 9); ctx.fill();
  text(ctx, `Goal ${GOAL_COINS}`, 1170, 35, 15, '#fff8e1');
  if (world.goalReached) {
    ctx.fillStyle = '#ffd23f';
    rr(ctx, 480, 60, 320, 34, 17); ctx.fill();
    text(ctx, 'GOAL REACHED — 150 coins!', 640, 84, 18, '#5c3a00', 'bold', 'center');
  }

  // ---- season calendar strip ----
  const calX = 330, calY = 64, cellW = 25, cellH = 30;
  text(ctx, 'Season calendar', calX, calY + 16, 13, '#123524');
  SEASONS.forEach((s, si) => {
    const x0 = calX + 130 + si * (SEASON_DAYS * cellW + 10);
    text(ctx, s.name, x0, calY + 16, 13, '#123524');
    for (let d = 0; d < SEASON_DAYS; d++) {
      const x = x0 + d * cellW;
      const isCurrent = si === SEASONS.indexOf(season) && d + 1 === day;
      const isPast = si < SEASONS.indexOf(season) || (si === SEASONS.indexOf(season) && d + 1 < day);
      ctx.fillStyle = isCurrent ? '#ffd23f' : isPast ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.85)';
      rr(ctx, x + 1, calY + 20, cellW - 2, cellH - 4, 5); ctx.fill();
      if (isCurrent) { ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.5; rr(ctx, x + 1, calY + 20, cellW - 2, cellH - 4, 5); ctx.stroke(); }
      text(ctx, `${d + 1}`, x + cellW / 2, calY + 40, 12, '#123524', 'bold', 'center');
    }
  });

  // ---- left panel: seed shop + inventory ----
  ctx.fillStyle = 'rgba(255, 250, 235, 0.94)';
  rr(ctx, 16, 112, 296, 424, 14); ctx.fill();
  text(ctx, 'Seed Shop & Seeds', 30, 140, 18, '#2b4a1e');
  ui.seedRows = [];
  CROPS.forEach((crop, i) => {
    const y = 152 + i * 52;
    const row = { x: 26, y, w: 276, h: 46 };
    ctx.fillStyle = world.selectedSeed === crop.id ? '#fff3bf' : '#ffffff';
    rr(ctx, row.x, row.y, row.w, row.h, 9); ctx.fill();
    if (world.selectedSeed === crop.id) { ctx.strokeStyle = '#e8590c'; ctx.lineWidth = 2; rr(ctx, row.x, row.y, row.w, row.h, 9); ctx.stroke(); }
    circle(ctx, row.x + 20, row.y + 23, 10, crop.berry);
    text(ctx, crop.name, row.x + 38, row.y + 20, 15, '#222');
    text(ctx, `${crop.days}d • fav ${crop.fav} • sell ${crop.sell}`, row.x + 38, row.y + 38, 11, '#666');
    text(ctx, `x${world.seeds[crop.id] || 0}`, row.x + 196, row.y + 27, 15, '#2b4a1e', 'bold', 'center');
    const buyRect = { x: row.x + 214, y: row.y + 8, w: 54, h: 30 };
    ctx.fillStyle = world.coins >= crop.seedCost ? '#2f9e44' : '#adb5bd';
    rr(ctx, buyRect.x, buyRect.y, buyRect.w, buyRect.h, 7); ctx.fill();
    text(ctx, `Buy ${crop.seedCost}`, buyRect.x + 27, buyRect.y + 20, 11, '#fff', 'bold', 'center');
    ui.seedRows.push({ id: crop.id, rect: row, buyRect });
  });
  text(ctx, 'Click a row to select • keys 5–9', 30, 428, 12, '#666');
  text(ctx, 'Buy seeds, then plant with tool 2.', 30, 448, 12, '#666');
  // Crop season hints.
  text(ctx, 'Season tip: favourite season grows 2x,', 30, 486, 12, '#8a5a00');
  text(ctx, 'unfavoured grows 1/2x. Rain waters all!', 30, 504, 12, '#8a5a00');

  // ---- garden beds ----
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) drawPlot(ctx, world, c, r, t);
  }

  // ---- right panel: harvest basket, well, weather ----
  ctx.fillStyle = 'rgba(255, 250, 235, 0.94)';
  rr(ctx, 1072, 112, 192, 424, 14); ctx.fill();
  text(ctx, 'Harvest Basket', 1088, 140, 18, '#2b4a1e');
  let hy = 158;
  let totalValue = 0;
  for (const crop of CROPS) {
    const n = world.harvest[crop.id] || 0;
    totalValue += n * crop.sell;
    circle(ctx, 1100, hy + 6, 8, crop.berry);
    text(ctx, crop.name, 1116, hy + 11, 14, '#222');
    text(ctx, `x${n}`, 1252, hy + 11, 14, '#2b4a1e', 'bold', 'right');
    hy += 26;
  }
  text(ctx, `Basket value: ${totalValue} coins`, 1088, hy + 14, 13, '#666');
  text(ctx, `Total earned: ${world.earned} coins`, 1088, hy + 34, 13, '#666');
  text(ctx, `Harvested: ${world.harvestedCount} crops`, 1088, hy + 54, 13, '#666');
  // Well + watering can level.
  const wellY = hy + 84;
  ui.well = { x: 1088, y: wellY, w: 160, h: 64 };
  ctx.fillStyle = '#868e96';
  rr(ctx, ui.well.x, ui.well.y, ui.well.w, ui.well.h, 10); ctx.fill();
  ctx.fillStyle = '#495057';
  rr(ctx, ui.well.x + 14, ui.well.y + 10, 132, 16, 8); ctx.fill();
  ctx.fillStyle = '#4dabff';
  rr(ctx, ui.well.x + 14, ui.well.y + 10, 132 * (world.canWater / CAN_CAPACITY), 16, 8); ctx.fill();
  text(ctx, 'Well — click to refill can', ui.well.x + 80, ui.well.y + 42, 12, '#fff', 'bold', 'center');
  text(ctx, `Can: ${world.canWater}/${CAN_CAPACITY}`, ui.well.x + 80, ui.well.y + 58, 12, '#fff', 'bold', 'center');
  text(ctx, `Weather: ${world.weather}`, 1088, wellY + 92, 13, '#333');
  text(ctx, 'Rain waters every bed free.', 1088, wellY + 112, 12, '#666');

  // ---- message strip ----
  ctx.fillStyle = 'rgba(20, 50, 25, 0.85)';
  rr(ctx, 316, 544, 744, 30, 10); ctx.fill();
  text(ctx, world.message, 640, 564, 14, '#fff8e1', 'bold', 'center');

  // ---- bottom toolbar: tools + End Day ----
  ui.tools = [];
  TOOLS.forEach((tool, i) => {
    const x = 330 + i * 150;
    const rect = { x, y: 588, w: 138, h: 58 };
    ctx.fillStyle = world.tool === tool.id ? '#ffd23f' : 'rgba(255,250,235,0.94)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    if (world.tool === tool.id) { ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3; rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.stroke(); }
    text(ctx, `[${tool.key}] ${tool.name}`, rect.x + 69, rect.y + 25, 15, '#222', 'bold', 'center');
    text(ctx, tool.hint, rect.x + 69, rect.y + 44, 10, '#666', 'normal', 'center');
    ui.tools.push({ id: tool.id, rect });
  });
  ui.endDay = { x: 940, y: 588, w: 120, h: 58 };
  ctx.fillStyle = '#2f9e44';
  rr(ctx, ui.endDay.x, ui.endDay.y, ui.endDay.w, ui.endDay.h, 10); ctx.fill();
  text(ctx, 'End Day', ui.endDay.x + 60, ui.endDay.y + 25, 17, '#fff', 'bold', 'center');
  text(ctx, '[Space]', ui.endDay.x + 60, ui.endDay.y + 44, 11, '#d3f9d8', 'normal', 'center');
  ui.mute = { x: 16, y: 588, w: 120, h: 58 };
  ctx.fillStyle = 'rgba(255,250,235,0.94)';
  rr(ctx, ui.mute.x, ui.mute.y, 120, 58, 10); ctx.fill();
  text(ctx, world.muted ? 'Sound: Off [M]' : 'Sound: On [M]', ui.mute.x + 60, ui.mute.y + 35, 14, '#222', 'bold', 'center');
  text(ctx, '1–4 tools • 5–9 seeds • Space end day', 330, 668, 13, '#fff8e1', 'normal', 'center');
  text(ctx, 'Till → plant → water → harvest. Reach 150 coins to win the season!', 330, 690, 13, '#fff8e1', 'normal', 'center');

  // ---- particles ----
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    circle(ctx, p.x, p.y, 4, '#ffd23f');
  }
  ctx.globalAlpha = 1;

  // ---- night fade ----
  if (world.night > 0) {
    ctx.fillStyle = `rgba(10, 10, 40, ${0.25 * world.night})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // ---- cursor: the tool in hand ----
  if (world.mouse.inside) {
    const { x, y } = world.mouse;
    if (world.tool === 'water') {
      drawWateringCan(ctx, x + 6, y - 6, 1);
    } else if (world.tool === 'hoe') {
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 14, y + 14); ctx.lineTo(x + 10, y - 10); ctx.stroke();
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath(); ctx.moveTo(x + 8, y - 12); ctx.lineTo(x + 22, y - 2); ctx.lineTo(x + 12, y + 2); ctx.closePath(); ctx.fill();
    } else if (world.tool === 'harvest') {
      ctx.fillStyle = '#ffe8cc';
      circle(ctx, x, y, 10, '#ffe8cc');
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Seed in hand: a little sprout.
      ctx.fillStyle = '#fff3bf';
      circle(ctx, x, y, 12, '#fff3bf');
      ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - 4); ctx.stroke();
      leaf(ctx, x, y - 4, 12, -0.7, '#2f9e44');
      leaf(ctx, x, y - 4, 12, 0.7 + Math.PI, '#2f9e44');
    }
    if (world.tool === 'seed') {
      const crop = cropById(world.selectedSeed);
      text(ctx, crop.name, x + 16, y + 4, 12, '#123524', 'bold');
    }
  }
}
