import { useState, useEffect, lazy, Suspense } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { subscribeToGroup, deleteGroup } from '../services/groupService'
import { useExpenses } from '../hooks/useExpenses'
import { useBalances } from '../hooks/useBalances'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import ExpenseItem from '../components/ExpenseItem'
import MemberList from '../components/MemberList'
import LoadingSpinner from '../components/LoadingSpinner'

const SplitForm    = lazy(()=>import('../components/SplitForm'))
const BalanceChart = lazy(()=>import('../components/BalanceChart'))

const TABS=['Expenses','Balances','Members']

const s={
  page:{maxWidth:'900px',margin:'0 auto',padding:'32px 24px'},
  back:{display:'inline-flex',alignItems:'center',gap:'6px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',textDecoration:'none',marginBottom:'28px'},
  card:{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'24px'},
  statCard:{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'14px',padding:'16px',textAlign:'center'},
  tab:{padding:'10px 0',fontSize:'11px',letterSpacing:'0.18em',textTransform:'uppercase',background:'none',border:'none',cursor:'pointer',marginRight:'24px'},
  emptyWrap:{textAlign:'center',padding:'60px 0'},
}

export default function GroupDetail(){
  const {groupId}=useParams()
  const {user}=useAuth()
  const {toast}=useNotification()
  const navigate=useNavigate()
  const [group,setGroup]=useState(null)
  const [loading,setLoading]=useState(true)
  const [activeTab,setActiveTab]=useState('Expenses')
  const [showAdd,setShowAdd]=useState(false)
  const [editing,setEditing]=useState(null)

  const {expenses,loading:expLoading}=useExpenses(groupId)
  const {balances,transactions}=useBalances(expenses,group?.members??[])

  useEffect(()=>{
    const unsub=subscribeToGroup(groupId,data=>{setGroup(data);setLoading(false)})
    return unsub
  },[groupId])

  const isAdmin=group?.members?.find(m=>m.uid===user?.uid)?.role==='admin'
  const currency=group?.currency??'₹'

  async function handleDelete(){
    if(!confirm('Delete this group?'))return
    try{await deleteGroup(groupId);toast.success('Group deleted');navigate('/dashboard')}
    catch(err){toast.error(err.message)}
  }

  if(loading)return<LoadingSpinner fullscreen/>
  if(!group)return<div style={{textAlign:'center',padding:'80px 24px'}}><p style={{color:'rgba(255,255,255,0.3)'}}>Group not found</p><Link to="/dashboard" style={{color:'#fff',fontSize:'12px'}}>Back</Link></div>

  return(
    <div style={s.page}>
      <Link to="/dashboard" style={s.back}>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
        All groups
      </Link>

      {/* Header */}
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'16px',marginBottom:'24px'}}>
        <div>
          <h1 style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',fontWeight:400,color:'#fff',margin:'0 0 4px'}}>{group.name}</h1>
          {group.description&&<p style={{fontSize:'13px',color:'rgba(255,255,255,0.3)',margin:0}}>{group.description}</p>}
        </div>
        <div style={{display:'flex',gap:'8px',flexShrink:0}}>
          <button onClick={()=>setShowAdd(true)} style={{background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'10px 18px',fontSize:'11px',fontWeight:500,letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer'}}>
            + Add
          </button>
          <Link to={`/groups/${groupId}/settle`} style={{background:'transparent',color:'#fff',border:'1px solid rgba(255,255,255,0.2)',borderRadius:'999px',padding:'10px 18px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',textDecoration:'none',display:'inline-flex',alignItems:'center'}}>
            Settle
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'10px',marginBottom:'28px'}}>
        {[
          {label:'Total spent',value:`${currency}${(group.totalExpenses||0).toLocaleString('en-IN')}`},
          {label:'Expenses',value:expenses.length},
          {label:'Members',value:group.members?.length??0},
        ].map(({label,value})=>(
          <div key={label} style={s.statCard}>
            <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'22px',fontWeight:400,color:'#fff',margin:'0 0 4px'}}>{value}</p>
            <p style={{fontSize:'10px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.25)',margin:0}}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{borderBottom:'1px solid rgba(255,255,255,0.08)',marginBottom:'20px'}}>
        {TABS.map(tab=>(
          <button key={tab} onClick={()=>setActiveTab(tab)} style={{...s.tab,color:activeTab===tab?'#fff':'rgba(255,255,255,0.3)',borderBottom:activeTab===tab?'1px solid #fff':'1px solid transparent',marginBottom:'-1px'}}>
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab==='Expenses'&&(
        <div style={s.card}>
          {expLoading?<LoadingSpinner/>:expenses.length===0?(
            <div style={s.emptyWrap}>
              <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'36px',color:'rgba(255,255,255,0.06)',marginBottom:'12px'}}>No expenses</p>
              <p style={{fontSize:'12px',color:'rgba(255,255,255,0.2)',letterSpacing:'0.05em'}}>Add the first expense to get started</p>
            </div>
          ):(
            <div>{expenses.map(exp=><ExpenseItem key={exp.id} expense={exp} groupId={groupId} currency={currency} onEdit={e=>{setEditing(e);setShowAdd(true)}}/>)}</div>
          )}
        </div>
      )}

      {activeTab==='Balances'&&(
        <Suspense fallback={<LoadingSpinner/>}>
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            <BalanceChart members={group.members} balances={balances} currency={currency}/>
            {transactions.length>0&&(
              <div style={s.card}>
                <p style={{fontSize:'10px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',marginBottom:'16px'}}>Minimum payments</p>
                {transactions.map((t,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center',gap:'12px',padding:'10px 0',borderBottom:i<transactions.length-1?'1px solid rgba(255,255,255,0.06)':'none'}}>
                    <div style={{width:'28px',height:'28px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'11px',color:'rgba(255,255,255,0.4)'}}>{t.fromName[0]}</div>
                    <p style={{flex:1,fontSize:'13px',color:'rgba(255,255,255,0.7)',margin:0}}>
                      <span style={{color:'#fff',fontWeight:500}}>{t.fromName}</span> → <span style={{color:'#fff',fontWeight:500}}>{t.toName}</span>
                    </p>
                    <span style={{fontSize:'13px',fontWeight:500,color:'#fff'}}>{currency}{t.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Suspense>
      )}

      {activeTab==='Members'&&(
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          <MemberList group={group} balances={balances} isAdmin={isAdmin}/>
          {isAdmin&&<button onClick={handleDelete} style={{background:'transparent',color:'rgba(255,255,255,0.3)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'999px',padding:'12px',fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',cursor:'pointer',transition:'all 0.2s'}} onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(220,60,60,0.4)';e.currentTarget.style.color='rgba(220,100,100,0.8)'}} onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.color='rgba(255,255,255,0.3)'}}>Delete group</button>}
        </div>
      )}

      {showAdd&&(
        <Suspense fallback={null}>
          <SplitForm groupId={groupId} members={group.members} currency={currency} editingExpense={editing} onClose={()=>{setShowAdd(false);setEditing(null)}}/>
        </Suspense>
      )}
    </div>
  )
}
