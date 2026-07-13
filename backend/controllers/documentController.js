import { z } from 'zod';
import { DocumentService } from '../services/documentService.js';
import { Document } from '../models/Document.js';
import { Chunk } from '../models/Chunk.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const service = new DocumentService();

export const listDocuments = asyncHandler(async (req, res) => {
  res.json({ documents: await service.list(req.user._id) });
});

export const documentStats = asyncHandler(async (req, res) => {
  const [documents, chunks] = await Promise.all([
    Document.find({ owner: req.user._id }).select('filename status chunkCount lineCount error createdAt').sort({ createdAt: -1 }).lean(),
    Chunk.countDocuments({ owner: req.user._id })
  ]);
  res.json({ documentCount: documents.length, chunkCount: chunks, documents });
});

export const uploadDocuments = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new AppError('Upload at least one TXT file', 400);
  const documents = await Promise.all(req.files.map((file) => service.processUpload(req.user._id, file)));
  res.status(201).json({ documents });
});

export const renameDocument = asyncHandler(async (req, res) => {
  const { filename } = z.object({ filename: z.string().min(1).max(180) }).parse(req.body);
  const document = await service.rename(req.user._id, req.params.id, filename);
  if (!document) throw new AppError('Document not found', 404);
  res.json({ document });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await service.delete(req.user._id, req.params.id);
  if (!document) throw new AppError('Document not found', 404);
  res.status(204).send();
});
