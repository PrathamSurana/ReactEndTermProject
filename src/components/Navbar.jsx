import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logout } from '../services/authService'
import { useNotification } from '../context/NotificationContext'

export default function Navbar() {
  const { user, profile } = useAuth()
  const { toast } = useNotification()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleLogout() {
    try { await logout(); navigate('/login') }
    catch { toast.error('Failed to log out') }
  }

  if (!user) return null

  const initials = (profile?.name || user.displayName || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <header style={{background:'rgba(0,0,0,0.85)',backdropFilter:'blur(12px)',borderBottom:'1px solid rgba(255,255,255,0.06)',position:'sticky',top:0,zIndex:40}}>
      <div style={{maxWidth:'1000px',margin:'0 auto',padding:'0 24px',height:'56px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <Link to="/dashboard" style={{display:'flex',alignItems:'center',gap:'10px',textDecoration:'none'}}>
          <div style={{width:'28px',height:'28px',borderRadius:'50%',background:'#fff',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
            </svg>
          </div>
          <span style={{fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'#fff'}}>SplitRight</span>
        </Link>

        <nav style={{display:'flex',alignItems:'center',gap:'32px'}}>
          {[{to:'/dashboard',label:'Groups'},{to:'/profile',label:'Profile'}].map(({to,label})=>(
            <Link key={to} to={to} style={{fontSize:'11px',letterSpacing:'0.18em',textTransform:'uppercase',textDecoration:'none',color:location.pathname.startsWith(to)?'#fff':'rgba(255,255,255,0.35)',transition:'color 0.2s'}}>
              {label}
            </Link>
          ))}
          <button onClick={handleLogout} style={{fontSize:'11px',letterSpacing:'0.18em',textTransform:'uppercase',background:'none',border:'none',color:'rgba(255,255,255,0.25)',cursor:'pointer',padding:0}}>
            Exit
          </button>
        </nav>

        <Link to="/profile" style={{width:'28px',height:'28px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',color:'rgba(255,255,255,0.5)',textDecoration:'none',letterSpacing:'0.05em'}}>
          {initials}
        </Link>
      </div>
    </header>
  )
}
