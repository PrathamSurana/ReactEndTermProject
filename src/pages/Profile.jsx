import { useState } from 'react'
import { updateProfile } from 'firebase/auth'
import { doc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { useGroups } from '../hooks/useGroups'
import { logout, resetPassword } from '../services/authService'
import { useNotification } from '../context/NotificationContext'
import { useNavigate } from 'react-router-dom'

const s={
  page:{maxWidth:'600px',margin:'0 auto',padding:'32px 24px'},
  card:{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'24px',marginBottom:'12px'},
  sLabel:{fontSize:'10px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.25)',margin:'0 0 16px'},
  input:{width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.12)',borderRadius:'12px',padding:'11px 14px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box'},
  row:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid rgba(255,255,255,0.05)',cursor:'pointer'},
}

export default function Profile(){
  const {user,profile}=useAuth()
  const {groups}=useGroups()
  const {toast}=useNotification()
  const navigate=useNavigate()
  const [name,setName]=useState(profile?.name||user?.displayName||'')
  const [saving,setSaving]=useState(false)
  const [editing,setEditing]=useState(false)

  async function handleSave(){
    if(!name.trim())return;setSaving(true)
    try{
      await updateProfile(auth.currentUser,{displayName:name.trim()})
      await updateDoc(doc(db,'users',user.uid),{name:name.trim()})
      toast.success('Profile updated');setEditing(false)
    }catch(err){toast.error(err.message)}
    finally{setSaving(false)}
  }
  async function handleLogout(){await logout();navigate('/login')}
  async function handleReset(){
    try{await resetPassword(user.email);toast.success('Password reset email sent!')}
    catch(err){toast.error(err.message)}
  }

  const initials=(name||'?').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)

  return(
    <div style={s.page}>
      <p style={{fontSize:'11px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:'0 0 6px'}}>Account</p>
      <h1 style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',fontWeight:400,color:'#fff',margin:'0 0 28px'}}>Profile</h1>

      {/* Avatar + name */}
      <div style={s.card}>
        <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'16px'}}>
          <div style={{width:'52px',height:'52px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'18px',color:'rgba(255,255,255,0.6)',flexShrink:0,fontFamily:'"Playfair Display",serif',fontStyle:'italic'}}>
            {initials}
          </div>
          <div style={{flex:1,minWidth:0}}>
            {editing?(
              <input style={s.input} value={name} onChange={e=>setName(e.target.value)} autoFocus
                onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.35)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.12)'}/>
            ):(
              <p style={{fontSize:'17px',fontWeight:500,color:'#fff',margin:'0 0 2px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{name}</p>
            )}
            <p style={{fontSize:'12px',color:'rgba(255,255,255,0.3)',margin:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.email}</p>
          </div>
        </div>
        <div style={{display:'flex',gap:'8px'}}>
          {editing?(
            <>
              <button onClick={handleSave} disabled={saving} style={{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'9px 20px',fontSize:'11px',fontWeight:500,letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer',flex:1,opacity:saving?0.5:1}}>
                {saving?'Saving…':'Save'}
              </button>
              <button onClick={()=>{setEditing(false);setName(profile?.name||'')}} style={{background:'transparent',color:'rgba(255,255,255,0.4)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'999px',padding:'9px 20px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer'}}>
                Cancel
              </button>
            </>
          ):(
            <button onClick={()=>setEditing(true)} style={{background:'transparent',color:'rgba(255,255,255,0.5)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'999px',padding:'9px 20px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer'}}>
              Edit name
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',marginBottom:'12px'}}>
        {[{label:'Groups joined',value:groups.length},{label:'Total members',value:groups.reduce((s,g)=>s+(g.members?.length??0),0)}].map(({label,value})=>(
          <div key={label} style={{...s.card,textAlign:'center',padding:'20px',marginBottom:0}}>
            <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',fontWeight:400,color:'#fff',margin:'0 0 4px'}}>{value}</p>
            <p style={{fontSize:'10px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.25)',margin:0}}>{label}</p>
          </div>
        ))}
      </div>

      {/* Account actions */}
      <div style={s.card}>
        <p style={s.sLabel}>Account settings</p>
        <div style={{...s.row}} onClick={handleReset}>
          <span style={{fontSize:'13px',color:'rgba(255,255,255,0.6)'}}>Reset password</span>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
        </div>
        <div style={{...s.row,borderBottom:'none'}} onClick={handleLogout}>
          <span style={{fontSize:'13px',color:'rgba(220,100,100,0.7)'}}>Sign out</span>
        </div>
      </div>
    </div>
  )
}
