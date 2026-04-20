import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, loginWithGoogle } from '../services/authService'
import { useNotification } from '../context/NotificationContext'

const S = {
  page: {minHeight:'100vh',background:'#0a0a0a',display:'flex',alignItems:'center',justifyContent:'center',padding:'24px'},
  wrap: {width:'100%',maxWidth:'400px'},
  logo: {textAlign:'center',marginBottom:'48px'},
  logoIcon: {width:'48px',height:'48px',borderRadius:'50%',background:'#fff',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'},
  title: {fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',fontWeight:400,color:'#fff',margin:'0 0 4px'},
  sub: {fontSize:'11px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:0},
  card: {background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'20px',padding:'32px'},
  err: {background:'rgba(255,80,80,0.1)',border:'1px solid rgba(255,80,80,0.2)',borderRadius:'10px',padding:'12px 16px',fontSize:'13px',color:'#ff8080',marginBottom:'20px'},
  googleBtn: {width:'100%',background:'transparent',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'999px',padding:'12px',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',color:'#fff',fontSize:'11px',letterSpacing:'0.18em',textTransform:'uppercase',cursor:'pointer',marginBottom:'24px',transition:'border-color 0.2s'},
  divider: {display:'flex',alignItems:'center',gap:'12px',marginBottom:'24px'},
  divLine: {flex:1,height:'1px',background:'rgba(255,255,255,0.08)'},
  divText: {fontSize:'11px',color:'rgba(255,255,255,0.2)',letterSpacing:'0.1em'},
  field: {marginBottom:'16px'},
  label: {display:'block',fontSize:'10px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.35)',marginBottom:'8px'},
  input: {width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'12px',padding:'12px 16px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box',transition:'border-color 0.2s'},
  btn: {width:'100%',background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'14px',fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',cursor:'pointer',marginTop:'8px',transition:'background 0.2s'},
  footer: {textAlign:'center',marginTop:'20px',fontSize:'13px',color:'rgba(255,255,255,0.3)'},
  link: {color:'rgba(255,255,255,0.7)',textDecoration:'none'},
}

export default function Login() {
  const navigate = useNavigate()
  const { toast } = useNotification()
  const [form, setForm] = useState({email:'',password:''})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(k,v){setForm(p=>({...p,[k]:v}));setError('')}

  async function handleSubmit(e){
    e.preventDefault(); setLoading(true)
    try { await login(form.email,form.password); navigate('/dashboard') }
    catch(err){ setError(friendlyError(err.code)) }
    finally { setLoading(false) }
  }
  async function handleGoogle(){
    setLoading(true)
    try { await loginWithGoogle(); navigate('/dashboard') }
    catch(err){ setError(friendlyError(err.code)) }
    finally { setLoading(false) }
  }

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <div style={S.logo}>
          <div style={S.logoIcon}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
            </svg>
          </div>
          <h1 style={S.title}>SplitRight</h1>
          <p style={S.sub}>Split bills, not friendships</p>
        </div>

        <div style={S.card}>
          {error && <div style={S.err}>{error}</div>}

          <button onClick={handleGoogle} disabled={loading} style={S.googleBtn}
            onMouseOver={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.4)'}
            onMouseOut={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.15)'}>
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div style={S.divider}>
            <div style={S.divLine}/><span style={S.divText}>or</span><div style={S.divLine}/>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={S.field}>
              <label style={S.label}>Email</label>
              <input style={S.input} type="email" placeholder="you@example.com" value={form.email}
                onChange={e=>set('email',e.target.value)} required
                onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.4)'}
                onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
            </div>
            <div style={S.field}>
              <label style={S.label}>Password</label>
              <input style={S.input} type="password" placeholder="••••••••" value={form.password}
                onChange={e=>set('password',e.target.value)} required
                onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.4)'}
                onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
            </div>
            <button type="submit" disabled={loading} style={{...S.btn,opacity:loading?0.5:1}}
              onMouseOver={e=>e.currentTarget.style.background='#e8e8e8'}
              onMouseOut={e=>e.currentTarget.style.background='#fff'}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p style={S.footer}>
          No account?{' '}
          <Link to="/signup" style={S.link}>Sign up</Link>
        </p>
      </div>
    </div>
  )
}

function friendlyError(code){
  const m={'auth/user-not-found':'No account found.','auth/wrong-password':'Incorrect password.','auth/invalid-email':'Invalid email.','auth/too-many-requests':'Too many attempts.','auth/invalid-credential':'Invalid email or password.'}
  return m[code]||'Something went wrong.'
}
