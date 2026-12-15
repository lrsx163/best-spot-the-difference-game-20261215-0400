// The eight twin scenes of Mirror Isles: palette, sky, ground and the cast of
// objects each scene is built from. The 16-level campaign visits every scene
// once, then returns busier and sneakier: 145 differences in all.

export const THEMES = [
  {
    id: "harbor", name: "Lantern Harbor", icon: "🏮",
    skyTop: "#2b4a7a", skyBottom: "#f2a65a", ground: "#1d5f73", groundDark: "#174c5e",
    hill: "#31597f", accent: "#ffd97a",
    cast: ["house", "lighthouse", "boat", "lantern", "lantern", "boat", "house", "cat", "bird", "barrel", "lantern", "flag", "boat", "crate", "seagull"],
    extraKinds: ["lantern", "barrel", "seagull", "flag", "crate", "anchor"],
  },
  {
    id: "market", name: "Garden Market", icon: "🌻",
    skyTop: "#7ec8e3", skyBottom: "#fdf3c9", ground: "#7fae56", groundDark: "#679544",
    hill: "#a8c686", accent: "#e5484d",
    cast: ["stall", "tree", "stall", "umbrella", "flowerpot", "cat", "stall", "tree", "barrel", "bird", "flowerpot", "flag", "crate", "umbrella", "dog"],
    extraKinds: ["flowerpot", "barrel", "bird", "flag", "crate", "mushroom"],
  },
  {
    id: "kitchen", name: "Cozy Kitchen", icon: "🫖",
    skyTop: "#f7d9a8", skyBottom: "#f3b27a", ground: "#b07a4f", groundDark: "#96633d",
    hill: "#e8c39a", accent: "#c73e3a",
    cast: ["window", "shelf", "teapot", "cat", "chair", "plant", "clock", "shelf", "mug", "cake", "chair", "plant", "teapot", "dog", "window"],
    extraKinds: ["mug", "plant", "cake", "teapot", "mushroom"],
  },
  {
    id: "observatory", name: "Night Observatory", icon: "🔭",
    skyTop: "#131c3f", skyBottom: "#3a4a8a", ground: "#2c3560", groundDark: "#222a4e",
    hill: "#232c55", accent: "#ffe9a8",
    cast: ["dome", "telescope", "pine", "star", "planet", "house", "lantern", "owl", "pine", "star", "telescope", "cat", "moon", "pine", "lantern"],
    extraKinds: ["star", "lantern", "owl", "planet", "kite"],
  },
  {
    id: "desert", name: "Desert Caravan", icon: "🐪",
    skyTop: "#f6b26b", skyBottom: "#fde8c0", ground: "#e8c07a", groundDark: "#d9ab5e",
    hill: "#e0a55f", accent: "#b54434",
    cast: ["tent", "camel", "cactus", "palm", "tent", "barrel", "sun", "camel", "cactus", "crate", "flag", "palm", "dog", "tent", "lantern"],
    extraKinds: ["cactus", "barrel", "flag", "crate", "lantern", "kite"],
  },
  {
    id: "snow", name: "Snowy Village", icon: "⛄",
    skyTop: "#8fb8dd", skyBottom: "#eaf4fc", ground: "#f4f9fd", groundDark: "#dbe9f5",
    hill: "#c9ddef", accent: "#c73e3a",
    cast: ["house", "pine", "snowman", "house", "lantern", "pine", "sled", "cat", "snowman", "tree", "flag", "house", "dog", "pine", "lantern"],
    extraKinds: ["lantern", "flag", "snowman", "sled", "mushroom"],
  },
  {
    id: "reef", name: "Coral Reef", icon: "🐠",
    skyTop: "#0e5f7a", skyBottom: "#3fb6c9", ground: "#f2d492", groundDark: "#e0bc72",
    hill: "#12809e", accent: "#ff8f6b",
    cast: ["fish", "turtle", "coral", "fish", "shell", "anchor", "fish", "coral", "boat", "turtle", "shell", "fish", "star", "coral", "cat"],
    extraKinds: ["fish", "shell", "coral", "star", "anchor"],
  },
  {
    id: "fair", name: "Autumn Fair", icon: "🎡",
    skyTop: "#5a3a7a", skyBottom: "#f28c5a", ground: "#8a5a3a", groundDark: "#71482e",
    hill: "#6e4a8a", accent: "#ffd23f",
    cast: ["ferris", "balloon", "pumpkin", "stall", "kite", "tent", "lantern", "cat", "pumpkin", "balloon", "flag", "mushroom", "dog", "stall", "lantern"],
    extraKinds: ["pumpkin", "balloon", "kite", "mushroom", "lantern", "flag"],
  },
];

// 16 levels, 145 differences: each scene once (6–9 diffs), then a return
// visit (9–12 diffs) with a busier cast and subtler tricks.
export const CAMPAIGN = [
  { theme: 0, diffs: 6, seconds: 120, busy: 0, subtle: 0 },
  { theme: 1, diffs: 6, seconds: 120, busy: 0, subtle: 0 },
  { theme: 2, diffs: 7, seconds: 130, busy: 1, subtle: 0 },
  { theme: 3, diffs: 7, seconds: 130, busy: 1, subtle: 1 },
  { theme: 4, diffs: 8, seconds: 140, busy: 1, subtle: 1 },
  { theme: 5, diffs: 8, seconds: 140, busy: 2, subtle: 1 },
  { theme: 6, diffs: 9, seconds: 150, busy: 2, subtle: 1 },
  { theme: 7, diffs: 9, seconds: 150, busy: 2, subtle: 2 },
  { theme: 0, diffs: 9, seconds: 150, busy: 2, subtle: 1 },
  { theme: 1, diffs: 10, seconds: 160, busy: 3, subtle: 2 },
  { theme: 2, diffs: 10, seconds: 160, busy: 3, subtle: 2 },
  { theme: 3, diffs: 10, seconds: 160, busy: 3, subtle: 2 },
  { theme: 4, diffs: 11, seconds: 170, busy: 3, subtle: 2 },
  { theme: 5, diffs: 11, seconds: 170, busy: 4, subtle: 2 },
  { theme: 6, diffs: 12, seconds: 180, busy: 4, subtle: 2 },
  { theme: 7, diffs: 12, seconds: 180, busy: 4, subtle: 2 },
];

export const TOTAL_DIFFERENCES = CAMPAIGN.reduce((sum, level) => sum + level.diffs, 0);

export function levelTitle(levelIndex) {
  const level = CAMPAIGN[levelIndex % CAMPAIGN.length];
  const theme = THEMES[level.theme];
  const visit = levelIndex >= THEMES.length ? " · Return" : "";
  return "Level " + (levelIndex + 1) + " · " + theme.icon + " " + theme.name + visit;
}
