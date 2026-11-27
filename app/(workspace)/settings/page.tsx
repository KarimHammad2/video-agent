'use client'

import { useArchive } from '@/lib/archive-context'

export default function SettingsPage() {
  const { darkMode, setDarkMode } = useArchive()

  return (
    <div className="settings-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> SETTINGS
          </div>
          <h1>Workspace preferences</h1>
        </div>
      </header>
      <section className="settings-panel">
        <label className="settings-row">
          <span>
            <strong>Dark mode</strong>
            <small>Off by default — white workspace with teal, magenta and yellow accents.</small>
          </span>
          <input type="checkbox" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} aria-label="Dark mode" />
        </label>
        <label className="settings-row">
          <span>
            <strong>Reduce motion</strong>
            <small>Honors system preference via CSS.</small>
          </span>
          <input type="checkbox" disabled aria-label="Reduce motion follows OS" />
        </label>
        <label className="settings-row">
          <span>
            <strong>Keyboard shortcuts</strong>
            <small>⌘ K — command palette · ← → in photo viewer · Esc to close</small>
          </span>
        </label>
      </section>
    </div>
  )
}