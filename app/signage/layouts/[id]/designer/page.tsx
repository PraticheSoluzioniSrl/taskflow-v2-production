'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Region {
  id: string;
  name: string;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  z_index: number;
  widgets: Widget[];
}

interface Widget {
  id: string;
  type: string;
  name: string | null;
  duration: number;
  order: number;
  config: string | null;
  media_id: string | null;
}

interface LayoutData {
  id: string;
  name: string;
  width: number;
  height: number;
  background_color: string;
  background_image_url: string | null;
  status: string;
  duration: number;
}

const WIDGET_TYPES = [
  { type: 'text', label: 'Testo', icon: 'T', color: 'bg-blue-500' },
  { type: 'image', label: 'Immagine', icon: '🖼', color: 'bg-green-500' },
  { type: 'video', label: 'Video', icon: '▶', color: 'bg-red-500' },
  { type: 'clock', label: 'Orologio', icon: '🕐', color: 'bg-purple-500' },
  { type: 'weather', label: 'Meteo', icon: '☀', color: 'bg-orange-500' },
  { type: 'rss', label: 'RSS/Ticker', icon: '📰', color: 'bg-yellow-500' },
  { type: 'webpage', label: 'Pagina Web', icon: '🌐', color: 'bg-cyan-500' },
  { type: 'embedded', label: 'HTML Embed', icon: '</>', color: 'bg-pink-500' },
];

export default function LayoutDesigner() {
  const params = useParams();
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const layoutId = params.id as string;

  const [layout, setLayout] = useState<LayoutData | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(0.5);
  const [showAddRegion, setShowAddRegion] = useState(false);
  const [showWidgetConfig, setShowWidgetConfig] = useState(false);
  const [dragging, setDragging] = useState<{ regionId: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [resizing, setResizing] = useState<{ regionId: string; startX: number; startY: number; origW: number; origH: number } | null>(null);

  const [regionForm, setRegionForm] = useState({ name: '', width: 400, height: 300, pos_x: 0, pos_y: 0 });
  const [widgetForm, setWidgetForm] = useState({ type: 'text', name: '', duration: 10, config: '{}' });

  useEffect(() => {
    fetchLayout();
  }, [layoutId]);

  async function fetchLayout() {
    try {
      const [layoutRes, regionsRes] = await Promise.all([
        fetch(`/api/signage/layouts/${layoutId}`),
        fetch(`/api/signage/layouts/${layoutId}/regions`),
      ]);
      if (layoutRes.ok) setLayout(await layoutRes.json());
      if (regionsRes.ok) setRegions(await regionsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function addRegion() {
    const res = await fetch(`/api/signage/layouts/${layoutId}/regions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regionForm),
    });
    if (res.ok) {
      setShowAddRegion(false);
      setRegionForm({ name: '', width: 400, height: 300, pos_x: 0, pos_y: 0 });
      fetchLayout();
    }
  }

  async function deleteRegion(regionId: string) {
    if (!confirm('Eliminare questa regione e tutti i suoi widget?')) return;
    await fetch(`/api/signage/layouts/${layoutId}/regions/${regionId}`, { method: 'DELETE' });
    setSelectedRegion(null);
    fetchLayout();
  }

  async function addWidget(regionId: string) {
    const res = await fetch(`/api/signage/layouts/${layoutId}/regions/${regionId}/widgets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(widgetForm),
    });
    if (res.ok) {
      setShowWidgetConfig(false);
      setWidgetForm({ type: 'text', name: '', duration: 10, config: '{}' });
      fetchLayout();
    }
  }

  async function deleteWidget(regionId: string, widgetId: string) {
    await fetch(`/api/signage/layouts/${layoutId}/regions/${regionId}/widgets/${widgetId}`, { method: 'DELETE' });
    setSelectedWidget(null);
    fetchLayout();
  }

  async function updateRegionPosition(regionId: string, pos_x: number, pos_y: number) {
    await fetch(`/api/signage/layouts/${layoutId}/regions/${regionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pos_x, pos_y }),
    });
  }

  async function updateRegionSize(regionId: string, width: number, height: number) {
    await fetch(`/api/signage/layouts/${layoutId}/regions/${regionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ width, height }),
    });
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, regionId: string) => {
    e.stopPropagation();
    setSelectedRegion(regionId);
    const region = regions.find((r) => r.id === regionId);
    if (!region) return;
    setDragging({ regionId, startX: e.clientX, startY: e.clientY, origX: region.pos_x, origY: region.pos_y });
  }, [regions]);

  const handleResizeDown = useCallback((e: React.MouseEvent, regionId: string) => {
    e.stopPropagation();
    const region = regions.find((r) => r.id === regionId);
    if (!region) return;
    setResizing({ regionId, startX: e.clientX, startY: e.clientY, origW: region.width, origH: region.height });
  }, [regions]);

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (dragging) {
        const dx = (e.clientX - dragging.startX) / scale;
        const dy = (e.clientY - dragging.startY) / scale;
        setRegions((prev) => prev.map((r) =>
          r.id === dragging.regionId ? { ...r, pos_x: Math.max(0, dragging.origX + dx), pos_y: Math.max(0, dragging.origY + dy) } : r
        ));
      }
      if (resizing) {
        const dx = (e.clientX - resizing.startX) / scale;
        const dy = (e.clientY - resizing.startY) / scale;
        setRegions((prev) => prev.map((r) =>
          r.id === resizing.regionId ? { ...r, width: Math.max(50, resizing.origW + dx), height: Math.max(50, resizing.origH + dy) } : r
        ));
      }
    }

    function handleMouseUp() {
      if (dragging) {
        const region = regions.find((r) => r.id === dragging.regionId);
        if (region) updateRegionPosition(dragging.regionId, Math.round(region.pos_x), Math.round(region.pos_y));
        setDragging(null);
      }
      if (resizing) {
        const region = regions.find((r) => r.id === resizing.regionId);
        if (region) updateRegionSize(resizing.regionId, Math.round(region.width), Math.round(region.height));
        setResizing(null);
      }
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, resizing, regions, scale]);

  if (loading) return <div className="flex items-center justify-center h-full text-gray-500">Caricamento designer...</div>;
  if (!layout) return <div className="flex items-center justify-center h-full text-gray-500">Layout non trovato</div>;

  const selectedRegionData = regions.find((r) => r.id === selectedRegion);

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar superiore */}
      <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/signage/layouts')} className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div>
            <h1 className="text-sm font-semibold text-white">{layout.name}</h1>
            <p className="text-xs text-gray-500">{layout.width}x{layout.height} | {layout.duration}s</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Zoom */}
          <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
            <button onClick={() => setScale(Math.max(0.2, scale - 0.1))} className="text-gray-400 hover:text-white">-</button>
            <span className="text-xs text-gray-300 w-12 text-center">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(Math.min(2, scale + 0.1))} className="text-gray-400 hover:text-white">+</button>
          </div>
          <button onClick={() => setShowAddRegion(true)} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors">
            + Regione
          </button>
          <span className={`px-2 py-1 rounded text-xs ${layout.status === 'published' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
            {layout.status === 'published' ? 'Pubblicato' : 'Bozza'}
          </span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Widget palette (sinistra) */}
        <div className="w-56 bg-gray-900 border-r border-gray-800 p-4 overflow-y-auto">
          <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">Widget</h3>
          <div className="space-y-2">
            {WIDGET_TYPES.map((w) => (
              <div
                key={w.type}
                draggable
                className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-grab active:cursor-grabbing transition-colors"
              >
                <span className={`w-7 h-7 ${w.color} rounded flex items-center justify-center text-white text-xs font-bold`}>{w.icon}</span>
                <span className="text-sm text-gray-300">{w.label}</span>
              </div>
            ))}
          </div>

          {/* Regioni */}
          <h3 className="text-xs font-semibold text-gray-400 uppercase mt-6 mb-3">Regioni ({regions.length})</h3>
          <div className="space-y-1">
            {regions.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRegion(r.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedRegion === r.id ? 'bg-purple-600/20 text-purple-300 border border-purple-600/50' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                <span className="font-medium">{r.name}</span>
                <span className="block text-xs text-gray-500">{Math.round(r.width)}x{Math.round(r.height)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Canvas (centro) */}
        <div className="flex-1 bg-gray-950 overflow-auto flex items-center justify-center p-8" onClick={() => { setSelectedRegion(null); setSelectedWidget(null); }}>
          <div
            ref={canvasRef}
            className="relative border-2 border-gray-700 shadow-2xl"
            style={{
              width: layout.width * scale,
              height: layout.height * scale,
              backgroundColor: layout.background_color,
              backgroundImage: layout.background_image_url ? `url(${layout.background_image_url})` : undefined,
              backgroundSize: 'cover',
            }}
          >
            {/* Regioni */}
            {regions.map((region) => (
              <div
                key={region.id}
                className={`absolute border-2 transition-colors cursor-move ${
                  selectedRegion === region.id ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-blue-400/50 hover:border-blue-400'
                }`}
                style={{
                  left: region.pos_x * scale,
                  top: region.pos_y * scale,
                  width: region.width * scale,
                  height: region.height * scale,
                  zIndex: region.z_index,
                }}
                onMouseDown={(e) => handleMouseDown(e, region.id)}
                onClick={(e) => { e.stopPropagation(); setSelectedRegion(region.id); }}
              >
                {/* Etichetta regione */}
                <div className="absolute -top-5 left-0 px-1.5 py-0.5 bg-purple-600 text-white text-[10px] rounded-t whitespace-nowrap">
                  {region.name}
                </div>
                {/* Contenuto placeholder */}
                <div className="w-full h-full flex items-center justify-center bg-black/30">
                  {region.widgets && region.widgets.length > 0 ? (
                    <div className="text-center">
                      <span className="text-white/80 text-xs">{region.widgets.length} widget</span>
                    </div>
                  ) : (
                    <span className="text-white/40 text-xs">Vuoto</span>
                  )}
                </div>
                {/* Handle resize */}
                {selectedRegion === region.id && (
                  <div
                    className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-purple-500 rounded-full cursor-se-resize"
                    onMouseDown={(e) => handleResizeDown(e, region.id)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Proprietà (destra) */}
        <div className="w-72 bg-gray-900 border-l border-gray-800 p-4 overflow-y-auto">
          {selectedRegionData ? (
            <>
              <h3 className="text-sm font-semibold text-white mb-4">Proprietà Regione</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Nome</label>
                  <p className="text-sm text-white">{selectedRegionData.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">X</label>
                    <p className="text-sm text-white">{Math.round(selectedRegionData.pos_x)}px</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Y</label>
                    <p className="text-sm text-white">{Math.round(selectedRegionData.pos_y)}px</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Larghezza</label>
                    <p className="text-sm text-white">{Math.round(selectedRegionData.width)}px</p>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Altezza</label>
                    <p className="text-sm text-white">{Math.round(selectedRegionData.height)}px</p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => { setShowWidgetConfig(true); }}
                    className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs transition-colors"
                  >
                    + Widget
                  </button>
                  <button
                    onClick={() => deleteRegion(selectedRegionData.id)}
                    className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg text-xs transition-colors"
                  >
                    Elimina
                  </button>
                </div>
              </div>

              {/* Widget nella regione */}
              <h4 className="text-xs font-semibold text-gray-400 uppercase mt-6 mb-3">Widget ({selectedRegionData.widgets?.length || 0})</h4>
              <div className="space-y-2">
                {(selectedRegionData.widgets || []).map((w) => (
                  <div key={w.id} className="flex items-center justify-between px-3 py-2 bg-gray-800 rounded-lg">
                    <div>
                      <span className="text-xs text-gray-300 capitalize">{w.type}</span>
                      {w.name && <span className="text-xs text-gray-500 ml-1">- {w.name}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-gray-500">{w.duration}s</span>
                      <button onClick={() => deleteWidget(selectedRegionData.id, w.id)} className="p-1 text-gray-500 hover:text-red-400">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">Seleziona una regione per vedere le proprietà</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal aggiungi regione */}
      {showAddRegion && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowAddRegion(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-4">Nuova Regione</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome</label>
                <input type="text" value={regionForm.name} onChange={(e) => setRegionForm({ ...regionForm, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Es. Regione Principale" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Posizione X</label>
                  <input type="number" value={regionForm.pos_x} onChange={(e) => setRegionForm({ ...regionForm, pos_x: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Posizione Y</label>
                  <input type="number" value={regionForm.pos_y} onChange={(e) => setRegionForm({ ...regionForm, pos_y: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Larghezza</label>
                  <input type="number" value={regionForm.width} onChange={(e) => setRegionForm({ ...regionForm, width: parseInt(e.target.value) || 400 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Altezza</label>
                  <input type="number" value={regionForm.height} onChange={(e) => setRegionForm({ ...regionForm, height: parseInt(e.target.value) || 300 })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              {/* Preset */}
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Pieno', x: 0, y: 0, w: layout.width, h: layout.height },
                  { label: 'Metà sinistra', x: 0, y: 0, w: layout.width / 2, h: layout.height },
                  { label: 'Metà destra', x: layout.width / 2, y: 0, w: layout.width / 2, h: layout.height },
                  { label: 'Barra inferiore', x: 0, y: layout.height - 150, w: layout.width, h: 150 },
                  { label: 'Barra superiore', x: 0, y: 0, w: layout.width, h: 150 },
                ].map((p) => (
                  <button key={p.label} type="button" onClick={() => setRegionForm({ ...regionForm, pos_x: p.x, pos_y: p.y, width: p.w, height: p.h })}
                    className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-xs transition-colors">{p.label}</button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAddRegion(false)} className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Annulla</button>
              <button onClick={addRegion} disabled={!regionForm.name} className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium">Aggiungi</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal aggiungi widget */}
      {showWidgetConfig && selectedRegion && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowWidgetConfig(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-4">Aggiungi Widget</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tipo Widget</label>
                <div className="grid grid-cols-2 gap-2">
                  {WIDGET_TYPES.map((w) => (
                    <button key={w.type} onClick={() => setWidgetForm({ ...widgetForm, type: w.type })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${widgetForm.type === w.type ? 'bg-blue-600/20 border border-blue-500 text-blue-300' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                      <span className={`w-6 h-6 ${w.color} rounded flex items-center justify-center text-white text-xs`}>{w.icon}</span>
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Nome (opzionale)</label>
                <input type="text" value={widgetForm.name} onChange={(e) => setWidgetForm({ ...widgetForm, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Durata (secondi)</label>
                <input type="number" value={widgetForm.duration} onChange={(e) => setWidgetForm({ ...widgetForm, duration: parseInt(e.target.value) || 10 })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Configurazione (JSON)</label>
                <textarea value={widgetForm.config} onChange={(e) => setWidgetForm({ ...widgetForm, config: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-blue-500" rows={4}
                  placeholder='{"text": "Testo di esempio", "fontSize": 24}' />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowWidgetConfig(false)} className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm">Annulla</button>
              <button onClick={() => addWidget(selectedRegion)} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">Aggiungi Widget</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
