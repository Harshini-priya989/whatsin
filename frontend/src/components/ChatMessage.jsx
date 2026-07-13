import ReactMarkdown from 'react-markdown';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import RetrievedChunks from './RetrievedChunks.jsx';

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[850px] rounded-md px-4 py-3 ${isUser ? 'bg-accent text-white' : 'bg-white text-ink shadow-sm dark:bg-zinc-900 dark:text-zinc-100'}`}>
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
        {!isUser && (
          <div className="mt-2">
            <button
              title="Copy answer"
              onClick={async () => { await navigator.clipboard.writeText(message.content); setCopied(true); setTimeout(() => setCopied(false), 1200); }}
              className="grid h-8 w-8 place-items-center rounded-md text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
            <RetrievedChunks chunks={message.retrievedChunks} />
          </div>
        )}
      </div>
    </div>
  );
}
