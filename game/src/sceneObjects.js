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
// v4 clarity pass: objects grew ~15% and the slot grid spread wider, so the
// twin panels stay readable with found rings on top.
export const KIND_SIZE = {
  house: 80, lighthouse: 66, boat: 74, lantern: 48, cat: 54, bird: 48, barrel: 50,
  flag: 54, crate: 52, seagull: 50, stall: 80, tree: 74, umbrella: 66, flowerpot: 50,
  dog: 58, window: 68, shelf: 72, teapot: 52, chair: 60, plant: 54, clock: 56,
  mug: 48, cake: 54, dome: 80, telescope: 66, pine: 70, star: 48, planet: 60,
  owl: 52, moon: 62, tent: 78, camel: 76, cactus: 60, palm: 76, sun: 64,
  snowman: 64, sled: 62, fish: 60, turtle: 66, coral: 62, shell: 52, anchor: 62,
  ferris: 82, balloon: 64, pumpkin: 58, kite: 60, mushroom: 54,
};

function slotGrid(random) {
  const slots = [];
  const rows = [112, 224, 336, 444];
  const cols = [76, 196, 320, 444, 564];
  for (const y of rows) {
    for (const x of cols) {
      slots.push({ x: x + randomRange(random, -10, 10), y: y + randomRange(random, -8, 8) });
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
