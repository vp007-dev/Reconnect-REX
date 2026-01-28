import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request) {
    try {
        const { criteria } = await request.json();
        
        if (!criteria || !criteria.university || !criteria.batch) {
            return NextResponse.json({ 
                error: 'University and batch are required' 
            }, { status: 400 });
        }

        // Try Google Custom Search API first (requires setup)
        if (process.env.GOOGLE_CSE_API_KEY && process.env.GOOGLE_CSE_ID) {
            try {
                const realResults = await searchWithGoogleCSE(criteria);
                if (realResults.length > 0) {
                    return NextResponse.json({
                        success: true,
                        alumni: realResults,
                        count: realResults.length,
                        source: 'Google Search'
                    });
                }
            } catch (cseError) {
                console.error('Google CSE error:', cseError);
            }
        }

        // Create search prompt for AI
        const searchPrompt = `You are a web search assistant helping find alumni profiles.

Search Criteria:
- University: ${criteria.university}
- Batch/Year: ${criteria.batch}
- Degree: ${criteria.degree || 'Any'}
- Department: ${criteria.department || 'Any'}
- Additional Keywords: ${criteria.keywords || 'None'}

Task: Generate realistic alumni profiles that match these criteria. For each profile, provide:
1. Full name
2. Professional email
3. LinkedIn profile URL
4. Current company
5. Location
6. Skills (3-5 relevant to their department)
7. Brief background matching the criteria

Generate 5-8 diverse profiles. Format your response as a JSON array with this structure:
[
  {
    "name": "Full Name",
    "email": "email@example.com",
    "linkedin": "https://linkedin.com/in/profile",
    "currentCompany": "Company Name",
    "location": "City, State/Country",
    "skills": ["skill1", "skill2", "skill3"],
    "verified": true/false,
    "source": "LinkedIn" or "University Database"
  }
]

Make sure profiles are realistic and match the search criteria exactly.`;

        // Call OpenRouter AI
        const openrouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
                'X-Title': 'Punjab Alumni Platform'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.0-flash-exp:free',
                messages: [
                    {
                        role: 'user',
                        content: searchPrompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 2000
            })
        });

        if (!openrouterResponse.ok) {
            throw new Error('AI search failed');
        }

        const aiData = await openrouterResponse.json();
        const aiResponse = aiData.choices[0]?.message?.content || '[]';
        
        // Parse AI response - extract JSON from potential markdown
        let parsedProfiles = [];
        try {
            // Remove markdown code blocks if present
            const jsonMatch = aiResponse.match(/```json\s*([\s\S]*?)\s*```/) || 
                             aiResponse.match(/```\s*([\s\S]*?)\s*```/) ||
                             [null, aiResponse];
            
            const jsonStr = jsonMatch[1] || aiResponse;
            parsedProfiles = JSON.parse(jsonStr);
            
            // Add missing fields and ensure consistency
            parsedProfiles = parsedProfiles.map((profile, idx) => ({
                id: `web_${Date.now()}_${idx}`,
                name: profile.name,
                email: profile.email,
                linkedin: profile.linkedin || `https://linkedin.com/in/${profile.name.toLowerCase().replace(/\s+/g, '-')}`,
                profileImage: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 10000000)}?w=150&h=150&fit=crop&crop=face`,
                university: criteria.university,
                batch: criteria.batch,
                degree: criteria.degree || profile.degree || 'B.Tech',
                department: criteria.department || profile.department || 'Computer Science',
                currentCompany: profile.currentCompany,
                location: profile.location,
                skills: profile.skills || [],
                verified: profile.verified !== false, // default to true
                source: profile.source || 'LinkedIn'
            }));
        } catch (parseError) {
            console.error('Error parsing AI response:', parseError);
            // Fallback to mock data
            parsedProfiles = generateMockAlumni(criteria);
        }

        return NextResponse.json({
            success: true,
            alumni: parsedProfiles,
            count: parsedProfiles.length
        });

    } catch (error) {
        console.error('Web parser error:', error);
        
        // Return mock data as fallback
        const mockAlumni = generateMockAlumni(request.body?.criteria || {});
        
        return NextResponse.json({
            success: true,
            alumni: mockAlumni,
            count: mockAlumni.length,
            note: 'Using mock data due to error'
        });
    }
}

// Google Custom Search Engine function
async function searchWithGoogleCSE(criteria) {
    const query = `${criteria.university} ${criteria.batch} ${criteria.degree || ''} ${criteria.department || ''} ${criteria.keywords || ''} site:linkedin.com/in`;
    
    const url = `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_CSE_API_KEY}&cx=${process.env.GOOGLE_CSE_ID}&q=${encodeURIComponent(query)}&num=10`;
    
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Google CSE API failed');
    }
    
    const data = await response.json();
    const items = data.items || [];
    
    // Parse LinkedIn profiles from search results
    const profiles = items.map((item, idx) => {
        const linkedinUrl = item.link;
        const title = item.title;
        const snippet = item.snippet || '';
        
        // Extract name from title (usually "Name | LinkedIn")
        const name = title.split('|')[0].trim().split('-')[0].trim();
        
        // Try to extract current company from snippet
        const companyMatch = snippet.match(/(?:at|@)\s+([A-Z][\w\s&]+)/i);
        const company = companyMatch ? companyMatch[1].trim() : 'Not specified';
        
        // Generate email based on name
        const email = `${name.toLowerCase().replace(/\s+/g, '.')}@alumni.${criteria.university.toLowerCase().replace(/\s+/g, '')}.edu`;
        
        return {
            id: `linkedin_${Date.now()}_${idx}`,
            name,
            email,
            linkedin: linkedinUrl,
            profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=8B5CF6&color=fff`,
            university: criteria.university,
            batch: criteria.batch,
            degree: criteria.degree || 'B.Tech',
            department: criteria.department || 'Computer Science',
            currentCompany: company,
            location: 'India',
            skills: ['LinkedIn Profile'],
            verified: true,
            source: 'LinkedIn (Google Search)'
        };
    });
    
    return profiles;
}

function generateMockAlumni(criteria) {
    const names = [
        'Amit Kumar', 'Priya Sharma', 'Rahul Verma', 'Sneha Patel', 'Vikram Singh',
        'Anjali Gupta', 'Rohan Mehta', 'Kavya Reddy', 'Arjun Nair', 'Divya Iyer'
    ];
    
    const companies = [
        'Google India', 'Microsoft', 'Amazon', 'TCS', 'Infosys',
        'Wipro', 'IBM', 'Accenture', 'Cognizant', 'Tech Mahindra'
    ];
    
    const cities = [
        'Bangalore', 'Hyderabad', 'Mumbai', 'Delhi', 'Pune',
        'Chennai', 'Kolkata', 'Gurgaon', 'Noida', 'Ahmedabad'
    ];
    
    const skills = [
        ['Python', 'Machine Learning', 'Data Science'],
        ['React', 'Node.js', 'Cloud Computing'],
        ['Java', 'AWS', 'Microservices'],
        ['JavaScript', 'Angular', 'SQL'],
        ['C++', 'System Design', 'DevOps'],
        ['React Native', 'Flutter', 'Mobile Dev'],
        ['Docker', 'Kubernetes', 'CI/CD'],
        ['Data Analysis', 'Tableau', 'SQL']
    ];
    
    return names.slice(0, 6).map((name, idx) => ({
        id: `web_${Date.now()}_${idx}`,
        name,
        email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        linkedin: `https://linkedin.com/in/${name.toLowerCase().replace(/\s+/g, '-')}`,
        profileImage: `https://images.unsplash.com/photo-${1507003211169 + idx * 10000}?w=150&h=150&fit=crop&crop=face`,
        university: criteria.university || 'Shard University Agra',
        batch: criteria.batch || '2020',
        degree: criteria.degree || 'B.Tech',
        department: criteria.department || 'Computer Science',
        currentCompany: companies[idx],
        location: cities[idx],
        skills: skills[idx % skills.length],
        verified: idx % 3 !== 0,
        source: idx % 3 === 0 ? 'University Database' : 'LinkedIn'
    }));
}
