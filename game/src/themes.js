// The six twin islands of Mirror Isles: palette, sky, ground and the cast of objects
// each scene is built from. Campaign levels revisit each island busier and sneakier.

export const THEMES = [
  {
    id: "harbor", name: "Lantern Harbor", icon: "🏮",
    skyTop: "#2b4a7a", skyBottom: "#f2a65a", ground: "#1d5f73", groundDark: "#174c5e",
    hill: "#31597f", accent: "#ffd97a",
    cast: ["house", "lighthouse", "boat", "lantern", "lantern", "boat", "house", "cat", "bird", "barrel", "lantern", "flag", "boat", "crate", "seagull"],
    extraKinds: ["lantern", "barrel", "seagull", "flag", "crate"],
  },
  {
    id: "market", name: "Garden Market", icon: "🌻",
    skyTop: "#7ec8e3", skyBottom: "#fdf3c9", ground: "#7fae56", groundDark: "#679544",
    hill: "#a8c686", accent: "#e5484d",
    cast: ["stall", "tree", "stall", "umbrella", "flowerpot", "cat", "stall", "tree", "barrel", "bird", "flowerpot", "flag", "crate", "umbrella", "dog"],
    extraKinds: ["flowerpot", "barrel", "bird", "flag", "crate"],
  },
  {
    id: "kitchen", name: "Cozy Kitchen", icon: "🫖",
    skyTop: "#f7d9a8", skyBottom: "#f3b27a", ground: "#b07a4f", groundDark: "#96633d",
    hill: "#e8c39a", accent: "#c73e3a",
    cast: ["window", "shelf", "teapot", "cat", "chair", "plant", "clock", "shelf", "mug", "cake", "chair", "plant", "teapot", "dog", "window"],
    extraKinds: ["mug", "plant", "cake", "teapot"],
  },
  {
    id: "observatory", name: "Night Observatory", icon: "🔭",
    skyTop: "#131c3f", skyBottom: "#3a4a8a", ground: "#2c3560", groundDark: "#222a4e",
    hill: "#232c55", accent: "#ffe9a8",
    cast: ["dome", "telescope", "pine", "star", "planet", "house", "lantern", "owl", "pine", "star", "telescope", "cat", "moon", "pine", "lantern"],
    extraKinds: ["star", "lantern", "owl", "planet"],
  },
  {
    id: "desert", name: "Desert Caravan", icon: "🐪",
    skyTop: "#f6b26b", skyBottom: "#fde8c0", ground: "#e8c07a", groundDark: "#d9ab5e",
    hill: "#e0a55f", accent: "#b54434",
    cast: ["tent", "camel", "cactus", "palm", "tent", "barrel", "sun", "camel", "cactus", "crate", "flag", "palm", "dog", "tent", "lantern"],
    extraKinds: ["cactus", "barrel", "flag", "crate", "lantern"],
  },
  {
    id: "snow", name: "Snowy Village", icon: "⛄",
    skyTop: "#8fb8dd", skyBottom: "#eaf4fc", ground: "#f4f9fd", groundDark: "#dbe9f5",
    hill: "#c9ddef", accent: "#c73e3a",
    cast: ["house", "pine", "snowman", "house", "lantern", "pine", "sled", "cat", "snowman", "tree", "flag", "house", "dog", "pine", "lantern"],
    extraKinds: ["lantern", "flag", "snowman", "sled"],
  },
];

export const CAMPAIGN = [
  { theme: 0, diffs: 5, seconds: 120, busy: 0, subtle: 0 },
  { theme: 1, diffs: 5, seconds: 120, busy: 0, subtle: 0 },
  { theme: 2, diffs: 6, seconds: 130, busy: 1, subtle: 0 },
  { theme: 3, diffs: 6, seconds: 130, busy: 1, subtle: 1 },
  { theme: 4, diffs: 7, seconds: 140, busy: 1, subtle: 1 },
  { theme: 5, diffs: 7, seconds: 140, busy: 2, subtle: 1 },
  { theme: 0, diffs: 8, seconds: 150, busy: 2, subtle: 1 },
  { theme: 1, diffs: 8, seconds: 150, busy: 2, subtle: 2 },
  { theme: 2, diffs: 9, seconds: 160, busy: 3, subtle: 2 },
  { theme: 3, diffs: 9, seconds: 160, busy: 3, subtle: 2 },
  { theme: 4, diffs: 10, seconds: 180, busy: 3, subtle: 2 },
  { theme: 5, diffs: 10, seconds: 180, busy: 4, subtle: 2 },
];

export function levelTitle(levelIndex) {
  const level = CAMPAIGN[levelIndex % CAMPAIGN.length];
  const theme = THEMES[level.theme];
  const visit = levelIndex >= THEMES.length ? " · Return" : "";
  return "Level " + (levelIndex + 1) + " · " + theme.icon + " " + theme.name + visit;
}
