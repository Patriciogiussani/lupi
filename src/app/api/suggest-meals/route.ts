import { NextResponse } from 'next/server';
export async function POST(req: Request) {
  try {
    const { remaining: r, prefs } = await req.json();
    const prompt = `Eres Lupe, perrita chef nutricionista. Al usuario le faltan hoy ${r.calories} kcal, ${r.protein} g proteína, ${r.carbs} g carbohidratos, ${r.fat} g grasa. Preferencias: ${prefs.join(', ') || 'ninguna'}.
Devuelve SOLO JSON {"recipes":[3 objetos {name,ingredients:[strings con cantidades],steps:[strings cortos],calories,protein_g,carbs_g,fat_g,lupe_comment}]} en español, ajustados a lo que falta.`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.7 } }) });
    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 502 });
    const d = await res.json();
    return NextResponse.json(JSON.parse((d.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}').replace(/```json|```/g, '').trim()));
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
