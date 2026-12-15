// Scene builder: lays a theme's cast of named objects onto a roomy slot grid so every
// object is big, readable and clickable. Busier levels add decoy near-duplicates.

import { randomPick, randomRange, shuffleWith } from "./random.js";

export const PANEL_WIDTH = 640;
export const PANEL_HEIGHT = 520;

export const OBJECT_COLORS = [
  "#e5484d", "#f2a65a", "#ffd23f", "#3fd68f", "#2ea8c9",
  "#7a5fd0", "#ef7aa5", "#f4f1de", "#e07a3f", "#4a7fd6",
];

// Bold sizes only: every object reads at a glance, even in a small cell.
export const KIND_SIZE = {
  house: 70, lighthouse: 58, boat: 64, lantern: 42, cat: 46, bird: 42, barrel: 44,
  flag: 48, crate: 46, seagull: 44, stall: 70, tree: 64, umbrella: 58, flowerpot: 44,
  dog: 50, window: 60, shelf: 64, teapot: 46, chair: 52, plant: 48, clock: 50,
  mug: 42, cake: 48, dome: 70, telescope: 58, pine: 62, star: 42, planet: 52,
  owl: 46, moon: 54, tent: 68, camel: 66, cactus: 52, palm: 66, sun: 56,
  snowman: 56, sled: 54, fish: 52, turtle: 58, coral: 54, shell: 46, anchor: 54,
  ferris: 72, balloon: 56, pumpkin: 50, kite: 52, mushroom: 48,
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
      s: (KIND_SIZE[kind] || 42) * randomRange(random, 0.94, 1.1),
      color: randomPick(random, OBJECT_COLORS),
      variant: Math.floor(random() * 3),
      flip: random() < 0.5 ? -1 : 1,
      rot: 0, shadow: true, striped: false,
    });
  }
  return objects.sort((a, b) => a.y - b.y);
}

export function cloneObjects(objects) {
  return objects.map((object) => ({ ...object }));
}
