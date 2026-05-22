import { useState } from 'react'
import { Modal } from '../ui'
import { today, currentMonth } from '../../lib/supabase'

// ── Modal Lançamento ───────────────────────────────────────────────────────
export function LancModal({ lanc, tipos, beneficiarios, onSave, onClose }) {
  const [tipo, setTipo]       = useState(lanc?.tipo || '')
  const [benef, setBenef]     = useState(lanc?.benef || '')
  const [desc, setDesc]       = useState(lanc?.descricao || '')
  const [valor, setValor]     = useState(lanc?.valor || '')
  const [data, setData]       = useState(lanc?.data_pagamento?.slice(0,10) || today())
  const [mesref, setMesref]   = useState(lanc?.mesref || currentMonth())
  const [forma, setForma]     = useState(lanc?.forma || 'PIX')
  const [status, setStatus]   = useState(lanc?.status || 'Pendente')
  const [obs, setObs]         = useState(lanc?.obs || '')

  const handleSave = () => {
    if (!tipo || !benef || !desc || !valor) { alert('Preencha os campos obrigatórios.'); return }
    onSave({ tipo, benef, descricao: desc, valor: parseFloat(valor), data_pagamento: data, mesref, forma, status, obs })
  }

  return (
    <Modal title={lanc ? 'Editar Lançamento' : 'Novo Lançamento'} open onClose={onClose}>
      <div className="frow">
        <label className="flabel">Tipo *</label>
        <select className="fselect" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Selecione...</option>
          {tipos.map((t) => <option key={t.id}>{t.nome}</option>)}
        </select>
      </div>
      <div className="frow">
        <label className="flabel">Beneficiário *</label>
        <select className="fselect" value={benef} onChange={(e) => setBenef(e.target.value)}>
          <option value="">Selecione...</option>
          {beneficiarios.filter((b) => b.status === 'Ativo').map((b) => <option key={b.id}>{b.nome}</option>)}
        </select>
      </div>
      <div className="frow"><label className="flabel">Descrição *</label><input className="finput" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ex: Salário, Comissão..." /></div>
      <div className="frow"><label className="flabel">Valor (R$) *</label><input className="finput" type="number" step="0.01" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0.00" /></div>
      <div className="f2col">
        <div className="frow"><label className="flabel">Data</label><input className="finput" type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
        <div className="frow"><label className="flabel">Mês Ref.</label><input className="finput" type="month" value={mesref} onChange={(e) => setMesref(e.target.value)} /></div>
      </div>
      <div className="f2col">
        <div className="frow">
          <label className="flabel">Forma</label>
          <select className="fselect" value={forma} onChange={(e) => setForma(e.target.value)}>
            {['PIX','Dinheiro','Transferência','Cartão'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div className="frow">
          <label className="flabel">Status</label>
          <select className="fselect" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Pendente</option><option>Pago</option>
          </select>
        </div>
      </div>
      <div className="frow"><label className="flabel">Observações</label><textarea className="ftextarea" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Detalhes adicionais..." /></div>
      <div className="form-actions">
        <button className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button className="btn-save" onClick={handleSave}>Salvar</button>
      </div>
    </Modal>
  )
}

// ── Modal Beneficiário ─────────────────────────────────────────────────────
export function BenefModal({ benef, onSave, onClose }) {
  const [nome, setNome]         = useState(benef?.nome || '')
  const [tipo, setTipo]         = useState(benef?.tipo_pessoa || 'Pessoa Física')
  const [status, setStatus]     = useState(benef?.status || 'Ativo')
  const [doc, setDoc]           = useState(benef?.doc !== '-' ? benef?.doc || '' : '')
  const [contato, setContato]   = useState(benef?.contato || '')
  const [pix, setPix]           = useState(benef?.pix !== '-' ? benef?.pix || '' : '')
  const [teto, setTeto]         = useState(benef?.teto || '')
  const [mes, setMes]           = useState(benef?.mes_valor || '')

  const handleSave = () => {
    if (!nome) { alert('Informe o nome.'); return }
    onSave({ nome: nome.trim().toUpperCase(), tipo_pessoa: tipo, status, doc: doc.trim() || '-', contato: contato.trim(), pix: pix.trim() || '-', teto: parseFloat(teto) || 0, mes_valor: parseFloat(mes) || 0 })
  }

  return (
    <Modal title={benef ? 'Editar Beneficiário' : 'Novo Beneficiário'} open onClose={onClose}>
      <div className="frow"><label className="flabel">Nome *</label><input className="finput" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" /></div>
      <div className="f2col">
        <div className="frow"><label className="flabel">Tipo</label><select className="fselect" value={tipo} onChange={(e) => setTipo(e.target.value)}><option>Pessoa Física</option><option>Pessoa Jurídica</option></select></div>
        <div className="frow"><label className="flabel">Status</label><select className="fselect" value={status} onChange={(e) => setStatus(e.target.value)}><option>Ativo</option><option>Inativo</option></select></div>
      </div>
      <div className="f2col">
        <div className="frow"><label className="flabel">CPF/CNPJ</label><input className="finput" value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="000.000.000-00" /></div>
        <div className="frow"><label className="flabel">WhatsApp (DDI)</label><input className="finput" value={contato} onChange={(e) => setContato(e.target.value)} placeholder="5511999999999" /></div>
      </div>
      <div className="frow"><label className="flabel">Chave PIX</label><input className="finput" value={pix} onChange={(e) => setPix(e.target.value)} placeholder="CPF, e-mail ou telefone" /></div>
      <div className="f2col">
        <div className="frow"><label className="flabel">Teto Total (R$)</label><input className="finput" type="number" step="0.01" value={teto} onChange={(e) => setTeto(e.target.value)} /></div>
        <div className="frow"><label className="flabel">Valor/Mês (R$)</label><input className="finput" type="number" step="0.01" value={mes} onChange={(e) => setMes(e.target.value)} /></div>
      </div>
      <div className="form-actions">
        <button className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button className="btn-save" onClick={handleSave}>Salvar</button>
      </div>
    </Modal>
  )
}

// ── Modal Tipo ─────────────────────────────────────────────────────────────
export function TipoModal({ tipo, onSave, onClose }) {
  const [nome, setNome] = useState(tipo?.nome || '')
  const [desc, setDesc] = useState(tipo?.descricao || '')

  const handleSave = () => {
    if (!nome) { alert('Informe o nome.'); return }
    onSave({ nome: nome.trim().toUpperCase(), descricao: desc.trim(), ativo: tipo?.ativo ?? false })
  }

  return (
    <Modal title={tipo ? 'Editar Tipo' : 'Novo Tipo'} open onClose={onClose}>
      <div className="frow"><label className="flabel">Nome *</label><input className="finput" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: GERENTE GERAL" /></div>
      <div className="frow"><label className="flabel">Descrição</label><input className="finput" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Detalhes do tipo" /></div>
      <div className="form-actions">
        <button className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button className="btn-save" onClick={handleSave}>Salvar</button>
      </div>
    </Modal>
  )
}
