/**
 * Groq Server - Express.js Backend with Groq AI
 * 
 * Setup:
 * 1. npm install express groq-sdk dotenv cors
 * 2. Create .env file: GROQ_API_KEY=gsk_your_key
 * 3. Run: node groq_server.js
 */

import express from 'express';
import Groq from 'groq-sdk';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting (simple in-memory)
const requestCounts = new Map();
const RATE_LIMIT = 10; // requests per minute
const RATE_WINDOW = 60000; // 1 minute

function checkRateLimit(ip) {
    const now = Date.now();
    const userRequests = requestCounts.get(ip) || [];

    // Remove old requests
    const recentRequests = userRequests.filter(time => now - time < RATE_WINDOW);

    if (recentRequests.length >= RATE_LIMIT) {
        return false;
    }

    recentRequests.push(now);
    requestCounts.set(ip, recentRequests);
    return true;
}

/**
 * POST /api/generate
 * Generate AI completion
 * 
 * Body:
 * {
 *   "prompt": "Your prompt here",
 *   "model": "llama-3.1-70b-versatile" (optional),
 *   "temperature": 0.7 (optional),
 *   "maxTokens": 500 (optional)
 * }
 */
app.post('/api/generate', async (req, res) => {
    try {
        const ip = req.ip;

        // Check rate limit
        if (!checkRateLimit(ip)) {
            return res.status(429).json({
                error: 'Rate limit exceeded. Please try again later.'
            });
        }

        const {
            prompt,
            model = 'llama-3.1-70b-versatile',
            temperature = 0.7,
            maxTokens = 500
        } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model,
            temperature,
            max_tokens: maxTokens,
        });

        res.json({
            result: completion.choices[0].message.content,
            usage: completion.usage
        });

    } catch (error) {
        console.error('Generation error:', error);
        res.status(500).json({
            error: 'Generation failed',
            message: error.message
        });
    }
});

/**
 * POST /api/chat
 * Chat completion with conversation history
 * 
 * Body:
 * {
 *   "messages": [
 *     { "role": "user", "content": "Hello" },
 *     { "role": "assistant", "content": "Hi!" },
 *     { "role": "user", "content": "How are you?" }
 *   ]
 * }
 */
app.post('/api/chat', async (req, res) => {
    try {
        const ip = req.ip;

        if (!checkRateLimit(ip)) {
            return res.status(429).json({
                error: 'Rate limit exceeded'
            });
        }

        const { messages, model = 'llama-3.1-70b-versatile' } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Messages array is required' });
        }

        const completion = await groq.chat.completions.create({
            messages,
            model,
        });

        res.json({
            result: completion.choices[0].message.content
        });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Chat failed' });
    }
});

/**
 * GET /api/models
 * List available models
 */
app.get('/api/models', (req, res) => {
    res.json({
        models: [
            {
                id: 'llama-3.1-70b-versatile',
                name: 'Llama 3.1 70B',
                description: 'Best quality, versatile'
            },
            {
                id: 'llama-3.1-8b-instant',
                name: 'Llama 3.1 8B',
                description: 'Fast responses'
            },
            {
                id: 'mixtral-8x7b-32768',
                name: 'Mixtral 8x7B',
                description: 'Long context (32k tokens)'
            }
        ]
    });
});

/**
 * Health check
 */
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Groq AI Server running on http://localhost:${PORT}`);
    console.log(`📝 Endpoints:`);
    console.log(`   POST /api/generate - Generate completion`);
    console.log(`   POST /api/chat - Chat with history`);
    console.log(`   GET  /api/models - List models`);
});

// Example client usage:
/*
// Simple generation
const response = await fetch('http://localhost:3000/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'Write a haiku about AI'
  })
});
const data = await response.json();
console.log(data.result);

// Chat
const chatResponse = await fetch('http://localhost:3000/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Hello!' }
    ]
  })
});
*/
