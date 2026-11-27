'use client';
import { useState } from 'react';
import { sb } from '@/lib/supabase/client';
const PREFS = ['Dulce', 'Salado', 'Rápido <15 min', 'Alto en proteína'];
export default function Chef() {
  const [prefs, setPrefs] = useState<string[]>([]), [rec, setRec] = useState<any[]>([]), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  async function go() {
    setBusy(true); setMsg('');
    const { data: { user } } = await sb.auth.getUser(); if (!user) return;
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const [{ data: p }, { data: m }] = await Promise.all([sb.from('profiles').select('*').eq('id', user.id).single(), sb.from('meal_logs').select('*').eq('user_id', user.id).gte('logged_at', d0.toISOString())]);
    const s = (k: string) => (m ?? []).reduce((a: number, x: any) => a + (+x[k] || 0), 0);
    const remaining = { calories: Math.max(0, Math.round(p.daily_calories_target - s('total_calories'))), protein: Math.max(0, Math.round(p.daily_protein_target - s('total_protein_g'))), carbs: Math.max(0, Math.round(p.daily_carbs_target - s('total_carbs_g'))), fat: Math.max(0, Math.round(p.daily_fat_target - s('total_fat_g'))) };
    const r = await (await fetch('/api/suggest-meals', { method: 'POST', body: JSON.stringify({ remaining, prefs }) })).json();
    setRec(r.recipes ?? []); if (!r.recipes) setMsg('Lupe no pudo cocinar ahora 🐶'); setBusy(false);
  }
  async function log(x: any) {
    const { data: { user } } = await sb.auth.getUser();
    await sb.from('meal_logs').insert({ user_id: user!.id, meal_name: x.name, meal_type: 'snack', total_calories: x.calories, total_protein_g: x.protein_g, total_carbs_g: x.carbs_g, total_fat_g: x.fat_g, total_fiber_g: 0, nutrition_score: 8, lupe_comment: x.lupe_comment, lupe_reaction_state: 'EXCITED_EATING', items: [] });
    setMsg(`¡${x.name} registrada! 🎉`);
  }
  return <div className="space-y-3"><h1 className="text-2xl font-extrabold">Chef Lupe 👩‍🍳</h1>
    <div className="flex gap-2 flex-wrap">{PREFS.map(x => <button key={x} onClick={() => setPrefs(prefs.includes(x) ? prefs.filter(y => y !== x) : [...prefs, x])} className={`px-3 py-1 rounded-full text-sm font-bold ${prefs.includes(x) ? 'bg-[#6BCB77] text-white' : 'bg-[#EFECE6]'}`}>{x}</button>)}</div>
    <button className="btn w-full" disabled={busy} onClick={go}>{busy ? 'Cocinando ideas…' : '¿Qué cocino ahora, Lupe?'}</button>
    {msg && <p className="text-center font-bold text-sm">{msg}</p>}
    {rec.map((x, i) => <div key={i} className="card space-y-1"><b>{x.name}</b><div className="text-xs">{x.calories} kcal · P{x.protein_g} C{x.carbs_g} G{x.fat_g}</div>
      <ul className="text-sm list-disc pl-5">{x.ingredients?.map((g: string, k: number) => <li key={k}>{g}</li>)}</ul>
      <ol className="text-sm list-decimal pl-5">{x.steps?.map((g: string, k: number) => <li key={k}>{g}</li>)}</ol>
      <button className="btn w-full" onClick={() => log(x)}>Registrar esta receta</button></div>)}</div>;
}
