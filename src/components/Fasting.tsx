'use client';
import { useEffect, useState } from 'react';
import { sb } from '@/lib/supabase/client';
import { fastingPhase } from '@/lib/nutrition';
export default function Fasting({ uid, p, onActive, onDone }: any) {
  const [s, setS] = useState<any>(null), [now, setNow] = useState(Date.now());
  const hrs = p.fasting_protocol && p.fasting_protocol !== 'none' ? +p.fasting_protocol.split(':')[0] : 16;
  const load = async () => { const { data } = await sb.from('fasting_sessions').select('*').eq('user_id', uid).eq('status', 'active').maybeSingle(); setS(data); onActive(!!data); };
  useEffect(() => { load(); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const el = s ? (now - Date.parse(s.start_time)) / 3600e3 : 0, pct = Math.min(1, el / hrs);
  const start = async () => { const n = Date.now(); await sb.from('fasting_sessions').insert({ user_id: uid, start_time: new Date(n).toISOString(), target_end_time: new Date(n + hrs * 3600e3).toISOString(), protocol: p.fasting_protocol, status: 'active' }); load(); };
  const end = async () => {
    const done = el >= hrs;
    await sb.from('fasting_sessions').update({ status: done ? 'completed' : 'cancelled', actual_end_time: new Date().toISOString() }).eq('id', s.id);
    if (done) await sb.from('profiles').update({ golden_bones: p.golden_bones + 30 }).eq('id', uid);
    setS(null); onActive(false); onDone();
  };
  const f = (h: number) => `${Math.floor(h)}h ${String(Math.floor((h % 1) * 60)).padStart(2, '0')}m`;
  return <div className="card"><div className="flex justify-between font-bold text-sm mb-2"><span>⏳ Ayuno {hrs}h</span>{s && <span>{Math.round(pct * 100)}%</span>}</div>
    {s ? <><div className="text-2xl font-extrabold">{f(el)}</div><div className="text-xs text-[#7A746B]">Fase: {fastingPhase(el)} · termina {new Date(s.target_end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      <div className="h-2.5 rounded-full bg-[#EFECE6] my-2"><div className="h-full rounded-full bg-[#A78BFA]" style={{ width: `${pct * 100}%` }} /></div>
      <button className="btn w-full" onClick={end}>{el >= hrs ? 'Terminar (+30 🦴)' : 'Terminar ayuno'}</button></>
      : <button className="btn w-full" onClick={start}>Iniciar ayuno</button>}</div>;
}
