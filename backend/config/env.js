import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET', 'GROQ_API_KEY', 'CLIENT_URL'];

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  groqApiKey: process.env.GROQ_API_KEY,
  groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  embeddingProvider: process.env.EMBEDDING_PROVIDER || 'local',
  embeddingApiKey: process.env.EMBEDDING_API_KEY,
  embeddingBaseUrl: process.env.EMBEDDING_BASE_URL || 'https://api.openai.com/v1',
  embeddingModel: process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2',
  vectorConfig: JSON.parse(process.env.VECTOR_DB_CONFIG || '{"provider":"mongo","indexName":"chat_chunks_vector_index"}'),
  clientUrl: process.env.CLIENT_URL,
  clientUrls: (process.env.CLIENT_URL || '').split(',').map((url) => url.trim().replace(/\/$/, '')).filter(Boolean),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 20)
};

export function assertEnv() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
