import { NextResponse } from 'next/server';

const FASTAPI_BASE_URL = 'http://localhost:8000';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = searchParams.get('limit') || '100';
        const offset = searchParams.get('offset') || '0';
        const debug = searchParams.get('debug') || 'false';

        const response = await fetch(
            `${FASTAPI_BASE_URL}/alumni?limit=${limit}&offset=${offset}`
        );

        if (!response.ok) {
            throw new Error(`FastAPI returned status ${response.status}`);
        }

        const alumniData = await response.json();

        if (debug === 'true') {
            // Add debug info
            const debugInfo = {
                total_alumni: alumniData.alumni.length,
                ocr_count: alumniData.alumni.filter(a => a.source === 'ocr').length,
                manual_count: alumniData.alumni.filter(a => a.source === 'manual' || !a.source).length,
                sources_found: [...new Set(alumniData.alumni.map(a => a.source || 'null'))],
                sample_alumni: alumniData.alumni.slice(0, 3).map(a => ({
                    id: a.id,
                    name: a.full_name,
                    source: a.source,
                    degree: a.degree,
                    university_name: a.university_name
                }))
            };

            return NextResponse.json({
                success: true,
                data: alumniData,
                debug: debugInfo
            });
        }

        return NextResponse.json({
            success: true,
            data: alumniData
        });

    } catch (error) {
        console.error('Database GET error:', error);

        return NextResponse.json({
            success: false,
            error: 'Failed to fetch alumni data',
            details: error.message
        }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        console.log('POST /api/database - Starting request processing');

        // Parse the incoming data
        const body = await request.json();
        console.log('Received data:', JSON.stringify(body, null, 2));

        // Validate the data structure
        if (!body || !body.alumni || !Array.isArray(body.alumni)) {
            console.error('Invalid data structure:', body);
            return NextResponse.json({
                success: false,
                error: 'Invalid data structure. Expected { alumni: [...] }',
                received: body
            }, { status: 400 });
        }

        if (body.alumni.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'No alumni data provided',
                received: body
            }, { status: 400 });
        }

        // Transform the data for FastAPI format
        const transformedData = {
            alumni: body.alumni.map(alumnus => ({
                full_name: alumnus.full_name || alumnus.name || 'Unknown',
                graduation_year: alumnus.graduation_year || null,
                degree: alumnus.degree || null,
                department: alumnus.department || null,
                email: alumnus.email || null,
                phone: alumnus.phone || null,
                university: alumnus.university || alumnus.university_name || null,
                notes: alumnus.notes || `OCR Import - ${new Date().toISOString()}`
            }))
        };

        console.log('Transformed data for FastAPI:', JSON.stringify(transformedData, null, 2));

        // Send to FastAPI bulk-create endpoint
        const response = await fetch(`${FASTAPI_BASE_URL}/alumni/bulk-create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(transformedData)
        });

        console.log('FastAPI response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('FastAPI error response:', errorText);
            throw new Error(`FastAPI returned ${response.status}: ${errorText}`);
        }

        const result = await response.json();
        console.log('FastAPI success response:', result);

        return NextResponse.json({
            success: true,
            message: 'Alumni data saved successfully',
            insertedCount: result.inserted_count || body.alumni.length,
            data: result,
            details: result.details || []
        });

    } catch (error) {
        console.error('Database POST error:', error);

        return NextResponse.json({
            success: false,
            error: 'Failed to save alumni data to database',
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 });
    }
}
