// Sunpetal Garden — static configuration: crops, seasons, prices, layout.
// Nothing here is loaded from the network; every value is part of the game.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const GOAL_COINS = 150;
export const START_COINS = 40;
export const CAN_CAPACITY = 10;

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, sky: '#aee3f5', grass: '#7cc46a', accent: '#ff9ecf', leaf: '#5da24e' },
  { id: 'summer', name: 'Summer', days: 7, sky: '#8fd4ff', grass: '#62b34e', accent: '#ffd23f', leaf: '#3f8f37' },
  { id: 'autumn', name: 'Autumn', days: 7, sky: '#f7c98b', grass: '#c98f4e', accent: '#ff7b2f', leaf: '#b35c1e' },
  { id: 'winter', name: 'Winter', days: 7, sky: '#dfe9f5', grass: '#a9c6a0', accent: '#7fb8ff', leaf: '#6d8f7d' },
];

// Five original crops. days is the base schedule at 1x growth; favourite
// season grows 2x, unfavoured season 0.5x. waterNeed is the soil moisture a
// plot must hold for the crop to grow that day.
export const CROPS = [
  { id: 'sunberry', name: 'Sunberry', days: 2, seedCost: 3, sell: 8,  waterNeed: 1, fav: 'spring', bad: 'winter', berry: '#ff4d6d', leaf: '#2f9e44', flower: '#ffd23f' },
  { id: 'starcarrot', name: 'Starcarrot', days: 3, seedCost: 5, sell: 14, waterNeed: 1, fav: 'autumn', bad: 'summer', berry: '#ff8c2f', leaf: '#37b24d', flower: '#fff3bf' },
  { id: 'cloudbean', name: 'Cloudbean', days: 3, seedCost: 6, sell: 16, waterNeed: 2, fav: 'summer', bad: 'winter', berry: '#4dabff', leaf: '#2b8a3e', flower: '#d0ebff' },
  { id: 'moonmelon', name: 'Moonmelon', days: 5, seedCost: 12, sell: 35, waterNeed: 1, fav: 'summer', bad: 'autumn', berry: '#b8e986', leaf: '#2f9e44', flower: '#f8f9fa' },
  { id: 'emberpepper', name: 'Ember Pepper', days: 4, seedCost: 9, sell: 26, waterNeed: 1, fav: 'summer', bad: 'winter', berry: '#e03131', leaf: '#2b8a3e', flower: '#ffa94d', summerBonus: 8 },
];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till grass into soil' },
  { id: 'seed', name: 'Seeds', key: '2', hint: 'Plant the selected seed' },
  { id: 'water', name: 'Watering Can', key: '3', hint: 'Water a plot' },
  { id: 'harvest', name: 'Harvest', key: '4', hint: 'Pick ripe crops to sell' },
];

export const GRID_COLS = 5;
export const GRID_ROWS = 3;
export const PLOT_W = 132;
export const PLOT_H = 118;
export const GRID_X = 330;
export const GRID_Y = 150;

export const SEASON_DAYS = 7;
export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length];
}
export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}
export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}
