import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    fileType: { type: String, enum: ['txt'], default: 'txt' },
    pageCount: { type: Number, default: 0 },
    lineCount: { type: Number, default: 0 },
    chunkCount: { type: Number, default: 0 },
    contentHash: { type: String, required: true },
    status: { type: String, enum: ['processing', 'ready', 'failed'], default: 'processing' },
    error: String
  },
  { timestamps: true }
);

documentSchema.index({ owner: 1, contentHash: 1 });

export const Document = mongoose.model('Document', documentSchema);
