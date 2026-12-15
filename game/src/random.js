// Seeded randomness for Mirror Isles: the same seed always builds the same twin scene
// and hides the same differences, so daily puzzles and replays are reproducible.

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function randomRange(random, low, high) {
  return low + random() * (high - low);
}

export function randomPick(random, items) {
  return items[Math.floor(random() * items.length) % items.length];
}

export function shuffleWith(random, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

export function seedFromText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function dailySeed(date = new Date()) {
  const stamp = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
  return seedFromText("mirror-isles-daily-" + stamp);
}
