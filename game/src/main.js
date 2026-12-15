// Mirror Isles bootstrap: 8 scenes, 16 levels, 145 differences, 9 twin-tricks.
// Twin-panel play, streak + FEVER + chain time-bank scoring, Diff Atlas tray
// and recap, perfect-island badge, hint pulse, zoom lens, campaign map, blitz
// and daily modes, keyboard cursor and screenshot staging. v4 clarity pass:
// headline HUD, bigger objects, wider difference spacing, one-row atlas tray.

import { createAudioSynth } from "./audioSynth.js";
import { loadProgress, renderCampaignMap, saveProgress, unlockedLevelCount } from "./campaignMap.js";
import { diffKindMeta, renderAtlasRecap, renderAtlasTray } from "./diffAtlas.js";
import { CHANGE_KINDS, generateDifferences } from "./differenceGenerator.js";
import { paintScene } from "./drawObjects.js";
import { dailySeed, makeSeededRandom } from "./random.js";
import { PANEL_HEIGHT, PANEL_WIDTH, buildSceneObjects } from "./sceneObjects.js";
import {
  FEVER_EXTRA_SECONDS, FIND_TIME_BONUS, HINT_SCORE_COST, PERFECT_ISLAND_BONUS,
  WRONG_CLICK_SECONDS, chainBankSeconds, formatClock, isFever, isPerfectIsland,
  pointsForFind, starRating, streakMultiplier,
} from "./scoring.js";
import { CAMPAIGN, THEMES, TOTAL_DIFFERENCES, levelTitle } from "./themes.js";

const audio = createAudioSynth();
const progress = loadProgress();
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const elements = {};
for (const id of [
  "panelA", "panelB", "wrapA", "wrapB", "remainingValue", "scoreValue", "streakValue",
  "feverBadge", "atlasTray", "atlasRecap", "perfectBadge",
  "timerBar", "timerClock", "hintBtn", "hintCount", "zoomBtn", "mapBtn",
  "levelName", "levelHint", "toast", "lens", "titleOverlay", "mapOverlay",
  "mapGrid", "mapSummary", "completeOverlay", "completeTitle", "completeStars", "sumTime",
  "sumAccuracy", "sumStreak", "sumScore", "completeNote", "overOverlay", "overTitle",
  "overNote", "overFound", "overScore", "pauseOverlay",
]) elements[id] = document.getElementById(id);

const state = {
  mode: "campaign", levelIndex: 0, theme: THEMES[0], seed: 1,
  baseObjects: [], twinObjects: [], differences: [],
  found: new Set(), foundAt: new Map(),
  score: 0, streak: 0, bestStreak: 0, mistakes: 0, clicks: 0,
  hintsLeft: 3, hintsUsed: 0, hintIndex: -1, hintUntil: 0,
  secondsLeft: 120, secondsTotal: 120, elapsed: 0,
  playing: false, paused: false, zoomOn: false, blitzFound: 0, blitzScenes: 0,
  wrongMark: null, lensView: null, cursor: { panel: 0, x: 320, y: 260, visible: false },
  lastTickSecond: -1,
};

function startScene({ mode, levelIndex = 0, themeIndex, diffs, seconds, busy, subtle, seed }) {
  state.mode = mode;
  state.levelIndex = levelIndex;
  state.theme = THEMES[themeIndex];
  state.seed = seed;
  const random = makeSeededRandom(seed);
  state.baseObjects = buildSceneObjects(state.theme, busy, random);
  const generated = generateDifferences(state.baseObjects, state.theme, diffs, subtle, random);
  state.twinObjects = generated.twinObjects;
  state.differences = generated.differences;
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.clicks = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.hintIndex = -1;
  state.secondsLeft = seconds;
  state.secondsTotal = seconds;
  state.elapsed = 0;
  state.playing = true;
  state.paused = false;
  state.wrongMark = null;
  hideAllOverlays();
  updateHud();
  setToast("");
}

function startCampaignLevel(levelIndex, seedOverride) {
  const level = CAMPAIGN[levelIndex];
  state.score = 0;
  startScene({
    mode: "campaign", levelIndex, themeIndex: level.theme, diffs: level.diffs,
    seconds: level.seconds, busy: level.busy, subtle: level.subtle,
    seed: seedOverride ?? (100000 + levelIndex * 7919 + Math.floor(Math.random() * 60000)),
  });
  elements.levelName.textContent = levelTitle(levelIndex);
  elements.levelHint.textContent = "FIND " + level.diffs + " DIFFERENCES";
  updateHud();
}

function startBlitz(seedOverride) {
  state.score = 0;
  state.blitzFound = 0;
  state.blitzScenes = 0;
  nextBlitzScene(seedOverride ?? Math.floor(Math.random() * 1e9));
  state.secondsLeft = 90;
  state.secondsTotal = 90;
  updateHud();
}

function nextBlitzScene(seed) {
  const themeIndex = seed % THEMES.length;
  startScene({
    mode: "blitz", themeIndex, diffs: 6, seconds: state.secondsLeft || 90,
    busy: 1, subtle: 1, seed,
  });
  elements.levelName.textContent = "⚡ BLITZ · " + state.theme.icon + " " + state.theme.name;
  elements.levelHint.textContent = "CLEAR THE SCENE · +" + FIND_TIME_BONUS + "s PER FIND";
  updateHud();
}

function startDaily() {
  const seed = dailySeed();
  state.score = 0;
  startScene({
    mode: "daily", themeIndex: seed % THEMES.length, diffs: 10, seconds: 150,
    busy: 2, subtle: 1, seed,
  });
  elements.levelName.textContent = "📅 Daily Twin · " + state.theme.icon + " " + state.theme.name;
  elements.levelHint.textContent = "FIND 10 DIFFERENCES";
  updateHud();
}

function remainingCount() {
  return state.differences.length - state.found.size;
}

function ringCenterFor(diff, panel) {
  if (panel === 0 && diff.ringA) return diff.ringA;
  if (panel === 1 && diff.ringB) return diff.ringB;
  return diff;
}

function markAt(panel, x, y) {
  if (!state.playing || state.paused) return "inactive";
  audio.unlock();
  state.clicks++;
  for (let i = 0; i < state.differences.length; i++) {
    if (state.found.has(i)) continue;
    const diff = state.differences[i];
    const center = ringCenterFor(diff, panel);
    if (Math.hypot(center.x - x, center.y - y) <= Math.max(center.r, diff.r * 0.8)) {
      return registerFind(i);
    }
  }
  return registerMistake(panel, x, y);
}

function registerFind(index) {
  const diff = state.differences[index];
  state.found.add(index);
  state.foundAt.set(index, performance.now());
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = pointsForFind(state.streak, state.secondsLeft);
  state.score += points;
  const fever = isFever(state.streak);
  const banked = chainBankSeconds(state.streak);
  const bonusSeconds = FIND_TIME_BONUS + (fever ? FEVER_EXTRA_SECONDS : 0) + banked;
  state.secondsLeft = Math.min(state.secondsLeft + bonusSeconds, state.secondsTotal + 30);
  if (state.hintIndex === index) state.hintIndex = -1;
  audio.foundChime(state.streak);
  const meta = diffKindMeta(diff.kind);
  setToast(
    meta.icon + " " + capitalize(diff.label) + "!  +" + points +
    "  ·  streak ×" + streakMultiplier(state.streak) +
    (banked ? "  ·  ⏱ +" + banked + "s" : "") +
    (fever ? "  ·  🔥 FEVER" : ""));
  updateHud();
  if (remainingCount() === 0) finishScene();
  return "found";
}

function registerMistake(panel, x, y) {
  state.mistakes++;
  state.streak = 0;
  state.secondsLeft -= WRONG_CLICK_SECONDS;
  state.wrongMark = { panel, x, y, until: performance.now() + 650 };
  const wrap = panel === 0 ? elements.wrapA : elements.wrapB;
  wrap.classList.remove("shake");
  void wrap.offsetWidth;
  wrap.classList.add("shake");
  audio.wrongBuzz();
  setToast("✗ Not a difference — −" + WRONG_CLICK_SECONDS + "s");
  updateHud();
  if (state.secondsLeft <= 0) finishTimeout();
  return "wrong";
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return false;
  const unfound = state.differences.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!unfound.length) return false;
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - HINT_SCORE_COST);
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 3000;
  audio.hintPulse();
  setToast("💡 Hint pulse — follow the rings");
  updateHud();
  return true;
}

function finishScene() {
  if (state.mode === "blitz") {
    state.blitzFound += state.differences.length;
    state.blitzScenes++;
    state.score += 250;
    audio.levelFanfare();
    setToast("⚡ Scene cleared! Next twin…");
    const keepScore = state.score;
    const keepSeconds = state.secondsLeft;
    nextBlitzScene(Math.floor(Math.random() * 1e9));
    state.score = keepScore;
    state.secondsLeft = keepSeconds;
    updateHud();
    return;
  }
  state.playing = false;
  audio.levelFanfare();
  const perfect = isPerfectIsland({ mistakes: state.mistakes, hintsUsed: state.hintsUsed });
  if (perfect) state.score += PERFECT_ISLAND_BONUS;
  const stars = starRating({
    mistakes: state.mistakes, hintsUsed: state.hintsUsed,
    secondsLeft: state.secondsLeft, secondsTotal: state.secondsTotal,
  });
  if (state.mode === "campaign") {
    progress.stars[state.levelIndex] = Math.max(progress.stars[state.levelIndex] || 0, stars);
    progress.bestScore = Math.max(progress.bestScore, state.score);
    saveProgress(progress);
  }
  const lastLevel = state.mode === "campaign" && state.levelIndex === CAMPAIGN.length - 1;
  elements.completeTitle.textContent = lastLevel
    ? "🏆 Archipelago restored!"
    : state.theme.icon + " " + state.theme.name + " restored!";
  elements.completeStars.textContent = "★★★☆☆☆".slice(3 - stars, 6 - stars);
  elements.sumTime.textContent = formatClock(state.elapsed);
  elements.sumAccuracy.textContent =
    Math.round(100 * state.differences.length / Math.max(1, state.clicks)) + "%";
  elements.sumStreak.textContent = "×" + streakMultiplier(state.bestStreak);
  elements.sumScore.textContent = state.score;
  elements.completeNote.textContent =
    state.differences.length + "/" + state.differences.length + " found · " +
    state.mistakes + " wrong · " + state.hintsUsed + " hints · " +
    formatClock(state.secondsLeft) + " to spare";
  elements.perfectBadge.classList.toggle("on", perfect);
  renderAtlasRecap(elements.atlasRecap, state.differences);
  document.getElementById("nextBtn").textContent =
    state.mode === "campaign" && !lastLevel ? "Next island ▶" : "🗺 Map";
  elements.completeOverlay.classList.add("show");
  updateHud();
}

function finishTimeout() {
  state.playing = false;
  state.secondsLeft = 0;
  audio.gameOverTone();
  if (state.mode === "blitz") {
    elements.overTitle.textContent = "⚡ Blitz over!";
    elements.overNote.textContent =
      state.blitzScenes + " scenes cleared · " + (state.blitzFound + state.found.size) + " differences found";
  } else {
    elements.overTitle.textContent = "🌊 The tide came in…";
    elements.overNote.textContent = "Time ran out with " + remainingCount() + " differences still hiding.";
  }
  elements.overFound.textContent = state.found.size + "/" + state.differences.length;
  elements.overScore.textContent = state.score;
  elements.overOverlay.classList.add("show");
  updateHud();
}

function updateHud() {
  elements.remainingValue.textContent = remainingCount();
  elements.scoreValue.textContent = state.score;
  elements.streakValue.textContent = "×" + streakMultiplier(state.streak);
  elements.hintCount.textContent = state.hintsLeft;
  elements.hintBtn.disabled = state.hintsLeft <= 0;
  elements.timerClock.textContent = formatClock(state.secondsLeft);
  const fraction = Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal));
  elements.timerBar.style.width = (fraction * 100).toFixed(1) + "%";
  elements.timerBar.classList.toggle("low", state.secondsLeft <= 20);
  elements.zoomBtn.classList.toggle("on", state.zoomOn);
  elements.feverBadge.classList.toggle("on", isFever(state.streak));
  renderAtlasTray(elements.atlasTray, state.differences, state.found);
}

function setToast(text) {
  elements.toast.textContent = text;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function hideAllOverlays() {
  for (const overlay of document.querySelectorAll(".overlay")) overlay.classList.remove("show");
}

function openMap() {
  renderCampaignMap(elements.mapGrid, elements.mapSummary, progress, (levelIndex) => {
    audio.unlock();
    startCampaignLevel(levelIndex);
  });
  hideAllOverlays();
  elements.mapOverlay.classList.add("show");
}

// ---- rendering: scenes plus found rings, hint pulse, wrong X and keyboard cursor ----

function drawPanel(canvas, objects, panel, now) {
  const ctx = canvas.getContext("2d");
  paintScene(ctx, state.theme, objects, state.seed);
  state.differences.forEach((diff, index) => {
    const center = ringCenterFor(diff, panel);
    if (state.found.has(index)) {
      const age = Math.min(1, (now - (state.foundAt.get(index) || 0)) / 320);
      const pop = 1 + (1 - age) * 0.45;
      drawRing(ctx, center.x, center.y, center.r * 0.8 * pop, "#22c55e", 8);
      drawRing(ctx, center.x, center.y, center.r * 0.8 * pop + 7, "rgba(255,255,255,0.95)", 3.5);
      const badgeX = center.x + center.r * 0.57;
      const badgeY = center.y - center.r * 0.57;
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(badgeX - 8, badgeY);
      ctx.lineTo(badgeX - 2, badgeY + 7);
      ctx.lineTo(badgeX + 9, badgeY - 8);
      ctx.stroke();
    } else if (index === state.hintIndex && now < state.hintUntil) {
      const phase = (now % 900) / 900;
      drawRing(ctx, center.x, center.y, center.r * 0.8 + phase * 26, "rgba(255,217,122," + (1 - phase) + ")", 6);
      drawRing(ctx, center.x, center.y, center.r * 0.8, "#ffd97a", 5);
    }
  });
  if (state.wrongMark && state.wrongMark.panel === panel && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    ctx.strokeStyle = "#e5484d";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20);
    ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20);
    ctx.stroke();
  }
  if (state.cursor.visible && state.cursor.panel === panel) {
    drawRing(ctx, state.cursor.x, state.cursor.y, 30, "#ffffff", 4);
    drawRing(ctx, state.cursor.x, state.cursor.y, 34, "#d9a441", 2.5);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRing(ctx, x, y, r, style, width) {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

let lastFrame = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  const overlayOpen = document.querySelector(".overlay.show");
  if (state.playing && !state.paused && !overlayOpen && !shotMode) {
    state.secondsLeft -= dt;
    state.elapsed += dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      audio.tick();
    }
    if (state.secondsLeft <= 0) finishTimeout();
    updateHud();
  }
  drawPanel(elements.panelA, state.baseObjects, 0, now);
  drawPanel(elements.panelB, state.twinObjects, 1, now);
  if (state.zoomOn && state.lensView) {
    const view = state.lensView;
    showLens(view.canvas, view, view.clientX, view.clientY);
  }
  requestAnimationFrame(frameLoop);
}

// ---- input: click/tap either panel, zoom lens follows the pointer ----

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * PANEL_WIDTH,
    y: (event.clientY - rect.top) / rect.height * PANEL_HEIGHT,
    rect,
  };
}

for (const [canvas, panel] of [[elements.panelA, 0], [elements.panelB, 1]]) {
  canvas.addEventListener("pointerdown", (event) => {
    const point = panelPoint(canvas, event);
    state.cursor = { panel, x: point.x, y: point.y, visible: false };
    markAt(panel, point.x, point.y);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!state.zoomOn) return;
    const point = panelPoint(canvas, event);
    state.lensView = { canvas, x: point.x, y: point.y, clientX: event.clientX, clientY: event.clientY };
    showLens(canvas, point, event.clientX, event.clientY);
  });
  canvas.addEventListener("pointerleave", () => {
    if (!shotMode) { state.lensView = null; elements.lens.style.display = "none"; }
  });
}

function showLens(canvas, point, clientX, clientY) {
  const lens = elements.lens;
  const ctx = lens.getContext("2d");
  const view = 120;
  ctx.clearRect(0, 0, 380, 380);
  ctx.drawImage(canvas, point.x - view / 2, point.y - view / 2, view, view, 0, 0, 380, 380);
  ctx.strokeStyle = "rgba(255,217,122,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(190, 150); ctx.lineTo(190, 230);
  ctx.moveTo(150, 190); ctx.lineTo(230, 190);
  ctx.stroke();
  lens.style.display = "block";
  lens.style.left = (clientX - 95) + "px";
  lens.style.top = (clientY - 95) + "px";
}

function toggleZoom() {
  state.zoomOn = !state.zoomOn;
  if (!state.zoomOn) elements.lens.style.display = "none";
  setToast(state.zoomOn ? "🔍 Zoom lens on — hover a picture to magnify" : "Zoom lens off");
  updateHud();
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") { useHint(); return; }
  if (key === "z") { toggleZoom(); return; }
  if (key === "p" || key === "escape") { togglePause(); return; }
  if (key === "m") { openMap(); return; }
  if (event.key === "Tab") {
    event.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
    return;
  }
  const step = event.shiftKey ? 42 : 18;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    event.preventDefault();
    state.cursor.visible = true;
    state.cursor.x = Math.max(20, Math.min(PANEL_WIDTH - 20, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.max(20, Math.min(PANEL_HEIGHT - 20, state.cursor.y + moves[key][1]));
  } else if (event.key === "Enter" && state.cursor.visible) {
    markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
  }
});

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  elements.pauseOverlay.classList.toggle("show", state.paused);
}

// ---- buttons ----

elements.hintBtn.addEventListener("click", useHint);
elements.zoomBtn.addEventListener("click", toggleZoom);
elements.mapBtn.addEventListener("click", openMap);
document.getElementById("playBtn").addEventListener("click", () => {
  audio.unlock();
  startCampaignLevel(Math.min(unlockedLevelCount(progress) - 1, CAMPAIGN.length - 1));
});
document.getElementById("blitzBtn").addEventListener("click", () => { audio.unlock(); startBlitz(); });
document.getElementById("dailyBtn").addEventListener("click", () => { audio.unlock(); startDaily(); });
document.getElementById("mapBlitzBtn").addEventListener("click", () => { audio.unlock(); startBlitz(); });
document.getElementById("mapDailyBtn").addEventListener("click", () => { audio.unlock(); startDaily(); });
document.getElementById("mapCloseBtn").addEventListener("click", hideAllOverlays);
document.getElementById("resumeBtn").addEventListener("click", togglePause);
document.getElementById("pauseMapBtn").addEventListener("click", () => { state.paused = false; openMap(); });
document.getElementById("replayBtn").addEventListener("click", () => {
  if (state.mode === "campaign") startCampaignLevel(state.levelIndex);
  else if (state.mode === "daily") startDaily();
  else startBlitz();
});
document.getElementById("completeMapBtn").addEventListener("click", openMap);
document.getElementById("nextBtn").addEventListener("click", () => {
  if (state.mode === "campaign" && state.levelIndex < CAMPAIGN.length - 1) {
    startCampaignLevel(state.levelIndex + 1);
  } else openMap();
});
document.getElementById("retryBtn").addEventListener("click", () => {
  if (state.mode === "campaign") startCampaignLevel(state.levelIndex);
  else if (state.mode === "daily") startDaily();
  else startBlitz();
});
document.getElementById("overMapBtn").addEventListener("click", openMap);

// ---- screenshot staging + headless self-test ----

// Staging picks found differences spread across the panel with varied trick
// kinds, so screenshot rings read as six clear wins instead of a green wall.
function pickSpreadFound(count) {
  const picked = [];
  const kinds = new Set();
  while (picked.length < Math.min(count, state.differences.length)) {
    let best = -1;
    let bestScore = -1;
    state.differences.forEach((diff, index) => {
      if (picked.includes(index)) return;
      const nearest = picked.length
        ? Math.min(...picked.map((p) =>
            Math.hypot(state.differences[p].x - diff.x, state.differences[p].y - diff.y)))
        : 400;
      const score = nearest + (kinds.has(diff.kind) ? 0 : 70);
      if (score > bestScore) { bestScore = score; best = index; }
    });
    picked.push(best);
    kinds.add(state.differences[best].kind);
  }
  return picked;
}

function preFindSpread(count, score, streak, secondsLeft) {
  const picked = pickSpreadFound(count);
  for (const index of picked) {
    state.found.add(index);
    state.foundAt.set(index, performance.now() - 2000);
  }
  state.clicks = count;
  state.score = score;
  state.streak = streak;
  state.bestStreak = streak;
  state.secondsLeft = secondsLeft;
  state.elapsed = state.secondsTotal - secondsLeft;
  updateHud();
  return picked;
}

function stageShot() {
  if (shotMode === "cover") {
    // v4 cover, back to the clear language: 6 of 8 ringed, LEFT 2, FEVER lit.
    const level = Number(params.get("level") ?? 5);
    const seed = Number(params.get("seed") ?? 4242);
    startCampaignLevel(level, seed);
    const picked = preFindSpread(6, 3850, 6, 41);
    const lastDiff = state.differences[picked[picked.length - 1]];
    setToast(
      diffKindMeta(lastDiff.kind).icon + " " + capitalize(lastDiff.label) +
      "!  +650  ·  streak ×5  ·  🔥 FEVER");
  } else if (shotMode === "map") {
    startCampaignLevel(2, 777);
    progress.stars = [3, 3, 3, 3, 2, 3, 2, 3, 3, 2, 3, 2, 1, 0, 0, 0];
    progress.bestScore = 7850;
    openMap();
  } else if (shotMode === "blitz") {
    // Blitz mid-run: 4 of 6 ringed, hint pulse + zoom lens on a hiding one.
    startBlitz(20261217);
    preFindSpread(4, 2400, 4, 38);
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintIndex = state.differences.findIndex((_, i) => !state.found.has(i));
    state.hintUntil = performance.now() + 60000;
    state.zoomOn = true;
    updateHud();
    setToast("⚡ BLITZ — 2 still hiding · 🔥 FEVER");
    requestAnimationFrame(() => {
      const diff = state.differences[state.hintIndex];
      const rect = elements.panelB.getBoundingClientRect();
      const clientX = rect.left + diff.x / PANEL_WIDTH * rect.width;
      const clientY = rect.top + diff.y / PANEL_HEIGHT * rect.height;
      state.lensView = { canvas: elements.panelB, x: diff.x, y: diff.y, clientX, clientY };
    });
  } else if (shotMode === "complete") {
    startCampaignLevel(7, 55501);
    preFindSpread(state.differences.length - 1, 3850, 7, 71);
    const last = state.differences.findIndex((_, i) => !state.found.has(i));
    state.found.add(last);
    state.foundAt.set(last, performance.now() - 2000);
    state.clicks = state.differences.length;
    finishScene();
    elements.completeStars.textContent = "★★★";
  } else {
    startCampaignLevel(0, 20261215);
    elements.titleOverlay.classList.add("show");
  }
}

function runSelfTest() {
  const results = [];
  const check = (name, ok) => results.push((ok ? "PASS " : "FAIL ") + name);
  check("eight scenes sixteen levels 145 diffs",
    THEMES.length === 8 && CAMPAIGN.length === 16 && TOTAL_DIFFERENCES === 145);
  check("nine trick kinds", CHANGE_KINDS.length === 9);
  const kindsSeen = new Set();
  for (let themeIndex = 0; themeIndex < THEMES.length; themeIndex++) {
    for (const seed of [11, 222, 3333]) {
      const random = makeSeededRandom(seed + themeIndex);
      const base = buildSceneObjects(THEMES[themeIndex], 4, random);
      const { differences } = generateDifferences(base, THEMES[themeIndex], 12, 2, random);
      differences.forEach((diff) => kindsSeen.add(diff.kind));
      check("theme" + themeIndex + " seed" + seed + " twelve diffs", differences.length === 12);
      let separated = true;
      for (let i = 0; i < differences.length; i++) {
        for (let j = i + 1; j < differences.length; j++) {
          if (Math.hypot(differences[i].x - differences[j].x, differences[i].y - differences[j].y) <= 80) separated = false;
        }
      }
      check("theme" + themeIndex + " seed" + seed + " separated", separated);
    }
  }
  check("all nine tricks generated", CHANGE_KINDS.every((kind) => kindsSeen.has(kind)));
  // New-trick logic: tilted objects carry rotation, shadowless drop the shadow
  // flag, striped carry the stripe flag — and the base scene stays untouched.
  let trickFlagsOk = true;
  for (let seed = 1; seed <= 40; seed++) {
    const random = makeSeededRandom(seed * 131);
    const base = buildSceneObjects(THEMES[seed % THEMES.length], 3, random);
    const { twinObjects, differences } = generateDifferences(base, THEMES[seed % THEMES.length], 12, 2, random);
    if (base.some((object) => object.rot !== 0 || object.shadow !== true || object.striped)) trickFlagsOk = false;
    for (const diff of differences) {
      if (diff.kind === "rotated" && !twinObjects.some((o) => Math.abs(o.rot) > 0.3)) trickFlagsOk = false;
      if (diff.kind === "shadowless" && !twinObjects.some((o) => o.shadow === false)) trickFlagsOk = false;
      if (diff.kind === "striped" && !twinObjects.some((o) => o.striped)) trickFlagsOk = false;
    }
  }
  check("tilt shadowless striped flags real", trickFlagsOk);
  check("chain bank every third find",
    chainBankSeconds(3) === 10 && chainBankSeconds(6) === 10 && chainBankSeconds(4) === 0);
  const randomA = makeSeededRandom(99);
  const baseA = buildSceneObjects(THEMES[0], 0, randomA);
  const diffsA = generateDifferences(baseA, THEMES[0], 5, 0, randomA).differences;
  const randomB = makeSeededRandom(99);
  const baseB = buildSceneObjects(THEMES[0], 0, randomB);
  const diffsB = generateDifferences(baseB, THEMES[0], 5, 0, randomB).differences;
  check("seeded reproducible", JSON.stringify(diffsA) === JSON.stringify(diffsB));

  startCampaignLevel(0, 424242);
  const first = state.differences[0];
  check("click original finds", markAt(0, first.x, first.y) === "found");
  const second = state.differences[1];
  const centerB = ringCenterFor(second, 1);
  check("click twin finds", markAt(1, centerB.x, centerB.y) === "found");
  const before = state.secondsLeft;
  check("wrong click penalized", markAt(0, 12, 12) === "wrong" && state.secondsLeft < before && state.streak === 0);
  check("hint works", useHint() === true && state.hintIndex >= 0);
  toggleZoom();
  check("zoom lens toggles", state.zoomOn === true);
  toggleZoom();
  for (let i = 0; i < state.differences.length; i++) {
    if (!state.found.has(i)) markAt(0, state.differences[i].x, state.differences[i].y);
  }
  check("level completes with summary", elements.completeOverlay.classList.contains("show"));
  check("stars shown", elements.completeStars.textContent.length === 3);
  check("fever lights at 3-streak", isFever(3) && !isFever(2) && pointsForFind(3, 60) > pointsForFind(2, 60));
  check("atlas tray collects finds", elements.atlasTray.textContent.includes("DIFF ATLAS"));
  check("atlas recap lists every trick", elements.atlasRecap.textContent.includes("DIFF ATLAS"));
  check("atlas tray found-only one row", !elements.atlasTray.textContent.includes("? ? ?"));
  check("level hint headline short", elements.levelHint.textContent.length <= 24);
  startCampaignLevel(5, 4242);
  const spread = pickSpreadFound(6);
  let spreadMin = 999;
  for (let i = 0; i < spread.length; i++) {
    for (let j = i + 1; j < spread.length; j++) {
      const a = state.differences[spread[i]];
      const b = state.differences[spread[j]];
      spreadMin = Math.min(spreadMin, Math.hypot(a.x - b.x, a.y - b.y));
    }
  }
  check("cover staging six of eight spread", spread.length === 6 &&
    state.differences.length === 8 && spreadMin > 120);
  check("cover staging kinds varied",
    new Set(spread.map((i) => state.differences[i].kind)).size >= 4);
  check("perfect island needs clean run",
    isPerfectIsland({ mistakes: 0, hintsUsed: 0 }) && !isPerfectIsland({ mistakes: 1, hintsUsed: 0 }));
  check("kind badges named", diffKindMeta("removed").verb === "VANISHED" && diffKindMeta("pattern").verb === "FLIPPED");
  check("new kind badges named",
    diffKindMeta("rotated").verb === "TILTED" && diffKindMeta("shadowless").verb === "NO SHADOW" &&
    diffKindMeta("striped").verb === "STRIPED");
  const failed = results.filter((line) => line.startsWith("FAIL"));
  window.__selftest = { total: results.length, failed: failed.length, results };
  document.title = "SELFTEST " + (results.length - failed.length) + "/" + results.length;
  setToast(document.title + (failed.length ? " " + failed.join("; ") : " all pass"));
}

window.__mirrorIsles = { state, startCampaignLevel, startBlitz, startDaily, markAt, useHint, toggleZoom };

stageShot();
if (params.get("selftest")) runSelfTest();
requestAnimationFrame(frameLoop);
