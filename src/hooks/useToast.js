import { useState, useCallback } from 'react'

// FIX: toast() estava declarada duas vezes no HTML original.
// Aqui é um hook único importado onde precisar.
export function useToast() {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  return { toast, showToast }
}
