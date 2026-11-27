'use client';
import { useEffect } from 'react';
export default function Barcode({ onDone, onClose }: { onDone: (d: any) => void; onClose: () => void }) {
  useEffect(() => {
    let s: any;
    (async () => {
      const { Html5Qrcode } = await import('html5-qrcode');
      s = new Html5Qrcode('bc');
      await s.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, async (code: string) => {
        await s.stop();
        const r = await (await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`)).json();
        if (r.status !== 1) { alert('Producto no encontrado 🐶'); return onClose(); }
        const p = r.product, n = p.nutriments || {}, g = +p.serving_quantity || 100, f = g / 100;
        const k = (x: string) => Math.round((n[x + '_100g'] || 0) * f * 10) / 10, cal = Math.round((n['energy-kcal_100g'] || 0) * f);
        onDone({ meal_name: `${p.product_name || 'Producto'}${p.brands ? ' · ' + p.brands : ''}`, meal_type_suggestion: 'snack',
          items: [{ name: p.product_name || 'Producto', estimated_grams: g, calories: cal, protein_g: k('proteins'), carbs_g: k('carbohydrates'), fat_g: k('fat'), fiber_g: k('fiber') }],
          total_calories: cal, total_protein_g: k('proteins'), total_carbs_g: k('carbohydrates'), total_fat_g: k('fat'), total_fiber_g: k('fiber'),
          nutrition_score: 6, lupe_reaction_state: 'IDLE_HAPPY', lupe_comment: '¡Guau! Revisé la etiqueta por ti 🏷️' });
      }, () => {});
    })().catch(() => { alert('No pude abrir la cámara'); onClose(); });
    return () => { try { s?.stop(); } catch {} };
  }, []);
  return <div className="fixed inset-0 bg-black/70 z-30 flex flex-col items-center justify-center gap-3"><div id="bc" className="w-72 bg-white" /><button className="btn" onClick={onClose}>Cerrar</button></div>;
}
