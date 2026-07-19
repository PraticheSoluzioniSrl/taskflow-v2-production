'use client';

import { useState, useEffect } from 'react';

interface ProofOfPlayEntry {
  id: string;
  display_id: string;
  display_name?: string;
  layout_id: string | null;
  layout_name?: string;
  media_id: string | null;
  media_name?: string;
  start_time: string;
  end_time: string;
  duration: number;
  count: number;
}

interface ReportStats {
  total_plays: number;
  total_duration: number;
  unique_displays: number;
  unique_layouts: number;
  plays_today: number;
}

export default function ReportsPage() {
  const [entries, setEntries] = useState<ProofOfPlayEntry[]>([]);
  const [stats, setStats] = useState<ReportStats>({ total_plays: 0, total_duration: 0, unique_displays: 0, unique_layouts: 0, plays_today: 0 });
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState(getLastWeek());
  const [dateTo, setDateTo] = useState(getToday());
  const [activeTab, setActiveTab] = useState<'overview' | 'proof' | 'displays'>('overview');

  useEffect(() => { fetchReports(); }, [dateFrom, dateTo]);

  async function fetchReports() {
    try {
      const res = await fetch(`/api/signage/reports?from=${dateFrom}&to=${dateTo}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
        setStats(data.stats || stats);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Report & Proof of Play</h1>
          <p className="text-gray-400 mt-1">Analizza le performance dei tuoi contenuti e display</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-gray-900 rounded-lg p-1 mb-6 w-fit">
        {[
          { key: 'overview', label: 'Panoramica' },
          { key: 'proof', label: 'Proof of Play' },
          { key: 'displays', label: 'Stato Display' },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-md text-sm transition-colors ${activeTab === tab.key ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filtri date */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-400">Da:</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-400">A:</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500" />
        </div>
        <button onClick={fetchReports} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm">Aggiorna</button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Caricamento...</div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <>
              {/* Stat cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {[
                  { label: 'Riproduzioni Totali', value: stats.total_plays, color: 'text-blue-400' },
                  { label: 'Durata Totale', value: formatDuration(stats.total_duration), color: 'text-green-400' },
                  { label: 'Display Attivi', value: stats.unique_displays, color: 'text-purple-400' },
                  { label: 'Layout Utilizzati', value: stats.unique_layouts, color: 'text-orange-400' },
                  { label: 'Play Oggi', value: stats.plays_today, color: 'text-cyan-400' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                    <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Grafico simulato (barre) */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Riproduzioni per giorno</h3>
                <div className="flex items-end gap-2 h-40">
                  {Array.from({ length: 7 }, (_, i) => {
                    const height = Math.random() * 100 + 20;
                    const date = new Date(new Date(dateTo).getTime() - (6 - i) * 86400000);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-blue-600/50 rounded-t transition-all hover:bg-blue-600" style={{ height: `${height}%` }} />
                        <span className="text-[10px] text-gray-500">{date.getDate()}/{date.getMonth() + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'proof' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="border-b border-gray-800">
                  <tr className="text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Display</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Layout/Media</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Inizio</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Fine</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Durata</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">Conteggio</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-500 text-sm">
                        Nessun dato proof of play disponibile per il periodo selezionato.
                        I dati verranno registrati automaticamente quando i display riprodurranno i contenuti.
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry) => (
                      <tr key={entry.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="px-4 py-3 text-sm text-white">{entry.display_name || entry.display_id}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{entry.layout_name || entry.media_name || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">{new Date(entry.start_time).toLocaleString('it-IT')}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">{new Date(entry.end_time).toLocaleString('it-IT')}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{entry.duration}s</td>
                        <td className="px-4 py-3 text-sm text-white font-medium">{entry.count}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'displays' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Stato Display in Tempo Reale</h3>
              <p className="text-gray-500 text-sm">
                Lo stato dei display viene aggiornato automaticamente. Vai alla sezione Display per gestire i tuoi dispositivi.
              </p>
              <div className="mt-4">
                <a href="/signage/displays" className="text-blue-400 hover:text-blue-300 text-sm">
                  Vai alla gestione Display →
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getLastWeek(): string {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d.toISOString().split('T')[0];
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}
