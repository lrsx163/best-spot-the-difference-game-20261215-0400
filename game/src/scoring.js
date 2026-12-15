// Scoring systems: streak multiplier, FEVER chain bonus, chain time-bank,
// perfect-island badge, time bonuses, hint cost and the 1–3 star rating.
// Chained finds without a mistake light the FEVER meter: from a 3-streak every
// find pays a flat bonus and +2 extra seconds, and every third link of the
// chain banks +10 seconds, so fast clean play visibly snowballs.

export function streakMultiplier(streak) {
  if (streak >= 6) return 5;
  if (streak >= 4) return 4;
  if (streak >= 3) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export const FEVER_STREAK = 3;
export const FEVER_BONUS_POINTS = 150;
export const FEVER_EXTRA_SECONDS = 2;
export const PERFECT_ISLAND_BONUS = 500;

export function isFever(streak) {
  return streak >= FEVER_STREAK;
}

// Chain time-bank: every third consecutive find banks extra seconds.
export const CHAIN_BANK_EVERY = 3;
export const CHAIN_BANK_SECONDS = 10;

export function chainBankSeconds(streak) {
  return streak > 0 && streak % CHAIN_BANK_EVERY === 0 ? CHAIN_BANK_SECONDS : 0;
}

export function pointsForFind(streak, secondsLeft) {
  const base = 100 * streakMultiplier(streak) + Math.min(50, Math.floor(secondsLeft / 4));
  return base + (isFever(streak) ? FEVER_BONUS_POINTS : 0);
}

export function isPerfectIsland({ mistakes, hintsUsed }) {
  return mistakes === 0 && hintsUsed === 0;
}

export const WRONG_CLICK_SECONDS = 5;
export const FIND_TIME_BONUS = 3;
export const HINT_SCORE_COST = 150;

export function starRating({ mistakes, hintsUsed, secondsLeft, secondsTotal }) {
  let stars = 3;
  if (mistakes >= 2 || hintsUsed >= 2) stars = 2;
  if (mistakes >= 5 || hintsUsed >= 3 || secondsLeft < secondsTotal * 0.08) stars = 1;
  if (mistakes === 0 && hintsUsed === 0 && secondsLeft > secondsTotal * 0.35) stars = 3;
  return stars;
}

export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes + ":" + String(rest).padStart(2, "0");
}
