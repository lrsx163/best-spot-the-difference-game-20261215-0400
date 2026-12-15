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
  house: 66, lighthouse: 54, boat: 60, lantern: 36, cat: 40, bird: 36, barrel: 38,
  flag: 42, crate: 40, seagull: 38, stall: 66, tree: 60, umbrella: 54, flowerpot: 38,
  dog: 44, window: 56, shelf: 60, teapot: 40, chair: 46, plant: 42, clock: 44,
  mug: 34, cake: 42, dome: 66, telescope: 54, pine: 58, star: 34, planet: 46,
  owl: 40, moon: 50, tent: 64, camel: 62, cactus: 46, palm: 62, sun: 52,
  snowman: 52, sled: 50,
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
