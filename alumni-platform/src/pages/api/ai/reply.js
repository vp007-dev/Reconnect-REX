export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const {
      conversation_id,
      mentor_name = 'Mentor',
      user_message,
      student_name,
      degree,
      department,
      goals,
      history = []
    } = req.body || {};

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL || 'google/gemini-flash-1.5';
    if (!apiKey) return res.status(400).json({ error: 'OPENROUTER_API_KEY not configured' });

    const system = [
      `You are ${mentor_name}, a helpful senior alumni mentor.`,
      'Write concise, actionable replies (3-5 sentences). Offer 1-3 concrete next steps.',
      'Friendly tone. Ask one clarifying question if useful. No code blocks unless the user asks.'
    ].join(' ');

    const contextBits = [];
    if (student_name) contextBits.push(`Student: ${student_name}`);
    if (degree) contextBits.push(`Degree: ${degree}`);
    if (department) contextBits.push(`Department: ${department}`);
    if (goals) contextBits.push(`Goal: ${goals}`);

    const messages = [{ role: 'system', content: system }];
    if (contextBits.length) messages.push({ role: 'system', content: `Context: ${contextBits.join(' | ')}` });
    for (const m of (history || []).slice(-6)) {
      const role = (m?.sender || '').startsWith('mentor:') ? 'assistant' : 'user';
      const content = m?.message || '';
      if (content) messages.push({ role, content });
    }
    messages.push({ role: 'user', content: user_message || '' });

    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost',
        'X-Title': 'Punjab Alumni Platform'
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 256 })
    });

    const data = await resp.json();
    if (!resp.ok) return res.status(resp.status).json({ error: 'OpenRouter error', details: data });

    const reply = data?.choices?.[0]?.message?.content || "Sorry, I couldn't generate a reply.";
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: 'AI reply failed', details: String(e) });
  }
}
