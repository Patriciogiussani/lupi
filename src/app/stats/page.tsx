'use client';
import { useEffect, useState } from 'react';
import { sb } from '@/lib/supabase/client';
export default function Stats() {
  const [days, setDays] = useState<any[]>([]), [w, setW] = useState<any[]>([]), [goal, setGoal] = useState(2000), [kg, setKg] = useState('');
  const load = async () => {
    const { data: { user } } = await sb.auth.getUser(); if (!user) return;
    const d0 = new Date(); d0.setDate(d0.getDate() - 6); d0.setHours(0, 0, 0, 0);
    const [m, pr, wl] = await Promise.all([sb.from('meal_logs').select('logged_at,total_calories').eq('user_id', user.id).gte('logged_at', d0.toISOString()),
      sb.from('profiles').select('daily_calories_target').eq('id', user.id).single(), sb.from('weight_logs').select('*').eq('user_id', user.id).order('logged_at').limit(30)]);
    setGoal(pr.data?.daily_calories_target || 2000); setW(wl.data ?? []);
    const arr = Array.from({ length: 7 }, (_, i) => { const d = new Date(d0); d.setDate(d.getDate() + i); return { k: d.toDateString(), l: d.toLocaleDateString('es', { weekday: 'short' }), v: 0 }; });
    (m.data ?? []).forEach((x: any) => { const a = arr.find(y => y.k === new Date(x.logged_at).toDateString()); if (a) a.v += +x.total_calories; });
    setDays(arr);
  };
  useEffect(() => { load(); }, []);
  async function addW() {
    const { data: { user } } = await sb.auth.getUser(); if (!user || !+kg) return;
    await sb.from('weight_logs').insert({ user_id: user.id, weight_kg: +kg }); await sb.from('profiles').update({ current_weight_kg: +kg }).eq('id', user.id); setKg(''); load();
  }
  const max = Math.max(goal * 1.3, ...days.map(d => d.v)), ws = w.map(x => +x.weight_kg), lo = Math.min(...ws), hi = Math.max(...ws, lo + 1);
  return <div className="space-y-3"><h1 className="text-2xl font-extrabold">Progreso 📊</h1>
    <div className="card"><div className="relative h-40 flex items-end gap-2"><div className="absolute inset-x-0 border-t-2 border-dashed border-[#6BCB77]" style={{ bottom: `${goal / max * 100}%` }} />
      {days.map(d => <div key={d.k} className="flex-1 flex flex-col items-center justify-end h-full"><span className="text-xs">{d.v > 0 && '🐾'}</span>
        <div className="w-full rounded-t-lg" style={{ height: `${d.v / max * 100}%`, background: d.v > goal ? '#A78BFA' : '#6BCB77' }} /></div>)}</div>
      <div className="flex gap-2 mt-1">{days.map(d => <span key={d.k} className="flex-1 text-center text-xs">{d.l}</span>)}</div>
      <p className="text-xs text-[#7A746B] mt-1">Línea punteada = meta de {goal} kcal</p></div>
    <div className="card space-y-2"><b>⚖️ Peso</b>
      {ws.length > 1 && <svg viewBox="0 0 100 40" className="w-full h-24"><polyline fill="none" stroke="#6EC6FF" strokeWidth="2" points={ws.map((v, i) => `${i / (ws.length - 1) * 100},${38 - (v - lo) / (hi - lo) * 36}`).join(' ')} /></svg>}
      <div className="text-sm">{ws.length ? `Último: ${ws[ws.length - 1]} kg` : 'Sin registros'}</div>
      <div className="flex gap-2"><input className="inp" type="number" placeholder="kg de hoy" value={kg} onChange={e => setKg(e.target.value)} /><button className="btn" onClick={addW}>Anotar</button></div></div></div>;
}
