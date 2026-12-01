// Sunpetal Garden — crop rules: till, plant, water, harvest, end of day.
// Water and soil carry between days: a dry crop does not grow, a wet one does.
import { CROPS, cropById, seasonOf, CAN_CAPACITY } from './config.js';
import { isRipe, checkGoal } from './world.js';
import { makeRng } from './random.js';

export function growthRate(crop, season) {
  if (season.id === crop.fav) return 2;
  if (season.id === crop.bad) return 0.5;
  return 1;
}

export function till(world, plot) {
  if (plot.tilled) { world.message = 'That plot is already tilled.'; return false; }
  plot.tilled = true;
  world.message = 'Soil tilled — ready for seeds.';
  return true;
}

export function plant(world, plot) {
  const crop = cropById(world.selectedSeed);
  if (!plot.tilled) { world.message = 'Till the grass first with the Hoe.'; return false; }
  if (plot.crop) { world.message = 'Something already grows here.'; return false; }
  if ((world.seeds[crop.id] || 0) <= 0) { world.message = `No ${crop.name} seeds left — buy more in the Seed Shop.`; return false; }
  world.seeds[crop.id]--;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.water = Math.max(plot.water, 1);
  world.message = `${crop.name} planted! Water it so it can grow.`;
  return true;
}

export function water(world, plot) {
  if (!plot.tilled) { world.message = 'Water tilled soil, not grass.'; return false; }
  if (world.canWater <= 0) { world.message = 'The can is empty — click the Well to refill.'; return false; }
  world.canWater--;
  plot.water = Math.min(2, plot.water + 1);
  plot.justWatered = true;
  world.message = plot.crop ? 'Splish! Watered.' : 'Soil soaked and ready.';
  return true;
}

export function refillCan(world) {
  if (world.canWater >= CAN_CAPACITY) { world.message = 'The can is already full.'; return false; }
  world.canWater = CAN_CAPACITY;
  world.message = 'Can refilled at the Well.';
  return true;
}

export function harvest(world, plot) {
  if (!plot.crop) { world.message = 'Nothing to pick here.'; return false; }
  if (!isRipe(plot)) { world.message = 'Not ripe yet — let it grow a little more.'; return false; }
  const crop = cropById(plot.crop);
  const season = seasonOf(world.day);
  let price = crop.sell;
  if (season.id === 'summer' && crop.summerBonus) price += crop.summerBonus;
  if (season.id === crop.fav) price += 2;
  world.coins += price;
  world.earned += price;
  world.harvest[crop.id]++;
  world.harvestedCount++;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0;
  world.message = `Harvested ${crop.name} — sold for ${price} coins!`;
  checkGoal(world);
  return true;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.seedCost) { world.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}).`; return false; }
  world.coins -= crop.seedCost;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
  world.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

// One night passes: rain may fall, watered crops grow, dry crops stall,
// moisture dries out by one step. Returns a short summary for the message bar.
export function endDay(world) {
  const rng = makeRng(world.seed * 1000 + world.day);
  const roll = rng();
  const season = seasonOf(world.day);
  let grew = 0;
  let stalled = 0;
  let rained = false;
  if (roll < 0.22) {
    rained = true;
    world.weather = 'rainy';
    for (const p of world.plots) if (p.tilled) p.water = 2;
  } else if (roll < 0.5) {
    world.weather = 'cloudy';
  } else {
    world.weather = 'sunny';
  }
  for (const p of world.plots) {
    if (!p.crop) { p.water = Math.max(0, p.water - 1); continue; }
    const crop = cropById(p.crop);
    if (p.water >= crop.waterNeed) {
      p.growth = Math.min(1, p.growth + (growthRate(crop, season) / crop.days));
      grew++;
    } else {
      stalled++;
    }
    p.water = Math.max(0, p.water - 1);
    p.justWatered = false;
  }
  world.day++;
  const next = seasonOf(world.day);
  let note = `Day ${world.day} — ${next.name}. ${grew} crop${grew === 1 ? '' : 's'} grew`;
  if (stalled > 0) note += `, ${stalled} thirsty and stalled`;
  if (rained) note += '. Rain watered every bed!';
  note += '.';
  world.weatherNote = note;
  world.message = note;
  world.night = 1;
  return note;
}
