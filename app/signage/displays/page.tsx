'use client';

import { useState, useEffect } from 'react';

interface Display {
  id: string;
  name: string;
  description: string | null;
  status: string;
  ip_address: string | null;
  mac_address: string | null;
  screen_width: number;
  screen_height: number;
  orientation: string;
  created_at: string;
}

export default function DisplaysPage() {
  const [displays, setDisplays] = useState<Display[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Display | null>(null);
  const [form, setForm] = useState({ name: '', description: '', screen_width: 1920, screen_height: 1080, orientation: 'landscape', ip_address: '', mac_address: '' });

  useEffect(() => { fetchDisplays(); }, []);

  async function fetchDisplays() {
    try {
      const res = await fetch('/api/signage/displays');
      if (res.ok) setDisplays(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function openAdd() {
    setEditing(null);
    setForm({ name: '', description: '', screen_width: 1920, screen_height: 1080, orientation: 'landscape', ip_address: '', mac_address: '' });
    setShowModal(true);
  }

  function openEdit(d: Display) {
    setEditing(d);
    setForm({ name: d.name, description: d.description || '', screen_width: d.screen_width, screen_height: d.screen_height, orientation: d.orientation, ip_address: d.ip_address || '', mac_address: d.mac_address || '' });
    setShowModal(true);
  }

  async function handleSave() {
    const method = editing ? 'PATCH' : 'POST';
    const url = editing ? `/api/signage/displays/${editing.id}` : '/api/signage/displays';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) { setShowModal(false); fetchDisplays(); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Eliminare questo display?')) return;
    await fetch(`/api/signage/displays/${id}`, { method: 'DELETE' });
    fetchDisplays();
  }

  async function toggleStatus(d: Display) {
    const newStatus = d.status === 'online' ? 'offline' : 'online';
    await fetch(`/api/signage/displays/${d.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) });
    fetchDisplays();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Display</h1>
          <p className="text-gray-400 mt-1">Gestisci i tuoi schermi e dispositivi di visualizzazione</p>
        </div>
        <button onClick={openAdd} className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Aggiungi Display
        </button>
      </div>

      <div className="flex gap-3 mb-6">
        {['Tutti', 'Online', 'Offline', 'In attesa'].map((f) => (
          <button key={f} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors">{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Caricamento...</div>
      ) : displays.length === 0 ? (
        <div className="text-center py-20">
          <svg className="w-16 h-16 mx-auto text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-500 mb-4">Nessun display registrato</p>
          <button onClick={openAdd} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">Aggiungi il primo display</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displays.map((d) => (
            <div key={d.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${d.status === 'online' ? 'bg-green-500 animate-pulse' : d.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                  <h3 className="font-semibold text-white">{d.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggleStatus(d)} className="p-1.5 text-gray-400 hover:text-white rounded" title="Toggle stato">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </button>
                  <button onClick={() => openEdit(d)} className="p-1.5 text-gray-400 hover:text-white rounded">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 text-gray-400 hover:text-red-400 rounded">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
              {d.description && <p className="text-sm text-gray-400 mb-3">{d.description}</p>}
              <div className="space-y-2 text-xs text-gray-500">
                <div className="flex justify-between"><span>Risoluzione</span><span className="text-gray-300">{d.screen_width}x{d.screen_height}</span></div>
                <div className="flex justify-between"><span>Orientamento</span><span className="text-gray-300 capitalize">{d.orientation}</span></div>
                {d.ip_address && <div className="flex justify-between"><span>IP</span><span className="text-gray-300">{d.ip_address}</span></div>}
                <div className="flex justify-between"><span>Stato</span><span className={`capitalize ${d.status === 'online' ? 'text-green-400' : d.status === 'pending' ? 'text-yellow-400' : 'text-red-400'}`}>{d.status}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">{editing ? 'Modifica Display' : 'Nuovo Display'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="Es. Schermo Reception" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Descrizione</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Larghezza (px)</label>
                  <input type="number" value={form.screen_width} onChange={(e) => setForm({ ...form, screen_width: parseInt(e.target.value) || 1920 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Altezza (px)</label>
                  <input type="number" value={form.screen_height} onChange={(e) => setForm({ ...form, screen_height: parseInt(e.target.value) || 1080 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Orientamento</label>
                <select value={form.orientation} onChange={(e) => setForm({ ...form, orientation: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Indirizzo IP</label>
                  <input type="text" value={form.ip_address} onChange={(e) => setForm({ ...form, ip_address: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="192.168.1.100" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">MAC Address</label>
                  <input type="text" value={form.mac_address} onChange={(e) => setForm({ ...form, mac_address: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="AA:BB:CC:DD:EE:FF" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Annulla</button>
              <button onClick={handleSave} disabled={!form.name} className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium">
                {editing ? 'Salva Modifiche' : 'Aggiungi Display'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
