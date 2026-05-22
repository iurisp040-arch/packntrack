import { useEffect, useState } from 'react'

// Toast
export function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`toast show ${toast.type}`}>
      {toast.msg}
    </div>
  )
}

// Loading bar
export function LoadingBar({ loading }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (loading) {
      setWidth(30)
      const t = setTimeout(() => setWidth(70), 200)
      return () => clearTimeout(t)
    } else {
      setWidth(100)
      const t = setTimeout(() => setWidth(0), 400)
      return () => clearTimeout(t)
    }
  }, [loading])
  return <div className="loading-bar" style={{ width: width + '%' }} />
}

// Modal base
export function Modal({ id, title, open, onClose, children, wide }) {
  if (!open) return null
  return (
    <div className="overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={wide ? { width: 620 } : {}}>
        <div className="modal-title">{title}</div>
        <button className="modal-close" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  )
}

// Confirm dialog
export function ConfirmModal({ open, label, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="overlay open" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="confirm-box" style={{ background: '#1a2035', border: '1px solid rgba(255,77,109,.3)', borderRadius: 12, padding: 22, width: 310, textAlign: 'center', margin: 'auto' }}>
        <p style={{ marginBottom: 14, color: 'rgba(255,255,255,.7)', lineHeight: 1.6 }}>
          Excluir <strong style={{ color: 'var(--red)' }}>{label}</strong>?
        </p>
        <button onClick={onConfirm} style={{ background: 'var(--red)', color: '#fff', border: 'none', borderRadius: 20, padding: '7px 18px', fontWeight: 700, cursor: 'pointer', marginRight: 8 }}>
          Excluir
        </button>
        <button onClick={onCancel} className="btn-cancel">Cancelar</button>
      </div>
    </div>
  )
}

// Clock
export function Clock() {
  const [time, setTime] = useState('')
  const [date, setDate] = useState('')
  useEffect(() => {
    // FIX: único setInterval para o relógio (no HTML havia 2 DOMContentLoaded)
    const tick = () => {
      const d = new Date()
      setTime(d.toLocaleTimeString('pt-BR'))
      const meses = ['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.']
      setDate(`${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="clock-module">
      <div style={{ color: 'var(--cyan)', fontWeight: 'bold', fontSize: 12, letterSpacing: 1 }}>{time}</div>
      <div style={{ color: 'var(--muted)', fontSize: 9 }}>{date}</div>
    </div>
  )
}

// Memory Slots
export function MemorySlots() {
  const slots = [
    { n: 1, cls: 'btn-cyan' },
    { n: 2, cls: 'btn-green' },
    { n: 3, cls: 'btn-purple' },
  ]
  const copy = (n) => {
    const txt = localStorage.getItem(`cf_mem_${n}`)
    if (!txt) { alert(`Slot ${n} está vazio!`); return }
    navigator.clipboard?.writeText(txt)
  }
  const edit = (n) => {
    const current = localStorage.getItem(`cf_mem_${n}`) || ''
    const val = prompt(`Editar Slot ${n}:`, current)
    if (val !== null) localStorage.setItem(`cf_mem_${n}`, val)
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 10, flexWrap: 'wrap' }}>
      {slots.map(({ n, cls }) => (
        <div key={n} style={{ display: 'flex', gap: 4 }}>
          <button className={`btn-icon ${cls}`} onClick={() => copy(n)} title={`Copiar Slot ${n}`}>📋</button>
          <button className={`btn-icon ${cls}`} onClick={() => edit(n)} title={`Editar Slot ${n}`}>✏️</button>
        </div>
      ))}
    </div>
  )
}
