'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('general');

  const sections = [
    { key: 'general', label: 'Generali' },
    { key: 'displays', label: 'Profili Display' },
    { key: 'defaults', label: 'Valori Predefiniti' },
    { key: 'api', label: 'Chiavi API' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Impostazioni</h1>
        <p className="text-gray-400 mt-1">Configura il tuo sistema di digital signage</p>
      </div>

      <div className="flex gap-8">
        {/* Navigazione laterale */}
        <div className="w-48 space-y-1">
          {sections.map((s) => (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors ${activeSection === s.key ? 'bg-gray-800 text-white font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Contenuto */}
        <div className="flex-1 max-w-2xl">
          {activeSection === 'general' && (
            <div className="space-y-6">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Impostazioni Generali</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Nome CMS</label>
                    <input type="text" defaultValue="SignageFlow" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Fuso Orario</label>
                    <select defaultValue="Europe/Rome" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                      <option value="Europe/Rome">Europe/Rome</option>
                      <option value="Europe/London">Europe/London</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Asia/Tokyo">Asia/Tokyo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Lingua</label>
                    <select defaultValue="it" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                      <option value="it">Italiano</option>
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="de">Deutsch</option>
                      <option value="fr">Français</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Manutenzione</h3>
                <div className="space-y-3">
                  <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm text-left transition-colors flex items-center justify-between">
                    <span>Pulizia libreria media (rimuovi file orfani)</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm text-left transition-colors flex items-center justify-between">
                    <span>Reinizializza database signage</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm text-left transition-colors flex items-center justify-between">
                    <span>Pulisci log e statistiche vecchie</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'displays' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Profili Display</h3>
              <p className="text-sm text-gray-400 mb-4">Crea profili riutilizzabili per configurare rapidamente nuovi display.</p>
              <div className="space-y-3">
                {[
                  { name: 'Full HD Landscape', res: '1920x1080', orient: 'Landscape' },
                  { name: 'Full HD Portrait', res: '1080x1920', orient: 'Portrait' },
                  { name: '4K Landscape', res: '3840x2160', orient: 'Landscape' },
                ].map((profile) => (
                  <div key={profile.name} className="flex items-center justify-between px-4 py-3 bg-gray-800 rounded-lg">
                    <div>
                      <p className="text-sm text-white font-medium">{profile.name}</p>
                      <p className="text-xs text-gray-500">{profile.res} | {profile.orient}</p>
                    </div>
                    <button className="text-sm text-blue-400 hover:text-blue-300">Modifica</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'defaults' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Valori Predefiniti</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Durata layout predefinita (secondi)</label>
                  <input type="number" defaultValue={60} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Durata widget predefinita (secondi)</label>
                  <input type="number" defaultValue={10} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Risoluzione predefinita</label>
                  <select defaultValue="1920x1080" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500">
                    <option value="1920x1080">1920x1080 (Full HD)</option>
                    <option value="3840x2160">3840x2160 (4K)</option>
                    <option value="1280x720">1280x720 (HD)</option>
                    <option value="1080x1920">1080x1920 (Portrait FHD)</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="proof_default" defaultChecked className="rounded bg-gray-800 border-gray-700" />
                  <label htmlFor="proof_default" className="text-sm text-gray-300">Abilita Proof of Play per tutti i display</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="stats_default" defaultChecked className="rounded bg-gray-800 border-gray-700" />
                  <label htmlFor="stats_default" className="text-sm text-gray-300">Abilita raccolta statistiche</label>
                </div>
              </div>
              <button className="mt-6 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Salva Impostazioni</button>
            </div>
          )}

          {activeSection === 'api' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Chiavi API</h3>
              <p className="text-sm text-gray-400 mb-4">Gestisci le chiavi API per integrazioni esterne e player.</p>
              <div className="space-y-4">
                <div className="p-4 bg-gray-800 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Endpoint API</p>
                  <code className="text-sm text-blue-300">/api/signage/*</code>
                </div>
                <div className="p-4 bg-gray-800 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Autenticazione</p>
                  <p className="text-sm text-gray-300">Le API sono protette tramite sessione utente (OAuth Google)</p>
                </div>
                <p className="text-xs text-gray-500">
                  Per integrazioni con player esterni, i display utilizzano l&apos;hardware key per autenticarsi.
                  L&apos;API REST completa è documentata nella sezione sviluppatori.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
