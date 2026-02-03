# LyricMood App - Complete AI Integration

This guide provides production-ready code for integrating free AI into the LyricMood application.

## Architecture

```
User Input (Lyrics)
    ↓
Smart AI Handler
    ↓
├─→ Hugging Face API (Primary)
├─→ Mock Data (Fallback)
└─→ Error Recovery
    ↓
Results (Pinterest Queries + Viral Hooks)
```

## Complete Implementation

### 1. AI Handler with Fallback System

```javascript
// ai-handler.js
class LyricMoodAI {
  constructor() {
    // Free Hugging Face token (get from huggingface.co/settings/tokens)
    this.HF_TOKEN = 'hf_YOUR_FREE_TOKEN_HERE';
    this.HF_MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';
    this.useRealAI = true; // Toggle for testing
  }

  async generateContent(lyrics) {
    try {
      if (this.useRealAI) {
        return await this.generateWithHuggingFace(lyrics);
      }
    } catch (error) {
      console.warn('AI generation failed, using smart fallback:', error);
    }
    
    // Fallback to smart mock data
    return this.generateWithMockData(lyrics);
  }

  async generateWithHuggingFace(lyrics) {
    const prompt = this.buildPrompt(lyrics);
    
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${this.HF_MODEL}`,
      {
        headers: {
          'Authorization': `Bearer ${this.HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 500,
            temperature: 0.8,
            top_p: 0.9,
            return_full_text: false
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HF API error: ${response.status}`);
    }

    const result = await response.json();
    return this.parseAIResponse(result[0].generated_text);
  }

  buildPrompt(lyrics) {
    return `You are a creative assistant for music video creators.

LYRICS:
${lyrics}

Generate:
1. Five aesthetic Pinterest video search queries (in English) that capture the mood and visuals of these lyrics. Each query MUST include "aesthetic video" or "cinematic clip".
2. Five viral video hooks (in Russian) that would make viewers want to watch. These should be POV statements, life situations, or provocative questions that lead into the song.

Format your response EXACTLY as:
PINTEREST:
- query 1
- query 2
- query 3
- query 4
- query 5

HOOKS:
- hook 1
- hook 2
- hook 3
- hook 4
- hook 5`;
  }

  parseAIResponse(text) {
    const pinterestMatch = text.match(/PINTEREST:(.*?)HOOKS:/s);
    const hooksMatch = text.match(/HOOKS:(.*?)$/s);
    
    const pinterest = pinterestMatch 
      ? pinterestMatch[1].trim().split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim())
      : [];
    
    const hooks = hooksMatch
      ? hooksMatch[1].trim().split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim())
      : [];

    return { pinterest, hooks };
  }

  generateWithMockData(lyrics) {
    // Analyze lyrics for keywords
    const lyricsLower = lyrics.toLowerCase();
    const mood = this.detectMood(lyricsLower);
    
    return {
      pinterest: this.getMockPinterest(mood),
      hooks: this.getMockHooks(mood)
    };
  }

  detectMood(lyrics) {
    const moodKeywords = {
      love: ['любовь', 'люблю', 'сердце', 'вместе', 'тебя', 'love', 'heart'],
      heartbreak: ['боль', 'разлука', 'ушла', 'потерял', 'слезы', 'pain', 'lost'],
      party: ['танцуй', 'клуб', 'ночь', 'веселье', 'party', 'dance', 'night'],
      motivation: ['сила', 'вперед', 'мечта', 'цель', 'fight', 'dream'],
      chill: ['спокойно', 'тихо', 'медленно', 'chill', 'slow', 'calm']
    };

    for (const [mood, keywords] of Object.entries(moodKeywords)) {
      if (keywords.some(kw => lyrics.includes(kw))) {
        return mood;
      }
    }
    return 'love'; // default
  }

  getMockPinterest(mood) {
    const queries = {
      love: [
        'couple sunset aesthetic video',
        'romantic city night cinematic clip',
        'love story aesthetic loop',
        'tender moments vertical video',
        'intimate aesthetic mood edit'
      ],
      heartbreak: [
        'sad rain aesthetic video',
        'broken heart cinematic clip',
        'lonely city night aesthetic loop',
        'crying aesthetic vertical video',
        'melancholic mood edit'
      ],
      party: [
        'club lights aesthetic video',
        'party vibe cinematic clip',
        'neon night aesthetic loop',
        'dance floor vertical video',
        'hype aesthetic mood edit'
      ],
      motivation: [
        'success grind aesthetic video',
        'motivation cinematic clip',
        'hustle aesthetic loop',
        'workout vertical video',
        'power aesthetic mood edit'
      ],
      chill: [
        'calm nature aesthetic video',
        'peaceful cinematic clip',
        'cozy aesthetic loop',
        'relaxing vertical video',
        'serene mood edit'
      ]
    };
    return queries[mood] || queries.love;
  }

  getMockHooks(mood) {
    const hooks = {
      love: [
        'Пока все ищут идеал, я нашел того, кто...',
        'Знаешь, я просто хочу сказать тебе...',
        'Ей не нужен идеальный, ей нужен тот, кто скажет...',
        'После всех ред флагов ты встретишь того, кто...',
        'Слова, которые хочет услышать каждая девушка:'
      ],
      heartbreak: [
        'Ты жалеешь о том, что мы встретились?',
        'Иногда отпустить — это тоже любовь...',
        'Знаешь, что больнее всего?',
        'Когда понимаешь, что это конец...',
        'Я отпускаю тебя, но помни...'
      ],
      party: [
        'Сегодня забудь обо всем и просто...',
        'Жизнь одна, и сегодня мы...',
        'Пока другие спят, мы...',
        'Этот вечер запомнится тем, что...',
        'Когда музыка играет, я...'
      ],
      motivation: [
        'Пока все жалуются, я делаю...',
        'Успех не приходит к тем, кто...',
        'Каждое утро я выбираю...',
        'Они говорили невозможно, но я...',
        'Разница между мечтой и целью:'
      ],
      chill: [
        'Иногда лучшее, что можно сделать — это...',
        'В тишине я нахожу...',
        'Знаешь, что такое настоящий покой?',
        'Пока мир спешит, я...',
        'Счастье — это когда...'
      ]
    };
    return hooks[mood] || hooks.love;
  }
}

// Export for use
export default LyricMoodAI;
```

### 2. React Component Integration

```javascript
// App.jsx
import React, { useState } from 'react';
import LyricMoodAI from './ai-handler';

function App() {
  const [lyrics, setLyrics] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const ai = new LyricMoodAI();

  const handleGenerate = async () => {
    if (!lyrics.trim()) return;
    
    setLoading(true);
    try {
      const data = await ai.generateContent(lyrics);
      setResults(data);
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Произошла ошибка. Попробуйте еще раз.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <div className="app">
      <textarea
        value={lyrics}
        onChange={(e) => setLyrics(e.target.value)}
        placeholder="Вставьте текст песни..."
      />
      
      <button onClick={handleGenerate} disabled={loading}>
        {loading ? 'Генерация...' : 'Создать'}
      </button>

      {results && (
        <div className="results">
          <section>
            <h2>Pinterest Queries</h2>
            {results.pinterest.map((query, i) => (
              <div key={i} className="card">
                <p>{query}</p>
                <button onClick={() => handleCopy(query, `p-${i}`)}>
                  {copiedIndex === `p-${i}` ? '✓ Скопировано' : 'Копировать'}
                </button>
              </div>
            ))}
          </section>

          <section>
            <h2>Viral Hooks</h2>
            {results.hooks.map((hook, i) => (
              <div key={i} className="card">
                <p>{hook}</p>
                <button onClick={() => handleCopy(hook, `h-${i}`)}>
                  {copiedIndex === `h-${i}` ? '✓ Скопировано' : 'Копировать'}
                </button>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
```

### 3. Rate Limiting & Caching

```javascript
// Add to LyricMoodAI class
class LyricMoodAI {
  constructor() {
    // ... existing code ...
    this.cache = new Map();
    this.lastRequestTime = 0;
    this.minRequestInterval = 2000; // 2 seconds between requests
  }

  async generateContent(lyrics) {
    // Check cache
    const cacheKey = lyrics.trim().toLowerCase();
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    // Rate limiting
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => 
        setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest)
      );
    }
    this.lastRequestTime = Date.now();

    // Generate
    const result = await this.generateWithHuggingFace(lyrics)
      .catch(() => this.generateWithMockData(lyrics));

    // Cache result
    this.cache.set(cacheKey, result);
    return result;
  }
}
```

## Deployment

### Option 1: Static Hosting (Recommended)

1. Get free Hugging Face token: https://huggingface.co/settings/tokens
2. Replace `HF_TOKEN` in code
3. Deploy to:
   - GitHub Pages
   - Netlify
   - Vercel

### Option 2: With Backend (More Secure)

If you want to hide the API token completely:

```javascript
// server.js (Node.js)
import express from 'express';
import { HfInference } from '@huggingface/inference';

const app = express();
const hf = new HfInference(process.env.HF_TOKEN);

app.post('/api/generate', async (req, res) => {
  const { lyrics } = req.body;
  // ... same logic as client-side
});

app.listen(3000);
```

## Testing

Test with different moods:
- Love: "Я люблю тебя больше жизни"
- Heartbreak: "Ты ушла, и я остался один"
- Party: "Танцуй до утра, забудь обо всем"

## Troubleshooting

**Model loading error**: HF models need ~20 seconds to "wake up" on first request. Add retry logic:

```javascript
async generateWithHuggingFace(lyrics, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(/* ... */);
      if (response.status === 503) {
        await new Promise(r => setTimeout(r, 5000)); // Wait 5s
        continue;
      }
      return await this.parseAIResponse(/* ... */);
    } catch (error) {
      if (i === retries - 1) throw error;
    }
  }
}
```
