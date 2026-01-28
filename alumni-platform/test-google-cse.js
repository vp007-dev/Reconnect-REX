// Test Google Custom Search Engine API
// Read .env.local manually
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
    const envPath = path.join(__dirname, '.env.local');
    const content = fs.readFileSync(envPath, 'utf8');
    const env = {};
    content.split('\n').forEach(line => {
        line = line.trim();
        if (line && !line.startsWith('#')) {
            const [key, ...valueParts] = line.split('=');
            if (key && valueParts.length > 0) {
                env[key.trim()] = valueParts.join('=').trim();
            }
        }
    });
    return env;
}

async function testGoogleCSE() {
    const env = loadEnvFile();
    const apiKey = env.GOOGLE_CSE_API_KEY;
    const cseId = env.GOOGLE_CSE_ID;
    
    console.log('🔍 Testing Google Custom Search Engine API...\n');
    console.log('API Key:', apiKey ? `${apiKey.substring(0, 20)}...` : '❌ NOT FOUND');
    console.log('CSE ID:', cseId || '❌ NOT FOUND');
    
    if (!apiKey || !cseId) {
        console.error('\n❌ Error: API keys not found in .env.local');
        process.exit(1);
    }
    
    // Test search
    const query = 'Sharda University Agra 2024 CSE site:linkedin.com/in';
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cseId}&q=${encodeURIComponent(query)}&num=5`;
    
    console.log('\n📡 Testing search query:', query);
    console.log('⏳ Fetching results...\n');
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (response.ok && data.items) {
            console.log('✅ SUCCESS! Found', data.items.length, 'results:\n');
            
            data.items.forEach((item, idx) => {
                console.log(`${idx + 1}. ${item.title}`);
                console.log(`   ${item.link}`);
                console.log(`   ${item.snippet}\n`);
            });
            
            console.log('🎉 Google CSE API is working perfectly!');
            console.log('🚀 You can now use the Web Parser with real LinkedIn data!\n');
            
        } else {
            console.error('❌ API Error:', data.error?.message || 'Unknown error');
            console.log('\nDebug info:', JSON.stringify(data, null, 2));
        }
        
    } catch (error) {
        console.error('❌ Fetch Error:', error.message);
    }
}

testGoogleCSE();
