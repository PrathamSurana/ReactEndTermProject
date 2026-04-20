import { useState } from 'react'
import { deleteExpense } from '../services/expenseService'
import { useNotification } from '../context/NotificationContext'
import { formatAmount } from '../utils/splitAlgorithm'
import { useAuth } from '../context/AuthContext'

const ICONS={'Food & Drinks':'◈','Transport':'◎','Accommodation':'⌂','Entertainment':'◆','Groceries':'◉','Utilities':'◌','Shopping':'◇','General':'○'}

export default function ExpenseItem({expense,groupId,currency='₹',onEdit}){
  const {user}=useAuth()
  const {toast}=useNotification()
  const [deleting,setDeleting]=useState(false)
  const {id,description,amount,paidByName,paidBy,category,date,splits=[],settled}=expense
  const icon=ICONS[category]||'○'
  const myShare=splits.find(s=>s.uid===user?.uid)?.amount??0
  const iPaid=paidBy===user?.uid

  async function handleDelete(){
    if(!confirm('Delete this expense?'))return
    setDeleting(true)
    try{await deleteExpense(groupId,id);toast.success('Deleted')}
    catch(e){toast.error(e.message);setDeleting(false)}
  }

  return(
    <div style={{display:'flex',alignItems:'center',gap:'12px',padding:'14px 0',borderBottom:'1px solid rgba(255,255,255,0.05)',opacity:settled?0.4:1}}>
      <div style={{width:'32px',height:'32px',borderRadius:'8px',border:'1px solid rgba(255,255,255,0.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',color:'rgba(255,255,255,0.3)',flexShrink:0}}>{icon}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:'8px'}}>
          <p style={{fontWeight:500,color:'#fff',margin:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:'14px'}}>{description}</p>
          <p style={{fontWeight:500,color:'#fff',margin:0,whiteSpace:'nowrap',fontSize:'14px'}}>{formatAmount(amount,currency)}</p>
        </div>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'3px'}}>
          <p style={{fontSize:'11px',color:'rgba(255,255,255,0.25)',margin:0}}>{iPaid?'You paid':`${paidByName} paid`}{date&&` · ${date}`}</p>
          {myShare>0&&(
            <span style={{fontSize:'10px',letterSpacing:'0.08em',padding:'2px 8px',borderRadius:'999px',border:'1px solid',borderColor:iPaid?'rgba(255,255,255,0.15)':'rgba(255,80,80,0.25)',color:iPaid?'rgba(255,255,255,0.5)':'rgba(255,120,120,0.8)'}}>
              {iPaid?`+${formatAmount(amount-myShare,currency)}`:`-${formatAmount(myShare,currency)}`}
            </span>
          )}
        </div>
      </div>
      {!settled&&(
        <div style={{display:'flex',gap:'4px',flexShrink:0}}>
          {onEdit&&<button onClick={()=>onEdit(expense)} style={{width:'28px',height:'28px',borderRadius:'6px',background:'none',border:'1px solid rgba(255,255,255,0.08)',color:'rgba(255,255,255,0.3)',cursor:'pointer',fontSize:'12px',display:'flex',alignItems:'center',justifyContent:'center'}} onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.25)';e.currentTarget.style.color='#fff'}} onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='rgba(255,255,255,0.3)'}}>✎</button>}
          <button onClick={handleDelete} disabled={deleting} style={{width:'28px',height:'28px',borderRadius:'6px',background:'none',border:'1px solid rgba(255,255,255,0.08)',color:'rgba(255,255,255,0.3)',cursor:'pointer',fontSize:'12px',display:'flex',alignItems:'center',justifyContent:'center'}} onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(220,60,60,0.3)';e.currentTarget.style.color='rgba(220,100,100,0.8)'}} onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='rgba(255,255,255,0.3)'}}>×</button>
        </div>
      )}
    </div>
  )
}
