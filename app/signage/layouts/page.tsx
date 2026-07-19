'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Layout {
  id: string;
  name: string;
  description: string | null;
  width: number;
  height: number;
  background_color: string;
  status: string;
  duration: number;
  tags: string | null;
  created_at: string;
  updated_at: string;
}

export default function LayoutsPage() {
  const [layouts, setLayouts] = useState<Layout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLayout, setEditingLayout] = useState<Layout | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    width: 1920,
    height: 1080,
    background_color: '#000000',
    duration: 60,
    tags: '',
  });

  useEffect(() => {
    fetchLayouts();
  }, []);

  async function fetchLayouts() {
    try {
      const res = await fetch('/api/signage/layouts');
      if (res.ok) setLayouts(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditingLayout(null);
    setForm({ name: '', description: '', width: 1920, height: 1080, background_color: '#000000', duration: 60, tags: '' });
    setShowModal(true);
  }

  function openEdit(l: Layout) {
    setEditingLayout(l);
    setForm({
      name: l.name,
      description: l.description || '',
      width: l.width,
      height: l.height,
      background_color: l.background_color,
      duration: l.duration,
      tags: l.tags || '',
    });
    setShowModal(true);
  }

  async function handleSave() {
    const method = editingLayout ? 'PATCH' : 'POST';
    const url = editingLayout ? `/api/signage/layouts/${editingLayout.id}` : '/api/signage/layouts';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowModal(false);
      fetchLayouts();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Eliminare questo layout?')) return;
    await fetch(`/api/signage/layouts/${id}`, { method: 'DELETE' });
    fetchLayouts();
  }

  async function handlePublish(id: string) {
    await fetch(`/api/signage/layouts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'published' }),
    });
    fetchLayouts();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Layout</h1>
          <p className="text-gray-400 mt-1">Crea e gestisci i layout per i tuoi display</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nuovo Layout
        </button>
      </div>

      {/* Filtri stato */}
      <div className="flex gap-3 mb-6">
        {['Tutti', 'Bozza', 'Pubblicati', 'Ritirati'].map((f) => (
          <button key={f} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors">{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Caricamento...</div>
      ) : layouts.length === 0 ? (
        <div className="text-center py-20">
          <svg className="w-16 h-16 mx-auto text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" />
          </svg>
          <p className="text-gray-500 mb-4">Nessun layout creato</p>
          <button onClick={openAdd} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm">
            Crea il primo layout
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {layouts.map((l) => (
            <div key={l.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors group">
              {/* Anteprima layout */}
              <div className="aspect-video relative" style={{ backgroundColor: l.background_color }}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-white/60 text-xs">{l.width} x {l.height}</p>
                  </div>
                </div>
                {/* Badge stato */}
                <span className={`absolute top-3 right-3 px-2 py-0.5 rounded text-xs font-medium ${
                  l.status === 'published' ? 'bg-green-500/20 text-green-400' :
                  l.status === 'retired' ? 'bg-gray-500/20 text-gray-400' :
                  'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {l.status === 'published' ? 'Pubblicato' : l.status === 'retired' ? 'Ritirato' : 'Bozza'}
                </span>
                {/* Overlay azioni */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Link href={`/signage/layouts/${l.id}/designer`} className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors">
                    Apri Designer
                  </Link>
                </div>
              </div>
              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{l.name}</h3>
                    {l.description && <p className="text-sm text-gray-400 mt-1">{l.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    {l.status === 'draft' && (
                      <button onClick={() => handlePublish(l.id)} className="p-1.5 text-green-400 hover:text-green-300 rounded" title="Pubblica">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      </button>
                    )}
                    <button onClick={() => openEdit(l)} className="p-1.5 text-gray-400 hover:text-white rounded">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => handleDelete(l.id)} className="p-1.5 text-gray-400 hover:text-red-400 rounded">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                  <span>Durata: {l.duration}s</span>
                  {l.tags && <span className="truncate">{l.tags}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal crea/modifica */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">{editingLayout ? 'Modifica Layout' : 'Nuovo Layout'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Es. Layout Reception" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Descrizione</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" rows={2} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Larghezza</label>
                  <input type="number" value={form.width} onChange={(e) => setForm({ ...form, width: parseInt(e.target.value) || 1920 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Altezza</label>
                  <input type="number" value={form.height} onChange={(e) => setForm({ ...form, height: parseInt(e.target.value) || 1080 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Durata (sec)</label>
                  <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 60 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Colore sfondo</label>
                  <div className="flex gap-2">
                    <input type="color" value={form.background_color} onChange={(e) => setForm({ ...form, background_color: e.target.value })}
                      className="w-10 h-10 rounded border border-gray-700 cursor-pointer" />
                    <input type="text" value={form.background_color} onChange={(e) => setForm({ ...form, background_color: e.target.value })}
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tag</label>
                  <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    placeholder="promo, info" />
                </div>
              </div>
              {/* Preset risoluzioni */}
              <div>
                <label className="block text-sm text-gray-400 mb-2">Risoluzioni preset</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Full HD', w: 1920, h: 1080 },
                    { label: '4K', w: 3840, h: 2160 },
                    { label: 'HD', w: 1280, h: 720 },
                    { label: 'Portrait FHD', w: 1080, h: 1920 },
                    { label: 'Quadrato', w: 1080, h: 1080 },
                  ].map((p) => (
                    <button key={p.label} type="button" onClick={() => setForm({ ...form, width: p.w, height: p.h })}
                      className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-xs transition-colors">
                      {p.label} ({p.w}x{p.h})
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors">Annulla</button>
              <button onClick={handleSave} disabled={!form.name} className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors">
                {editingLayout ? 'Salva' : 'Crea Layout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
