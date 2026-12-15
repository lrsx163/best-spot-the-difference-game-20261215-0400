// Difference generator: mutates a copy of the scene with semantic, object-level
// changes only — removed, added, recolored, moved, resized, pattern-flipped.
// Differences never overlap, so every one is findable and ringable.

import { OBJECT_COLORS, PANEL_HEIGHT, PANEL_WIDTH, cloneObjects } from "./sceneObjects.js";
import { randomPick, shuffleWith } from "./random.js";

const CHANGE_KINDS = ["removed", "recolored", "moved", "resized", "pattern", "added"];

export function generateDifferences(baseObjects, theme, count, subtle, random) {
  const twin = cloneObjects(baseObjects);
  const differences = [];
  const candidates = shuffleWith(random, baseObjects.slice());
  let changeIndex = Math.floor(random() * CHANGE_KINDS.length);

  function farFromOthers(x, y) {
    return differences.every((diff) => Math.hypot(diff.x - x, diff.y - y) > 118);
  }

  for (const target of candidates) {
    if (differences.length >= count) break;
    if (!farFromOthers(target.x, target.y)) continue;
    let change = CHANGE_KINDS[changeIndex++ % CHANGE_KINDS.length];
    if (subtle === 0 && (change === "resized" || change === "pattern")) change = "recolored";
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

  // Top up with additions in empty sky/ground spots if the cast ran short.
  let guard = 0;
  while (differences.length < count && guard++ < 80) {
    const x = 70 + random() * (PANEL_WIDTH - 140);
    const y = 90 + random() * (PANEL_HEIGHT - 160);
    if (!farFromOthers(x, y)) continue;
    const added = makeAddedObject(theme, x, y, twin.length + 100 + guard, random);
    twin.push(added);
    differences.push({ x, y, r: added.s + 14, kind: "added", label: "a new " + added.kind + " appeared" });
  }
  return { twinObjects: twin, differences };
}

function applyChange(change, target, twinObject, twin, theme, subtle, random) {
  const label = "the " + target.kind;
  if (change === "removed") {
    const at = twin.indexOf(twinObject);
    twin.splice(at, 1);
    return { x: target.x, y: target.y, r: target.s + 16, kind: change, label: label + " vanished" };
  }
  if (change === "recolored") {
    // Jump at least four hues around the palette so the repaint always shouts.
    const from = Math.max(0, OBJECT_COLORS.indexOf(target.color));
    const jump = 4 + Math.floor(random() * 3);
    twinObject.color = OBJECT_COLORS[(from + jump) % OBJECT_COLORS.length];
    return { x: target.x, y: target.y, r: target.s + 16, kind: change, label: label + " changed color" };
  }
  if (change === "moved") {
    const shift = subtle >= 2 ? 52 : 74;
    twinObject.x = clamp(target.x + (target.x < PANEL_WIDTH / 2 ? shift : -shift), 56, PANEL_WIDTH - 56);
    twinObject.y = clamp(target.y + (random() < 0.5 ? -18 : 18), 70, PANEL_HEIGHT - 60);
    return {
      x: (target.x + twinObject.x) / 2, y: (target.y + twinObject.y) / 2,
      r: Math.abs(twinObject.x - target.x) / 2 + target.s + 12,
      kind: change, label: label + " moved",
      ringA: { x: target.x, y: target.y, r: target.s + 14 },
      ringB: { x: twinObject.x, y: twinObject.y, r: target.s + 14 },
    };
  }
  if (change === "resized") {
    twinObject.s = target.s * (subtle >= 2 ? 1.45 : 1.68);
    return { x: target.x, y: target.y, r: twinObject.s + 16, kind: change, label: label + " grew" };
  }
  if (change === "pattern") {
    twinObject.variant = (target.variant + 1) % 3;
    twinObject.flip = -target.flip;
    return { x: target.x, y: target.y, r: target.s + 16, kind: change, label: label + " flipped its pattern" };
  }
  // added: a fresh object near the target slot, offset into empty space
  const x = clamp(target.x + (target.x < PANEL_WIDTH / 2 ? 86 : -86), 60, PANEL_WIDTH - 60);
  const y = clamp(target.y - 54, 76, PANEL_HEIGHT - 70);
  const added = makeAddedObject(theme, x, y, twin.length + 100 + target.id, random);
  twin.push(added);
  return { x, y, r: added.s + 14, kind: "added", label: "a new " + added.kind + " appeared" };
}

function makeAddedObject(theme, x, y, id, random) {
  const kind = randomPick(random, theme.extraKinds);
  return {
    id, kind, x: Math.round(x), y: Math.round(y),
    s: 42 + random() * 10,
    color: randomPick(random, OBJECT_COLORS),
    variant: Math.floor(random() * 3),
    flip: random() < 0.5 ? -1 : 1,
  };
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
