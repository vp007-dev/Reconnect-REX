# Setting Up Real Web Search for Alumni

Currently, the Web Parser uses mock/AI-generated data. To get **real alumni profiles from LinkedIn and the web**, you need to set up one of these options:

## Option 1: Google Custom Search API (Recommended - FREE)

Google provides 100 free searches per day, which is perfect for finding real LinkedIn profiles.

### Step 1: Create Google Custom Search Engine

1. Go to [Google Programmable Search Engine](https://programmablesearchengine.google.com/)
2. Click "Add" or "Create"
3. **Sites to search**: Enter `linkedin.com/in` and `*.edu`
4. **Name**: "Alumni Finder"
5. Click "Create"
6. Copy your **Search Engine ID** (looks like: `017576662512468239146:omuauf_lfve`)

### Step 2: Get API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Custom Search API"
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy your **API Key**

### Step 3: Configure Environment Variables

Add to `alumni-platform/.env.local`:

```env
GOOGLE_CSE_API_KEY=your_api_key_here
GOOGLE_CSE_ID=your_search_engine_id_here
```

### Step 4: Install Dependencies

```bash
cd alumni-platform
npm install cheerio
```

### Step 5: Test

Restart your Next.js server and try searching:
- University: "Sharda University Agra"
- Batch: "2024"
- Department: "CSE"

You should now see **real LinkedIn profiles** in the results!

---

## Option 2: SerpAPI (Paid but Most Reliable)

SerpAPI provides real-time Google/LinkedIn search results with excellent parsing.

### Pricing
- **Free**: 100 searches/month
- **Paid**: $50/month for 5,000 searches

### Setup

1. Sign up at [SerpAPI](https://serpapi.com/)
2. Get your API key
3. Add to `.env.local`:

```env
SERPAPI_KEY=your_serpapi_key_here
```

4. Update the code to use SerpAPI (I can help with this)

---

## Option 3: Manual LinkedIn Search URLs (No API Needed)

The simplest option - manually search LinkedIn and provide results.

### How to Use

1. Go to LinkedIn
2. Search: "Sharda University Agra 2024 CSE"
3. Filter by "People" and relevant criteria
4. Copy profile URLs manually
5. Use a modified import feature to add them

### Implementation

I can create a "Manual Import" feature where you:
- Paste LinkedIn URLs (one per line)
- System extracts basic info
- You review and add to database

---

## Option 4: Real-Time LinkedIn Scraping (Advanced)

Use a headless browser to scrape LinkedIn directly.

### Tools
- Puppeteer or Playwright
- RapidAPI LinkedIn endpoints
- ProxyCrawl for avoiding rate limits

### Challenges
- LinkedIn's anti-scraping measures
- Need to handle authentication
- Potential legal issues
- Rate limiting

---

## Comparison

| Method | Cost | Results | Setup | Recommendation |
|--------|------|---------|-------|----------------|
| Google CSE | Free (100/day) | Good | Easy | ✅ **Best for most** |
| SerpAPI | $50/month | Excellent | Easy | For high volume |
| Manual URLs | Free | Perfect | None | Small datasets |
| Direct Scraping | Free-$100 | Perfect | Hard | Advanced users |

---

## Quick Start (Recommended)

**For immediate real results, use Google Custom Search:**

1. **Get Google CSE API Key** (5 minutes)
   - Visit: https://programmablesearchengine.google.com/
   - Create engine, get ID
   - Enable Custom Search API in Google Cloud
   - Create API key

2. **Add to `.env.local`**
   ```env
   GOOGLE_CSE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXX
   GOOGLE_CSE_ID=017576662512468239146:omuauf_lfve
   ```

3. **Install cheerio**
   ```bash
   npm install cheerio
   ```

4. **Restart server**
   ```bash
   npm run dev
   ```

5. **Test with real search!**

---

## Troubleshooting

### "No results found"
- Check API key is correct
- Verify CSE ID is correct
- Make sure CSE is set to search `linkedin.com/in`
- Try broader search terms

### "API quota exceeded"
- Google CSE free tier: 100 searches/day
- Wait 24 hours or upgrade to paid
- Consider caching results

### "Mock data still showing"
- Ensure env variables are loaded (restart server)
- Check `.env.local` file exists
- Verify no typos in variable names
- Check console for API errors

---

## Alternative: Simple LinkedIn Search Feature

If APIs are too complex, I can create a simpler feature:

**"LinkedIn Search Helper"**
- Generates the exact LinkedIn search URL for you
- Opens LinkedIn in new tab with search pre-filled
- You manually review and copy profiles
- Paste LinkedIn URLs into import form
- System extracts info and adds to database

Would you like me to implement this simpler approach? It requires **zero API setup** and gives you **100% real, verified data**.

---

## Need Help?

Let me know which option you want to use and I'll help you set it up! The Google CSE option is the best balance of real data, ease of setup, and cost (free).
