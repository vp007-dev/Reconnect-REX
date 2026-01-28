import { NextRequest, NextResponse } from 'next/server';
import Tesseract from 'tesseract.js';
import OpenAI from 'openai';

const ALUMNI_KEYS = [
    "full_name",
"graduation_year",
"degree",
"department",
"email",
"phone",
"university",
"notes"
];

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

function buildPrompt(rawText) {
    const exampleFormat = {
        "full_name": "John Doe",
        "graduation_year": 2022,
        "degree": "B.Tech",
        "department": "Computer Science",
        "email": "john.doe@example.com",
        "phone": "+91-9876543210",
        "university": "Punjab University",
        "notes": "Class representative"
    };

    return `Convert the following alumni text into a JSON array of objects with these keys: ${ALUMNI_KEYS.join(', ')}.
    Look for typos, invalid spaces in data or name or any anomalies in data and correct them.
    Use null for missing values. Ensure valid JSON only. Your response should only contain the corrected JSON format.

    Example format:
    [${JSON.stringify(exampleFormat, null, 2)}]

    Text to process:
    ---
    ${rawText}
    ---`;
}

async function structureDataWithAI(rawText) {
    try {
        const prompt = buildPrompt(rawText);
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0
        });

        return response.choices[0].message.content.strip();
    } catch (error) {
        throw new Error(`OpenAI API error: ${error.message}`);
    }
}

function validateOutput(data) {
    if (!Array.isArray(data)) {
        throw new Error("Output is not a JSON array.");
    }

    for (const entry of data) {
        for (const key of ALUMNI_KEYS) {
            if (!(key in entry)) {
                throw new Error(`Missing key '${key}' in entry: ${JSON.stringify(entry)}`);
            }
        }
    }
    return true;
}

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Convert file to buffer for Tesseract
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Step 1: Extract text using Tesseract.js
        console.log('Starting OCR extraction...');
        const { data: { text } } = await Tesseract.recognize(buffer, 'eng', {
            logger: m => console.log(m) // Optional: log OCR progress
        });

        console.log('Raw OCR text extracted:', text);

        if (!text.trim()) {
            return NextResponse.json({
                error: 'No text could be extracted from the image'
            }, { status: 400 });
        }

        // Step 2: Structure data with OpenAI
        console.log('Processing with OpenAI...');
        const structuredOutput = await structureDataWithAI(text);

        // Step 3: Parse and validate JSON
        let alumniData;
        try {
            alumniData = JSON.parse(structuredOutput);
        } catch (jsonError) {
            console.error('Invalid JSON from OpenAI:', structuredOutput);
            return NextResponse.json({
                error: 'AI returned invalid JSON',
                rawOutput: structuredOutput,
                rawText: text
            }, { status: 500 });
        }

        // Step 4: Validate structure
        validateOutput(alumniData);

        console.log('Data validated successfully');

        return NextResponse.json({
            success: true,
            rawText: text,
            extractedData: alumniData,
            processedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('OCR processing error:', error);
        return NextResponse.json({
            error: error.message || 'OCR processing failed'
        }, { status: 500 });
    }
}
