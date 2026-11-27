export type Gender = 'male' | 'female';
export const GOALS = { soft_deficit: -350, moderate_deficit: -500, maintain: 0, clean_surplus: 300 } as const;

export interface BioInput {
  gender: Gender; age: number; heightCm: number; weightKg: number; targetWeightKg: number;
  activity: 1.2 | 1.375 | 1.55 | 1.725 | 1.9; goal: keyof typeof GOALS;
}

export function calculatePlan(i: BioInput) {
  const bmr = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age + (i.gender === 'male' ? 5 : -161);
  const tdee = bmr * i.activity;
  const calories = Math.round(Math.max(tdee + GOALS[i.goal], i.gender === 'male' ? 1500 : 1200));
  const protein = Math.round(2.0 * i.targetWeightKg);
  const fat = Math.round((calories * 0.275) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), calories, protein, fat, carbs, waterMl: Math.round(35 * i.weightKg) };
}

export function fastingPhase(hours: number) {
  if (hours < 4) return 'Digestión';
  if (hours < 12) return 'Nivelación de insulina';
  if (hours < 16) return 'Quema de grasa activa';
  return 'Autofagia temprana';
}

export function scaleItem<T extends Record<string, any>>(item: T, newGrams: number): T {
  const f = newGrams / (item.estimated_grams || 1);
  const r = (n: number) => Math.round(n * f * 10) / 10;
  return { ...item, estimated_grams: newGrams, calories: Math.round(item.calories * f),
    protein_g: r(item.protein_g), carbs_g: r(item.carbs_g), fat_g: r(item.fat_g), fiber_g: r(item.fiber_g) };
}
