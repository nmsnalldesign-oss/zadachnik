# AI Provider Setup Guide

Step-by-step instructions for setting up free AI providers.

## 1. Hugging Face (Recommended - Easiest)

### Setup Time: 30 seconds

**Step 1**: Go to https://huggingface.co/join
- Sign up with email or GitHub
- Verify email

**Step 2**: Create Access Token
- Go to https://huggingface.co/settings/tokens
- Click "New token"
- Name: "LyricMood App"
- Type: "Read"
- Click "Generate"
- Copy token (starts with `hf_...`)

**Step 3**: Use in Code
```javascript
const HF_TOKEN = 'hf_your_token_here';
```

**Free Tier Limits**:
- 30,000 tokens/month
- ~1,000 requests/month
- Rate limit: 1 request/second

**Best Models**:
- `mistralai/Mistral-7B-Instruct-v0.2` (Recommended)
- `meta-llama/Llama-2-7b-chat-hf`
- `HuggingFaceH4/zephyr-7b-beta`

---

## 2. Groq (Fastest Responses)

### Setup Time: 1 minute

**Step 1**: Go to https://console.groq.com
- Sign up with Google/GitHub
- No credit card required

**Step 2**: Get API Key
- Dashboard → API Keys
- Click "Create API Key"
- Copy key (starts with `gsk_...`)

**Step 3**: Install SDK (if using Node.js)
```bash
npm install groq-sdk
```

**Step 4**: Use in Code
```javascript
import Groq from "groq-sdk";
const groq = new Groq({ apiKey: "gsk_your_key" });

const completion = await groq.chat.completions.create({
  messages: [{ role: "user", content: "Your prompt" }],
  model: "llama-3.1-70b-versatile",
});
```

**Free Tier Limits**:
- Very generous (exact limits not published)
- Extremely fast responses (~500 tokens/sec)

**Best Models**:
- `llama-3.1-70b-versatile` (Best quality)
- `mixtral-8x7b-32768` (Long context)

---

## 3. Together AI (High Quality)

### Setup Time: 2 minutes

**Step 1**: Go to https://api.together.xyz
- Sign up with email
- Get $25 free credits

**Step 2**: Get API Key
- Settings → API Keys
- Create new key

**Step 3**: Use in Code
```javascript
const response = await fetch('https://api.together.xyz/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${TOGETHER_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
    messages: [{ role: 'user', content: 'Your prompt' }]
  })
});
```

**Free Tier**:
- $25 credits on signup
- Pay-as-you-go after

---

## 4. Ollama (100% Free, Local)

### Setup Time: 5 minutes

**Step 1**: Install Ollama
- Windows: Download from https://ollama.ai/download
- Run installer
- Ollama will start automatically

**Step 2**: Download a Model
```bash
ollama pull llama2
# or
ollama pull mistral
```

**Step 3**: Start Ollama Server
```bash
ollama serve
```
(Usually starts automatically on Windows)

**Step 4**: Use in Code
```javascript
async function generateWithOllama(prompt) {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama2',
      prompt: prompt,
      stream: false
    })
  });
  const data = await response.json();
  return data.response;
}
```

**Advantages**:
- Completely free
- Unlimited requests
- Works offline
- Full privacy

**Disadvantages**:
- Requires local installation
- Users need to install Ollama
- Slower than cloud APIs (depends on hardware)

**Best Models**:
- `llama2` (7B - Fast)
- `mistral` (7B - High quality)
- `llama3` (8B - Latest)

---

## Comparison Table

| Provider | Setup | Free Tier | Speed | Quality | Best For |
|----------|-------|-----------|-------|---------|----------|
| **Hugging Face** | 30s | 30k tokens/mo | Medium | Good | Web apps, prototypes |
| **Groq** | 1min | Generous | Very Fast | Excellent | Real-time chat |
| **Together AI** | 2min | $25 credits | Fast | Excellent | Production apps |
| **Ollama** | 5min | Unlimited | Medium | Good | Privacy, offline |

---

## Recommended Setup for LyricMood App

### Option A: Pure Client-Side (Simplest)
Use **Hugging Face** with token in code:
- ✅ No backend needed
- ✅ Deploy to GitHub Pages
- ✅ Works immediately
- ⚠️ 30k tokens/month limit

### Option B: With Simple Backend (Better)
Use **Groq** with Express server:
- ✅ Faster responses
- ✅ Higher limits
- ✅ API key hidden
- ⚠️ Need to deploy server (Render, Railway)

### Option C: Local Development (Best for Testing)
Use **Ollama**:
- ✅ Unlimited testing
- ✅ No API costs
- ✅ Full privacy
- ⚠️ Users need to install Ollama

---

## Security Best Practices

### Client-Side (Browser)
```javascript
// ✅ OK for free-tier tokens with rate limits
const HF_TOKEN = 'hf_public_token';

// ❌ NEVER expose paid API keys
const OPENAI_KEY = 'sk-...'; // DON'T DO THIS
```

### Server-Side (Node.js)
```javascript
// ✅ Always use environment variables
const API_KEY = process.env.GROQ_API_KEY;

// Create .env file:
// GROQ_API_KEY=gsk_your_key_here

// Add to .gitignore:
// .env
```

---

## Next Steps

1. Choose a provider based on your needs
2. Follow setup instructions above
3. Copy code from `references/lyricmood-implementation.md`
4. Test with sample lyrics
5. Deploy your app!
