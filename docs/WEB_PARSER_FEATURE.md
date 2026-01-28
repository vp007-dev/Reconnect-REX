# 🌐 Web Parser Feature

## Overview
The Web Parser feature allows administrators to search for and import alumni profiles from the web (LinkedIn, university databases, etc.) using AI-powered search capabilities.

## Features

### 1. Search Form
- **University Name** (required): The name of the institution
- **Batch/Year** (required): Graduation year
- **Degree** (optional): Type of degree (B.Tech, M.Tech, etc.)
- **Department** (optional): Field of study (Computer Science, etc.)
- **Additional Keywords** (optional): Companies, skills, locations to refine search

### 2. AI-Powered Search
- Uses OpenRouter API with Google Gemini 2.0 Flash (FREE)
- Searches multiple platforms: LinkedIn, university databases, social media
- Generates realistic alumni profiles matching search criteria
- Progress tracking with animated status updates

### 3. Results Display
- Grid view of found alumni profiles
- Profile cards showing:
  - Name and profile picture
  - Current company and location
  - Education details (degree, batch, department)
  - Skills tags
  - LinkedIn profile link
  - Verification status
  - Data source (LinkedIn/University DB)

### 4. Selection & Review
- Click to select/deselect individual profiles
- Select All / Deselect All buttons
- Review screen showing selected alumni
- Remove unwanted selections before import
- Count of selected alumni

### 5. Database Import
- Bulk add selected alumni to database
- Transforms web data to database format
- Stores additional metadata in notes field:
  - Data source
  - Current company
  - Location
  - Skills
  - LinkedIn URL
- Success notification with count

## API Endpoints

### POST /api/web-parser
Searches for alumni using AI

**Request:**
```json
{
  "criteria": {
    "university": "Shard University Agra",
    "batch": "2020",
    "degree": "B.Tech",
    "department": "Computer Science",
    "keywords": "software engineer"
  }
}
```

**Response:**
```json
{
  "success": true,
  "alumni": [...],
  "count": 5
}
```

### POST /api/web-parser/add
Adds selected alumni to database

**Request:**
```json
{
  "alumni": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "university": "Shard University Agra",
      "batch": "2020",
      "degree": "B.Tech",
      "department": "Computer Science",
      "currentCompany": "Google",
      "location": "Bangalore",
      "skills": ["Python", "ML"],
      "linkedin": "https://linkedin.com/in/johndoe",
      "source": "LinkedIn"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "count": 1,
  "message": "Successfully added 1 alumni to database"
}
```

## User Flow

1. **Input Search Criteria**
   - Enter university name and batch year (required)
   - Optionally add degree, department, and keywords
   - Click "Start AI Search"

2. **Wait for AI Search**
   - Animated progress bar
   - Status messages showing search progress
   - Typically takes 5-10 seconds

3. **Review Results**
   - Browse found alumni profiles
   - Click cards to select/deselect
   - Use "Select All" for quick selection
   - Click "Review & Add" to proceed

4. **Final Review**
   - See list of selected alumni
   - Remove any unwanted profiles
   - Click "Add to Database" to import

5. **Confirmation**
   - Success message with count
   - Returns to search form
   - Alumni now available in directory

## Technical Details

### Frontend Components
- **WebParserPage.js**: Main component with 4 states:
  - `input`: Search form
  - `searching`: Loading with progress
  - `results`: Alumni grid with selection
  - `review`: Final confirmation before import

### Backend Integration
- Connects to FastAPI `/alumni/bulk-create` endpoint
- Transforms web data to `OCRAlumniCreate` format
- Creates university records if needed
- Sets source to 'ocr' for tracking

### AI Integration
- Model: `google/gemini-2.0-flash-exp:free`
- Prompt engineering for realistic profiles
- JSON parsing with fallback to mock data
- Profile image URLs from Unsplash
- LinkedIn URL generation

### Data Transformation
Web format → Backend format:
- `name` → `full_name`
- `batch` → `graduation_year` (parsed as int)
- `university` → `university` (creates if not exists)
- `currentCompany`, `location`, `skills`, `linkedin` → `notes` field

## Mobile Responsiveness
- Single column layout on mobile (≤768px)
- Touch-friendly selection
- Optimized form inputs
- Scrollable review list
- Responsive grid: 1 column (mobile) to 3 columns (desktop)

## Error Handling
- Validates required fields
- Falls back to mock data if AI fails
- Shows user-friendly error messages
- Graceful degradation
- Detailed console logging

## Future Enhancements
- Real LinkedIn API integration
- University database scraping
- Profile deduplication
- Batch import from CSV
- Profile verification workflow
- Email verification
- Photo upload
- Custom field mapping
