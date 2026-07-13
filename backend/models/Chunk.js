import mongoose from 'mongoose';

const chunkSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
    filename: { type: String, required: true },
    chunkNumber: { type: Number, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true, select: false },
    embeddingModel: { type: String, required: true },
    tokenEstimate: { type: Number, default: 0 }
  },
  { timestamps: true }
);

chunkSchema.index({ owner: 1, document: 1, chunkNumber: 1 }, { unique: true });
chunkSchema.index({ owner: 1, text: 'text' });

export const Chunk = mongoose.model('Chunk', chunkSchema);
