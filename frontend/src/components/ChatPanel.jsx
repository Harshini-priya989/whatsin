import { Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api, streamChat } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import ChatMessage from './ChatMessage.jsx';

export default function ChatPanel() {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [busy, setBusy] = useState(false);
  const scroller = useRef(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function ask(event) {
    event.preventDefault();
    if (!question.trim() || busy) return;
    const userText = question.trim();
    setQuestion('');
    setBusy(true);
    setMessages((items) => [...items, { role: 'user', content: userText }, { role: 'assistant', content: '', retrievedChunks: [] }]);
    try {
      await streamChat({
        token,
        question: userText,
        conversationId,
        onMeta: (data) => {
          setConversationId(data.conversationId);
          setMessages((items) => items.map((msg, index) => index === items.length - 1 ? { ...msg, retrievedChunks: data.retrievedChunks } : msg));
        },
        onToken: (tokenText) => setMessages((items) => items.map((msg, index) => index === items.length - 1 ? { ...msg, content: msg.content + tokenText } : msg)),
        onReplace: (answer) => setMessages((items) => items.map((msg, index) => index === items.length - 1 ? { ...msg, content: answer } : msg)),
        onDone: (data) => setMessages((items) => items.map((msg, index) => index === items.length - 1 ? { ...msg, content: data.answer } : msg))
      });
    } catch (error) {
      setMessages((items) => items.map((msg, index) => index === items.length - 1 ? { ...msg, content: error.message } : msg));
    } finally {
      setBusy(false);
    }
  }

  async function clearChat() {
    if (conversationId) await api.delete(`/chat/conversations/${conversationId}`);
    setConversationId(null);
    setMessages([]);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div ref={scroller} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        {messages.length === 0 && (
          <div className="mx-auto mt-20 max-w-xl text-center">
            <h1 className="text-3xl font-semibold text-ink dark:text-zinc-100">Chat Memory Assistant</h1>
            <p className="mt-3 text-zinc-600 dark:text-zinc-400">Ask questions about uploaded chat text files. Answers are grounded in retrieved snippets and verified before they are saved.</p>
          </div>
        )}
        {messages.map((message, index) => <ChatMessage key={index} message={message} />)}
        {busy && <div className="text-sm text-zinc-500">Thinking…</div>}
      </div>
      <form onSubmit={ask} className="border-t border-black/10 bg-paper p-3 dark:border-white/10 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-4xl gap-2">
          <button type="button" title="Clear chat" onClick={clearChat} className="grid h-12 w-12 place-items-center rounded-md border border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900"><Trash2 size={18} /></button>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={1} placeholder="Ask about your uploaded chats" className="max-h-40 min-h-12 flex-1 resize-none rounded-md border border-black/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-accent dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100" />
          <button disabled={busy || !question.trim()} title="Send" className="grid h-12 w-12 place-items-center rounded-md bg-accent text-white disabled:opacity-50"><Send size={18} /></button>
        </div>
      </form>
    </section>
  );
}
