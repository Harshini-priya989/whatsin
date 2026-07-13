import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login, register, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) navigate('/', { replace: true });
  }, [navigate, token]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 text-ink">
      <form onSubmit={submit} className="w-full max-w-sm rounded-md border border-black/10 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Chat Memory Assistant</h1>
        <div className="mt-5 grid grid-cols-2 rounded-md bg-zinc-100 p-1 text-sm">
          <button type="button" onClick={() => setMode('login')} className={`rounded px-3 py-2 ${mode === 'login' ? 'bg-white shadow-sm' : ''}`}>Login</button>
          <button type="button" onClick={() => setMode('register')} className={`rounded px-3 py-2 ${mode === 'register' ? 'bg-white shadow-sm' : ''}`}>Register</button>
        </div>
        {mode === 'register' && <input className="mt-4 w-full rounded-md border px-3 py-2" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />}
        <input className="mt-4 w-full rounded-md border px-3 py-2" placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input className="mt-4 w-full rounded-md border px-3 py-2" placeholder="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error && <p className="mt-3 text-sm text-coral">{error}</p>}
        <button className="mt-5 w-full rounded-md bg-accent px-4 py-2 font-medium text-white">{mode === 'login' ? 'Login' : 'Create account'}</button>
      </form>
    </main>
  );
}
