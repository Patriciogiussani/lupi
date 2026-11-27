'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sb } from '@/lib/supabase/client';
import LupeAvatar from '@/components/lupe/LupeAvatar';
export default function Login() {
  const r = useRouter();
  const [email, setE] = useState(''), [pw, setP] = useState(''), [mode, setM] = useState<'in' | 'up'>('in'), [msg, setMsg] = useState('');
  async function go() {
    setMsg('');
    const { data, error } = mode === 'in' ? await sb.auth.signInWithPassword({ email, password: pw }) : await sb.auth.signUp({ email, password: pw });
    if (error) return setMsg(error.message);
    if (!data.session) return setMsg('Revisa tu correo para confirmar la cuenta y luego entra.');
    r.push('/');
  }
  return (
    <div className="flex flex-col items-center gap-4 pt-8">
      <LupeAvatar state="IDLE_HAPPY" size={200} />
      <h1 className="text-3xl font-extrabold">Lupi</h1>
      <div className="card w-full space-y-3">
        <input className="inp" type="email" placeholder="Email" value={email} onChange={e => setE(e.target.value)} />
        <input className="inp" type="password" placeholder="Contraseña (mín. 6)" value={pw} onChange={e => setP(e.target.value)} />
        <button className="btn w-full" onClick={go}>{mode === 'in' ? 'Entrar' : 'Crear cuenta'}</button>
        {msg && <p className="text-sm text-[#7A746B]">{msg}</p>}
        <button className="text-sm underline text-[#7A746B]" onClick={() => setM(mode === 'in' ? 'up' : 'in')}>
          {mode === 'in' ? '¿Primera vez? Crear cuenta' : 'Ya tengo cuenta'}</button>
      </div>
    </div>
  );
}
