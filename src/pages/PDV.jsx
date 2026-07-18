import { useState, useMemo } from 'react'
import { fmt, today, currentMonth } from '../lib/supabase'
import { Modal } from '../components/ui'

export function PDVPage({ data, showToast }) {
  const { produtos, beneficiarios, tipos, saveLanc, saveProduto, deleteProduto } = data
  const [cart, setCart] = useState([])
  const [qty, setQty] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [benefId, setBenefId] = useState('')
  const [payment, setPayment] = useState('PIX')
  const [status, setStatus] = useState('Pago')
  const [showProdModal, setShowProdModal] = useState(false)
  const [editProd, setEditProd] = useState(null)

  const categories = useMemo(() => [...new Set(produtos.map((p) => p.categoria).filter(Boolean))], [produtos])

  const filtered = produtos.filter((p) => {
    const mq = !search || p.nome.toLowerCase().includes(search.toLowerCase())
    const mc = !category || p.categoria === category
    return mq && mc
  })

  const addToCart = (p) => {
    setCart((prev) => {
      const ex = prev.find((x) => x.produto.id === p.id)
      if (ex) return prev.map((x) => x.produto.id === p.id ? { ...x, qty: x.qty + qty } : x)
      return [...prev, { produto: p, qty }]
    })
    setQty(1)
    showToast('Item adicionado!')
  }

  const updateQty = (id, diff) => {
    setCart((prev) => {
      const next = prev.map((x) => x.produto.id === id ? { ...x, qty: x.qty + diff } : x)
      return next.filter((x) => x.qty > 0)
    })
  }

  const removeItem = (id) => setCart((prev) => prev.filter((x) => x.produto.id !== id))
  const clearCart = () => setCart([])

  const cartTotal = cart.reduce((s, x) => s + x.produto.preco * x.qty, 0)

  const checkout = async () => {
    if (!cart.length) { showToast('Carrinho vazio!', 'err'); return }
    if (!benefId) { showToast('Selecione um beneficiário!', 'err'); return }
    const desc = cart.map((x) => `${x.qty}x ${x.produto.nome}`).join(', ')
    const tipo = tipos.length > 0 ? tipos[0].nome : 'PDV VENDA'
    try {
      await saveLanc({ tipo, benef: benefId, descricao: `Venda PDV: ${desc}`, valor: cartTotal, data_pagamento: today(), mesref: currentMonth(), forma: payment, status, obs: 'Venda PDV' })
      setCart([])
      showToast('Venda finalizada!')
    } catch (e) {
      showToast('Erro ao registrar: ' + e.message, 'err')
    }
  }

  // Modal de produto
  const openProdModal = (p = null) => { setEditProd(p); setShowProdModal(true) }
  const closeProdModal = () => { setEditProd(null); setShowProdModal(false) }

  const saveProd = async (obj) => {
    try {
      await saveProduto(obj, editProd?.id)
      closeProdModal()
      showToast(editProd ? 'Produto atualizado!' : 'Produto criado!')
    } catch (e) {
      showToast('Erro: ' + e.message, 'err')
    }
  }

  const delProd = async (id) => {
    if (!window.confirm('Excluir produto?')) return
    try { await deleteProduto(id); showToast('Produto excluído!') }
    catch (e) { showToast('Erro: ' + e.message, 'err') }
  }

  return (
    <div className="page">
      <div className="pdv-layout">
        {/* Grid de produtos */}
        <div className="pdv-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>🛒 Frente de Caixa / PDV</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <select className="f-select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ background: 'rgba(0,0,0,.3)', border: '1px solid var(--border)', borderRadius: 8, color: '#fff', padding: '0 12px', outline: 'none' }}>
                <option value="">Todas as Categorias</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button className="btn btn-primary" onClick={() => openProdModal()}>＋ Produto</button>
            </div>
          </div>

          <div className="pdv-search-bar">
            <input className="pdv-search-input" placeholder="🔍 Buscar produto..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {/* FIX: grid usa classes corretas (.pdv-card-emoji, .pdv-card-name, .pdv-card-price) */}
          <div className="pdv-grid">
            {!filtered.length
              ? <div style={{ color: 'var(--muted)', fontSize: 12, gridColumn: '1/-1', padding: 24, textAlign: 'center' }}>
                {produtos.length === 0 ? 'Nenhum produto cadastrado. Clique em "+ Produto" para adicionar.' : 'Nenhum produto encontrado.'}
              </div>
              : filtered.map((p) => (
                <div key={p.id} className="pdv-card" onClick={() => addToCart(p)}>
                  <div className="pdv-card-emoji">{p.emoji || '📦'}</div>
                  <div className="pdv-card-name">{p.nome}</div>
                  <div className="pdv-card-price">{fmt(p.preco)}</div>
                  {p.estoque != null && <div className="pdv-card-stock">Estoque: {p.estoque}</div>}
                  <div style={{ display: 'flex', gap: 4, marginTop: 6 }} onClick={(e) => e.stopPropagation()}>
                    <button className="abtn abtn-edit" style={{ flex: 1 }} onClick={() => openProdModal(p)}>✎</button>
                    <button className="abtn abtn-del" style={{ flex: 1 }} onClick={() => delProd(p.id)}>🗑</button>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Qty rápida */}
          <div className="pdv-qty-fast">
            <span className="pdv-qty-lbl" style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', whiteSpace: 'nowrap' }}>Qtd Rápida:</span>
            {[1, 2, 3, 4, 5, 10].map((n) => (
              <button key={n} className={`pdv-qty-btn ${qty === n ? 'active' : ''}`} onClick={() => setQty(n)}>{n}</button>
            ))}
            <button className="pdv-qty-btn" style={{ borderRadius: 14, width: 'auto', padding: '0 12px' }} onClick={() => { const v = parseInt(prompt('Quantidade:', qty)); if (v > 0) setQty(v) }}>Outra...</button>
            <span className="pdv-qty-current">Qtd Ativa: {qty}</span>
          </div>
        </div>

        {/* Carrinho */}
        <div className="pdv-sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>🛒 Carrinho</div>
            <button onClick={clearCart} style={{ color: 'var(--red)', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, border: 'none', background: 'transparent' }}>🗑 Limpar</button>
          </div>

          <div className="cart-group">
            <div className="cart-group-title">👤 Beneficiário / Cliente</div>
            <select className="cart-select" value={benefId} onChange={(e) => setBenefId(e.target.value)}>
              <option value="">Selecione...</option>
              {beneficiarios.filter((b) => b.status === 'Ativo').map((b) => <option key={b.id} value={b.nome}>{b.nome}</option>)}
            </select>
          </div>

          <div className="cart-group">
            <div className="cart-group-title">💳 Forma de Pagamento</div>
            <select className="cart-select" value={payment} onChange={(e) => setPayment(e.target.value)}>
              {['PIX', 'Dinheiro', 'Transferência', 'Cartão'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>

          <div className="cart-group">
            <div className="cart-group-title">⚙️ Status</div>
            <select className="cart-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Pago</option><option>Pendente</option>
            </select>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', marginBottom: 12 }}>
            {!cart.length
              ? <div style={{ color: 'var(--muted)', fontSize: 12, padding: 24, textAlign: 'center' }}>Carrinho vazio.</div>
              : cart.map((item) => (
                <div key={item.produto.id} className="cart-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="cart-item-name">{item.produto.nome}</div>
                    <button onClick={() => removeItem(item.produto.id)} style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: 16 }}>×</button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button className="cart-qty-btn" onClick={() => updateQty(item.produto.id, -1)}>−</button>
                      <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                      <button className="cart-qty-btn" onClick={() => updateQty(item.produto.id, 1)}>+</button>
                    </div>
                    <div className="cart-item-price">{fmt(item.produto.preco * item.qty)}</div>
                  </div>
                </div>
              ))
            }
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 700 }}>Total:</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>{fmt(cartTotal)}</span>
            </div>
            <button className="cart-checkout-btn" onClick={checkout}>📦 Finalizar Venda</button>
          </div>
        </div>
      </div>

      {/* Modal de produto */}
      {showProdModal && <ProdutoModal produto={editProd} onSave={saveProd} onClose={closeProdModal} />}
    </div>
  )
}

// ── Modal Produto ──────────────────────────────────────────────────────────
function ProdutoModal({ produto, onSave, onClose }) {
  const [nome, setNome] = useState(produto?.nome || '')
  const [preco, setPreco] = useState(produto?.preco || '')
  const [categoria, setCategoria] = useState(produto?.categoria || '')
  const [emoji, setEmoji] = useState(produto?.emoji || '📦')
  const [estoque, setEstoque] = useState(produto?.estoque ?? '')

  const handleSave = () => {
    if (!nome || !preco) { alert('Nome e preço são obrigatórios.'); return }
    onSave({ nome: nome.toUpperCase(), preco: parseFloat(preco), categoria, emoji, estoque: estoque !== '' ? parseInt(estoque) : null })
  }

  return (
    <Modal title={produto ? 'Editar Produto' : 'Novo Produto'} open onClose={onClose}>
      <div className="frow"><label className="flabel">Nome *</label><input className="finput" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: EMBALAGEM KRAFT M" /></div>
      <div className="f2col">
        <div className="frow"><label className="flabel">Preço (R$) *</label><input className="finput" type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0.00" /></div>
        <div className="frow"><label className="flabel">Estoque</label><input className="finput" type="number" value={estoque} onChange={(e) => setEstoque(e.target.value)} placeholder="Opcional" /></div>
      </div>
      <div className="f2col">
        <div className="frow"><label className="flabel">Categoria</label><input className="finput" value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ex: Embalagens" /></div>
        <div className="frow"><label className="flabel">Emoji</label><input className="finput" value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="📦" style={{ fontSize: 20 }} /></div>
      </div>
      <div className="form-actions">
        <button className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button className="btn-save" onClick={handleSave}>Salvar</button>
      </div>
    </Modal>
  )
}
