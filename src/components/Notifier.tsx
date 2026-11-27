'use client';
import { useEffect, useState } from 'react';
export default function Notifier({ meals }: { meals: number }) {
  const has = typeof Notification !== 'undefined';
  const [ok, setOk] = useState(has && Notification.permission === 'granted');
  useEffect(() => {
    if (!ok) return;
    const fire = async (body: string) => (await navigator.serviceWorker.ready).showNotification('Lupi 🐶', { body, icon: '/icon-192.png' });
    const t = setInterval(() => {
      const h = new Date().getHours(), key = `n-${new Date().toDateString()}-${h}`;
      if (localStorage.getItem(key)) return;
      if ((h === 14 || h === 20) && meals === 0) { localStorage.setItem(key, '1'); fire('¡Te extraño! ¿Qué comiste hoy? 🍽️'); }
      else if (h === 17) { localStorage.setItem(key, '1'); fire('¡Hora de tomar agüita! 💧'); }
    }, 60000);
    return () => clearInterval(t);
  }, [ok, meals]);
  if (!has || ok) return null;
  return <button className="card w-full text-sm font-bold" onClick={async () => setOk((await Notification.requestPermission()) === 'granted')}>🔔 Activar recordatorios de Lupe</button>;
}
