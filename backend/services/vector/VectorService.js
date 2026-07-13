import { Chunk } from '../../models/Chunk.js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

function cosineSimilarity(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB) || 1);
}

function mmr(queryVector, candidates, limit, lambda = 0.72) {
  const selected = [];
  const pool = [...candidates];
  while (selected.length < limit && pool.length) {
    let bestIndex = 0;
    let bestScore = -Infinity;
    pool.forEach((candidate, index) => {
      const diversityPenalty = selected.length
        ? Math.max(...selected.map((item) => cosineSimilarity(candidate.embedding, item.embedding)))
        : 0;
      const score = lambda * candidate.score - (1 - lambda) * diversityPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });
    selected.push(pool.splice(bestIndex, 1)[0]);
  }
  return selected;
}

export class VectorService {
  async insertChunks(chunks) {
    await Chunk.insertMany(chunks, { ordered: false });
  }

  async deleteDocument(owner, documentId) {
    await Chunk.deleteMany({ owner, document: documentId });
  }

  async localCosineSearch({ filter, queryVector, topK, started }) {
    const candidates = await Chunk.find(filter).select('+embedding').lean();
    const scored = candidates
      .filter((chunk) => Array.isArray(chunk.embedding) && chunk.embedding.length === queryVector.length)
      .map((chunk) => ({ ...chunk, score: cosineSimilarity(queryVector, chunk.embedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(topK * 4, 20));
    const deduped = [];
    const seen = new Set();
    for (const chunk of scored) {
      const key = chunk.text.slice(0, 160);
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(chunk);
      }
    }
    const results = mmr(queryVector, deduped, topK).map(({ embedding, ...chunk }) => chunk);
    logger.info('retrieval.completed', {
      strategy: 'mongo_cosine_mmr',
      topK,
      candidates: candidates.length,
      results: results.length,
      latencyMs: Date.now() - started
    });
    return results;
  }

  async similaritySearch({ owner, queryVector, topK = 5, documentIds = [] }) {
    const started = Date.now();
    const useAtlas = env.vectorConfig.provider === 'mongo' && env.vectorConfig.indexName && env.nodeEnv === 'production';
    const filter = { owner, ...(documentIds.length ? { document: { $in: documentIds } } : {}) };

    if (useAtlas) {
      try {
        const results = await Chunk.aggregate([
          {
            $vectorSearch: {
              index: env.vectorConfig.indexName,
              path: 'embedding',
              queryVector,
              numCandidates: Math.max(topK * 20, 100),
              limit: topK,
              filter
            }
          },
          { $addFields: { score: { $meta: 'vectorSearchScore' } } },
          { $project: { embedding: 0 } }
        ]);
        logger.info('retrieval.completed', { strategy: 'atlas_vector', topK, results: results.length, latencyMs: Date.now() - started });
        if (results.length) return results;
        logger.warn('retrieval.atlas_empty_fallback', { owner: owner.toString(), topK });
      } catch (error) {
        logger.warn('retrieval.atlas_fallback', { message: error.message });
      }
    }

    return this.localCosineSearch({ filter, queryVector, topK, started });
  }
}
