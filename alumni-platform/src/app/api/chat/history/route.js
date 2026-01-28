export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversation_id = searchParams.get('conversation_id');
    const limit = searchParams.get('limit') || '50';
    if (!conversation_id) {
      return new Response(JSON.stringify({ error: 'conversation_id required' }), { status: 400 });
    }
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const resp = await fetch(`${apiBaseUrl}/chat/history?conversation_id=${encodeURIComponent(conversation_id)}&limit=${encodeURIComponent(limit)}`);
    const data = await resp.json();
    return new Response(JSON.stringify(data), { status: resp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Chat history failed', details: String(e) }), { status: 500 });
  }
}
