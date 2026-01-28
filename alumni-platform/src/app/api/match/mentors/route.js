export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const student_id = searchParams.get('student_id');
    const limit = searchParams.get('limit') || '5';
    if (!student_id) {
      return new Response(JSON.stringify({ error: 'student_id required' }), { status: 400 });
    }
    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
    const resp = await fetch(`${apiBaseUrl}/match/mentors?student_id=${encodeURIComponent(student_id)}&limit=${encodeURIComponent(limit)}`);
    const data = await resp.json();
    return new Response(JSON.stringify(data), { status: resp.status, headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Match mentors failed', details: String(e) }), { status: 500 });
  }
}
