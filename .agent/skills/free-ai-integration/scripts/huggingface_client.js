/**
 * Hugging Face Client - Drop-in AI Integration
 * 
 * Usage:
 * 1. Get free token from https://huggingface.co/settings/tokens
 * 2. Replace HF_TOKEN below
 * 3. Import and use: const ai = new HuggingFaceClient();
 */

class HuggingFaceClient {
    constructor(token = 'hf_YOUR_TOKEN_HERE') {
        this.token = token;
        this.baseUrl = 'https://api-inference.huggingface.co/models';
        this.defaultModel = 'mistralai/Mistral-7B-Instruct-v0.2';
        this.cache = new Map();
        this.lastRequestTime = 0;
        this.minInterval = 1000; // 1 second between requests
    }

    /**
     * Generate text completion
     * @param {string} prompt - The input prompt
     * @param {object} options - Generation options
     * @returns {Promise<string>} Generated text
     */
    async generate(prompt, options = {}) {
        const {
            model = this.defaultModel,
            maxTokens = 500,
            temperature = 0.7,
            useCache = true
        } = options;

        // Check cache
        const cacheKey = `${model}:${prompt}`;
        if (useCache && this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        // Rate limiting
        await this.rateLimit();

        // Make request with retry logic
        const result = await this.requestWithRetry(model, prompt, {
            max_new_tokens: maxTokens,
            temperature,
            top_p: 0.9,
            return_full_text: false
        });

        // Cache result
        if (useCache) {
            this.cache.set(cacheKey, result);
        }

        return result;
    }

    /**
     * Chat completion (conversation style)
     * @param {Array} messages - Array of {role, content} objects
     * @returns {Promise<string>} AI response
     */
    async chat(messages) {
        const prompt = this.formatChatPrompt(messages);
        return await this.generate(prompt);
    }

    /**
     * Make API request with retry logic for model loading
     */
    async requestWithRetry(model, prompt, parameters, maxRetries = 3) {
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                const response = await fetch(`${this.baseUrl}/${model}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        inputs: prompt,
                        parameters
                    })
                });

                if (response.status === 503) {
                    // Model is loading, wait and retry
                    const waitTime = (attempt + 1) * 5000; // 5s, 10s, 15s
                    console.log(`Model loading, waiting ${waitTime / 1000}s...`);
                    await this.sleep(waitTime);
                    continue;
                }

                if (!response.ok) {
                    const error = await response.text();
                    throw new Error(`HF API error (${response.status}): ${error}`);
                }

                const result = await response.json();

                // Handle different response formats
                if (Array.isArray(result)) {
                    return result[0].generated_text;
                } else if (result.generated_text) {
                    return result.generated_text;
                } else {
                    throw new Error('Unexpected response format');
                }

            } catch (error) {
                if (attempt === maxRetries - 1) {
                    throw error;
                }
                console.warn(`Attempt ${attempt + 1} failed:`, error.message);
            }
        }
    }

    /**
     * Rate limiting helper
     */
    async rateLimit() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;

        if (timeSinceLastRequest < this.minInterval) {
            await this.sleep(this.minInterval - timeSinceLastRequest);
        }

        this.lastRequestTime = Date.now();
    }

    /**
     * Format messages for chat-style prompts
     */
    formatChatPrompt(messages) {
        return messages.map(msg => {
            const role = msg.role === 'user' ? 'User' : 'Assistant';
            return `${role}: ${msg.content}`;
        }).join('\n\n') + '\n\nAssistant:';
    }

    /**
     * Sleep helper
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.cache.clear();
    }
}

// Example usage:
/*
const ai = new HuggingFaceClient('hf_your_token');

// Simple generation
const result = await ai.generate('Write a haiku about coding');

// Chat style
const response = await ai.chat([
  { role: 'user', content: 'What is the capital of France?' },
  { role: 'assistant', content: 'Paris' },
  { role: 'user', content: 'What about Spain?' }
]);

// Custom options
const creative = await ai.generate('Tell me a story', {
  temperature: 0.9,
  maxTokens: 1000
});
*/

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HuggingFaceClient;
}
