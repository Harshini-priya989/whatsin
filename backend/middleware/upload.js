import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    const isTextFile = file.originalname.toLowerCase().endsWith('.txt');
    const allowedMime = !file.mimetype || ['text/plain', 'application/octet-stream'].includes(file.mimetype);
    if (!isTextFile || !allowedMime) {
      cb(new AppError('Only TXT files are allowed', 400));
      return;
    }
    cb(null, true);
  }
});
