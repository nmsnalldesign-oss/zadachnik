/**
 * Ollama Local Client - 100% Free Local AI
 * 
 * Setup:
 * 1. Install Ollama from https://ollama.ai/download
 * 2. Run: ollama pull llama2 (or mistral, llama3, etc.)
 * 3. Ollama server starts automatically
 * 4. Use this client in your app
 */

class OllamaClient {
    constructor(baseUrl = 'http://localhost:11434') {
        this.baseUrl = baseUrl;
        this.defaultModel = 'llama2';
    }

    /**
     * Check if Ollama is running
     */
    async isAvailable() {
        try {
            const response = await fetch(`${this.baseUrl}/api/tags`);
            return response.ok;
        } catch {
            return false;
        }
    }

    /**
     * List installed models
     */
    async listModels() {
        const response = await fetch(`${this.baseUrl}/api/tags`);
        const data = await response.json();
        return data.models;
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
            stream = false,
            temperature = 0.7
        } = options;

        const response = await fetch(`${this.baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt,
                stream,
                options: {
                    temperature
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.response;
    }

    /**
     * Chat completion with conversation history
     * @param {Array} messages - Array of {role, content} objects
     * @param {object} options - Generation options
     */
    async chat(messages, options = {}) {
        const {
            model = this.defaultModel,
            stream = false
        } = options;

        const response = await fetch(`${this.baseUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                messages,
                stream
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama chat error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.message.content;
    }

    /**
     * Streaming generation (for real-time output)
     * @param {string} prompt - The input prompt
     * @param {function} onChunk - Callback for each chunk
     * @param {object} options - Generation options
     */
    async generateStream(prompt, onChunk, options = {}) {
        const {
            model = this.defaultModel,
            temperature = 0.7
        } = options;

        const response = await fetch(`${this.baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt,
                stream: true,
                options: { temperature }
            })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter(line => line.trim());

            for (const line of lines) {
                try {
                    const data = JSON.parse(line);
                    if (data.response) {
                        onChunk(data.response);
                    }
                } catch (e) {
                    // Skip invalid JSON
                }
            }
        }
    }

    /**
     * Pull a new model
     * @param {string} modelName - Name of model to download
     */
    async pullModel(modelName) {
        const response = await fetch(`${this.baseUrl}/api/pull`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: modelName,
                stream: false
            })
        });

        return response.ok;
    }
}

// Example usage:
/*
const ollama = new OllamaClient();

// Check if Ollama is running
if (await ollama.isAvailable()) {
  console.log('Ollama is ready!');
  
  // Simple generation
  const result = await ollama.generate('Write a haiku about coding');
  console.log(result);
  
  // Chat
  const response = await ollama.chat([
    { role: 'user', content: 'What is the capital of France?' },
    { role: 'assistant', content: 'Paris' },
    { role: 'user', content: 'What about Spain?' }
  ]);
  console.log(response);
  
  // Streaming (real-time output)
  await ollama.generateStream(
    'Tell me a story',
    (chunk) => process.stdout.write(chunk)
  );
  
} else {
  console.log('Ollama is not running. Please start it first.');
}
*/

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OllamaClient;
}
