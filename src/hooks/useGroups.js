// src/hooks/useGroups.js
import { useState, useEffect } from 'react'
import { subscribeToUserGroups } from '../services/groupService'
import { useAuth } from '../context/AuthContext'

export function useGroups() {
  const { user } = useAuth()
  const [groups,  setGroups]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (!user) { setGroups([]); setLoading(false); return }

    setLoading(true)
    const unsub = subscribeToUserGroups(user.uid, data => {
      // Sort by most recently updated
      data.sort((a, b) => {
        const ta = a.updatedAt?.toMillis?.() ?? 0
        const tb = b.updatedAt?.toMillis?.() ?? 0
        return tb - ta
      })
      setGroups(data)
      setLoading(false)
    })

    return unsub
  }, [user])

  return { groups, loading, error }
}
