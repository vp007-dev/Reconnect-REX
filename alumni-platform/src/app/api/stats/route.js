import { NextResponse } from 'next/server';

const FASTAPI_BASE_URL = 'http://localhost:8000';

export async function GET() {
    try {
        const response = await fetch(`${FASTAPI_BASE_URL}/alumni/stats`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`FastAPI stats endpoint returned ${response.status}`);
        }

        const statsData = await response.json();

        return NextResponse.json({
            success: true,
            data: statsData
        });

    } catch (error) {
        console.error('Stats API error:', error);

        return NextResponse.json({
            success: false,
            error: 'Failed to fetch statistics',
            details: error.message
        }, { status: 500 });
    }
}
