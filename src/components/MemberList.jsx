import { useState } from 'react'
import { addMemberByEmail, removeMember } from '../services/groupService'
import { useNotification } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'
import { formatAmount } from '../utils/splitAlgorithm'

const s={
  card:{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'24px'},
  head:{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'20px'},
  sectionLabel:{fontSize:'10px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:0},
  addBtn:{fontSize:'11px',letterSpacing:'0.12em',textTransform:'uppercase',color:'rgba(255,255,255,0.5)',background:'none',border:'none',cursor:'pointer'},
  form:{display:'flex',gap:'8px',marginBottom:'16px'},
  input:{flex:1,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'999px',padding:'9px 16px',fontSize:'13px',color:'#fff',outline:'none'},
  submitBtn:{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'9px 16px',fontSize:'11px',letterSpacing:'0.12em',textTransform:'uppercase',cursor:'pointer'},
  row:{display:'flex',alignItems:'center',gap:'10px',padding:'10px 0',borderBottom:'1px solid rgba(255,255,255,0.05)'},
  avatar:{width:'28px',height:'28px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'11px',color:'rgba(255,255,255,0.5)',flexShrink:0},
}

export default function MemberList({group,balances={},isAdmin}){
  const {user}=useAuth()
  const {toast}=useNotification()
  const [email,setEmail]=useState('')
  const [adding,setAdding]=useState(false)
  const [loading,setLoading]=useState(false)
  const {members=[],id:groupId,currency='₹'}=group

  async function handleAdd(e){
    e.preventDefault();if(!email.trim())return;setLoading(true)
    try{await addMemberByEmail(groupId,email.trim().toLowerCase());toast.success('Member added!');setEmail('');setAdding(false)}
    catch(err){toast.error(err.message)}
    finally{setLoading(false)}
  }
  async function handleRemove(member){
    if(!confirm(`Remove ${member.name}?`))return
    try{await removeMember(groupId,member);toast.success('Removed')}
    catch(err){toast.error(err.message)}
  }

  return(
    <div style={s.card}>
      <div style={s.head}>
        <p style={s.sectionLabel}>Members ({members.length})</p>
        {isAdmin&&<button onClick={()=>setAdding(v=>!v)} style={s.addBtn}>{adding?'Cancel':'+ Add'}</button>}
      </div>
      {adding&&(
        <form onSubmit={handleAdd} style={s.form}>
          <input type="email" style={s.input} placeholder="friend@email.com" value={email} onChange={e=>setEmail(e.target.value)} autoFocus
            onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.3)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
          <button type="submit" disabled={loading} style={s.submitBtn}>{loading?'…':'Add'}</button>
        </form>
      )}
      <div>
        {members.map((member,i)=>{
          const balance=balances[member.uid]??0
          const isMe=member.uid===user?.uid
          return(
            <div key={member.uid} style={{...s.row,borderBottom:i<members.length-1?'1px solid rgba(255,255,255,0.05)':'none'}}>
              <div style={s.avatar}>{(member.name||'?')[0].toUpperCase()}</div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:'13px',fontWeight:500,color:'#fff',margin:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                  {member.name} {isMe&&<span style={{color:'rgba(255,255,255,0.25)',fontWeight:400}}>(you)</span>}
                </p>
                {member.role==='admin'&&<span style={{fontSize:'9px',letterSpacing:'0.12em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'999px',padding:'1px 6px'}}>admin</span>}
              </div>
              <div style={{textAlign:'right'}}>
                {balance>0.01?<p style={{fontSize:'12px',fontWeight:500,color:'rgba(255,255,255,0.8)',margin:0}}>+{formatAmount(balance,currency)}</p>
                :balance<-0.01?<p style={{fontSize:'12px',fontWeight:500,color:'rgba(220,100,100,0.8)',margin:0}}>-{formatAmount(-balance,currency)}</p>
                :<p style={{fontSize:'11px',color:'rgba(255,255,255,0.2)',margin:0,letterSpacing:'0.05em'}}>settled</p>}
              </div>
              {isAdmin&&!isMe&&(
                <button onClick={()=>handleRemove(member)} style={{background:'none',border:'none',color:'rgba(255,255,255,0.15)',cursor:'pointer',fontSize:'16px',lineHeight:1,padding:'0 0 0 8px'}} onMouseOver={e=>e.currentTarget.style.color='rgba(220,100,100,0.8)'} onMouseOut={e=>e.currentTarget.style.color='rgba(255,255,255,0.15)'}>×</button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
