# OpenRouter Setup Guide

## Why OpenRouter?
- ✅ **FREE models available** (Google Gemini Flash 2.0)
- ✅ Access to multiple AI models through one API
- ✅ More affordable than direct OpenAI
- ✅ No credit card required for free tier

---

## Setup Steps

### 1. Get Your OpenRouter API Key

1. Go to: https://openrouter.ai/
2. Click "Sign In" (top right)
3. Sign up with Google, GitHub, or email
4. Go to: https://openrouter.ai/keys
5. Click "Create Key"
6. Copy your API key

### 2. Add API Key to Your Project

Open the file: `alumni-platform/.env.local`

Replace this line:
```
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

With your actual key:
```
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxxx
```

### 3. Restart the Next.js Server

**Stop the current server** (Ctrl+C in the terminal), then restart:

```bash
cd alumni-platform
npm run dev
```

---

## Recommended Models

### 🆓 FREE Models (No Cost!)
1. **google/gemini-2.0-flash-exp:free** (Currently configured)
   - Best for JSON extraction
   - Very fast
   - Completely free!

2. **meta-llama/llama-3.2-3b-instruct:free**
   - Good alternative
   - Also free

### 💰 Paid Models (Very Affordable)
1. **google/gemini-flash-1.5** ($0.075 per 1M tokens)
2. **anthropic/claude-3.5-haiku** ($0.25 per 1M tokens)
3. **openai/gpt-4o-mini** ($0.15 per 1M tokens)

---

## How to Change Models

Edit: `alumni-platform/src/app/api/openai/route.js`

Change line 25:
```javascript
model: "google/gemini-2.0-flash-exp:free", // Change this
```

To any model from: https://openrouter.ai/models

---

## Cost Estimate

Using the **FREE Gemini Flash** model:
- ✅ **$0.00** per OCR document processed
- ✅ Unlimited usage (within rate limits)
- ✅ Perfect for development and production!

---

## Troubleshooting

### Error: "Invalid API Key"
- Make sure you copied the full key (starts with `sk-or-v1-`)
- Check for extra spaces in `.env.local`
- Restart the dev server after adding the key

### Error: "Rate Limit Exceeded"
- Free tier has rate limits
- Wait a few minutes and try again
- Consider upgrading to paid tier (very cheap)

### API Not Working
1. Check if `.env.local` exists in `alumni-platform/` folder
2. Verify the API key is correct
3. Restart the dev server
4. Check browser console for detailed errors

---

## Testing

1. Go to: http://localhost:3000
2. Click "OCR Document Scanner"
3. Upload an image with text
4. Watch it extract and structure the data! 🎉

---

## Support

- OpenRouter Docs: https://openrouter.ai/docs
- OpenRouter Discord: https://discord.gg/openrouter
- Model List: https://openrouter.ai/models

---

**That's it! You're now using FREE AI for your alumni platform! 🚀**
