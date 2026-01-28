import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Using OpenRouter for more affordable AI access
const openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Punjab Alumni Platform'
    }
});

export async function POST(request) {
    try {
        const { prompt, rawText } = await request.json();

        if (!prompt || !rawText) {
            return NextResponse.json({ error: 'Missing prompt or rawText' }, { status: 400 });
        }

        console.log('Processing with OpenRouter (Gemini Flash)...');

        const response = await openai.chat.completions.create({
            model: "google/gemini-2.0-flash-exp:free", // FREE model!
            messages: [{ role: "user", content: prompt }],
            temperature: 0
        });

        let structuredOutput = response.choices[0].message.content.trim();
        console.log('OpenAI response:', structuredOutput);

        // Skip markdown cleaning entirely - let's just try to parse directly
        let alumniData;
        try {
            alumniData = JSON.parse(structuredOutput);
        } catch (jsonError) {
            console.error('JSON Parse Error:', jsonError.message);

            // Find JSON array in the text without using any special characters
            const startIndex = structuredOutput.indexOf('[');
            const endIndex = structuredOutput.lastIndexOf(']');

            if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
                const jsonString = structuredOutput.substring(startIndex, endIndex + 1);
                try {
                    alumniData = JSON.parse(jsonString);
                } catch (secondError) {
                    return NextResponse.json({
                        error: 'AI returned invalid JSON format',
                        rawOutput: structuredOutput
                    }, { status: 500 });
                }
            } else {
                return NextResponse.json({
                    error: 'No valid JSON found in AI response',
                    rawOutput: structuredOutput
                }, { status: 500 });
            }
        }

        if (!Array.isArray(alumniData)) {
            return NextResponse.json({
                error: 'AI returned data that is not an array'
            }, { status: 500 });
        }

        console.log('Success! Found', alumniData.length, 'alumni records');

        return NextResponse.json({
            success: true,
            structuredData: alumniData,
            processedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('OpenAI processing error:', error);
        return NextResponse.json({
            error: error.message || 'OpenAI processing failed'
        }, { status: 500 });
    }
}
