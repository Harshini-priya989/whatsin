import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL is required');
}

export const api = axios.create({ baseURL: API_URL });

const storedToken = localStorage.getItem('token');
if (storedToken) {
  api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete api.defaults.headers.common.Authorization;
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export async function streamChat({ token, question, conversationId, onMeta, onToken, onReplace, onDone }) {
  const response = await fetch(`${API_URL}/chat/ask/stream`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ question, conversationId })
  });
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      const payload = JSON.parse(text);
      message = payload.message || message;
    } catch {
      message = text;
    }
    throw new Error(message || 'Chat request failed');
  }
  if (!response.body) throw new Error('Chat response body was empty');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';
    for (const event of events) {
      const type = event.match(/^event: (.+)$/m)?.[1];
      const dataLine = event.match(/^data: (.+)$/m)?.[1];
      if (!type || !dataLine) continue;
      const data = JSON.parse(dataLine);
      if (type === 'meta') onMeta?.(data);
      if (type === 'token') onToken?.(data.token);
      if (type === 'replace') onReplace?.(data.answer);
      if (type === 'done') onDone?.(data);
    }
  }
}
