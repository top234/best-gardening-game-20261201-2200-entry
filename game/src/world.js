// Sunpetal Garden — world state: plots, soil moisture, day, season, coins,
// seed and harvest inventories, the watering can, weather and the goal.
import { CROPS, GOAL_COINS, GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, PLOT_W, PLOT_H, START_COINS, CAN_CAPACITY } from './config.js';

export function makePlot() {
  return { tilled: false, crop: null, growth: 0, water: 0, justWatered: false };
}

export function createWorld(seed) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(makePlot());
  const world = {
    seed,
    day: 1,
    coins: START_COINS,
    earned: 0,
    canWater: CAN_CAPACITY,
    tool: 'hoe',
    selectedSeed: 'sunberry',
    seeds: { sunberry: 5, starcarrot: 3, cloudbean: 2, moonmelon: 0, emberpepper: 0 },
    harvest: {},
    harvestedCount: 0,
    weather: 'sunny',
    weatherNote: '',
    message: 'Welcome to Sunpetal Garden! Till a plot with the Hoe.',
    goalReached: false,
    plots,
    mouse: { x: 640, y: 360, inside: false },
    particles: [],
    night: 0,
    muted: false,
  };
  for (const c of CROPS) world.harvest[c.id] = 0;
  return world;
}

export function plotAt(world, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return world.plots[row * GRID_COLS + col];
}

export function plotRect(col, row) {
  return { x: GRID_X + col * (PLOT_W + 14), y: GRID_Y + row * (PLOT_H + 14), w: PLOT_W, h: PLOT_H };
}

export function plotFromPoint(world, x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const rect = plotRect(c, r);
      if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        return { col: c, row: r, plot: plotAt(world, c, r) };
      }
    }
  }
  return null;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.66) return 2;
  if (plot.growth >= 0.33) return 1;
  return 0;
}

export function isRipe(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

export function checkGoal(world) {
  if (!world.goalReached && world.coins >= GOAL_COINS) {
    world.goalReached = true;
    world.message = 'Goal reached! You gathered 150 coins — Sunpetal Garden blooms!';
  }
}
