'use client';

import { useState, useEffect } from 'react';

interface Schedule {
  id: string;
  name: string;
  event_type: string;
  layout_id: string | null;
  campaign_id: string | null;
  display_id: string | null;
  display_group_id: string | null;
  start_date: string;
  end_date: string | null;
  recurrence_type: string;
  priority: number;
  is_priority: boolean;
  created_at: string;
}

interface Display { id: string; name: string; }
interface Layout { id: string; name: string; }
interface Campaign { id: string; name: string; }

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [displays, setDisplays] = useState<Display[]>([]);
  const [layouts, setLayouts] = useState<Layout[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(getWeekStart(new Date()));
  const [form, setForm] = useState({
    name: '', event_type: 'layout', layout_id: '', campaign_id: '', display_id: '',
    start_date: '', end_date: '', recurrence_type: 'none', priority: 0, is_priority: false,
  });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      const [schedulesRes, displaysRes, layoutsRes, campaignsRes] = await Promise.all([
        fetch('/api/signage/schedules'),
        fetch('/api/signage/displays'),
        fetch('/api/signage/layouts'),
        fetch('/api/signage/campaigns'),
      ]);
      if (schedulesRes.ok) setSchedules(await schedulesRes.json());
      if (displaysRes.ok) setDisplays(await displaysRes.json());
      if (layoutsRes.ok) setLayouts(await layoutsRes.json());
      if (campaignsRes.ok) setCampaigns(await campaignsRes.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function handleSave() {
    const res = await fetch('/api/signage/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) { setShowModal(false); fetchAll(); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Eliminare questa programmazione?')) return;
    await fetch(`/api/signage/schedules/${id}`, { method: 'DELETE' });
    fetchAll();
  }

  const weekDays = getWeekDays(currentWeek);
  const hours = Array.from({ length: 16 }, (_, i) => i + 6); // 6:00 - 22:00

  function getSchedulesForDay(date: Date) {
    const dateStr = date.toISOString().split('T')[0];
    return schedules.filter((s) => {
      const start = s.start_date.split('T')[0];
      const end = s.end_date ? s.end_date.split('T')[0] : start;
      return dateStr >= start && dateStr <= end;
    });
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Programmazione</h1>
          <p className="text-gray-400 mt-1">Pianifica quando e dove mostrare i tuoi contenuti</p>
        </div>
        <button onClick={() => setShowModal(true)} className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nuovo Evento
        </button>
      </div>

      {/* Navigazione calendario */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentWeek(new Date(currentWeek.getTime() - 7 * 86400000))} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-lg font-semibold text-white">
            {currentWeek.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} - {new Date(currentWeek.getTime() + 6 * 86400000).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={() => setCurrentWeek(new Date(currentWeek.getTime() + 7 * 86400000))} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
        <button onClick={() => setCurrentWeek(getWeekStart(new Date()))} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Oggi</button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Caricamento...</div>
      ) : (
        <>
          {/* Vista calendario settimanale */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            {/* Header giorni */}
            <div className="grid grid-cols-8 border-b border-gray-800">
              <div className="p-3 text-xs text-gray-500 text-center">Ora</div>
              {weekDays.map((day) => {
                const isToday = day.toDateString() === new Date().toDateString();
                return (
                  <div key={day.toISOString()} className={`p-3 text-center border-l border-gray-800 ${isToday ? 'bg-blue-900/20' : ''}`}>
                    <p className="text-xs text-gray-400">{day.toLocaleDateString('it-IT', { weekday: 'short' })}</p>
                    <p className={`text-sm font-semibold ${isToday ? 'text-blue-400' : 'text-white'}`}>{day.getDate()}</p>
                  </div>
                );
              })}
            </div>
            {/* Griglia oraria */}
            <div className="max-h-[500px] overflow-y-auto">
              {hours.map((hour) => (
                <div key={hour} className="grid grid-cols-8 border-b border-gray-800/50">
                  <div className="p-2 text-xs text-gray-500 text-center">{hour}:00</div>
                  {weekDays.map((day) => {
                    const daySchedules = getSchedulesForDay(day);
                    return (
                      <div key={`${day.toISOString()}-${hour}`} className="p-1 border-l border-gray-800/50 min-h-[40px] relative">
                        {daySchedules.map((s) => (
                          <div key={s.id} className="absolute inset-x-1 top-0 px-1 py-0.5 bg-blue-600/30 border border-blue-500/50 rounded text-[10px] text-blue-300 truncate cursor-pointer hover:bg-blue-600/50"
                            title={s.name} onClick={() => handleDelete(s.id)}>
                            {s.name}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Lista eventi */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-white mb-4">Eventi programmati ({schedules.length})</h3>
            <div className="space-y-2">
              {schedules.map((s) => (
                <div key={s.id} className="bg-gray-900 border border-gray-800 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${s.is_priority ? 'bg-red-500' : 'bg-blue-500'}`} />
                    <div>
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-xs text-gray-500">
                        {s.event_type === 'layout' ? 'Layout' : 'Campagna'} |
                        {new Date(s.start_date).toLocaleDateString('it-IT')}
                        {s.end_date && ` - ${new Date(s.end_date).toLocaleDateString('it-IT')}`}
                        {s.recurrence_type !== 'none' && ` | Ricorrenza: ${s.recurrence_type}`}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(s.id)} className="p-2 text-gray-400 hover:text-red-400 rounded-lg hover:bg-gray-800">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Modal nuovo evento */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Nuovo Evento Programmato</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" placeholder="Nome evento" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tipo evento</label>
                <select value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                  <option value="layout">Layout</option>
                  <option value="campaign">Campagna</option>
                  <option value="command">Comando</option>
                  <option value="overlay">Overlay</option>
                </select>
              </div>
              {form.event_type === 'layout' && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Layout</label>
                  <select value={form.layout_id} onChange={(e) => setForm({ ...form, layout_id: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                    <option value="">Seleziona layout...</option>
                    {layouts.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
              )}
              {form.event_type === 'campaign' && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Campagna</label>
                  <select value={form.campaign_id} onChange={(e) => setForm({ ...form, campaign_id: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                    <option value="">Seleziona campagna...</option>
                    {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Display di destinazione</label>
                <select value={form.display_id} onChange={(e) => setForm({ ...form, display_id: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                  <option value="">Seleziona display...</option>
                  {displays.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Data inizio *</label>
                  <input type="datetime-local" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Data fine</label>
                  <input type="datetime-local" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Ricorrenza</label>
                <select value={form.recurrence_type} onChange={(e) => setForm({ ...form, recurrence_type: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                  <option value="none">Nessuna (evento singolo)</option>
                  <option value="daily">Giornaliera</option>
                  <option value="weekly">Settimanale</option>
                  <option value="monthly">Mensile</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="is_priority" checked={form.is_priority} onChange={(e) => setForm({ ...form, is_priority: e.target.checked })}
                  className="rounded bg-gray-800 border-gray-700" />
                <label htmlFor="is_priority" className="text-sm text-gray-300">Evento prioritario (sovrascrive altri)</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Annulla</button>
              <button onClick={handleSave} disabled={!form.name || !form.start_date}
                className="flex-1 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium">
                Programma Evento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekDays(start: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + i * 86400000));
}
