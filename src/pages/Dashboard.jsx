import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useGroups } from '../hooks/useGroups'
import { createGroup } from '../services/groupService'
import { useNotification } from '../context/NotificationContext'
import GroupCard from '../components/GroupCard'
import LoadingSpinner from '../components/LoadingSpinner'

const S={
  modal:{position:'fixed',inset:0,zIndex:50,display:'flex',alignItems:'flex-end',justifyContent:'center',background:'rgba(0,0,0,0.7)',padding:'16px'},
  modalSm:{alignItems:'center'},
  box:{background:'#141414',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'20px',width:'100%',maxWidth:'400px',padding:'28px'},
  mHead:{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'24px'},
  mTitle:{fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.6)',margin:0},
  field:{marginBottom:'16px'},
  label:{display:'block',fontSize:'10px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.35)',marginBottom:'8px'},
  input:{width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'12px',padding:'11px 14px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box'},
  select:{width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'12px',padding:'11px 14px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box'},
  btn:{width:'100%',background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'13px',fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',cursor:'pointer',marginTop:'4px'},
}

function CreateModal({onClose}){
  const {user,profile}=useAuth()
  const {toast}=useNotification()
  const [form,setForm]=useState({name:'',description:'',currency:'₹'})
  const [loading,setLoading]=useState(false)
  function set(k,v){setForm(p=>({...p,[k]:v}))}
  async function handleSubmit(e){
    e.preventDefault();if(!form.name.trim())return;setLoading(true)
    try{
      await createGroup({name:form.name.trim(),description:form.description.trim(),currency:form.currency,createdBy:user.uid,creatorName:profile?.name||user.displayName||'You'})
      toast.success('Group created!');onClose()
    }catch(err){toast.error(err.message)}
    finally{setLoading(false)}
  }
  return(
    <div style={S.modal} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
      <div style={S.box}>
        <div style={S.mHead}>
          <p style={S.mTitle}>New group</p>
          <button onClick={onClose} style={{background:'none',border:'none',color:'rgba(255,255,255,0.3)',cursor:'pointer',fontSize:'20px',lineHeight:1,padding:0}}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={S.field}><label style={S.label}>Group name</label>
            <input style={S.input} placeholder="e.g. Goa Trip 2025" value={form.name} onChange={e=>set('name',e.target.value)} required autoFocus
              onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.35)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
          </div>
          <div style={S.field}><label style={S.label}>Description</label>
            <input style={S.input} placeholder="Optional" value={form.description} onChange={e=>set('description',e.target.value)}
              onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.35)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
          </div>
          <div style={S.field}><label style={S.label}>Currency</label>
            <select style={S.select} value={form.currency} onChange={e=>set('currency',e.target.value)}>
              {['₹','$','€','£','¥'].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} style={{...S.btn,opacity:loading?0.5:1}}>{loading?'Creating…':'Create group'}</button>
        </form>
      </div>
    </div>
  )
}

export default function Dashboard(){
  const {profile,user}=useAuth()
  const {groups,loading}=useGroups()
  const [showCreate,setShowCreate]=useState(false)
  const name=profile?.name||user?.displayName||'there'
  const firstName=name.split(' ')[0]

  return(
    <div style={{maxWidth:'900px',margin:'0 auto',padding:'40px 24px'}}>
      <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',marginBottom:'40px'}}>
        <div>
          <p style={{fontSize:'11px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:'0 0 6px'}}>Welcome back</p>
          <h1 style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'32px',fontWeight:400,color:'#fff',margin:0}}>
            {firstName}
          </h1>
        </div>
        <button onClick={()=>setShowCreate(true)} style={{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'11px 20px',fontSize:'11px',fontWeight:500,letterSpacing:'0.18em',textTransform:'uppercase',cursor:'pointer',display:'flex',alignItems:'center',gap:'6px'}}>
          <span style={{fontSize:'16px',lineHeight:1,marginTop:'-1px'}}>+</span> New group
        </button>
      </div>

      {loading ? <LoadingSpinner/> : groups.length===0 ? (
        <div style={{textAlign:'center',padding:'80px 0'}}>
          <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'48px',fontWeight:400,color:'rgba(255,255,255,0.06)',margin:'0 0 20px',lineHeight:1}}>No groups yet</p>
          <p style={{fontSize:'13px',color:'rgba(255,255,255,0.25)',marginBottom:'32px',letterSpacing:'0.05em'}}>Create a group and start splitting expenses</p>
          <button onClick={()=>setShowCreate(true)} style={{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'13px 28px',fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',cursor:'pointer'}}>
            Create first group
          </button>
        </div>
      ) : (
        <>
          <p style={{fontSize:'10px',letterSpacing:'0.18em',textTransform:'uppercase',color:'rgba(255,255,255,0.2)',marginBottom:'16px'}}>{groups.length} group{groups.length!==1?'s':''}</p>
          <div style={{display:'grid',gap:'12px',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))'}}>
            {groups.map(g=><GroupCard key={g.id} group={g}/>)}
          </div>
        </>
      )}

      {showCreate&&<CreateModal onClose={()=>setShowCreate(false)}/>}
    </div>
  )
}
