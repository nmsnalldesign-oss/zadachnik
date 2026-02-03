---
name: free-ai-integration
description: Integration guide for free AI models (Hugging Face, Groq, Together AI, Ollama) into web applications without API keys or with minimal setup. Use when building apps that need AI text generation, chat, or content creation without requiring users to provide their own API keys. Supports both client-side and server-side implementations.
---

# Free AI Integration Skill

This skill provides ready-to-use code patterns for integrating free AI models into web applications, eliminating the need for users to provide API keys.

## Supported AI Providers

### 1. Hugging Face Inference API (Recommended for Web Apps)
- **Free tier**: 30,000 tokens/month
- **Setup time**: 30 seconds (free account)
- **Best for**: Client-side web apps, quick prototypes
- **Models**: Mistral-7B, Llama-2, Zephyr, etc.

### 2. Groq (Fast & Free)
- **Free tier**: Generous limits
- **Setup time**: 1 minute
- **Best for**: Real-time chat, fast responses
- **Models**: Llama-3, Mixtral

### 3. Together AI
- **Free tier**: $25 credits on signup
- **Setup time**: 2 minutes
- **Best for**: Production apps with high quality needs
- **Models**: Latest open-source models

### 4. Ollama (100% Free, Local)
- **Free tier**: Unlimited (runs locally)
- **Setup time**: 5 minutes
- **Best for**: Privacy-focused apps, offline work
- **Models**: Any open-source model

## Quick Start Patterns

### Pattern 1: Client-Side Web App (Hugging Face)

For apps that run entirely in the browser (like your LyricMood app):

```javascript
// No API key needed from users - you provide one free HF token
const HF_TOKEN = 'hf_your_free_token_here'; // Get from huggingface.co/settings/tokens

async function generateWithHuggingFace(prompt) {
  const response = await fetch(
    "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
    {
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({ inputs: prompt }),
    }
  );
  const result = await response.json();
  return result[0].generated_text;
}
```

**Usage in your app:**
```javascript
const lyrics = "Your song lyrics here...";
const prompt = `Generate 5 aesthetic Pinterest video search queries for these lyrics:\n${lyrics}`;
const queries = await generateWithHuggingFace(prompt);
```

### Pattern 2: Server-Side (Node.js + Groq)

For apps with a backend:

```javascript
// server.js
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post('/api/generate', async (req, res) => {
  const { lyrics } = req.body;
  
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: `Generate viral hooks for these lyrics: ${lyrics}`
      }
    ],
    model: "llama-3.1-70b-versatile",
  });
  
  res.json({ result: completion.choices[0].message.content });
});
```

### Pattern 3: Local AI (Ollama)

For complete privacy and unlimited usage:

```javascript
// Requires Ollama running locally (ollama.ai)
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

## Implementation Guide

### For Your LyricMood App

See `references/lyricmood-implementation.md` for complete implementation with:
- Smart fallback system (HF primary, mock data backup)
- Rate limiting handling
- Error recovery
- Production-ready code

### Setup Instructions

See `references/provider-setup.md` for step-by-step guides:
- Hugging Face account creation
- Groq API key generation
- Ollama installation
- Together AI setup

### Code Templates

See `scripts/` for ready-to-use templates:
- `huggingface_client.js` - Drop-in HF integration
- `groq_server.js` - Express server with Groq
- `ollama_local.js` - Local AI setup

## Best Practices

1. **Always provide fallback**: Include mock data for when API limits are hit
2. **Rate limiting**: Implement client-side throttling
3. **Error handling**: Show user-friendly messages
4. **Caching**: Cache responses to reduce API calls
5. **Progressive enhancement**: Start with mock data, upgrade to real AI

## Security Notes

- **Client-side tokens**: Safe for free-tier HF tokens (rate-limited)
- **Server-side keys**: Always use environment variables
- **Never expose**: Paid API keys in client code
