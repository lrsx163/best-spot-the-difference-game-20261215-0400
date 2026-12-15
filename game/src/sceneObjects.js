// Scene builder: lays a theme's cast of named objects onto a roomy slot grid so every
// object is big, readable and clickable. Busier levels add decoy near-duplicates.

import { randomPick, randomRange, shuffleWith } from "./random.js";

export const PANEL_WIDTH = 640;
export const PANEL_HEIGHT = 520;

export const OBJECT_COLORS = [
  "#e5484d", "#f2a65a", "#ffd23f", "#3fd68f", "#2ea8c9",
  "#7a5fd0", "#ef7aa5", "#f4f1de", "#e07a3f", "#4a7fd6",
];

export const KIND_SIZE = {
  house: 58, lighthouse: 46, boat: 52, lantern: 30, cat: 34, bird: 30, barrel: 32,
  flag: 36, crate: 34, seagull: 32, stall: 58, tree: 52, umbrella: 46, flowerpot: 32,
  dog: 38, window: 48, shelf: 52, teapot: 34, chair: 40, plant: 36, clock: 38,
  mug: 28, cake: 36, dome: 58, telescope: 46, pine: 50, star: 28, planet: 40,
  owl: 34, moon: 44, tent: 56, camel: 54, cactus: 40, palm: 54, sun: 46,
  snowman: 44, sled: 44,
};

function slotGrid(random) {
  const slots = [];
  const rows = [118, 228, 338, 442];
  const cols = [78, 196, 320, 444, 562];
  for (const y of rows) {
    for (const x of cols) {
      slots.push({ x: x + randomRange(random, -16, 16), y: y + randomRange(random, -12, 12) });
    }
  }
  return shuffleWith(random, slots);
}

export function buildSceneObjects(theme, busy, random) {
  const kinds = theme.cast.slice();
  for (let i = 0; i < busy; i++) kinds.push(randomPick(random, theme.cast));
  const slots = slotGrid(random);
  const objects = [];
  for (let i = 0; i < kinds.length && i < slots.length; i++) {
    const kind = kinds[i];
    objects.push({
      id: i,
      kind,
      x: Math.round(slots[i].x),
      y: Math.round(slots[i].y),
      s: (KIND_SIZE[kind] || 36) * randomRange(random, 0.92, 1.12),
      color: randomPick(random, OBJECT_COLORS),
      variant: Math.floor(random() * 3),
      flip: random() < 0.5 ? -1 : 1,
    });
  }
  return objects.sort((a, b) => a.y - b.y);
}

export function cloneObjects(objects) {
  return objects.map((object) => ({ ...object }));
}
