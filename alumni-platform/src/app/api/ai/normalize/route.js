import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { source = 'ocr', raw } = body || {};

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = 'openrouter/polaris-alpha';

    // If no key, use heuristic fallback
    if (!apiKey) {
      const parsed = typeof raw === 'string' ? heuristicFromOCR(raw) : {};
      return NextResponse.json({ normalized: parsed, note: 'Heuristic fallback (no OPENROUTER_API_KEY)' }, { status: 200 });
    }

    const userPrompt = `Convert the following ${source} text into STRICT JSON matching this schema: {"full_name": string, "email": string|null, "university": string|null, "graduation_year": number|null, "degree": string|null, "department": string|null}. Respond with ONLY valid JSON, no markdown, no code fences.\n\nData: ${typeof raw === 'string' ? raw.slice(0, 12000) : JSON.stringify(raw)}`;

    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Punjab Alumni Platform'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: 0.1,
        max_tokens: 300
      })
    });

    const data = await resp.json();
    if (!resp.ok) {
      console.error('OpenRouter error:', data);
      // Fallback to heuristic on error
      const parsed = typeof raw === 'string' ? heuristicFromOCR(raw) : {};
      return NextResponse.json({ normalized: parsed, note: 'OpenRouter error, using fallback' }, { status: 200 });
    }

    const content = (data?.choices?.[0]?.message?.content || '').trim();
    const clean = content.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    const candidate = jsonMatch ? jsonMatch[0] : clean;

    let parsed = {};
    try { parsed = JSON.parse(candidate); }
    catch { if (typeof raw === 'string') parsed = heuristicFromOCR(raw); }

    return NextResponse.json({ normalized: parsed });
  } catch (e) {
    return NextResponse.json({ error: 'Normalize failed', details: String(e) }, { status: 500 });
  }
}

function heuristicFromOCR(raw) {
  try {
    const text = (raw || '').replace(/\r/g, '');
    const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
    const find = (re) => { const m = text.match(re); return m ? (m[1] || m[0]) : null; };

    const uniLine = lines.find(l => /UNIVERSITY/i.test(l));

    let name = null;
    const idxCert = lines.findIndex(l => /certify that/i.test(l));
    if (idxCert >= 0 && lines[idxCert + 1]) name = lines[idxCert + 1].replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/i, '').trim();
    if (!name) {
      const mr = lines.find(l => /^(Mr\.|Ms\.|Mrs\.|Dr\.)/i.test(l));
      if (mr) name = mr.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/i, '').trim();
    }

    let degree = null;
    const degLine = lines.find(l => /(Bachelor|Master|B\.Tech|M\.Tech|BTech|MTech|BSc|MSc)/i.test(l));
    if (degLine) {
      const m = degLine.match(/(B\.\s?Tech|M\.\s?Tech|BTech|MTech|Bachelor of [A-Za-z ]+|Master of [A-Za-z ]+)/i);
      if (m) degree = m[0].replace(/\s+/g, ' ').trim();
    }

    let department = null;
    const deptLine = lines.find(l => /(Computer Science|Electronics|Mechanical|CSE|ECE)/i.test(l));
    if (deptLine) {
      const m = deptLine.match(/(Computer Science|Electronics|Mechanical|CSE|ECE)/i);
      department = (m && m[0]) || null;
      if (department === 'CSE') department = 'Computer Science';
    }

    let graduation_year = null;
    const range = find(/(20\d{2})\s*[-–]\s*(20\d{2})/);
    if (range) {
      const m = range.match(/(20\d{2})\s*[-–]\s*(20\d{2})/);
      if (m) graduation_year = Number(m[2]);
    } else {
      const years = Array.from(text.matchAll(/(19|20)\d{2}/g)).map(m => Number(m[0]));
      if (years.length) graduation_year = Math.max(...years);
    }

    return { full_name: name, email: null, university: uniLine || null, graduation_year, degree, department };
  } catch {
    return {};
  }
}
