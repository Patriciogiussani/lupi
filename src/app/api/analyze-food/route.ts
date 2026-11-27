import { NextResponse } from 'next/server';
const PROMPT = `Eres Lupe, una perrita bichón cariñosa y nutricionista. Analiza la comida (foto o texto).
Responde SOLO JSON: meal_name, meal_type_suggestion (desayuno|almuerzo|merienda|cena|snack),
items[{name,estimated_grams,cooking_method,calories,protein_g,carbs_g,fat_g,fiber_g}],
total_calories,total_protein_g,total_carbs_g,total_fat_g,total_fiber_g,nutrition_score(1-10),
lupe_reaction_state (EXCITED_EATING|PLAYFUL_CHEAT|IDLE_HAPPY),
lupe_comment (1-2 frases en español, cálidas, sin juicio, con guau ocasional). Muy calórico => PLAYFUL_CHEAT pícaro.`;
export async function POST(req: Request) {
  try {
    const { imageBase64, text } = await req.json();
    if (!imageBase64 && !text) return NextResponse.json({ error: 'Falta imagen o texto' }, { status: 400 });
    const parts: any[] = [{ text: PROMPT + (text ? `\nComida descrita: ${text}` : '') }];
    if (imageBase64) parts.push({ inline_data: { mime_type: 'image/jpeg', data: imageBase64 } });
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } }) });
    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 502 });
    const d = await res.json();
    return NextResponse.json(JSON.parse((d.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}').replace(/```json|```/g, '').trim()));
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
