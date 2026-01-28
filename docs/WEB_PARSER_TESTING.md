# Web Parser Feature - Testing Guide

## Prerequisites
1. FastAPI backend running on `http://localhost:8000`
2. Next.js frontend running on `http://localhost:3000`
3. PostgreSQL database with `alumni_db` created
4. OpenRouter API key configured in `.env.local`

## Test Cases

### Test 1: Basic Search Flow
**Steps:**
1. Navigate to home page
2. Click on "Web Parser" card
3. Fill in search form:
   - University: "Shard University Agra"
   - Batch: "2020"
   - Degree: "B.Tech"
   - Department: "Computer Science"
4. Click "Start AI Search"
5. Wait for search to complete (~10 seconds)

**Expected Result:**
- Progress bar animates from 0% to 100%
- Status messages show search progress
- Results page displays 5-8 alumni profiles
- Each profile shows name, company, skills, LinkedIn link

### Test 2: Profile Selection
**Steps:**
1. Complete Test 1 to reach results page
2. Click on a profile card to select it
3. Click on another profile to select
4. Click on first profile again to deselect
5. Use "Select All" button
6. Use "Deselect All" button

**Expected Result:**
- Selected profiles show purple border and checkmark
- Unselected profiles show gray border and circle
- Selection count updates in "Review & Add" button
- Select All selects all profiles
- Deselect All clears all selections

### Test 3: Review and Add
**Steps:**
1. Select 2-3 profiles from results
2. Click "Review & Add" button
3. Review the list of selected alumni
4. Click "Remove" on one profile
5. Click "Add to Database"

**Expected Result:**
- Review screen shows selected profiles
- Removed profile is deselected
- Success alert shows "Successfully added X alumni"
- Redirects back to search form
- Alumni are added to database

### Test 4: Search with Optional Fields
**Steps:**
1. Fill in search form with all fields:
   - University: "IIT Delhi"
   - Batch: "2019"
   - Degree: "M.Tech"
   - Department: "Data Science"
   - Keywords: "machine learning, AI"
2. Click "Start AI Search"

**Expected Result:**
- Search completes successfully
- Results match criteria (IIT Delhi, 2019, M.Tech, Data Science)
- Skills include ML/AI related terms

### Test 5: Mobile Responsiveness
**Steps:**
1. Open browser dev tools
2. Switch to mobile view (375px width)
3. Navigate to Web Parser
4. Fill out and submit search form
5. Review results on mobile

**Expected Result:**
- Form fields stack vertically
- Profile cards show in single column
- Buttons are touch-friendly
- All features work on mobile

### Test 6: Empty Selection
**Steps:**
1. Complete search to get results
2. Don't select any profiles
3. Click "Review & Add" button

**Expected Result:**
- Alert shows "Please select at least one alumni to review"
- Stays on results page

### Test 7: Database Verification
**Steps:**
1. Add 3 alumni via Web Parser
2. Go back to home page
3. Click "Alumni Directory"
4. Look for newly added alumni

**Expected Result:**
- Alumni appear in directory
- Source shows as "ocr" (or filter not applied)
- All details preserved (name, email, university, year)
- Notes field contains web parser metadata

### Test 8: Error Handling - Invalid Data
**Steps:**
1. Fill search form with:
   - University: (empty)
   - Batch: (empty)
2. Try to submit

**Expected Result:**
- Submit button is disabled
- Cannot start search without required fields

### Test 9: LinkedIn Link Navigation
**Steps:**
1. Complete search to get results
2. Click "View LinkedIn →" link on a profile

**Expected Result:**
- Opens LinkedIn profile in new tab
- Doesn't select/deselect the profile
- URL format: `https://linkedin.com/in/...`

### Test 10: Back Navigation
**Steps:**
1. From search form, go to results
2. Click "Back" button at top
3. From review page, click "← Back to Results"

**Expected Result:**
- Returns to home page from search form
- Returns to results from review page
- State is preserved

## API Testing

### Test Web Parser Search API
```bash
curl -X POST http://localhost:3000/api/web-parser \
  -H "Content-Type: application/json" \
  -d '{
    "criteria": {
      "university": "Shard University Agra",
      "batch": "2020",
      "degree": "B.Tech",
      "department": "Computer Science"
    }
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "alumni": [...],
  "count": 5
}
```

### Test Add Alumni API
```bash
curl -X POST http://localhost:3000/api/web-parser/add \
  -H "Content-Type: application/json" \
  -d '{
    "alumni": [
      {
        "name": "Test User",
        "email": "test@example.com",
        "university": "Test University",
        "batch": "2020",
        "degree": "B.Tech",
        "department": "CS",
        "currentCompany": "Test Corp",
        "location": "Test City",
        "skills": ["Skill1", "Skill2"],
        "linkedin": "https://linkedin.com/in/test",
        "source": "LinkedIn"
      }
    ]
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "message": "Successfully added 1 alumni to database"
}
```

## Common Issues & Solutions

### Issue: "Failed to add alumni to database"
**Solution:** 
- Check FastAPI backend is running
- Verify database connection
- Check backend logs for errors

### Issue: AI search returns empty results
**Solution:**
- Check OpenRouter API key is set
- Verify internet connection
- Check browser console for errors
- Falls back to mock data automatically

### Issue: Profiles not showing in directory
**Solution:**
- Added profiles have source='ocr'
- Check if source filter is applied
- Verify bulk-create endpoint worked
- Check database directly

### Issue: Progress stuck at 95%
**Solution:**
- Wait a few more seconds
- AI search might be processing
- Check network tab for pending requests

## Checklist Before Release
- [ ] All 10 test cases pass
- [ ] Mobile responsive on common devices
- [ ] Error messages are user-friendly
- [ ] Success notifications work
- [ ] Database integration verified
- [ ] No console errors
- [ ] LinkedIn links work
- [ ] Profile images load
- [ ] Skills display correctly
- [ ] Selection states work properly
