import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { subscribeToGroup } from '../services/groupService'
import { useExpenses } from '../hooks/useExpenses'
import { useBalances } from '../hooks/useBalances'
import { recordSettlement, subscribeToSettlements } from '../services/balanceService'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { formatAmount } from '../utils/splitAlgorithm'
import LoadingSpinner from '../components/LoadingSpinner'

const s={
  page:{maxWidth:'640px',margin:'0 auto',padding:'32px 24px'},
  back:{display:'inline-flex',alignItems:'center',gap:'6px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',textDecoration:'none',marginBottom:'28px'},
  card:{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'24px',marginBottom:'12px'},
  sLabel:{fontSize:'10px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.25)',margin:'0 0 16px'},
  row:{display:'flex',alignItems:'center',gap:'12px',padding:'12px 0',borderBottom:'1px solid rgba(255,255,255,0.05)'},
  payBtn:{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'8px 16px',fontSize:'10px',fontWeight:500,letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer',flexShrink:0},
}

export default function SettleUp(){
  const {groupId}=useParams()
  const {user}=useAuth()
  const {toast}=useNotification()
  const [group,setGroup]=useState(null)
  const [settlements,setSettlements]=useState([])
  const [paying,setPaying]=useState(null)
  const {expenses}=useExpenses(groupId)
  const {transactions}=useBalances(expenses,group?.members??[])

  useEffect(()=>{const u=subscribeToGroup(groupId,setGroup);return u},[groupId])
  useEffect(()=>{const u=subscribeToSettlements(groupId,setSettlements);return u},[groupId])

  async function handleSettle(t){
    setPaying(t)
    try{
      await recordSettlement({groupId,fromUid:t.from,fromName:t.fromName,toUid:t.to,toName:t.toName,amount:t.amount})
      toast.success(`Payment of ${formatAmount(t.amount,group?.currency)} recorded!`)
    }catch(err){toast.error(err.message)}
    finally{setPaying(null)}
  }

  if(!group)return<LoadingSpinner fullscreen/>
  const currency=group.currency??'₹'
  const myTx=transactions.filter(t=>t.from===user?.uid||t.to===user?.uid)
  const otherTx=transactions.filter(t=>t.from!==user?.uid&&t.to!==user?.uid)

  return(
    <div style={s.page}>
      <Link to={`/groups/${groupId}`} style={s.back}>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        {group.name}
      </Link>

      <p style={{fontSize:'11px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:'0 0 6px'}}>Settle up</p>
      <h1 style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',fontWeight:400,color:'#fff',margin:'0 0 28px'}}>Clear the slate</h1>

      {transactions.length===0?(
        <div style={{...s.card,textAlign:'center',padding:'48px'}}>
          <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'32px',color:'rgba(255,255,255,0.15)',margin:'0 0 8px'}}>All clear</p>
          <p style={{fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.2)',margin:0}}>No outstanding balances</p>
        </div>
      ):(
        <>
          {myTx.length>0&&(
            <div style={s.card}>
              <p style={s.sLabel}>Your payments</p>
              {myTx.map((t,i)=>{
                const iOwe=t.from===user?.uid
                return(
                  <div key={i} style={{...s.row,borderBottom:i<myTx.length-1?'1px solid rgba(255,255,255,0.05)':'none'}}>
                    <div style={{width:'32px',height:'32px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'12px',color:'rgba(255,255,255,0.4)',flexShrink:0}}>{iOwe?t.toName[0]:t.fromName[0]}</div>
                    <div style={{flex:1}}>
                      <p style={{fontSize:'13px',color:'rgba(255,255,255,0.7)',margin:'0 0 2px'}}>
                        {iOwe?<><span style={{color:'#fff',fontWeight:500}}>You</span> owe <span style={{color:'#fff',fontWeight:500}}>{t.toName}</span></>
                        :<><span style={{color:'#fff',fontWeight:500}}>{t.fromName}</span> owes <span style={{color:'#fff',fontWeight:500}}>you</ span></>}
                      </p>
                      <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'18px',color:'#fff',margin:0}}>{formatAmount(t.amount,currency)}</p>
                    </div>
                    {iOwe&&<button onClick={()=>handleSettle(t)} disabled={paying===t} style={s.payBtn}>{paying===t?'…':'Mark paid'}</button>}
                  </div>
                )
              })}
            </div>
          )}
          {otherTx.length>0&&(
            <div style={s.card}>
              <p style={s.sLabel}>Other payments</p>
              {otherTx.map((t,i)=>(
                <div key={i} style={{...s.row,borderBottom:i<otherTx.length-1?'1px solid rgba(255,255,255,0.05)':'none'}}>
                  <p style={{flex:1,fontSize:'13px',color:'rgba(255,255,255,0.5)',margin:0}}>
                    <span style={{color:'rgba(255,255,255,0.8)'}}>{t.fromName}</span> → <span style={{color:'rgba(255,255,255,0.8)'}}>{t.toName}</span>
                  </p>
                  <span style={{fontSize:'13px',fontWeight:500,color:'rgba(255,255,255,0.6)'}}>{formatAmount(t.amount,currency)}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {settlements.length>0&&(
        <div style={{marginTop:'24px'}}>
          <p style={{...s.sLabel,marginBottom:'12px'}}>History</p>
          <div style={s.card}>
            {settlements.map((settlement,i)=>(
              <div key={settlement.id} style={{...s.row,borderBottom:i<settlements.length-1?'1px solid rgba(255,255,255,0.05)':'none'}}>
                <div style={{width:'20px',height:'20px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',color:'rgba(255,255,255,0.4)',flexShrink:0}}>✓</div>
                <p style={{flex:1,fontSize:'13px',color:'rgba(255,255,255,0.4)',margin:0}}>
                  <span style={{color:'rgba(255,255,255,0.7)'}}>{settlement.fromName}</span> paid <span style={{color:'rgba(255,255,255,0.7)'}}>{settlement.toName}</span>
                </p>
                <span style={{fontSize:'12px',color:'rgba(255,255,255,0.5)'}}>{formatAmount(settlement.amount,currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
