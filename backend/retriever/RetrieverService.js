import { EmbeddingService } from '../embeddings/EmbeddingService.js';
import { VectorService } from '../services/vector/VectorService.js';

export class RetrieverService {
  constructor() {
    this.embeddings = new EmbeddingService();
    this.vector = new VectorService();
  }

  async retrieve({ owner, question, topK = 5, documentIds = [] }) {
    const queryVector = await this.embeddings.embedQuery(question);
    return this.vector.similaritySearch({ owner, queryVector, topK, documentIds });
  }
}
