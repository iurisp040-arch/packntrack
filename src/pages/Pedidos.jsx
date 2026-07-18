import { useState } from 'react'
import { Modal } from '../components/ui'

export function PedidosPage({ data, showToast }) {
  const { beneficiarios } = data

  const [entAtivo, setEntAtivo] = useState(null)
  const [modAtivo, setModAtivo] = useState(null)
  const [rawText, setRawText] = useState('')
  const [modalidades, setModalidades] = useState(() => {
    return JSON.parse(localStorage.getItem('sf_mod') || '["EM MÃOS","UBER FLASH"]')
  })

  const [mModOpen, setMModOpen] = useState(false)
  const [newMod, setNewMod] = useState('')

  // Usar beneficiários ativos como entregadores
  const entregadores = beneficiarios.filter(b => b.status !== 'Inativo')
  
  const saveMods = (mods) => {
    setModalidades(mods)
    localStorage.setItem('sf_mod', JSON.stringify(mods))
  }

  const handleAddMod = () => {
    const v = newMod.trim().toUpperCase()
    if (v && !modalidades.includes(v)) {
      saveMods([...modalidades, v])
    }
    setMModOpen(false)
    setNewMod('')
  }

  const handleDeleteMod = (e, m) => {
    e.stopPropagation()
    if (modAtivo === m) setModAtivo(null)
    saveMods(modalidades.filter(x => x !== m))
  }

  const processarPedido = () => {
    if (!rawText.trim()) return null

    const linhas = rawText.trim().split('\n').filter(l => l.trim())
    const itens = []

    linhas.forEach(linha => {
      let l = linha.trim().replace(/\t+/g, ' ')
      // Regex 1: PRODUTO [sep] QTD
      const m1 = l.match(/^(.+?)[\s\-:x×*]+(\d+)\s*$/i)
      if (m1) { itens.push({ p: m1[1].trim().toUpperCase(), q: parseInt(m1[2]) }); return }
      // Regex 2: QTD [sep] PRODUTO
      const m2 = l.match(/^(\d+)\s*[x×\-:*]?\s*(.+)$/i)
      if (m2) { itens.push({ p: m2[2].trim().toUpperCase(), q: parseInt(m2[1]) }); return }
    })

    return itens
  }

  const itens = processarPedido()
  
  let textoFinal = ''
  let html = ''
  if (itens && itens.length > 0) {
    const maxLen = Math.max(...itens.map(it => it.p.length), 'PRODUTO'.length)
    const pad = (str, len) => str + ' '.repeat(Math.max(1, len - str.length + 4))

    const header = pad('PRODUTO', maxLen) + 'QUANTIDADE'
    const sep = '─'.repeat(header.length)
    const LS = '\n\n'
    const linhasFormatadas = itens.map(it => pad(it.p, maxLen) + it.q).join(LS)

    let rodape = ''
    if (entAtivo) rodape += LS + 'ENTREGADOR : ' + entAtivo
    if (modAtivo) rodape += LS + modAtivo

    textoFinal = header + '\n' + sep + LS + linhasFormatadas + rodape

    html = '<span style="color:var(--muted);font-weight:600;letter-spacing:1px">' + header + '</span>\n'
    html += '<span style="color:rgba(255,255,255,0.12)">' + sep + '</span>\n\n'
    itens.forEach(it => {
      html += '<span style="color:var(--text)">' + pad(it.p, maxLen) + '</span>'
            + '<span style="color:var(--green);font-weight:700">' + it.q + '</span>\n\n'
    })
    if (entAtivo) html += '<span style="color:var(--cyan);font-weight:600">ENTREGADOR : ' + entAtivo + '</span>\n\n'
    if (modAtivo) html += '<span style="color:var(--amber);font-weight:500">' + modAtivo + '</span>'
  }

  const copiar = () => {
    if (!textoFinal) return
    navigator.clipboard.writeText(textoFinal).then(() => {
      showToast('Copiado para a área de transferência!')
    }).catch(() => {
      const t = document.createElement('textarea')
      t.value = textoFinal
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      document.body.removeChild(t)
      showToast('Copiado para a área de transferência!')
    })
  }

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <div className="section-title" style={{ marginBottom: 16 }}>📝 Formatador de Pedidos</div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        
        {/* COLUNA ESQUERDA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          <div className="section-card">
            <div className="section-title" style={{ fontSize: 12, marginBottom: 10 }}>ENTREGADORES</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {entregadores.length === 0 && <div style={{ fontSize: 12, color: 'var(--muted)' }}>Nenhum beneficiário ativo.</div>}
              {entregadores.map(b => (
                <div 
                  key={b.id} 
                  className={`card`} 
                  style={{ 
                    padding: '9px 14px', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 9, 
                    border: entAtivo === b.nome ? '1px solid var(--blue)' : '1px solid var(--border)',
                    background: entAtivo === b.nome ? 'rgba(61,142,240,0.1)' : 'var(--glass)'
                  }}
                  onClick={() => setEntAtivo(entAtivo === b.nome ? null : b.nome)}
                >
                  <div className="avatar" style={{ width: 26, height: 26, fontSize: 11 }}>{b.nome[0]}</div>
                  <span style={{ flex: 1, fontSize: 14 }}>{b.nome}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="section-card">
            <div className="section-title" style={{ fontSize: 12, marginBottom: 10 }}>MODALIDADE</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {modalidades.map(m => (
                <div 
                  key={m} 
                  className={`card`} 
                  style={{ 
                    padding: '9px 14px', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 9,
                    border: modAtivo === m ? '1px solid var(--green)' : '1px solid var(--border)',
                    background: modAtivo === m ? 'rgba(76,222,128,0.1)' : 'var(--glass)'
                  }}
                  onClick={() => setModAtivo(modAtivo === m ? null : m)}
                >
                  <span style={{ flex: 1, fontSize: 14 }}>{m}</span>
                  <button className="abtn abtn-del" onClick={(e) => handleDeleteMod(e, m)}>✕</button>
                </div>
              ))}
              <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => setMModOpen(true)}>＋ Nova modalidade</button>
            </div>
          </div>

        </div>

        {/* PEDIDO */}
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', minHeight: 400 }}>
          <div className="section-title" style={{ fontSize: 12, marginBottom: 10 }}>PEDIDO</div>
          <textarea 
            className="f-input"
            style={{ flex: 1, resize: 'vertical', fontFamily: 'monospace', background: 'rgba(0,0,0,0.2)' }}
            placeholder={`Digite ou cole o pedido:\n\nCH 50G    2\nICE 1G    3\nDRY F     1\n\nQualquer formato funciona!`}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
          />
        </div>

        {/* RESULTADO */}
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', minHeight: 400 }}>
          <div className="section-title" style={{ fontSize: 12, marginBottom: 10 }}>RESULTADO</div>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {itens && itens.length > 0 ? (
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 14, padding: 14, flex: 1 }}>
                <pre style={{ fontFamily: 'monospace', fontSize: 14, lineHeight: 1.85, whiteSpace: 'pre-wrap' }} dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontStyle: 'italic', fontSize: 14, background: 'rgba(0,0,0,0.1)', border: '1px dashed var(--border)', borderRadius: 14 }}>
                {rawText.trim() ? '⚠ Nenhum item identificado. Verifique o formato.' : 'O resultado aparece aqui...'}
              </div>
            )}
            <button className="btn btn-primary" style={{ marginTop: 'auto', padding: 14 }} disabled={!itens || !itens.length} onClick={copiar}>📋 COPIAR RESULTADO</button>
          </div>
        </div>

      </div>

      {mModOpen && (
        <Modal open title="🚗 Nova Modalidade" onClose={() => setMModOpen(false)}>
          <input className="f-input" autoFocus placeholder="Ex: EM MÃOS, UBER FLASH, MOTO..." value={newMod} onChange={e => setNewMod(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddMod()} />
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddMod}>SALVAR</button>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setMModOpen(false)}>CANCELAR</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
