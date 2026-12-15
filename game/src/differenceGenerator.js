// Difference generator: mutates a copy of the scene with semantic, object-level
// changes only — nine twin-tricks: removed, added, recolored, moved, resized,
// pattern-flipped, tilted, shadow-stolen and stripe-painted. Differences keep
// their distance, so every one is findable and ringable.

import { OBJECT_COLORS, PANEL_HEIGHT, PANEL_WIDTH, cloneObjects } from "./sceneObjects.js";
import { randomPick, shuffleWith } from "./random.js";

export const CHANGE_KINDS = [
  "removed", "recolored", "moved", "resized", "pattern",
  "added", "rotated", "shadowless", "striped",
];

// Tricks that need a second look only appear once the campaign turns subtle.
const SUBTLE_KINDS = new Set(["resized", "pattern", "rotated", "shadowless", "striped"]);

export function generateDifferences(baseObjects, theme, count, subtle, random) {
  const twin = cloneObjects(baseObjects);
  const differences = [];
  const candidates = shuffleWith(random, baseObjects.slice());
  let changeIndex = Math.floor(random() * CHANGE_KINDS.length);
  // Denser late levels (11–12 diffs) pack a little tighter, never overlapping.
  // v4: wider gaps so found rings never merge into a wall of green.
  const minGap = count >= 11 ? 104 : count >= 9 ? 118 : 134;

  function farFromOthers(x, y, gap = minGap) {
    return differences.every((diff) => Math.hypot(diff.x - x, diff.y - y) > gap);
  }

  for (const target of candidates) {
    if (differences.length >= count) break;
    if (!farFromOthers(target.x, target.y)) continue;
    let change = CHANGE_KINDS[changeIndex++ % CHANGE_KINDS.length];
    if (subtle === 0 && SUBTLE_KINDS.has(change)) change = "recolored";
    const twinObject = twin.find((object) => object.id === target.id);
    const snapshot = cloneObjects(twin);
    const diff = applyChange(change, target, twinObject, twin, theme, subtle, random);
    if (diff && farFromOthers(diff.x, diff.y)) {
      differences.push(diff);
    } else if (diff) {
      // The shifted/added center landed too close to another difference: undo it.
      twin.length = 0;
      twin.push(...snapshot);
    }
  }

  // Top up with additions in empty sky/ground spots if the cast ran short,
  // easing the gap only as a last resort so the promised count always lands.
  let guard = 0;
  while (differences.length < count && guard++ < 400) {
    const gap = guard > 240 ? 84 : minGap;
    const x = 70 + random() * (PANEL_WIDTH - 140);
    const y = 90 + random() * (PANEL_HEIGHT - 160);
    if (!farFromOthers(x, y, gap)) continue;
    const added = makeAddedObject(theme, x, y, twin.length + 100 + guard, random);
    twin.push(added);
    differences.push({ x, y, r: added.s + 10, kind: "added", label: "a new " + added.kind + " appeared" });
  }
  return { twinObjects: twin, differences };
}

function applyChange(change, target, twinObject, twin, theme, subtle, random) {
  const label = "the " + target.kind;
  if (change === "removed") {
    const at = twin.indexOf(twinObject);
    twin.splice(at, 1);
    return { x: target.x, y: target.y, r: target.s + 10, kind: change, label: label + " vanished" };
  }
  if (change === "recolored") {
    // Jump at least four hues around the palette so the repaint always shouts.
    const from = Math.max(0, OBJECT_COLORS.indexOf(target.color));
    const jump = 4 + Math.floor(random() * 3);
    twinObject.color = OBJECT_COLORS[(from + jump) % OBJECT_COLORS.length];
    return { x: target.x, y: target.y, r: target.s + 10, kind: change, label: label + " changed color" };
  }
  if (change === "moved") {
    const shift = subtle >= 2 ? 62 : 86;
    twinObject.x = clamp(target.x + (target.x < PANEL_WIDTH / 2 ? shift : -shift), 56, PANEL_WIDTH - 56);
    twinObject.y = clamp(target.y + (random() < 0.5 ? -18 : 18), 70, PANEL_HEIGHT - 60);
    return {
      x: (target.x + twinObject.x) / 2, y: (target.y + twinObject.y) / 2,
      r: Math.abs(twinObject.x - target.x) / 2 + target.s + 12,
      kind: change, label: label + " moved",
      ringA: { x: target.x, y: target.y, r: target.s + 10 },
      ringB: { x: twinObject.x, y: twinObject.y, r: target.s + 10 },
    };
  }
  if (change === "resized") {
    twinObject.s = target.s * (subtle >= 2 ? 1.45 : 1.68);
    return { x: target.x, y: target.y, r: twinObject.s + 10, kind: change, label: label + " grew" };
  }
  if (change === "pattern") {
    twinObject.variant = (target.variant + 1) % 3;
    twinObject.flip = -target.flip;
    return { x: target.x, y: target.y, r: target.s + 10, kind: change, label: label + " flipped its pattern" };
  }
  if (change === "rotated") {
    // A bold lean, like the twin scene knocked it sideways.
    twinObject.rot = (random() < 0.5 ? -1 : 1) * (subtle >= 2 ? 0.42 : 0.55);
    return { x: target.x, y: target.y, r: target.s + 12, kind: change, label: label + " tilted" };
  }
  if (change === "shadowless") {
    twinObject.shadow = false;
    return { x: target.x, y: target.y, r: target.s + 10, kind: change, label: label + " lost its shadow" };
  }
  if (change === "striped") {
    twinObject.striped = true;
    return { x: target.x, y: target.y, r: target.s + 10, kind: change, label: label + " gained stripes" };
  }
  // added: a fresh object near the target slot, offset into empty space
  const x = clamp(target.x + (target.x < PANEL_WIDTH / 2 ? 86 : -86), 60, PANEL_WIDTH - 60);
  const y = clamp(target.y - 54, 76, PANEL_HEIGHT - 70);
  const added = makeAddedObject(theme, x, y, twin.length + 100 + target.id, random);
  twin.push(added);
  return { x, y, r: added.s + 10, kind: "added", label: "a new " + added.kind + " appeared" };
}

function makeAddedObject(theme, x, y, id, random) {
  const kind = randomPick(random, theme.extraKinds);
  return {
    id, kind, x: Math.round(x), y: Math.round(y),
    s: 54 + random() * 10,
    color: randomPick(random, OBJECT_COLORS),
    variant: Math.floor(random() * 3),
    flip: random() < 0.5 ? -1 : 1,
    rot: 0, shadow: true, striped: false,
  };
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
