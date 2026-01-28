export async function POST(request) {
  try {
    const body = await request.json();
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const resp = await fetch(`${apiBaseUrl}/chat/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await resp.json();
    return new Response(JSON.stringify(data), { status: resp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Chat send failed', details: String(e) }), { status: 500 });
  }
}
