// KDCI Configuration (M1-004 follow-up) — dedicated route for the deck's
// "Configuration" rail entry (was previously funneling to /tma/).
// Read-only system status with local toggle state. Self-contained styling so it
// works standalone (no dependency on the /tma/ Telegram shell).

'use client';

import { useState } from 'react';

const SYSTEMS = [
  { name: 'Command Deck', status: 'Operational', detail: 'KDCI-COMMAND-01' },
  { name: 'Core Sync', status: '99.8% uptime', detail: 'replica sync healthy' },
  { name: 'Intelligence Mesh', status: 'Online', detail: '86 active projects' },
  { name: 'Node Network', status: '8/8 nodes', detail: 'all regions reporting' },
];

export default function ConfigurationPage() {
  const [telemetry, setTelemetry] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [autoSync, setAutoSync] = useState(true);

  return (
    <div className="cfg-page">
      <header className="cfg-head">
        <div className="cfg-crown" aria-hidden="true">&#128081;</div>
        <div>
          <h1 className="cfg-title">Configuration</h1>
          <p className="cfg-sub">KINGDESIGNCOLLECTIVEINC // KDCI-COMMAND-01</p>
        </div>
      </header>

      <section className="cfg-section">
        <h2 className="cfg-h2">System Status</h2>
        <ul className="cfg-list">
          {SYSTEMS.map((s) => (
            <li key={s.name} className="cfg-row">
              <div>
                <div className="cfg-row-name">{s.name}</div>
                <div className="cfg-row-detail">{s.detail}</div>
              </div>
              <span className="cfg-pill ok">{s.status}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="cfg-section">
        <h2 className="cfg-h2">Preferences</h2>
        <div className="cfg-row">
          <div>
            <div className="cfg-row-name">Live Telemetry</div>
            <div className="cfg-row-detail">Stream real-time node metrics</div>
          </div>
          <button type="button" role="switch" aria-checked={telemetry} className={`cfg-switch ${telemetry ? 'on' : ''}`} onClick={() => setTelemetry((v) => !v)} aria-label="Live Telemetry" />
        </div>
        <div className="cfg-row">
          <div>
            <div className="cfg-row-name">Alerts</div>
            <div className="cfg-row-detail">Raise alerts on threshold breaches</div>
          </div>
          <button type="button" role="switch" aria-checked={alerts} className={`cfg-switch ${alerts ? 'on' : ''}`} onClick={() => setAlerts((v) => !v)} aria-label="Alerts" />
        </div>
        <div className="cfg-row">
          <div>
            <div className="cfg-row-name">Auto Sync</div>
            <div className="cfg-row-detail">Sync core state automatically</div>
          </div>
          <button type="button" role="switch" aria-checked={autoSync} className={`cfg-switch ${autoSync ? 'on' : ''}`} onClick={() => setAutoSync((v) => !v)} aria-label="Auto Sync" />
        </div>
      </section>

      <footer className="cfg-foot">
        <span>Changes apply to this session (local state).</span>
        <span className="cfg-tabular tabular-nums">v4.2.1</span>
      </footer>
    </div>
  );
}
