import { LogOut, User } from 'lucide-react';
import { useState } from 'react';
import ChatPanel from '../components/ChatPanel.jsx';
import Sidebar from '../components/Sidebar.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocuments } from '../hooks/useDocuments.js';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const docs = useDocuments();
  const [uploading, setUploading] = useState(false);

  async function upload(files) {
    setUploading(true);
    try {
      await docs.upload(files);
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="flex h-screen bg-paper text-ink dark:bg-zinc-950 dark:text-zinc-100">
      <div className="hidden w-80 shrink-0 md:block">
        <Sidebar documents={docs.documents} onUpload={upload} onRename={docs.rename} onDelete={docs.remove} uploading={uploading} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-black/10 bg-white px-4 dark:border-white/10 dark:bg-zinc-950">
          <div className="flex min-w-0 items-center gap-2 md:hidden">
            <span className="truncate font-semibold">Chat Memory Assistant</span>
          </div>
          <div className="hidden font-semibold md:block">Chat Memory Assistant</div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-2 rounded-md border border-black/10 px-3 py-2 text-sm dark:border-white/10 sm:flex">
              <User size={16} /> <span className="max-w-32 truncate">{user?.name}</span>
            </div>
            <button title="Logout" onClick={logout} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white hover:bg-black/5 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-white/10">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <div className="block border-b border-black/10 dark:border-white/10 md:hidden">
          <Sidebar documents={docs.documents} onUpload={upload} onRename={docs.rename} onDelete={docs.remove} uploading={uploading} />
        </div>
        {docs.error && <div className="border-b border-coral/20 bg-coral/10 px-4 py-2 text-sm text-coral">{docs.error}</div>}
        <ChatPanel />
      </div>
    </main>
  );
}
