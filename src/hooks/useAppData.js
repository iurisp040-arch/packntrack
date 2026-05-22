import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useAppData() {
  const [lancamentos, setLancamentos] = useState([])
  const [beneficiarios, setBeneficiarios] = useState([])
  const [tipos, setTipos] = useState([])
  // FIX: Produtos PDV agora vêm do Supabase (tabela cf_produtos)
  const [produtos, setProdutos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [l, b, t, p] = await Promise.all([
        supabase.from('cf_lancamentos').select('*').order('id', { ascending: true }),
        supabase.from('cf_beneficiarios').select('*').order('id', { ascending: true }),
        supabase.from('cf_tipos').select('*').order('id', { ascending: true }),
        supabase.from('cf_produtos').select('*').order('nome', { ascending: true }),
      ])
      if (l.error) throw l.error
      if (b.error) throw b.error
      if (t.error) throw t.error
      // cf_produtos pode ainda não existir — não bloqueia
      setLancamentos(l.data || [])
      setBeneficiarios(b.data || [])
      setTipos(t.data || [])
      setProdutos(p.data || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // CRUD lancamentos
  const saveLanc = async (obj, id = null) => {
    if (id) {
      const { data, error } = await supabase.from('cf_lancamentos').update(obj).eq('id', id).select()
      if (error) throw error
      setLancamentos((prev) => prev.map((x) => (x.id === id ? data[0] : x)))
    } else {
      const { data, error } = await supabase.from('cf_lancamentos').insert(obj).select()
      if (error) throw error
      setLancamentos((prev) => [data[0], ...prev])
    }
  }

  const deleteLanc = async (id) => {
    const { error } = await supabase.from('cf_lancamentos').delete().eq('id', id)
    if (error) throw error
    setLancamentos((prev) => prev.filter((x) => x.id !== id))
  }

  // CRUD beneficiarios
  const saveBenef = async (obj, id = null) => {
    if (id) {
      const { data, error } = await supabase.from('cf_beneficiarios').update(obj).eq('id', id).select()
      if (error) throw error
      setBeneficiarios((prev) => prev.map((x) => (x.id === id ? data[0] : x)))
    } else {
      const { data, error } = await supabase.from('cf_beneficiarios').insert(obj).select()
      if (error) throw error
      setBeneficiarios((prev) => [...prev, data[0]])
    }
  }

  const deleteBenef = async (id) => {
    const { error } = await supabase.from('cf_beneficiarios').delete().eq('id', id)
    if (error) throw error
    setBeneficiarios((prev) => prev.filter((x) => x.id !== id))
  }

  // CRUD tipos
  const saveTipo = async (obj, id = null) => {
    if (id) {
      const { data, error } = await supabase.from('cf_tipos').update(obj).eq('id', id).select()
      if (error) throw error
      setTipos((prev) => prev.map((x) => (x.id === id ? data[0] : x)))
    } else {
      const { data, error } = await supabase.from('cf_tipos').insert(obj).select()
      if (error) throw error
      setTipos((prev) => [...prev, data[0]])
    }
  }

  const deleteTipo = async (id) => {
    const { error } = await supabase.from('cf_tipos').delete().eq('id', id)
    if (error) throw error
    setTipos((prev) => prev.filter((x) => x.id !== id))
  }

  // CRUD produtos (novo — PDV do Supabase)
  const saveProduto = async (obj, id = null) => {
    if (id) {
      const { data, error } = await supabase.from('cf_produtos').update(obj).eq('id', id).select()
      if (error) throw error
      setProdutos((prev) => prev.map((x) => (x.id === id ? data[0] : x)))
    } else {
      const { data, error } = await supabase.from('cf_produtos').insert(obj).select()
      if (error) throw error
      setProdutos((prev) => [...prev, data[0]])
    }
  }

  const deleteProduto = async (id) => {
    const { error } = await supabase.from('cf_produtos').delete().eq('id', id)
    if (error) throw error
    setProdutos((prev) => prev.filter((x) => x.id !== id))
  }

  return {
    lancamentos, beneficiarios, tipos, produtos,
    loading, error, loadAll,
    saveLanc, deleteLanc,
    saveBenef, deleteBenef,
    saveTipo, deleteTipo,
    saveProduto, deleteProduto,
  }
}
