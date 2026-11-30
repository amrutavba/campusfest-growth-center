// Vercel serverless function: grounds Gemini on the app's live data snapshot.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { system, data, history = [], key } = req.body || {};
  const k = process.env.GEMINI_API_KEY || key;
  if (!k) return res.status(400).json({ error: 'No Gemini API key configured' });
  let contents = history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: String(h.content) }] }));
  while (contents.length && contents[0].role !== 'user') contents.shift();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system + '\n\nDATA (JSON):\n' + JSON.stringify(data) }] },
        contents,
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
      })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || 'Gemini error' });
    const t = j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '{}';
    let o; try { o = JSON.parse(t); } catch { o = { answer: t, task: null }; }
    res.status(200).json({ answer: String(o.answer || ''), task: o.task || null });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
}
