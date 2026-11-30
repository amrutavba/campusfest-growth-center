// Vercel serverless function: grounds Gemini on the app's live data snapshot.
// One quick attempt per model (stays under Vercel's time limit); the web page retries on busy errors.
export default async function handler(req, res) {
  try {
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
    let lastErr = 'Gemini error', busy = false;
    for (const m of models) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k }, body,
          signal: AbortSignal.timeout(8000) });
        const j = await r.json();
        if (r.ok) {
          const t = j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '{}';
          let o; try { o = JSON.parse(t); } catch { o = { answer: t, task: null }; }
          return res.status(200).json({ answer: String(o.answer || ''), task: o.task || null });
        }
        lastErr = j.error?.message || 'Gemini error';
        busy = r.status === 429 || r.status === 503;
      } catch (e) { lastErr = 'Gemini took too long to answer'; busy = true; }
    }
    return res.status(busy ? 503 : 502).json({ error: lastErr });
  } catch (e) { return res.status(500).json({ error: String(e.message || e) }); }
}
