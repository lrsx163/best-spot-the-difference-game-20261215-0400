// Campaign map and saved progress: stars per island unlock the next twin.

import { CAMPAIGN, THEMES, TOTAL_DIFFERENCES } from "./themes.js";

const SAVE_KEY = "mirror-isles-progress-v1";

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.stars)) return { stars: parsed.stars, bestScore: parsed.bestScore || 0 };
    }
  } catch (error) { /* fresh save */ }
  return { stars: CAMPAIGN.map(() => 0), bestScore: 0 };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (error) { /* private mode */ }
}

export function unlockedLevelCount(progress) {
  let unlocked = 1;
  for (let i = 0; i < CAMPAIGN.length - 1; i++) {
    if (progress.stars[i] > 0) unlocked = i + 2;
    else break;
  }
  return Math.min(unlocked, CAMPAIGN.length);
}

export function renderCampaignMap(gridElement, summaryElement, progress, onPickLevel) {
  const totalStars = progress.stars.reduce((sum, stars) => sum + stars, 0);
  const unlocked = unlockedLevelCount(progress);
  summaryElement.textContent =
    "★ " + totalStars + " / " + CAMPAIGN.length * 3 + " stars · " + unlocked + " of " +
    CAMPAIGN.length + " levels open · " + TOTAL_DIFFERENCES + " differences · best score " +
    progress.bestScore;
  gridElement.innerHTML = "";
  CAMPAIGN.forEach((level, index) => {
    const theme = THEMES[level.theme];
    const locked = index >= unlocked;
    const node = document.createElement("div");
    node.className = "mapNode" + (locked ? " locked" : "");
    const stars = progress.stars[index] || 0;
    node.innerHTML =
      '<div class="num">LEVEL ' + (index + 1) + "</div>" +
      '<div class="nm">' + theme.icon + " " + theme.name + (index >= THEMES.length ? " II" : "") + "</div>" +
      '<div class="stars">' + (locked ? "🔒" : "★★★☆☆☆".slice(3 - stars, 6 - stars)) + "</div>" +
      '<div class="diffs">' + level.diffs + " differences · " + level.seconds + "s</div>";
    if (!locked) node.addEventListener("click", () => onPickLevel(index));
    gridElement.appendChild(node);
  });
}
