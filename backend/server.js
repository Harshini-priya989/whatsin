import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { assertEnv, env } from './config/env.js';
import { connectDb } from './config/db.js';
import { authRoutes } from './routes/authRoutes.js';
import { documentRoutes } from './routes/documentRoutes.js';
import { chatRoutes } from './routes/chatRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

assertEnv();

const app = express();

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/$/, '');
    const isAllowedOrigin = env.clientUrls.includes(normalizedOrigin);
    let isVercelPreview = false;
    try {
      isVercelPreview = /\.vercel\.app$/.test(new URL(normalizedOrigin).hostname);
    } catch {
      isVercelPreview = false;
    }
    if (isAllowedOrigin || isVercelPreview) return callback(null, true);
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('combined'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);
app.use(notFound);
app.use(errorHandler);

connectDb()
  .then(() => {
    app.listen(env.port, () => logger.info('server.started', { port: env.port }));
  })
  .catch((error) => {
    logger.error('server.failed_to_start', { message: error.message, stack: error.stack });
    process.exit(1);
  });
