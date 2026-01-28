import { NextResponse } from 'next/server';

const FASTAPI_BASE_URL = 'http://localhost:8000';

export async function POST(request) {
    try {
        const profileData = await request.json();

        // Convert AI registration data to your alumni format
        const alumniData = {
            alumni: [{
                full_name: profileData.full_name,
                graduation_year: profileData.graduation_year,
                degree: profileData.degree,
                department: profileData.department || null,
                email: profileData.email,
                phone: profileData.phone,
                university: profileData.university,
                notes: `AI Registration - ${profileData.source || 'unknown_method'}`
            }]
        };

        // Save to database using your existing bulk-create endpoint
        const response = await fetch(`${FASTAPI_BASE_URL}/alumni/bulk-create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(alumniData)
        });

        if (!response.ok) {
            throw new Error('Failed to register alumni');
        }

        const result = await response.json();

        return NextResponse.json({
            success: true,
            message: 'AI registration completed successfully',
            alumni_id: result.alumni_ids[0],
            details: result.details[0]
        });

    } catch (error) {
        console.error('AI registration error:', error);

        return NextResponse.json({
            success: false,
            error: 'AI registration failed',
            details: error.message
        }, { status: 500 });
    }
}
