'use client';

import { useState, useEffect } from 'react';

interface DashboardStats {
  displays: { total: number; online: number; offline: number };
  layouts: { total: number; published: number; draft: number };
  media: { total: number; totalSize: number };
  campaigns: { total: number; active: number };
  schedules: { total: number; today: number };
}

export default function SignageDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    displays: { total: 0, online: 0, offline: 0 },
    layouts: { total: 0, published: 0, draft: 0 },
    media: { total: 0, totalSize: 0 },
    campaigns: { total: 0, active: 0 },
    schedules: { total: 0, today: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  async function fetchStats() {
    try {
      const res = await fetch('/api/signage/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  const statCards = [
    { title: 'Display', value: stats.displays.total, subtitle: `${stats.displays.online} online, ${stats.displays.offline} offline`, color: 'from-blue-500 to-blue-600', icon: '🖥️' },
    { title: 'Layout', value: stats.layouts.total, subtitle: `${stats.layouts.published} pubblicati, ${stats.layouts.draft} bozze`, color: 'from-purple-500 to-purple-600', icon: '📐' },
    { title: 'Media', value: stats.media.total, subtitle: `${formatFileSize(stats.media.totalSize)} totali`, color: 'from-emerald-500 to-emerald-600', icon: '🖼️' },
    { title: 'Campagne', value: stats.campaigns.total, subtitle: `${stats.campaigns.active} attive`, color: 'from-orange-500 to-orange-600', icon: '📢' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Panoramica del tuo sistema di digital signage</p>
      </div>

      <div className="mb-6 bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 flex items-center justify-between">
        <p className="text-sm text-blue-300">Prima volta? Inizializza il database per creare le tabelle necessarie.</p>
        <button onClick={async () => {
          const res = await fetch('/api/signage/init-db');
          const data = await res.json();
          alert(data.success ? 'Database inizializzato con successo!' : 'Errore: ' + data.error);
          fetchStats();
        }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
          Inizializza DB
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center text-2xl`}>{card.icon}</div>
              <span className="text-3xl font-bold text-white">{loading ? '-' : card.value}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-400">{card.title}</h3>
            <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Stato Display</h2>
          {stats.displays.total === 0 ? (
            <p className="text-gray-500 text-sm">Nessun display registrato. Vai alla sezione Display per aggiungerne uno.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" /><span className="text-sm text-gray-300">Online</span></div>
                <span className="text-sm font-medium text-white">{stats.displays.online}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full" /><span className="text-sm text-gray-300">Offline</span></div>
                <span className="text-sm font-medium text-white">{stats.displays.offline}</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${stats.displays.total > 0 ? (stats.displays.online / stats.displays.total) * 100 : 0}%` }} />
              </div>
            </div>
          )}
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Programmazione Oggi</h2>
          <div className="text-center py-6">
            <span className="text-4xl font-bold text-white">{stats.schedules.today}</span>
            <p className="text-gray-400 text-sm mt-2">eventi programmati per oggi</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Azioni Rapide</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Aggiungi Display', href: '/signage/displays', color: 'bg-blue-600 hover:bg-blue-700' },
            { label: 'Carica Media', href: '/signage/media', color: 'bg-emerald-600 hover:bg-emerald-700' },
            { label: 'Crea Layout', href: '/signage/layouts', color: 'bg-purple-600 hover:bg-purple-700' },
            { label: 'Nuova Campagna', href: '/signage/campaigns', color: 'bg-orange-600 hover:bg-orange-700' },
          ].map((action) => (
            <a key={action.label} href={action.href} className={`${action.color} text-white text-sm font-medium rounded-lg px-4 py-3 text-center transition-colors`}>
              {action.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
