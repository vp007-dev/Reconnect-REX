import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { alumni_id, batch, department, linkedin_url } = body;
    console.log('[Career Impact] Request received:', { alumni_id, batch, department, linkedin_url });

    // Fetch alumni data from your database
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    
    let alumniData = [];
    try {
      console.log('[Career Impact] Fetching alumni from:', `${apiBase}/alumni/list`);
      const res = await fetch(`${apiBase}/alumni/list`);
      const data = await res.json();
      alumniData = data.alumni || [];
      console.log('[Career Impact] Fetched', alumniData.length, 'alumni records');
    } catch (e) {
      console.error('[Career Impact] Failed to fetch alumni:', e);
    }

    // Fetch LinkedIn insights for current alumni if URL provided
    let linkedinInsights = null;
    if (linkedin_url) {
      try {
        console.log('[Career Impact] Parsing LinkedIn URL:', linkedin_url);
        const linkedinRes = await fetch('http://localhost:3000/api/linkedin/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ linkedin_url })
        });
        const linkedinData = await linkedinRes.json();
        console.log('[Career Impact] LinkedIn parsing result:', linkedinData);
        if (linkedinData.success) {
          linkedinInsights = linkedinData.insights;
          console.log('[Career Impact] LinkedIn insights:', linkedinInsights);
        }
      } catch (e) {
        console.error('[Career Impact] LinkedIn parsing failed:', e);
      }
    }

    // Filter by batch and department
    let batchMates = alumniData.filter(a => 
      a.batch === batch && a.department === department
    );
    console.log('[Career Impact] Found', batchMates.length, 'batchmates for batch', batch, 'department', department);

    // If no batchmates found, generate mock data for visualization
    if (batchMates.length === 0) {
      console.log('[Career Impact] No batchmates found, generating mock data');
      batchMates = generateMockBatchmates(batch, department, alumni_id);
    }

    // Aggregate career metrics
    console.log('[Career Impact] Aggregating career metrics...');
    const metrics = aggregateCareerMetrics(batchMates, alumni_id, linkedinInsights);
    console.log('[Career Impact] Metrics calculated:', metrics);

    // Generate AI insights
    console.log('[Career Impact] Generating AI insights...');
    const insights = await generateAIInsights(metrics, batch, department, linkedinInsights);
    console.log('[Career Impact] AI insights generated:', insights);

    console.log('[Career Impact] Sending response...');
    return NextResponse.json({
      success: true,
      metrics,
      insights,
      batch_size: batchMates.length
    });

  } catch (error) {
    console.error('Career impact error:', error);
    return NextResponse.json(
      { error: 'Failed to generate career impact analysis', details: error.message },
      { status: 500 }
    );
  }
}

function aggregateCareerMetrics(batchMates, currentAlumniId, linkedinInsights) {
  // Extract industries (from notes, company, or current_company field)
  const industries = {};
  const companies = {};
  const locations = {};
  
  batchMates.forEach(alumni => {
    // Parse industry from notes or infer from company
    const company = alumni.current_company || alumni.company || alumni.notes?.split('-')?.[0]?.trim() || 'Unknown';
    const industry = inferIndustry(company);
    
    industries[industry] = (industries[industry] || 0) + 1;
    companies[company] = (companies[company] || 0) + 1;
    
    // Mock location data (in real app, this would come from LinkedIn data)
    const location = alumni.location || 'India';
    locations[location] = (locations[location] || 0) + 1;
  });

  // Calculate career trajectory score with LinkedIn data
  const currentAlumni = batchMates.find(a => a.id === currentAlumniId);
  const careerScore = calculateCareerScore(currentAlumni, linkedinInsights);
  const batchAverageScore = batchMates.reduce((sum, a) => sum + calculateCareerScore(a), 0) / batchMates.length;

  return {
    total_alumni: batchMates.length,
    industries: Object.entries(industries)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count, percentage: (count / batchMates.length * 100).toFixed(1) })),
    top_companies: Object.entries(companies)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count })),
    locations: Object.entries(locations)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count, percentage: (count / batchMates.length * 100).toFixed(1) })),
    career_score: {
      yours: careerScore,
      batch_average: batchAverageScore.toFixed(1),
      percentile: calculatePercentile(careerScore, batchMates.map(calculateCareerScore))
    },
    linkedin_insights: linkedinInsights
  };
}

function inferIndustry(company) {
  const techKeywords = ['google', 'microsoft', 'amazon', 'meta', 'apple', 'tech', 'software', 'ai', 'data'];
  const financeKeywords = ['bank', 'capital', 'finance', 'investment', 'trading'];
  const consultingKeywords = ['consulting', 'advisory', 'mckinsey', 'bcg', 'bain'];
  
  const lower = company.toLowerCase();
  
  if (techKeywords.some(k => lower.includes(k))) return 'Technology';
  if (financeKeywords.some(k => lower.includes(k))) return 'Finance';
  if (consultingKeywords.some(k => lower.includes(k))) return 'Consulting';
  if (lower.includes('health') || lower.includes('pharma')) return 'Healthcare';
  if (lower.includes('education') || lower.includes('university')) return 'Education';
  
  return 'Other';
}

function calculateCareerScore(alumni, linkedinInsights) {
  if (!alumni) return 50;
  
  let score = 50; // Base score
  
  // Use LinkedIn data if available
  if (linkedinInsights) {
    // Career level bonus
    const levelBonus = {
      'Entry': 10,
      'Mid': 20,
      'Senior': 30,
      'Lead': 40
    };
    score += levelBonus[linkedinInsights.career_level] || 15;
    
    // Experience bonus
    score += Math.min(linkedinInsights.experience_years * 2, 20);
    
    // Skills bonus
    score += Math.min((linkedinInsights.skills?.length || 0) * 2, 10);
    
    return Math.min(score, 100);
  }
  
  // Fallback to basic scoring
  const company = (alumni.current_company || alumni.company || '').toLowerCase();
  const topCompanies = ['google', 'microsoft', 'amazon', 'meta', 'apple', 'netflix'];
  if (topCompanies.some(c => company.includes(c))) score += 30;
  else if (company.includes('startup')) score += 15;
  
  // Years of experience
  const currentYear = new Date().getFullYear();
  const gradYear = parseInt(alumni.batch) || currentYear;
  const experience = currentYear - gradYear;
  score += Math.min(experience * 2, 20);
  
  return Math.min(score, 100);
}

function calculatePercentile(score, allScores) {
  const sorted = allScores.sort((a, b) => a - b);
  const index = sorted.findIndex(s => s >= score);
  if (index === -1) return 100;
  return Math.round((index / sorted.length) * 100);
}

async function generateAIInsights(metrics, batch, department, linkedinInsights) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  console.log('[AI Insights] API key present:', !!apiKey);
  
  if (!apiKey) {
    console.log('[AI Insights] No API key, using fallback');
    return {
      summary: `Your batch has ${metrics.total_alumni} alumni across ${metrics.industries.length} industries.`,
      recommendations: [
        'Connect with batchmates in your target industry',
        'Leverage your network for career opportunities',
        'Share your career journey to inspire others'
      ]
    };
  }

  try {
    const linkedinContext = linkedinInsights ? `
LinkedIn Profile Data:
- Current Company: ${linkedinInsights.company}
- Role: ${linkedinInsights.role}
- Industry: ${linkedinInsights.industry}
- Career Level: ${linkedinInsights.career_level}
- Skills: ${linkedinInsights.skills?.join(', ')}
- Experience: ${linkedinInsights.experience_years} years
` : '';

    console.log('[AI Insights] Building prompt with LinkedIn context:', !!linkedinInsights);

    const prompt = `Analyze this career data for ${department} alumni from batch ${batch}:

Total Alumni: ${metrics.total_alumni}
Top Industries: ${metrics.industries.map(i => `${i.name} (${i.percentage}%)`).join(', ')}
Top Companies: ${metrics.top_companies.slice(0, 5).map(c => c.name).join(', ')}
Career Score: ${metrics.career_score.yours} (Batch Avg: ${metrics.career_score.batch_average})${linkedinContext}

Generate:
1. A brief insight summary (2 sentences) ${linkedinInsights ? 'considering their LinkedIn profile' : ''}
2. Three personalized career recommendations

Respond in JSON: {"summary": "...", "recommendations": ["...", "...", "..."]}`;

    console.log('[AI Insights] Calling OpenRouter API...');
    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Punjab Alumni Platform'
      },
      body: JSON.stringify({
        model: 'openrouter/polaris-alpha',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 300
      })
    });

    const data = await resp.json();
    console.log('[AI Insights] OpenRouter response status:', resp.status);
    console.log('[AI Insights] OpenRouter response:', data);
    
    const content = data?.choices?.[0]?.message?.content || '{}';
    console.log('[AI Insights] Raw content:', content);
    
    const clean = content.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean);
    console.log('[AI Insights] Parsed insights:', parsed);

    return parsed;
  } catch (e) {
    console.error('[AI Insights] Failed with error:', e.message);
    console.error('[AI Insights] Full error:', e);
    return {
      summary: `Your batch has ${metrics.total_alumni} alumni with strong representation in ${metrics.industries[0]?.name || 'various industries'}.`,
      recommendations: [
        'Expand your network within top companies',
        'Consider upskilling in emerging technologies',
        'Mentor junior alumni to strengthen connections'
      ]
    };
  }
}

function generateMockBatchmates(batch, department, currentAlumniId) {
  const companies = [
    'Google', 'Microsoft', 'Amazon', 'Meta', 'Apple',
    'Goldman Sachs', 'JPMorgan', 'McKinsey', 'Deloitte',
    'TCS', 'Infosys', 'Wipro', 'Accenture',
    'Startup Inc', 'Tech Solutions'
  ];

  const locations = ['India', 'USA', 'UK', 'Singapore', 'Canada'];

  // Generate 25 mock batchmates
  const mockData = [];
  for (let i = 0; i < 25; i++) {
    const company = companies[Math.floor(Math.random() * companies.length)];
    mockData.push({
      id: i === 0 ? currentAlumniId : `mock_${i}`,
      name: `Alumni ${i + 1}`,
      batch,
      department,
      current_company: company,
      company,
      location: locations[Math.floor(Math.random() * locations.length)]
    });
  }
  return mockData;
}
