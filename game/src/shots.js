// Sunpetal Garden — deterministic screenshot scenes, built from the game's
// own state: each shot sets up a real mid-game world, then the renderer
// draws it exactly as a player would see it.
import { CROPS } from './config.js';
import { createWorld } from './world.js';

// Helper: put a crop on a plot at a given growth, tilled and moist.
function setPlot(world, col, row, cropId, growth, water = 2) {
  const plot = world.plots[row * 5 + col];
  plot.tilled = true;
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = water;
  return plot;
}
function tillOnly(world, col, row, water = 1) {
  const plot = world.plots[row * 5 + col];
  plot.tilled = true;
  plot.water = water;
  return plot;
}

export function applyShot(world, name) {
  if (name === 'planting') {
    // Early game: fresh beds, first sprouts, watering can in hand.
    world.day = 2;
    world.coins = 34;
    world.tool = 'water';
    world.selectedSeed = 'starcarrot';
    world.seeds = { sunberry: 4, starcarrot: 3, cloudbean: 2, moonmelon: 0, emberpepper: 0 };
    tillOnly(world, 0, 0);
    tillOnly(world, 1, 0);
    tillOnly(world, 2, 0);
    setPlot(world, 0, 1, 'sunberry', 0.2);
    setPlot(world, 1, 1, 'sunberry', 0.45);
    setPlot(world, 2, 1, 'starcarrot', 0.3);
    setPlot(world, 0, 2, 'cloudbean', 0.15);
    world.mouse = { x: 560, y: 330, inside: true };
    world.message = 'Spring, Day 2 — water the sprouts so they keep growing!';
    return;
  }
  if (name === 'harvest') {
    // Payday: beds full of ripe crops, a full basket, plenty of coins.
    world.day = 18;
    world.coins = 328;
    world.goalReached = true;
    world.earned = 412;
    world.harvestedCount = 31;
    world.tool = 'harvest';
    world.harvest = { sunberry: 9, starcarrot: 7, cloudbean: 6, moonmelon: 4, emberpepper: 5 };
    world.seeds = { sunberry: 6, starcarrot: 4, cloudbean: 3, moonmelon: 2, emberpepper: 2 };
    setPlot(world, 0, 0, 'sunberry', 1);
    setPlot(world, 1, 0, 'starcarrot', 1);
    setPlot(world, 2, 0, 'moonmelon', 1);
    setPlot(world, 3, 0, 'emberpepper', 1);
    setPlot(world, 4, 0, 'cloudbean', 1);
    setPlot(world, 0, 1, 'sunberry', 1);
    setPlot(world, 1, 1, 'moonmelon', 1);
    setPlot(world, 2, 1, 'emberpepper', 1);
    setPlot(world, 3, 1, 'starcarrot', 1);
    setPlot(world, 4, 1, 'cloudbean', 1);
    setPlot(world, 0, 2, 'sunberry', 1);
    setPlot(world, 2, 2, 'moonmelon', 1);
    world.mouse = { x: 700, y: 300, inside: true };
    world.message = 'Harvest day! Pick the ripe crops — every one sells at once.';
    return;
  }
  if (name === 'autumn') {
    // Autumn: orange palette, autumn-favourite crops thriving.
    world.day = 17;
    world.coins = 156;
    world.goalReached = true;
    world.earned = 210;
    world.harvestedCount = 16;
    world.tool = 'seed';
    world.selectedSeed = 'starcarrot';
    world.seeds = { sunberry: 2, starcarrot: 5, cloudbean: 1, moonmelon: 1, emberpepper: 3 };
    world.harvest = { sunberry: 5, starcarrot: 6, cloudbean: 3, moonmelon: 1, emberpepper: 1 };
    setPlot(world, 0, 0, 'starcarrot', 0.7);
    setPlot(world, 1, 0, 'starcarrot', 1);
    setPlot(world, 2, 0, 'sunberry', 0.4);
    setPlot(world, 3, 0, 'emberpepper', 0.85);
    setPlot(world, 4, 0, 'starcarrot', 0.2);
    setPlot(world, 0, 1, 'moonmelon', 0.55);
    setPlot(world, 1, 1, 'cloudbean', 0.75);
    setPlot(world, 2, 1, 'starcarrot', 1);
    setPlot(world, 3, 1, 'emberpepper', 0.3);
    setPlot(world, 4, 1, 'sunberry', 1);
    tillOnly(world, 0, 2);
    setPlot(world, 1, 2, 'starcarrot', 0.5);
    world.mouse = { x: 480, y: 260, inside: true };
    world.message = 'Autumn, Day 17 — Starcarrots love autumn and grow twice as fast!';
    return;
  }
  // Default: 'garden' cover — a thriving mid-game garden showing everything:
  // beds with crops at all four stages, watering can in hand, stocked seed
  // and harvest inventories, and the season calendar on screen.
  world.day = 12;
  world.coins = 84;
  world.earned = 96;
  world.harvestedCount = 8;
  world.tool = 'water';
  world.selectedSeed = 'cloudbean';
  world.seeds = { sunberry: 4, starcarrot: 3, cloudbean: 3, moonmelon: 1, emberpepper: 2 };
  world.harvest = { sunberry: 4, starcarrot: 2, cloudbean: 1, moonmelon: 0, emberpepper: 1 };
  setPlot(world, 0, 0, 'sunberry', 0.15);
  setPlot(world, 1, 0, 'sunberry', 0.45);
  setPlot(world, 2, 0, 'starcarrot', 0.7);
  setPlot(world, 3, 0, 'moonmelon', 1);
  setPlot(world, 4, 0, 'cloudbean', 0.85);
  setPlot(world, 0, 1, 'cloudbean', 0.3);
  setPlot(world, 1, 1, 'starcarrot', 1);
  setPlot(world, 2, 1, 'emberpepper', 0.55);
  setPlot(world, 3, 1, 'sunberry', 0.9);
  setPlot(world, 4, 1, 'moonmelon', 0.4);
  setPlot(world, 0, 2, 'emberpepper', 1);
  setPlot(world, 1, 2, 'sunberry', 0.6);
  tillOnly(world, 2, 2);
  setPlot(world, 3, 2, 'cloudbean', 0.2);
  setPlot(world, 4, 2, 'starcarrot', 0.75);
  world.mouse = { x: 620, y: 320, inside: true };
  world.message = 'Summer, Day 12 — water the beds, harvest what is ripe!';
}

export function createShotWorld(name, seed) {
  const world = createWorld(seed);
  applyShot(world, name);
  return world;
}
