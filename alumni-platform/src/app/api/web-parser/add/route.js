import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { alumni } = body || {};

    if (!alumni || !Array.isArray(alumni) || alumni.length === 0) {
      return NextResponse.json({ error: 'Alumni array is required' }, { status: 400 });
    }

    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();

    // Support both shapes:
    // 1) Already normalized items with full_name, graduation_year, degree, department, email, university, notes
    // 2) WebParser items with name, email, university, batch, degree, department, source, etc.
    const normalized = alumni.map((a) => {
      if (a.full_name || a.graduation_year || a.university) {
        return {
          full_name: a.full_name ?? a.name ?? 'Unknown',
          email: a.email ?? undefined,
          phone: a.phone ?? undefined,
          university: a.university ?? undefined,
          graduation_year: a.graduation_year ? parseInt(a.graduation_year) : (a.batch ? parseInt(a.batch) : undefined),
          degree: a.degree ?? undefined,
          department: a.department ?? undefined,
          notes: a.notes ?? `Imported${a.source ? ` from ${a.source}` : ''}${a.linkedin ? `\nLinkedIn: ${a.linkedin}` : ''}`
        };
      }
      // fallback to WebParser card shape
      return {
        full_name: a.name,
        email: a.email,
        phone: '',
        university: a.university,
        graduation_year: a.batch ? parseInt(a.batch) : undefined,
        degree: a.degree,
        department: a.department,
        notes: `Web Parser Import${a.source ? ` from ${a.source}` : ''}`
          + `${a.currentCompany ? `\nCompany: ${a.currentCompany}` : ''}`
          + `${a.location ? `\nLocation: ${a.location}` : ''}`
          + `${Array.isArray(a.skills) && a.skills.length ? `\nSkills: ${a.skills.join(', ')}` : ''}`
          + `${a.linkedin ? `\nLinkedIn: ${a.linkedin}` : ''}`
      };
    });

    const resp = await fetch(`${apiBaseUrl}/alumni/bulk-create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alumni: normalized })
    });

    const data = await resp.json();
    if (!resp.ok) {
      return NextResponse.json({ error: 'Backend error', details: data }, { status: resp.status || 500 });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to add alumni', details: String(e) }, { status: 500 });
  }
}
