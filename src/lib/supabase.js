import { createClient } from '@supabase/supabase-js'

const SB_URL = import.meta.env.VITE_SUPABASE_URL || 'https://kfxfwlqwdrzvtibnyuaj.supabase.co'
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtmeGZ3bHF3ZHJ6dnRpYm55dWFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMzI0NTAsImV4cCI6MjA5NDYwODQ1MH0.T8_oXuFDLNfgmSuNMcZtrgvCzUQZVYYUxHFSxzcFjHM'

export const supabase = createClient(SB_URL, SB_KEY)

// Helpers
export const fmt = (v) =>
  'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtD = (d) => {
  if (!d) return '-'
  const p = String(d).slice(0, 10).split('-')
  return `${p[2]}/${p[1]}/${p[0].slice(2)}`
}

export const ini = (n) =>
  n.split(' ').map((w) => w[0]).slice(0, 2).join('')

export const nomeMes = (ym) => {
  const m = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
  const p = ym.split('-')
  return `${m[parseInt(p[1]) - 1]} de ${p[0]}`
}

export const today = () => new Date().toISOString().slice(0, 10)
export const currentMonth = () => new Date().toISOString().slice(0, 7)
