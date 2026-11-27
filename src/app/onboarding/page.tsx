'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase/client';
import { calculatePlan } from '@/lib/nutrition';
import LupeAvatar from '@/components/lupe/LupeAvatar';
export default function Onb() {
  const r = useRouter();
  const [f, setF] = useState<any>({ name: '', gender: 'female', age: 25, heightCm: 165, weightKg: 65, targetWeightKg: 60, activity: 1.375, goal: 'soft_deficit', fasting: 'none' });
  const [uid, setUid] = useState('');
  useEffect(() => { sb.auth.getUser().then(({ data }) => data.user ? setUid(data.user.id) : r.push('/login')); }, []);
  const set = (k: string, num = false) => (e: any) => setF({ ...f, [k]: num ? +e.target.value : e.target.value });
  const plan = calculatePlan({ ...f });
  async function save() {
    await sb.from('profiles').update({
      name: f.name, gender: f.gender, age: f.age, height_cm: f.heightCm, current_weight_kg: f.weightKg, target_weight_kg: f.targetWeightKg,
      activity_level: f.activity, goal_type: f.goal, daily_calories_target: plan.calories, daily_protein_target: plan.protein,
      daily_carbs_target: plan.carbs, daily_fat_target: plan.fat, daily_water_target_ml: plan.waterMl, fasting_protocol: f.fasting,
    }).eq('id', uid);
    await sb.from('weight_logs').insert({ user_id: uid, weight_kg: f.weightKg });
    r.push('/');
  }
  const L = ({ t, children }: any) => <label className="block text-sm font-bold">{t}{children}</label>;
  return (
    <div className="space-y-3">
      <div className="flex justify-center"><LupeAvatar size={150} /></div>
      <h1 className="text-2xl font-extrabold text-center">¡Hola! Soy Lupe 🐶 Cuéntame de ti</h1>
      <div className="card space-y-2">
        <L t="Nombre"><input className="inp" value={f.name} onChange={set('name')} /></L>
        <L t="Sexo biológico"><select className="inp" value={f.gender} onChange={set('gender')}><option value="female">Mujer</option><option value="male">Hombre</option></select></L>
        <div className="grid grid-cols-2 gap-2">
          <L t="Edad"><input className="inp" type="number" value={f.age} onChange={set('age', true)} /></L>
          <L t="Altura (cm)"><input className="inp" type="number" value={f.heightCm} onChange={set('heightCm', true)} /></L>
          <L t="Peso (kg)"><input className="inp" type="number" value={f.weightKg} onChange={set('weightKg', true)} /></L>
          <L t="Peso objetivo"><input className="inp" type="number" value={f.targetWeightKg} onChange={set('targetWeightKg', true)} /></L>
        </div>
        <L t="Actividad"><select className="inp" value={f.activity} onChange={set('activity', true)}>
          <option value={1.2}>Sedentario</option><option value={1.375}>Ligero</option><option value={1.55}>Moderado</option><option value={1.725}>Activo</option><option value={1.9}>Muy activo</option></select></L>
        <L t="Objetivo"><select className="inp" value={f.goal} onChange={set('goal')}>
          <option value="soft_deficit">Déficit suave (-350)</option><option value="moderate_deficit">Déficit moderado (-500)</option><option value="maintain">Mantenimiento</option><option value="clean_surplus">Superávit limpio (+300)</option></select></L>
        <L t="Ayuno"><select className="inp" value={f.fasting} onChange={set('fasting')}><option value="none">Ninguno</option><option value="14:10">14:10</option><option value="16:8">16:8</option><option value="18:6">18:6</option></select></L>
      </div>
      <div className="card text-sm">Tu plan: <b>{plan.calories} kcal</b> · P {plan.protein}g · C {plan.carbs}g · G {plan.fat}g · Agua {plan.waterMl} ml</div>
      <button className="btn w-full" onClick={save}>¡Empezar con Lupe!</button>
    </div>
  );
}
