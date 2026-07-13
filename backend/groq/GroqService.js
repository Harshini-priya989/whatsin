import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class GroqService {
  constructor({ apiKey = env.groqApiKey, model = env.groqModel, timeoutMs = 45000 } = {}) {
    this.apiKey = apiKey;
    this.model = model;
    this.timeoutMs = timeoutMs;
    this.baseUrl = 'https://api.groq.com/openai/v1';
  }

  async chat(messages, { temperature = 0.1, stream = false } = {}) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
      const started = Date.now();
      try {
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ model: this.model, messages, temperature, stream })
        });
        clearTimeout(timeout);
        if (response.status === 429 || response.status >= 500) {
          if (attempt < 2) {
            await sleep(700 * (attempt + 1));
            continue;
          }
        }
        if (!response.ok) {
          const text = await response.text();
          let message = text;
          try {
            const payload = JSON.parse(text);
            message = payload.error?.message || payload.message || text;
          } catch {
            message = text;
          }
          throw new Error(`Groq request failed with ${response.status}: ${message}`);
        }
        logger.info('groq.completed', { stream, latencyMs: Date.now() - started, model: this.model });
        return response;
      } catch (error) {
        clearTimeout(timeout);
        if (attempt === 2) throw error;
        await sleep(700 * (attempt + 1));
      }
    }
    throw new Error('Groq request failed');
  }

  async complete(messages, options) {
    const response = await this.chat(messages, options);
    const payload = await response.json();
    return payload.choices?.[0]?.message?.content || '';
  }
}
