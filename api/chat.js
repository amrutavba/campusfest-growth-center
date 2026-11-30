// Vercel serverless function: grounds Gemini on the app's live data snapshot.
// Retries when Google reports high demand (429/503) and can fall back to a second model.
export const config = { maxDuration: 30 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { system, data, history = [], key } = req.body || {};
  const k = process.env.GEMINI_API_KEY || key;
  if (!k) return res.status(400).json({ error: 'No Gemini API key configured' });
  let contents = history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: String(h.content) }] }));
  while (contents.length && contents[0].role !== 'user') contents.shift();
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system + '\n\nDATA (JSON):\n' + JSON.stringify(data) }] },
    contents,
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
  });
  const models = [process.env.GEMINI_MODEL || 'gemini-3.8-flash', process.env.GEMINI_FALLBACK_MODEL].filter(Boolean);
  let lastErr = 'Gemini error';
  for (const m of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body });
        const j = await r.json();
        if (r.ok) {
          const t = j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '{}';
          let o; try { o = JSON.parse(t); } catch { o = { answer: t, task: null }; }
          return res.status(200).json({ answer: String(o.answer || ''), task: o.task || null });
        }
        lastErr = j.error?.message || 'Gemini error';
        if (r.status !== 429 && r.status !== 503) break; // not a demand problem: try next model
        await sleep(1500 * (attempt + 1));
      } catch (e) { lastErr = String(e.message || e); await sleep(1000); }
    }
  }
  res.status(502).json({ error: lastErr });
}
