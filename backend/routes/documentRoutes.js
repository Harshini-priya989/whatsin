import { Router } from 'express';
import { deleteDocument, listDocuments, renameDocument, uploadDocuments } from '../controllers/documentController.js';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

export const documentRoutes = Router();

documentRoutes.use(requireAuth);
documentRoutes.get('/', listDocuments);
documentRoutes.post('/', upload.array('files', 10), uploadDocuments);
documentRoutes.patch('/:id', renameDocument);
documentRoutes.delete('/:id', deleteDocument);
