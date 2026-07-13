import crypto from 'crypto';
import { pipeline } from '@huggingface/transformers';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const cache = new Map();
let localExtractor;

async function getLocalExtractor(model) {
  if (!localExtractor) {
    localExtractor = await pipeline('feature-extraction', model);
  }
  return localExtractor;
}

export class EmbeddingService {
  constructor({ provider = env.embeddingProvider, baseUrl = env.embeddingBaseUrl, apiKey = env.embeddingApiKey, model = env.embeddingModel } = {}) {
    this.provider = provider;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
    this.model = model;
  }

  cacheKey(text) {
    return crypto.createHash('sha256').update(`${this.model}:${text}`).digest('hex');
  }

  async embed(texts) {
    const results = [];
    const missing = [];
    const missingIndexes = [];

    texts.forEach((text, index) => {
      const key = this.cacheKey(text);
      if (cache.has(key)) results[index] = cache.get(key);
      else {
        missing.push(text);
        missingIndexes.push(index);
      }
    });

    if (missing.length && this.provider === 'local') {
      const started = Date.now();
      const extractor = await getLocalExtractor(this.model);
      for (let i = 0; i < missing.length; i += 1) {
        const output = await extractor(missing[i], { pooling: 'mean', normalize: true });
        const vector = Array.from(output.data);
        const index = missingIndexes[i];
        cache.set(this.cacheKey(texts[index]), vector);
        results[index] = vector;
      }
      logger.info('embeddings.generated', { provider: 'local', count: missing.length, latencyMs: Date.now() - started, model: this.model });
    }

    if (missing.length && this.provider !== 'local') {
      if (!this.apiKey) {
        throw new Error('EMBEDDING_API_KEY is required when EMBEDDING_PROVIDER is not local');
      }
      const started = Date.now();
      const response = await fetch(`${this.baseUrl}/embeddings`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ model: this.model, input: missing })
      });
      if (!response.ok) {
        throw new Error(`Embedding request failed with ${response.status}`);
      }
      const payload = await response.json();
      payload.data
        .sort((a, b) => a.index - b.index)
        .forEach((item, localIndex) => {
          const index = missingIndexes[localIndex];
          const vector = item.embedding;
          cache.set(this.cacheKey(texts[index]), vector);
          results[index] = vector;
        });
      logger.info('embeddings.generated', { provider: this.provider, count: missing.length, latencyMs: Date.now() - started, model: this.model });
    }

    return results;
  }

  async embedQuery(text) {
    const [embedding] = await this.embed([text]);
    return embedding;
  }
}
