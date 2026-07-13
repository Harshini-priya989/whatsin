import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

export function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/documents');
      setDocuments(data.documents);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function upload(files) {
    setError('');
    const form = new FormData();
    [...files].forEach((file) => form.append('files', file));
    try {
      await api.post('/documents', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    }
  }

  async function rename(id, filename) {
    await api.patch(`/documents/${id}`, { filename });
    await refresh();
  }

  async function remove(id) {
    await api.delete(`/documents/${id}`);
    await refresh();
  }

  return { documents, loading, error, refresh, upload, rename, remove };
}
