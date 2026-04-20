import { createContext, useContext, useState, useCallback } from 'react'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  const toast = {
    success: msg => addToast(msg, 'success'),
    error:   msg => addToast(msg, 'error'),
    info:    msg => addToast(msg, 'info'),
  }

  return (
    <NotificationContext.Provider value={{ toast }}>
      {children}
      <div style={{position:'fixed',bottom:'24px',right:'24px',zIndex:9999,display:'flex',flexDirection:'column',gap:'8px'}}>
        {toasts.map(t => (
          <div key={t.id} style={{
            padding:'12px 20px',borderRadius:'999px',fontSize:'12px',fontWeight:500,
            letterSpacing:'0.1em',color:'#fff',
            background: t.type==='success'?'rgba(255,255,255,0.12)':t.type==='error'?'rgba(220,60,60,0.3)':'rgba(255,255,255,0.1)',
            border: t.type==='error'?'1px solid rgba(220,60,60,0.3)':'1px solid rgba(255,255,255,0.15)',
            backdropFilter:'blur(12px)',
          }}>
            {t.message}
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotification must be inside NotificationProvider')
  return ctx
}
