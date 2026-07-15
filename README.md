# Chat Memory Assistant
Live Link-https://whatsin-a5fxl2dm1-harshini989.vercel.app
Production-ready MERN RAG app for asking grounded questions over uploaded chat text files. Each answer is generated from retrieved snippets only, then checked by a second faithfulness agent before it is saved.

## Stack

- Frontend: Vite, React, TailwindCSS, React Router, Axios, React Markdown
- Backend: Node.js, Express, MongoDB, Mongoose, Multer, LangChain text splitting
- AI: Groq chat completions plus free local Transformers.js embeddings by default
- Retrieval: MongoDB Atlas Vector Search in production, with the vector layer abstracted in `backend/services/vector/VectorService.js`

## Local Setup

Install dependencies:

```bash
cd backend
npm install
cp .env.example .env

cd ../frontend
npm install
cp .env.example .env
```

Backend `.env`:

```bash
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/chat-memory-assistant
JWT_SECRET=replace-with-a-long-random-secret
GROQ_API_KEY=your-groq-key
GROQ_MODEL=llama-3.3-70b-versatile
EMBEDDING_PROVIDER=local
EMBEDDING_API_KEY=
EMBEDDING_BASE_URL=https://api.openai.com/v1
EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
VECTOR_DB_CONFIG={"provider":"mongo","indexName":"chat_chunks_vector_index"}
CLIENT_URL=http://localhost:5173
PORT=5000
MAX_UPLOAD_MB=20
```

Frontend `.env`:

```bash
VITE_API_URL=http://localhost:5000/api
```

Run locally:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

Health check:

```bash
curl http://localhost:5000/health
```

Expected response:

```json
{ "status": "ok" }
```

## MongoDB Atlas Vector Search

Create an Atlas Vector Search index on the `chunks` collection with:

- Vector field: `embedding`
- Dimensions: the dimension returned by your embedding model
- `Xenova/all-MiniLM-L6-v2` uses `384`
- `text-embedding-3-small` uses `1536`
- Similarity: cosine
- Filter fields: `owner`, `document`
- Index name: `chat_chunks_vector_index`

The app keeps vector access behind `VectorService`, so another vector database can be added without changing routes or controllers.

## Groq Setup

Create a Groq API key and set `GROQ_API_KEY`. The model is configured with `GROQ_MODEL`; the default is `llama-3.3-70b-versatile`. The Groq service includes retries, request timeouts, streaming support, and rate-limit retry handling.

## Free Embeddings

Embeddings are free by default:

```bash
EMBEDDING_PROVIDER=local
EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
EMBEDDING_API_KEY=
```

This runs the embedding model on your backend machine. The first upload may take longer because the model has to download and cache. If you later switch to a paid OpenAI-compatible embedding API, set `EMBEDDING_PROVIDER=openai`, `EMBEDDING_API_KEY`, `EMBEDDING_BASE_URL`, and `EMBEDDING_MODEL`.

## Deployment

### Backend on Render

1. Create a new Web Service from this repository.
2. Set the root directory to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add the backend environment variables from `backend/.env.example`.
6. Set `CLIENT_URL` to the deployed Vercel frontend URL.

### Frontend on Vercel

1. Create a new Vercel project from this repository.
2. Set the root directory to `frontend`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add `VITE_API_URL=https://your-render-backend.onrender.com/api`.

### MongoDB Atlas

Use a dedicated database user with read/write permissions for this app database. Add your Render outbound IP rules or allow access from your deployment provider as appropriate. Create the Vector Search index before uploading production documents.

## Security Notes

- JWT auth protects all document and chat endpoints.
- Passwords are hashed with bcrypt.
- Uploads are memory-only, size-limited, and restricted to TXT files.
- Documents and chunks are always filtered by owner.
- Retrieved snippets are treated as untrusted evidence in the prompt.
- The LLM never receives full documents, only top retrieved chunks.
- Helmet, CORS, rate limiting, and centralized error handling are enabled.

## Project Layout

```text
backend/
  agents/faithfulness/
  config/
  controllers/
  embeddings/
  groq/
  middleware/
  models/
  retriever/
  routes/
  services/
  utils/
frontend/
  src/components/
  src/context/
  src/hooks/
  src/pages/
  src/services/
  src/styles/
```
"# whatsin" 
