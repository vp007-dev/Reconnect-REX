export async function POST(request) {
  try {
    const body = await request.json();
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const resp = await fetch(`${apiBaseUrl}/connections?student_id=${encodeURIComponent(body.student_id)}&mentor_id=${encodeURIComponent(body.mentor_id)}`, {
      method: 'POST'
    });
    const data = await resp.json();
    return new Response(JSON.stringify(data), { status: resp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Connect failed', details: String(e) }), { status: 500 });
  }
}
