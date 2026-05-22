import { useState } from 'react'
import { Clock, MemorySlots } from '../ui'

export function Sidebar({ activePage, onNavigate }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('cf_sidebar') === '1')

  const toggle = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('cf_sidebar', next ? '1' : '0')
  }

  const nav = [
    { id: 'financeiro', icon: '📊', label: 'Gestão Financeira' },
    { id: 'pdv',        icon: '🛒', label: 'Ponto de Venda' },
    { id: 'pedidos',    icon: '📝', label: 'Formatador de Pedidos' },
  ]

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">💎</div>
        <div className="brand-text">
          <h2>Pack'n'Track</h2>
          <p>Gestão Financeira</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {nav.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon} <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

export function Topbar({ onNewLanc, onToggleSidebar }) {
  return (
    <div className="topbar">
      <button className="btn-icon btn-cyan" onClick={onToggleSidebar} title="Menu">☰</button>
      <Clock />
      <MemorySlots />
      <button
        className="btn btn-primary"
        onClick={onNewLanc}
        style={{ marginLeft: 'auto', background: 'linear-gradient(90deg, var(--cyan), var(--cyan2))', borderRadius: 12, boxShadow: '0 0 12px rgba(0,212,255,0.3)' }}
      >
        ＋ Novo Lançamento
      </button>
    </div>
  )
}
