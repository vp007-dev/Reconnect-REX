export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const offset = searchParams.get('offset') || '0';
    const source = searchParams.get('source');
    const degree = searchParams.get('degree');
    const department = searchParams.get('department');

    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const qs = new URLSearchParams({ limit, offset });
    if (source) qs.set('source', source);
    if (degree) qs.set('degree', degree);
    if (department) qs.set('department', department);

    const resp = await fetch(`${apiBaseUrl}/alumni?${qs.toString()}`);
    const data = await resp.json();
    return new Response(JSON.stringify(data), { status: resp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Failed to fetch alumni', details: String(e) }), { status: 500 });
  }
}
