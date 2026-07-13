import { FileText, Pencil, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

export default function Sidebar({ documents, onUpload, onRename, onDelete, uploading }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const drop = (event) => {
    event.preventDefault();
    setDragging(false);
    const files = [...event.dataTransfer.files].filter((file) => file.name.toLowerCase().endsWith('.txt'));
    if (files.length) onUpload(files);
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-black/10 bg-white/90 p-4 dark:border-white/10 dark:bg-zinc-950">
      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`mb-4 rounded-md border border-dashed p-4 text-sm ${dragging ? 'border-accent bg-accent/10' : 'border-black/20 dark:border-white/20'}`}
      >
        <input ref={inputRef} hidden type="file" accept=".txt,text/plain" multiple onChange={(event) => event.target.files?.length && onUpload(event.target.files)} />
        <button onClick={() => inputRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 font-medium text-white disabled:opacity-60" disabled={uploading}>
          <Upload size={17} /> {uploading ? 'Uploading' : 'Upload TXT'}
        </button>
      </div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Uploaded text files</div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {documents.map((doc) => (
          <div key={doc._id} className="mb-2 rounded-md border border-black/10 p-3 text-sm dark:border-white/10">
            <div className="flex items-start gap-2">
              <FileText size={17} className="mt-0.5 shrink-0 text-accent" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{doc.filename}</div>
                <div className="text-xs text-zinc-500">{doc.lineCount || 0} lines • {doc.chunkCount} chunks</div>
              </div>
            </div>
            <div className="mt-2 flex gap-1">
              <button title="Rename" onClick={() => { const name = prompt('Rename TXT', doc.filename); if (name) onRename(doc._id, name); }} className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5 dark:hover:bg-white/10"><Pencil size={15} /></button>
              <button title="Delete" onClick={() => onDelete(doc._id)} className="grid h-8 w-8 place-items-center rounded-md text-coral hover:bg-coral/10"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
