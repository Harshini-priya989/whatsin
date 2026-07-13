import crypto from 'crypto';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document } from '../models/Document.js';
import { Chunk } from '../models/Chunk.js';
import { EmbeddingService } from '../embeddings/EmbeddingService.js';
import { VectorService } from './vector/VectorService.js';
import { sanitizeText } from '../utils/sanitizeText.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export class DocumentService {
  constructor() {
    this.embeddings = new EmbeddingService();
    this.vector = new VectorService();
  }

  async list(owner) {
    return Document.find({ owner }).sort({ createdAt: -1 });
  }

  async rename(owner, id, filename) {
    const doc = await Document.findOneAndUpdate({ _id: id, owner }, { filename }, { new: true });
    await Chunk.updateMany({ owner, document: id }, { filename });
    return doc;
  }

  async delete(owner, id) {
    const doc = await Document.findOneAndDelete({ _id: id, owner });
    if (doc) await this.vector.deleteDocument(owner, id);
    return doc;
  }

  async processUpload(owner, file) {
    const contentHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
    const existing = await Document.findOne({ owner, contentHash, status: 'ready' });
    if (existing) return existing;

    const doc = await Document.create({
      owner,
      filename: file.originalname,
      originalName: file.originalname,
      contentHash,
      status: 'processing'
    });

    try {
      const text = sanitizeText(file.buffer.toString('utf8').replace(/^\uFEFF/, ''));
      if (!text) {
        throw new Error('Uploaded TXT file is empty');
      }
      const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
      const chunks = (await splitter.splitText(text)).filter(Boolean);
      const embeddings = await this.embeddings.embed(chunks);
      const chunkDocs = chunks.map((chunk, index) => ({
        owner,
        document: doc._id,
        filename: doc.filename,
        chunkNumber: index + 1,
        text: chunk,
        embedding: embeddings[index],
        embeddingModel: env.embeddingModel,
        tokenEstimate: Math.ceil(chunk.length / 4)
      }));
      await this.vector.insertChunks(chunkDocs);
      doc.fileType = 'txt';
      doc.pageCount = 0;
      doc.lineCount = text.split(/\r?\n/).length;
      doc.chunkCount = chunkDocs.length;
      doc.status = 'ready';
      await doc.save();
      logger.info('upload.processed', { owner: owner.toString(), document: doc._id.toString(), chunks: doc.chunkCount });
      return doc;
    } catch (error) {
      doc.status = 'failed';
      doc.error = error.message;
      await doc.save();
      throw error;
    }
  }
}
