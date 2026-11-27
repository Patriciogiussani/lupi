export const REWARD = { xp: 25, bones: 15, waterBones: 3 };
export const xpForLevel = (lvl: number) => 100 + (lvl - 1) * 50;

export function addXp(level: number, xp: number, gain: number) {
  let l = level, x = xp + gain;
  while (x >= xpForLevel(l)) { x -= xpForLevel(l); l++; }
  return { level: l, xp: x };
}

const dayDiff = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

export function updateStreak(last: string | null, today: string, current: number, longest: number) {
  if (last === today) return { current, longest };
  const next = last && dayDiff(today, last) === 1 ? current + 1 : 1;
  return { current: next, longest: Math.max(longest, next) };
}

export function computeHearts(hoursSinceLastLog: number, mealsToday: number, waterPct: number) {
  if (hoursSinceLastLog > 24) return 1;
  let h = 2 + Math.min(mealsToday, 2) + (waterPct >= 0.5 ? 1 : 0);
  return Math.max(1, Math.min(5, h));
}

// Nunca rojo: al excederse, lavanda cálida
export const calorieBarColor = (eaten: number, target: number) => (eaten > target ? '#A78BFA' : '#6BCB77');
