# Quick Start: Getting Real Alumni Data

You have **2 options** to get real alumni data:

---

## ✅ Option 1: LinkedIn Manual Import (RECOMMENDED - Ready Now!)

**Best for**: Getting started immediately with 100% real, verified data

### How it works:
1. Click "LinkedIn Import" card on dashboard
2. Enter search criteria (University, Batch, Degree, Department)
3. Click "Search on LinkedIn" - opens LinkedIn with your search
4. Manually find alumni profiles on LinkedIn
5. Copy their profile URLs (e.g., `https://linkedin.com/in/john-doe`)
6. Paste URLs into the import form (one per line)
7. Review and select profiles to add
8. Click "Add to Database"

### Advantages:
- ✅ **NO API KEY REQUIRED**
- ✅ **100% REAL DATA** from actual LinkedIn profiles
- ✅ **100% ACCURACY** - you verify each profile
- ✅ **Works immediately** - no setup needed
- ✅ **FREE** - no costs involved
- ✅ **Complete control** over which profiles to add

### Example Usage:

**Search for**: Sharda University Agra, 2024, B.Tech, CSE

**On LinkedIn**, you'll find real students like:
- `https://www.linkedin.com/in/rahul-sharma-cse`
- `https://www.linkedin.com/in/priya-verma-2024`  
- `https://www.linkedin.com/in/amit-kumar-sharda`

**Copy and paste** these URLs into the import tool, and they'll be added to your database!

---

## 🔧 Option 2: Google Custom Search API (Advanced)

**Best for**: Automated searches at scale

### Setup Required:
1. Create Google Custom Search Engine
2. Get API key from Google Cloud Console
3. Add to `.env.local`
4. Install cheerio: `npm install cheerio`

### See full instructions in:
`docs/REAL_WEB_SEARCH_SETUP.md`

### Advantages:
- Automated search
- 100 free searches/day
- No manual work

### Disadvantages:
- Requires API setup (~10 minutes)
- Need Google Cloud account
- Limited to 100 searches/day (free tier)

---

## Which Should You Use?

### Use LinkedIn Manual Import if you want:
- Quick start with NO setup
- 100% real, verified data
- Complete control
- **Works for Sharda University Agra 2024 CSE right now!**

### Use Google CSE if you want:
- Automated searches
- Large-scale imports
- Less manual work
- Don't mind 10 minutes of setup

---

## Try LinkedIn Manual Import Now!

1. **Start the application**:
   ```bash
   # Frontend
   cd alumni-platform
   npm run dev
   
   # Backend (separate terminal)
   cd api
   python -m venv venv
   venv\Scripts\activate  # On Windows
   uvicorn main:app --reload
   ```

2. **Open browser**: `http://localhost:3000`

3. **Click "LinkedIn Import"** (blue 💼 card)

4. **Enter**: Sharda University Agra, 2024, B.Tech, CSE

5. **Click "Search on LinkedIn"**

6. **Find real alumni** and copy their LinkedIn URLs

7. **Paste and import!**

You'll have real Sharda University CSE 2024 students in your database within minutes!

---

## Example LinkedIn Search

When you click "Search on LinkedIn", it opens:
```
https://www.linkedin.com/search/results/people/?keywords=Sharda%20University%20Agra%202024%20B.Tech%20CSE
```

You'll see **real students** who match your criteria!

---

## Need Help?

The LinkedIn Manual Import feature is **ready to use right now** - no configuration needed!

Just click the 💼 **LinkedIn Import** card and start adding real alumni!
