'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase/client';
import LupeAvatar from '@/components/lupe/LupeAvatar';
const ITEMS = [{ id: 'sunglasses', n: '😎 Gafas cool', c: 60 }, { id: 'bow', n: '🎀 Moñito', c: 40 }, { id: 'crown', n: '👑 Corona dorada', c: 150 }];
export default function Shop() {
  const r = useRouter(), [p, setP] = useState<any>(null);
  const load = async () => { const { data: { user } } = await sb.auth.getUser(); if (!user) return r.push('/login'); setP((await sb.from('profiles').select('*').eq('id', user.id).single()).data); };
  useEffect(() => { load(); }, []);
  if (!p) return null;
  const owned: string[] = p.unlocked_items ?? [];
  const buy = async (i: any) => { if (p.golden_bones < i.c) return; await sb.from('profiles').update({ golden_bones: p.golden_bones - i.c, unlocked_items: [...owned, i.id] }).eq('id', p.id); load(); };
  const equip = async (id: string) => { await sb.from('profiles').update({ equipped_accessory: p.equipped_accessory === id ? null : id }).eq('id', p.id); load(); };
  return <div className="space-y-3"><div className="flex justify-between"><h1 className="text-2xl font-extrabold">Tienda 🛍️</h1><b>🦴 {p.golden_bones}</b></div>
    <div className="flex justify-center"><LupeAvatar size={200} accessory={p.equipped_accessory} state="IDLE_HAPPY" /></div>
    {ITEMS.map(i => <div key={i.id} className="card flex justify-between items-center"><span className="font-bold">{i.n}</span>
      {owned.includes(i.id) ? <button className="btn" onClick={() => equip(i.id)}>{p.equipped_accessory === i.id ? 'Quitar' : 'Poner'}</button>
        : <button className="btn disabled:opacity-40" disabled={p.golden_bones < i.c} onClick={() => buy(i)}>🦴 {i.c}</button>}</div>)}
    <button className="text-sm underline text-[#7A746B]" onClick={async () => { await sb.auth.signOut(); r.push('/login'); }}>Cerrar sesión</button></div>;
}
