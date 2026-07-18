import { useState, useMemo } from 'react'
import { fmt, fmtD, ini, nomeMes, today, currentMonth } from '../lib/supabase'
import { Modal, ConfirmModal } from '../components/ui'

const TABS = [
  { id: 'dashboard',     icon: '📊', label: 'Dashboard' },
  { id: 'beneficiarios', icon: '👥', label: 'Beneficiários' },
  { id: 'tipos',         icon: '⚙️', label: 'Categorias' },
  { id: 'configuracoes', icon: '🔧', label: 'Ajustes & Fundo' },
]

export function FinanceiroPage({ data }) {
  const [tab, setTab] = useState('dashboard')
  const [mes] = useState(currentMonth())

  return (
    <div className="page">
      <div className="financial-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.icon} <span>{t.label}</span>
          </button>
        ))}
      </div>
      {tab === 'dashboard'     && <DashboardTab data={data} mes={mes} />}
      {tab === 'beneficiarios' && <BeneficiariosTab data={data} />}
      {tab === 'tipos'         && <TiposTab data={data} />}
      {tab === 'configuracoes' && <ConfigTab data={data} />}
    </div>
  )
}

// ── Dashboard ──────────────────────────────────────────────────────────────
function DashboardTab({ data, mes }) {
  const { lancamentos, beneficiarios } = data
  const [busca, setBusca] = useState('')
  const [fMes, setFMes] = useState('')
  const [fTipo, setFTipo] = useState('')
  const [fBenef, setFBenef] = useState('')
  const [fStatus, setFStatus] = useState('')

  const mesLancs = lancamentos.filter((l) => l.mesref === mes)
  const total = mesLancs.reduce((s, l) => s + Number(l.valor), 0)
  const pagos = mesLancs.filter((l) => l.status === 'Pago').length
  const pendentes = mesLancs.filter((l) => l.status === 'Pendente').length

  const meses = useMemo(() => {
    const s = new Set(lancamentos.map((l) => l.mesref))
    return [...s].sort().reverse()
  }, [lancamentos])

  const tipos = useMemo(() => [...new Set(lancamentos.map((l) => l.tipo))], [lancamentos])
  const benefs = useMemo(() => [...new Set(lancamentos.map((l) => l.benef))], [lancamentos])

  const filtered = lancamentos
    .filter((l) => {
      const q = busca.toLowerCase()
      const mq = !q || l.benef?.toLowerCase().includes(q) || l.descricao?.toLowerCase().includes(q) || l.tipo?.toLowerCase().includes(q)
      return mq && (!fMes || l.mesref === fMes) && (!fTipo || l.tipo === fTipo) && (!fBenef || l.benef === fBenef) && (!fStatus || l.status === fStatus)
    })
    .sort((a, b) => String(b.data_pagamento || b.created_at).localeCompare(String(a.data_pagamento || a.created_at)))

  const filtTotal = filtered.reduce((s, l) => s + Number(l.valor), 0)

  return (
    <>
      <div className="stats-row">
        <div className="stat-card"><div><div className="stat-label">Total no Mês</div><div className="stat-value c-cyan">{fmt(total)}</div></div><div className="stat-icon ic-cyan">💰</div></div>
        <div className="stat-card"><div><div className="stat-label">Pendentes</div><div className="stat-value c-yellow">{pendentes}</div></div><div className="stat-icon ic-yellow">⏰</div></div>
        <div className="stat-card"><div><div className="stat-label">Pagos no Mês</div><div className="stat-value c-green">{pagos}</div></div><div className="stat-icon ic-green">✓</div></div>
      </div>

      {/* Resumo */}
      <div className="section-card">
        <div className="section-title">📅 Resumo — {nomeMes(mes)}</div>
        <div className="resumo-grid">
          {beneficiarios.map((b) => {
            const v = lancamentos.filter((l) => l.benef === b.nome && l.mesref === mes).reduce((s, l) => s + Number(l.valor), 0)
            return (
              <div key={b.id} className="resumo-item">
                <div className="resumo-val c-cyan">{fmt(v)}</div>
                <div className="resumo-lbl">{b.nome}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tetos */}
      <div className="section-title">📈 Tetos Mensais — {nomeMes(mes)}</div>
      <div className="tetos-grid">
        {beneficiarios.map((b) => {
          const pago = lancamentos.filter((l) => l.benef === b.nome && l.mesref === mes && l.status === 'Pago').reduce((s, l) => s + Number(l.valor), 0)
          const cnt = lancamentos.filter((l) => l.benef === b.nome && l.mesref === mes).length
          const pct = b.teto > 0 ? Math.min(100, (pago / b.teto) * 100) : 0
          const over = pago > b.teto
          const done = pago >= b.teto && b.teto > 0
          return (
            <div key={b.id} className="teto-card">
              <div className="teto-header">
                <div className="avatar">{ini(b.nome)}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{b.nome}</div>
                  <span className={`badge ${done ? 'badge-ok' : 'badge-em'}`}>{done ? 'Completo' : 'Em Andamento'}</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}><span style={{ color: 'var(--muted)' }}>Pago:</span><span className="c-cyan" style={{ fontWeight: 700 }}>{fmt(pago)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}><span style={{ color: 'var(--muted)' }}>Teto:</span><span style={{ fontWeight: 700 }}>{fmt(b.teto)}</span></div>
              <div className="progress-bg"><div className={`progress-fill ${over ? 'fill-red' : 'fill-cyan'}`} style={{ width: pct.toFixed(1) + '%' }} /></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted2)' }}><span>{cnt} pag.</span><span>{pct.toFixed(1)}%</span></div>
            </div>
          )
        })}
      </div>

      {/* Histórico */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
        <div className="section-title" style={{ marginBottom: 0 }}>📋 Histórico Completo</div>
        <div className="filters">
          <input className="f-input" placeholder="🔍 Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} style={{ width: 115 }} />
          <select className="f-select" value={fMes} onChange={(e) => setFMes(e.target.value)}>
            <option value="">Todos os Meses</option>
            {meses.map((m) => <option key={m} value={m}>{nomeMes(m)}</option>)}
          </select>
          <select className="f-select" value={fTipo} onChange={(e) => setFTipo(e.target.value)}>
            <option value="">Todos os Tipos</option>
            {tipos.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select className="f-select" value={fBenef} onChange={(e) => setFBenef(e.target.value)}>
            <option value="">Todos Benef.</option>
            {benefs.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select className="f-select" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
            <option value="">Todos Status</option>
            <option>Pago</option>
            <option>Pendente</option>
          </select>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead><tr><th>#</th><th>Tipo</th><th>Beneficiário</th><th>Descrição</th><th>Data</th><th>Valor</th><th>Forma</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {!filtered.length
              ? <tr><td colSpan={9} className="empty-td">Nenhum lançamento.</td></tr>
              : filtered.map((l, i) => (
                <tr key={l.id}>
                  <td className="muted-td" style={{ fontSize: 11 }}>{i + 1}</td>
                  <td><span className="type-badge">{l.tipo}</span></td>
                  <td><div style={{ fontWeight: 600 }}>{l.benef}</div><div style={{ fontSize: 10, color: 'var(--muted2)' }}>{nomeMes(l.mesref)}</div></td>
                  <td className="muted-td">{l.descricao}{l.obs && <div style={{ fontSize: 10, color: 'var(--muted2)' }}>{l.obs}</div>}</td>
                  <td className="muted-td" style={{ whiteSpace: 'nowrap' }}>{fmtD(l.data_pagamento)}</td>
                  <td className="val-pos" style={{ whiteSpace: 'nowrap' }}>{fmt(l.valor)}</td>
                  <td><span style={{ fontSize: 10, color: 'var(--muted)' }}>{l.forma}</span></td>
                  <td><span className={l.status === 'Pago' ? 'st-pago' : 'st-pend'}>{l.status}</span></td>
                  <td style={{ whiteSpace: 'nowrap', display: 'flex', gap: 4 }}>
                    <button className="abtn abtn-edit" onClick={() => data.onEditLanc(l)}>✎</button>
                    <button className="abtn abtn-del" onClick={() => data.onDeleteLanc(l.id)}>🗑</button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
        {filtered.length > 0 && (
          <div style={{ padding: '9px 14px', textAlign: 'right', fontSize: 12, borderTop: '1px solid var(--border)', color: 'var(--muted)' }}>
            {filtered.length} registro(s) &nbsp;|&nbsp; Total: <span style={{ color: 'var(--cyan)', fontWeight: 700, fontSize: 14 }}> {fmt(filtTotal)}</span>
          </div>
        )}
      </div>
    </>
  )
}

// ── Beneficiários ──────────────────────────────────────────────────────────
function BeneficiariosTab({ data }) {
  const [busca, setBusca] = useState('')
  const list = data.beneficiarios.filter((b) => !busca || b.nome.toLowerCase().includes(busca.toLowerCase()))

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div className="section-title" style={{ marginBottom: 0 }}>👥 Gerenciar Beneficiários</div>
        <button className="btn btn-primary" onClick={() => data.onNewBenef()}>＋ Novo Beneficiário</button>
      </div>
      <input className="f-input" placeholder="🔍 Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} style={{ marginBottom: 12, maxWidth: 300, display: 'block' }} />
      <div className="table-card">
        <table>
          <thead><tr><th>Nome</th><th>Tipo</th><th>Documento</th><th>WhatsApp</th><th>PIX</th><th>Teto</th><th>Valor/Mês</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {!list.length
              ? <tr><td colSpan={9} className="empty-td">Nenhum beneficiário.</td></tr>
              : list.map((b) => (
                <tr key={b.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><div className="avatar">{ini(b.nome)}</div><span style={{ fontWeight: 600 }}>{b.nome}</span></div></td>
                  <td><span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: 'rgba(79,195,247,.15)', color: 'var(--blue-badge)' }}>{b.tipo_pessoa}</span></td>
                  <td className="muted-td">{b.doc}</td>
                  <td className="muted-td">{b.contato || '-'}</td>
                  <td className="muted-td">{b.pix}</td>
                  <td><span className="c-cyan" style={{ fontWeight: 700 }}>{b.teto ? fmt(b.teto) : '-'}</span></td>
                  <td><span className="c-cyan" style={{ fontWeight: 700 }}>{b.mes_valor ? fmt(b.mes_valor) : '-'}</span></td>
                  <td><span style={{ fontSize: 10, fontWeight: 600, padding: '2px 9px', borderRadius: 10, background: b.status === 'Ativo' ? 'rgba(0,230,118,.14)' : 'rgba(255,77,109,.12)', color: b.status === 'Ativo' ? 'var(--green)' : 'var(--red)' }}>{b.status}</span></td>
                  <td style={{ whiteSpace: 'nowrap', display: 'flex', gap: 4 }}>
                    <button className="abtn abtn-edit" onClick={() => data.onEditBenef(b)}>✎</button>
                    <button className="abtn abtn-del" onClick={() => data.onDeleteBenef(b.id)}>🗑</button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </>
  )
}

// ── Tipos ──────────────────────────────────────────────────────────────────
function TiposTab({ data }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div className="section-title" style={{ marginBottom: 0 }}>⚙️ Tipos de Pagamento</div>
        <button className="btn btn-primary" onClick={() => data.onNewTipo()}>＋ Novo Tipo</button>
      </div>
      <div id="tipos-list">
        {!data.tipos.length
          ? <div style={{ color: 'var(--muted)', fontSize: 12, padding: 12 }}>Nenhum tipo cadastrado.</div>
          : data.tipos.map((t) => (
            <div key={t.id} className="tipo-item">
              <div className="tipo-icon-box">💸</div>
              <div className="tipo-info">
                <div className="tipo-nome">{t.nome}</div>
                {t.descricao && <div className="tipo-sub">{t.descricao}</div>}
              </div>
              <label className="toggle">
                <input type="checkbox" checked={!!t.ativo} onChange={(e) => data.onToggleTipo(t.id, e.target.checked)} />
                <span className="slider" />
              </label>
              <button className="abtn abtn-edit" onClick={() => data.onEditTipo(t)}>✎</button>
              <button className="abtn abtn-del" onClick={() => data.onDeleteTipo(t.id)}>🗑</button>
            </div>
          ))
        }
      </div>
    </>
  )
}

// ── Configurações ──────────────────────────────────────────────────────────
function ConfigTab({ data }) {
  const exportCSV = () => {
    const rows = [['#','Tipo','Beneficiário','Descrição','Data','Valor','Forma','Status','Mês Ref','Obs']]
    data.lancamentos.forEach((l, i) => rows.push([i+1,l.tipo,l.benef,l.descricao,l.data_pagamento,l.valor,l.forma,l.status,l.mesref,l.obs]))
    const csv = rows.map((r) => r.map((c) => `"${String(c||'').replace(/"/g,'""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv)
    a.download = 'lancamentos.csv'
    a.click()
  }
  return (
    <>
      <div className="section-title" style={{ marginBottom: 16 }}>🔧 Ferramentas & Configurações</div>
      <div className="config-grid">
        <div className="config-card">
          <h3>📲 Exportação</h3>
          <p>Exporte toda a sua base de lançamentos em formato CSV para Excel ou Google Sheets.</p>
          <div className="config-actions">
            <button className="btn btn-outline" onClick={exportCSV}>📥 Exportar CSV</button>
          </div>
        </div>
        <div className="config-card">
          <h3>🎨 Personalização</h3>
          <p>Defina uma imagem de fundo personalizada ou restaure o gradiente original.</p>
          <div className="config-actions">
            <button className="btn btn-primary" onClick={() => document.getElementById('wallpaper-upload')?.click()}>🖼️ Papel de Parede</button>
            <button className="btn btn-outline" onClick={() => { document.getElementById('din-bg') && (document.getElementById('din-bg').innerHTML = ''); localStorage.removeItem('cf_wallpaper') }}>🔄 Restaurar</button>
          </div>
        </div>
      </div>
    </>
  )
}
