'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
export default function Nav() {
  const p = usePathname();
  useEffect(() => { navigator.serviceWorker?.register('/sw.js').catch(() => {}); }, []);
  if (p === '/login' || p === '/onboarding') return null;
  const T = ({ h, i, l }: any) => <Link href={h} className={`flex-1 text-center text-xs font-bold py-2 ${p === h ? 'text-[#6BCB77]' : 'text-[#7A746B]'}`}><div className="text-xl">{i}</div>{l}</Link>;
  return <nav className="fixed bottom-0 inset-x-0 z-10 bg-white border-t border-[#EFECE6] flex pb-[env(safe-area-inset-bottom)]">
    <T h="/" i="🏠" l="Home" /><T h="/stats" i="📊" l="Progreso" /><div className="w-20" /><T h="/chef" i="👩‍🍳" l="Chef" /><T h="/shop" i="🛍️" l="Tienda" /></nav>;
}
