'use client';

import { useState, useEffect } from 'react';

interface Playlist {
  id: string;
  name: string;
  description: string | null;
  is_dynamic: boolean;
  filter_tags: string | null;
  created_at: string;
  item_count?: number;
}

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Playlist | null>(null);
  const [form, setForm] = useState({ name: '', description: '', is_dynamic: false, filter_tags: '' });

  useEffect(() => { fetchPlaylists(); }, []);

  async function fetchPlaylists() {
    try {
      const res = await fetch('/api/signage/playlists');
      if (res.ok) setPlaylists(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function openAdd() {
    setEditing(null);
    setForm({ name: '', description: '', is_dynamic: false, filter_tags: '' });
    setShowModal(true);
  }

  function openEdit(p: Playlist) {
    setEditing(p);
    setForm({ name: p.name, description: p.description || '', is_dynamic: p.is_dynamic, filter_tags: p.filter_tags || '' });
    setShowModal(true);
  }

  async function handleSave() {
    const method = editing ? 'PATCH' : 'POST';
    const url = editing ? `/api/signage/playlists/${editing.id}` : '/api/signage/playlists';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) { setShowModal(false); fetchPlaylists(); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Eliminare questa playlist?')) return;
    await fetch(`/api/signage/playlists/${id}`, { method: 'DELETE' });
    fetchPlaylists();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Playlist</h1>
          <p className="text-gray-400 mt-1">Organizza i contenuti in sequenze ordinate</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nuova Playlist
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Caricamento...</div>
      ) : playlists.length === 0 ? (
        <div className="text-center py-20">
          <svg className="w-16 h-16 mx-auto text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h10m-10 4h6" />
          </svg>
          <p className="text-gray-500 mb-4">Nessuna playlist creata</p>
          <button onClick={openAdd} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm">Crea la prima playlist</button>
        </div>
      ) : (
        <div className="space-y-3">
          {playlists.map((p) => (
            <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h10m-10 4h6" /></svg>
                </div>
                <div>
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  {p.description && <p className="text-sm text-gray-400">{p.description}</p>}
                  <div className="flex gap-3 mt-1 text-xs text-gray-500">
                    {p.is_dynamic && <span className="text-blue-400">Dinamica</span>}
                    {p.filter_tags && <span>Tag: {p.filter_tags}</span>}
                    <span>{new Date(p.created_at).toLocaleDateString('it-IT')}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button onClick={() => handleDelete(p.id)} className="p-2 text-gray-400 hover:text-red-400 rounded-lg hover:bg-gray-800">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">{editing ? 'Modifica Playlist' : 'Nuova Playlist'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="Nome playlist" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Descrizione</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" rows={2} />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="is_dynamic" checked={form.is_dynamic} onChange={(e) => setForm({ ...form, is_dynamic: e.target.checked })}
                  className="rounded bg-gray-800 border-gray-700" />
                <label htmlFor="is_dynamic" className="text-sm text-gray-300">Playlist dinamica (auto-aggiornamento basato su tag)</label>
              </div>
              {form.is_dynamic && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tag filtro (separati da virgola)</label>
                  <input type="text" value={form.filter_tags} onChange={(e) => setForm({ ...form, filter_tags: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="promo, estate" />
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Annulla</button>
              <button onClick={handleSave} disabled={!form.name} className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium">
                {editing ? 'Salva' : 'Crea Playlist'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
