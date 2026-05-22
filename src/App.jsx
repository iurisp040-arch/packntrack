import { useState } from 'react'
import { useAppData } from './hooks/useAppData'
import { useToast } from './hooks/useToast'
import { Sidebar, Topbar } from './components/layout'
import { Toast, LoadingBar, ConfirmModal } from './components/ui'
import { LancModal, BenefModal, TipoModal } from './components/financial/Modals'
import { FinanceiroPage } from './pages/Financeiro'
import { PDVPage } from './pages/PDV'
import './styles/global.css'

export default function App() {
  const appData = useAppData()
  // FIX: único hook de toast — era declarado duas vezes no HTML original
  const { toast, showToast } = useToast()

  const [page, setPage] = useState('financeiro')

  // Modais de lançamento
  const [lancModal, setLancModal] = useState(false)
  const [editLanc, setEditLanc]   = useState(null)

  // Modais de beneficiário
  const [benefModal, setBenefModal] = useState(false)
  const [editBenef, setEditBenef]   = useState(null)

  // Modais de tipo
  const [tipoModal, setTipoModal] = useState(false)
  const [editTipo, setEditTipo]   = useState(null)

  // Confirm
  const [confirm, setConfirm] = useState(null)

  const openNewLanc  = () => { setEditLanc(null);  setLancModal(true) }
  const openEditLanc = (l) => { setEditLanc(l);    setLancModal(true) }
  const openNewBenef = () => { setEditBenef(null); setBenefModal(true) }
  const openEditBenef= (b) => { setEditBenef(b);   setBenefModal(true) }
  const openNewTipo  = () => { setEditTipo(null);  setTipoModal(true) }
  const openEditTipo = (t) => { setEditTipo(t);    setTipoModal(true) }

  const handleDeleteLanc = (id) => setConfirm({ label: `lançamento #${id}`, fn: async () => { await appData.deleteLanc(id); showToast('Excluído!') } })
  const handleDeleteBenef = (id) => setConfirm({ label: beneficiarioName(id), fn: async () => { await appData.deleteBenef(id); showToast('Excluído!') } })
  const handleDeleteTipo = (id) => setConfirm({ label: tipoName(id), fn: async () => { await appData.deleteTipo(id); showToast('Excluído!') } })

  const beneficiarioName = (id) => appData.beneficiarios.find((b) => b.id === id)?.nome || String(id)
  const tipoName = (id) => appData.tipos.find((t) => t.id === id)?.nome || String(id)

  const saveLanc = async (obj) => {
    try {
      await appData.saveLanc(obj, editLanc?.id)
      setLancModal(false)
      showToast(editLanc ? 'Lançamento atualizado!' : 'Lançamento criado!')
    } catch (e) { showToast('Erro: ' + e.message, 'err') }
  }

  const saveBenef = async (obj) => {
    try {
      await appData.saveBenef(obj, editBenef?.id)
      setBenefModal(false)
      showToast(editBenef ? 'Beneficiário atualizado!' : 'Beneficiário criado!')
    } catch (e) { showToast('Erro: ' + e.message, 'err') }
  }

  const saveTipo = async (obj) => {
    try {
      await appData.saveTipo(obj, editTipo?.id)
      setTipoModal(false)
      showToast(editTipo ? 'Tipo atualizado!' : 'Tipo criado!')
    } catch (e) { showToast('Erro: ' + e.message, 'err') }
  }

  const toggleTipo = async (id, val) => {
    try {
      await appData.saveTipo({ ativo: val }, id)
      showToast(val ? 'Tipo ativado!' : 'Tipo desativado!')
    } catch (e) { showToast('Erro', 'err') }
  }

  // Props de dados passados para páginas filhas
  const financData = {
    ...appData,
    onEditLanc:   openEditLanc,
    onDeleteLanc: handleDeleteLanc,
    onNewBenef:   openNewBenef,
    onEditBenef:  openEditBenef,
    onDeleteBenef:handleDeleteBenef,
    onNewTipo:    openNewTipo,
    onEditTipo:   openEditTipo,
    onDeleteTipo: handleDeleteTipo,
    onToggleTipo: toggleTipo,
  }

  return (
    <div className="layout">
      {/* FIX: único LoadingBar — sem duplicata de DOMContentLoaded */}
      <LoadingBar loading={appData.loading} />

      <Sidebar activePage={page} onNavigate={setPage} />

      <div className="main-content">
        <Topbar onNewLanc={openNewLanc} />

        {page === 'financeiro' && <FinanceiroPage data={financData} />}
        {page === 'pdv'        && <PDVPage data={appData} showToast={showToast} />}
        {page === 'pedidos'    && <PedidosPlaceholder />}
      </div>

      {/* Modais globais */}
      {lancModal  && <LancModal  lanc={editLanc}  tipos={appData.tipos} beneficiarios={appData.beneficiarios} onSave={saveLanc}  onClose={() => setLancModal(false)} />}
      {benefModal && <BenefModal benef={editBenef}                                                             onSave={saveBenef} onClose={() => setBenefModal(false)} />}
      {tipoModal  && <TipoModal  tipo={editTipo}                                                               onSave={saveTipo}  onClose={() => setTipoModal(false)} />}

      {confirm && (
        <ConfirmModal
          open
          label={confirm.label}
          onConfirm={async () => { await confirm.fn(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* FIX: único toast renderizado — sem duplicata */}
      <Toast toast={toast} />

      {/* Wallpaper input */}
      <input type="file" id="wallpaper-upload" style={{ display: 'none' }} accept="image/*" onChange={handleWallpaper} />
    </div>
  )
}

function handleWallpaper(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      let { width, height } = img
      if (width > 1920) { height *= 1920 / width; width = 1920 }
      canvas.width = width; canvas.height = height
      ctx.drawImage(img, 0, 0, width, height)
      const base64 = canvas.toDataURL('image/jpeg', 0.85)
      const bg = `url(${base64}) center/cover no-repeat fixed`
      let styleElem = document.getElementById('din-bg')
      if (!styleElem) { styleElem = document.createElement('style'); styleElem.id = 'din-bg'; document.head.appendChild(styleElem) }
      styleElem.innerHTML = `body::before{background:${bg} !important; filter: brightness(0.7);}`
      try { localStorage.setItem('cf_wallpaper', bg) } catch {}
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

// Aplica wallpaper salvo no boot
const savedWp = localStorage.getItem('cf_wallpaper')
if (savedWp) {
  let styleElem = document.getElementById('din-bg')
  if (!styleElem) { styleElem = document.createElement('style'); styleElem.id = 'din-bg'; document.head.appendChild(styleElem) }
  styleElem.innerHTML = `body::before{background:${savedWp} !important; filter: brightness(0.7);}`
}

function PedidosPlaceholder() {
  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--muted)', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 48 }}>📝</div>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Formatador de Pedidos</div>
      <div style={{ fontSize: 13 }}>Em breve nesta versão React</div>
    </div>
  )
}
