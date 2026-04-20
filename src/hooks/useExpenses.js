// src/hooks/useExpenses.js
import { useState, useEffect } from 'react'
import { subscribeToExpenses } from '../services/expenseService'

export function useExpenses(groupId) {
  const [expenses, setExpenses] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    if (!groupId) return
    setLoading(true)
    const unsub = subscribeToExpenses(groupId, data => {
      setExpenses(data)
      setLoading(false)
    })
    return unsub
  }, [groupId])

  return { expenses, loading }
}
