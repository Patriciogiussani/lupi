'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase/client';
import LupeAvatar, { LupeState } from '@/components/lupe/LupeAvatar';
import { addXp, updateStreak, REWARD, computeHearts, calorieBarColor } from '@/lib/gamification';
import { scaleItem } from '@/lib/nutrition';
import Fasting from '@/components/Fasting';
import Barcode from '@/components/Barcode';
import Notifier from '@/components/Notifier';
const LABEL = 'Esta foto es una etiqueta nutricional: extrae EXACTAMENTE los valores impresos por porción y devuelve el mismo JSON.';

async function compress(file: File) {
  const b = await createImageBitmap(file), s = Math.min(1, 1024 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = b.width * s; c.height = b.height * s;
  c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8).split(',')[1];
}
const TYPES = ['desayuno', 'almuerzo', 'merienda', 'cena', 'snack'];
const MULTS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function Home() {
  const r = useRouter(), fileRef = useRef<HTMLInputElement>(null), modeRef = useRef('food');
  const [uid, setUid] = useState(''), [p, setP] = useState<any>(null), [meals, setMeals] = useState<any[]>([]), [water, setWater] = useState(0);
  const [draft, setDraft] = useState<any>(null), [busy, setBusy] = useState(false), [open, setOpen] = useState(false), [text, setText] = useState('');
  const [flash, setFlash] = useState<LupeState | null>(null), [err, setErr] = useState(''), [bubble, setBubble] = useState('');
  const [fast, setFast] = useState(false), [scan, setScan] = useState(false);

  const load = useCallback(async () => {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return r.push('/login');
    setUid(user.id);
    const { data: pr } = await sb.from('profiles').select('*').eq('id', user.id).single();
    if (!pr?.daily_calories_target) return r.push('/onboarding');
    setP(pr);
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const [m, w] = await Promise.all([
      sb.from('meal_logs').select('*').eq('user_id', user.id).gte('logged_at', d0.toISOString()).order('logged_at'),
      sb.from('water_logs').select('amount_ml').eq('user_id', user.id).gte('logged_at', d0.toISOString())]);
    setMeals(m.data ?? []); setWater((w.data ?? []).reduce((a: number, x: any) => a + x.amount_ml, 0));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function analyze(body: any) {
    setBusy(true); setErr(''); setOpen(false);
    try {
      const res = await fetch('/api/analyze-food', { method: 'POST', body: JSON.stringify(body) });
      const j = await res.json();
      if (!res.ok || !j.items?.length) throw new Error(j.error || 'No pude ver comida ahí 🐶');
      setDraft({ ...j, mult: 1, type: j.meal_type_suggestion || 'snack' });
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function onFile(e: any) { const f = e.target.files?.[0]; if (f) analyze({ imageBase64: await compress(f), text: modeRef.current === 'label' ? LABEL : undefined }); e.target.value = ''; }

  const dm = draft ? (k: string) => Math.round((draft[k] ?? 0) * draft.mult * 10) / 10 : () => 0;
  async function confirm() {
    const items = draft.items.map((i: any) => scaleItem(i, Math.round(i.estimated_grams * draft.mult)));
    await sb.from('meal_logs').insert({ user_id: uid, meal_name: draft.meal_name, meal_type: draft.type, total_calories: dm('total_calories'),
      total_protein_g: dm('total_protein_g'), total_carbs_g: dm('total_carbs_g'), total_fat_g: dm('total_fat_g'), total_fiber_g: dm('total_fiber_g'),
      nutrition_score: draft.nutrition_score, lupe_comment: draft.lupe_comment, lupe_reaction_state: draft.lupe_reaction_state, items });
    const today = new Date().toISOString().slice(0, 10), lv = addXp(p.lupe_level, p.lupe_xp, REWARD.xp), st = updateStreak(p.last_log_date, today, p.current_streak, p.longest_streak);
    await sb.from('profiles').update({ lupe_xp: lv.xp, lupe_level: lv.level, golden_bones: p.golden_bones + REWARD.bones, current_streak: st.current, longest_streak: st.longest, last_log_date: today }).eq('id', uid);
    setFlash(draft.lupe_reaction_state); setBubble(draft.lupe_comment); setTimeout(() => setFlash(null), 5000);
    setDraft(null); load();
  }
  async function addWater(ml: number) {
    await sb.from('water_logs').insert({ user_id: uid, amount_ml: ml });
    setFlash('THIRSTY_HYDRATED'); setBubble('¡Glup glup! Gracias por hidratarte 💧'); setTimeout(() => setFlash(null), 3000); load();
  }
  async function del(id: string) { await sb.from('meal_logs').delete().eq('id', id); load(); }
  async function fav(m: any) { await sb.from('meal_logs').update({ is_favorite: !m.is_favorite }).eq('id', m.id); load(); }

  if (!p) return <p className="text-center pt-20">Cargando…</p>;
  const eaten = meals.reduce((a, m) => a + (+m.total_calories || 0), 0), sum = (k: string) => Math.round(meals.reduce((a, m) => a + (+m[k] || 0), 0));
  const left = p.daily_calories_target - eaten, pct = Math.min(1, eaten / p.daily_calories_target), C = 2 * Math.PI * 54;
  const hour = new Date().getHours(), night = hour >= 19 || hour < 6;
  const base: LupeState = busy ? 'CURIOUS_SCANNING' : fast ? 'ZEN_FASTING' : meals.length === 0 && hour >= 14 ? 'SAD_HUNGRY' : 'IDLE_HAPPY';
  const hearts = computeHearts(meals.length ? 0 : 25, meals.length, water / p.daily_water_target_ml);
  const sky = night ? 'linear-gradient(#312e81,#4338ca)' : hour < 12 ? 'linear-gradient(#FEF3C7,#BAE6FD)' : 'linear-gradient(#BAE6FD,#D1FAE5)';
  const Bar = ({ l, v, t, c }: any) => <div><div className="flex justify-between text-xs font-bold"><span>{l}</span><span>{v}/{t} g</span></div>
    <div className="h-2.5 rounded-full bg-[#EFECE6]"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, v / t * 100)}%`, background: c }} /></div></div>;

  return (<div className="space-y-4">
    <div className="flex justify-between text-sm font-extrabold"><span>🔥 {p.current_streak}</span><span>Nv. {p.lupe_level}</span><span>🦴 {p.golden_bones}</span><span>{'❤️'.repeat(hearts)}</span></div>
    <div className="rounded-3xl pt-3 text-center relative overflow-hidden" style={{ background: sky }}>
      {night && <span className="absolute left-4 top-3">✨ 🌙</span>}
      {bubble && <div className="absolute right-3 top-3 bg-white rounded-2xl px-3 py-2 text-xs max-w-[55%] text-left shadow">{bubble}</div>}
      <button onClick={() => { setFlash('EXCITED_EATING'); setTimeout(() => setFlash(null), 2000); setBubble(hour < 12 ? '¡Buenos días! Empieza con proteína 🍳' : 'Recuerda tomar agua 💧'); }}>
        <LupeAvatar state={flash ?? base} size={230} accessory={p.equipped_accessory} /></button>
      <div className="h-6" style={{ background: night ? '#14532d' : '#6BCB77' }} />
    </div>
    <div className="card flex items-center gap-4">
      <svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r="54" stroke="#EFECE6" strokeWidth="12" fill="none" />
        <circle cx="65" cy="65" r="54" stroke={calorieBarColor(eaten, p.daily_calories_target)} strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 65 65)" style={{ transition: 'all .6s' }} />
        <text x="65" y="63" textAnchor="middle" fontWeight="800" fontSize="22">{Math.abs(Math.round(left))}</text>
        <text x="65" y="82" textAnchor="middle" fontSize="10" fill="#7A746B">{left >= 0 ? 'kcal restantes' : 'kcal extra 💜'}</text></svg>
      <div className="flex-1 space-y-2"><Bar l="Proteína" v={sum('total_protein_g')} t={p.daily_protein_target} c="#FF7B7B" /><Bar l="Carbos" v={sum('total_carbs_g')} t={p.daily_carbs_target} c="#FFB347" /><Bar l="Grasas" v={sum('total_fat_g')} t={p.daily_fat_target} c="#6EC6FF" /></div>
    </div>
    <div className="card"><div className="flex justify-between font-bold text-sm mb-2"><span>💧 Agua</span><span>{water}/{p.daily_water_target_ml} ml</span></div>
      <div className="h-2.5 rounded-full bg-[#EFECE6] mb-3"><div className="h-full rounded-full bg-[#6EC6FF]" style={{ width: `${Math.min(100, water / p.daily_water_target_ml * 100)}%` }} /></div>
      <div className="flex gap-2"><button className="btn flex-1" onClick={() => addWater(250)}>+250</button><button className="btn flex-1" onClick={() => addWater(500)}>+500</button></div></div>
    <Fasting uid={uid} p={p} onActive={setFast} onDone={load} /><Notifier meals={meals.length} />
    {err && <p className="text-sm text-[#A78BFA] font-bold text-center">{err}</p>}
    {busy && <p className="text-center font-bold">Lupe está mirando tu plato… 👀</p>}
    <div className="space-y-2">{meals.map(m => <div key={m.id} className="card">
      <div className="flex justify-between"><b>{m.meal_name}</b><span className="text-sm">{Math.round(m.total_calories)} kcal</span></div>
      <div className="text-xs text-[#7A746B]">{m.meal_type} · {new Date(m.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · P{Math.round(m.total_protein_g)} C{Math.round(m.total_carbs_g)} G{Math.round(m.total_fat_g)} · ⭐{m.nutrition_score}/10</div>
      {m.lupe_comment && <div className="mt-1 text-xs bg-[#FAF8F5] rounded-xl p-2">🐶 {m.lupe_comment}</div>}
      <div className="flex gap-3 mt-1 text-sm"><button onClick={() => fav(m)}>{m.is_favorite ? '⭐' : '☆'}</button><button onClick={() => del(m.id)}>🗑️</button></div></div>)}</div>
    <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
    <button className="fixed bottom-6 z-20 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full btn text-3xl shadow-lg" onClick={() => setOpen(true)}>+</button>
    <button className="fixed top-2 right-3 text-xs underline text-[#7A746B]" onClick={async () => { await sb.auth.signOut(); r.push('/login'); }}>Salir</button>
    {open && <div className="fixed inset-0 bg-black/30 flex items-end z-10" onClick={() => setOpen(false)}><div className="bg-white w-full max-w-md mx-auto rounded-t-3xl p-5 space-y-3" onClick={e => e.stopPropagation()}>
      <button className="btn w-full" onClick={() => { modeRef.current = 'food'; fileRef.current?.click(); }}>📸 Foto del plato</button>
      <button className="btn w-full" onClick={() => { setOpen(false); setScan(true); }}>🔎 Código de barras</button>
      <button className="btn w-full" onClick={() => { modeRef.current = 'label'; fileRef.current?.click(); }}>🏷️ Etiqueta nutricional</button>
      <textarea className="inp" rows={2} placeholder="O escribe: 2 huevos revueltos y una tostada…" value={text} onChange={e => setText(e.target.value)} />
      <button className="btn w-full" disabled={!text.trim()} onClick={() => { analyze({ text }); setText(''); }}>✍️ Registrar por texto</button></div></div>}
    {scan && <Barcode onClose={() => setScan(false)} onDone={d => { setScan(false); setDraft({ ...d, mult: 1, type: 'snack' }); }} />}
    {draft && <div className="fixed inset-0 bg-black/40 flex items-end z-20"><div className="bg-white w-full max-w-md mx-auto rounded-t-3xl p-5 space-y-3 max-h-[90vh] overflow-auto">
      <h2 className="font-extrabold text-lg">{draft.meal_name}</h2>
      <div className="text-sm">🐶 {draft.lupe_comment}</div>
      {draft.items.map((i: any, k: number) => <div key={k} className="flex justify-between text-sm"><span>{i.name} · {Math.round(i.estimated_grams * draft.mult)}g</span><span>{Math.round(i.calories * draft.mult)} kcal</span></div>)}
      <div className="flex gap-1 flex-wrap">{MULTS.map(m => <button key={m} onClick={() => setDraft({ ...draft, mult: m })} className={`px-3 py-1 rounded-full text-sm font-bold ${draft.mult === m ? 'bg-[#6BCB77] text-white' : 'bg-[#EFECE6]'}`}>{m}x</button>)}</div>
      <select className="inp" value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select>
      <div className="font-bold">{dm('total_calories')} kcal · P{dm('total_protein_g')} C{dm('total_carbs_g')} G{dm('total_fat_g')}</div>
      <div className="flex gap-2"><button className="btn flex-1" onClick={confirm}>Guardar (+25 XP, +15 🦴)</button><button className="px-4 rounded-2xl bg-[#EFECE6] font-bold" onClick={() => setDraft(null)}>Cancelar</button></div></div></div>}
  </div>);
}
