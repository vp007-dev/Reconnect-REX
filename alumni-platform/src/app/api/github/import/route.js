export async function POST(request) {
  try {
    const body = await request.json();
    const { username, university, degree, department, batch } = body || {};
    if (!username) {
      return new Response(JSON.stringify({ error: 'username required' }), { status: 400 });
    }

    // Fetch public GitHub profile
    const ghResp = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
    if (!ghResp.ok) {
      const msg = await ghResp.text();
      return new Response(JSON.stringify({ error: 'GitHub user fetch failed', details: msg }), { status: 400 });
    }
    const gh = await ghResp.json();

    // Map to alumni payload for FastAPI bulk-create
    const full_name = gh.name || username;
    const email = gh.email || undefined; // often null
    const notes = `GitHub: https://github.com/${username}${gh.bio ? ` | Bio: ${gh.bio}` : ''}`;

    const payload = {
      alumni: [
        {
          full_name,
          graduation_year: parseInt(batch) || undefined,
          degree: degree || undefined,
          department: department || undefined,
          email: email || undefined,
          university: university || undefined,
          notes
        }
      ]
    };

    const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const apiResp = await fetch(`${base}/alumni/bulk-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await apiResp.json();
    return new Response(JSON.stringify({ ...data, full_name, email: email || null }), { status: apiResp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'GitHub import failed', details: String(e) }), { status: 500 });
  }
}