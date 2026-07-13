export default function RetrievedChunks({ chunks = [] }) {
  if (!chunks.length) return null;
  return (
    <details className="mt-3 rounded-md border border-black/10 bg-black/[0.02] p-3 text-sm dark:border-white/10 dark:bg-white/[0.03]">
      <summary className="cursor-pointer font-medium">Retrieved chunks</summary>
      <div className="mt-3 space-y-3">
        {chunks.map((chunk) => (
          <article key={`${chunk.chunkId}-${chunk.chunkNumber}`} className="rounded-md border border-black/10 bg-white p-3 dark:border-white/10 dark:bg-zinc-950">
            <div className="mb-2 flex flex-wrap gap-2 text-xs text-zinc-500">
              <span>{chunk.filename}</span>
              <span>Chunk {chunk.chunkNumber}</span>
              <span>Score {chunk.score}</span>
            </div>
            <p className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{chunk.text}</p>
          </article>
        ))}
      </div>
    </details>
  );
}
