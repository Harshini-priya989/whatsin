import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return (
    <button title="Toggle theme" onClick={() => setDark((value) => !value)} className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white text-ink hover:bg-black/5 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
