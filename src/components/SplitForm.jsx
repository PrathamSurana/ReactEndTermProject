import { useState, useEffect } from 'react'
import { addExpense, updateExpense, EXPENSE_CATEGORIES } from '../services/expenseService'
import { splitEqually, splitByPercentage } from '../utils/splitAlgorithm'
import { useNotification } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'

const s={
  overlay:{position:'fixed',inset:0,zIndex:50,display:'flex',alignItems:'flex-end',justifyContent:'center',background:'rgba(0,0,0,0.75)',padding:'0 16px 16px'},
  box:{background:'#111',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'20px',width:'100%',maxWidth:'480px',maxHeight:'90vh',overflowY:'auto'},
  header:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 24px 0'},
  title:{fontSize:'11px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.5)',margin:0},
  body:{padding:'20px 24px 24px'},
  field:{marginBottom:'16px'},
  label:{display:'block',fontSize:'10px',fontWeight:500,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',marginBottom:'8px'},
  input:{width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'12px',padding:'11px 14px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box'},
  select:{width:'100%',background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'12px',padding:'11px 14px',fontSize:'14px',color:'#fff',outline:'none',boxSizing:'border-box'},
  toggle:{display:'flex',borderRadius:'999px',border:'1px solid rgba(255,255,255,0.1)',overflow:'hidden'},
  toggleBtn:{flex:1,padding:'9px',fontSize:'11px',letterSpacing:'0.12em',textTransform:'uppercase',border:'none',cursor:'pointer'},
  memberRow:{display:'flex',alignItems:'center',gap:'10px',padding:'10px 12px',borderRadius:'10px',border:'1px solid',marginBottom:'6px',cursor:'pointer'},
  btn:{width:'100%',background:'#fff',color:'#000',border:'none',borderRadius:'999px',padding:'13px',fontSize:'11px',fontWeight:500,letterSpacing:'0.18em',textTransform:'uppercase',cursor:'pointer',marginTop:'4px'},
  err:{fontSize:'11px',color:'rgba(220,100,100,0.8)',marginTop:'4px'},
}

export default function SplitForm({groupId,members,currency='₹',onClose,editingExpense=null}){
  const {user}=useAuth()
  const {toast}=useNotification()
  const [form,setForm]=useState({description:'',amount:'',paidBy:user?.uid||'',category:'General',date:new Date().toISOString().split('T')[0],splitType:'equal'})
  const [selectedMembers,setSelectedMembers]=useState(members.map(m=>m.uid))
  const [percentages,setPercentages]=useState({})
  const [loading,setLoading]=useState(false)
  const [errors,setErrors]=useState({})

  useEffect(()=>{
    if(!editingExpense)return
    setForm({description:editingExpense.description,amount:editingExpense.amount,paidBy:editingExpense.paidBy,category:editingExpense.category,date:editingExpense.date,splitType:'equal'})
    setSelectedMembers(editingExpense.splits.map(s=>s.uid))
  },[editingExpense])

  useEffect(()=>{
    if(!selectedMembers.length)return
    const share=Math.round(100/selectedMembers.length)
    const init={}
    selectedMembers.forEach((uid,i)=>{init[uid]=i===0?100-share*(selectedMembers.length-1):share})
    setPercentages(init)
  },[selectedMembers.join(',')])

  function set(k,v){setForm(p=>({...p,[k]:v}));setErrors(p=>({...p,[k]:null}))}
  function toggleMember(uid){setSelectedMembers(p=>p.includes(uid)?p.filter(u=>u!==uid):[...p,uid])}

  function validate(){
    const e={}
    if(!form.description.trim())e.description='Required'
    if(!form.amount||isNaN(form.amount)||Number(form.amount)<=0)e.amount='Enter a valid amount'
    if(!selectedMembers.length)e.members='Select at least one member'
    return e
  }

  async function handleSubmit(e){
    e.preventDefault()
    const errs=validate();if(Object.keys(errs).length){setErrors(errs);return}
    setLoading(true)
    try{
      const amount=Number(form.amount)
      const paidBy=form.paidBy
      const paidByName=members.find(m=>m.uid===paidBy)?.name||''
      const splits=form.splitType==='equal'
        ?splitEqually(amount,selectedMembers).map(s=>({...s,name:members.find(m=>m.uid===s.uid)?.name||''}))
        :splitByPercentage(amount,selectedMembers.map(uid=>({uid,percentage:Number(percentages[uid])||0}))).map(s=>({...s,name:members.find(m=>m.uid===s.uid)?.name||''}))
      const payload={description:form.description.trim(),amount,paidBy,paidByName,splits,category:form.category,date:form.date}
      if(editingExpense){await updateExpense(groupId,editingExpense.id,payload);toast.success('Updated')}
      else{await addExpense(groupId,payload);toast.success('Expense added')}
      onClose()
    }catch(err){toast.error(err.message)}
    finally{setLoading(false)}
  }

  const percentTotal=selectedMembers.reduce((sum,uid)=>sum+(Number(percentages[uid])||0),0)

  return(
    <div style={s.overlay} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
      <div style={s.box}>
        <div style={s.header}>
          <p style={s.title}>{editingExpense?'Edit expense':'Add expense'}</p>
          <button onClick={onClose} style={{background:'none',border:'none',color:'rgba(255,255,255,0.3)',cursor:'pointer',fontSize:'22px',lineHeight:1}}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={s.body}>
          <div style={s.field}>
            <label style={s.label}>Description</label>
            <input style={s.input} placeholder="What was this for?" value={form.description} onChange={e=>set('description',e.target.value)}
              onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.35)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
            {errors.description&&<p style={s.err}>{errors.description}</p>}
          </div>

          <div style={s.field}>
            <label style={s.label}>Amount</label>
            <div style={{position:'relative'}}>
              <span style={{position:'absolute',left:'14px',top:'50%',transform:'translateY(-50%)',color:'rgba(255,255,255,0.3)',fontSize:'14px'}}>{currency}</span>
              <input style={{...s.input,paddingLeft:'32px'}} type="number" step="0.01" min="0" placeholder="0.00" value={form.amount} onChange={e=>set('amount',e.target.value)}
                onFocus={e=>e.target.style.borderColor='rgba(255,255,255,0.35)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
            </div>
            {errors.amount&&<p style={s.err}>{errors.amount}</p>}
          </div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'16px'}}>
            <div>
              <label style={s.label}>Paid by</label>
              <select style={s.select} value={form.paidBy} onChange={e=>set('paidBy',e.target.value)}>
                {members.map(m=><option key={m.uid} value={m.uid}>{m.name}{m.uid===user?.uid?' (you)':''}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>Date</label>
              <input type="date" style={s.input} value={form.date} onChange={e=>set('date',e.target.value)}/>
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Category</label>
            <select style={s.select} value={form.category} onChange={e=>set('category',e.target.value)}>
              {EXPENSE_CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>

          <div style={s.field}>
            <label style={s.label}>Split method</label>
            <div style={s.toggle}>
              {['equal','percentage'].map(type=>(
                <button key={type} type="button" onClick={()=>set('splitType',type)}
                  style={{...s.toggleBtn,background:form.splitType===type?'#fff':'transparent',color:form.splitType===type?'#000':'rgba(255,255,255,0.4)'}}>
                  {type==='equal'?'Equally':'By %'}
                </button>
              ))}
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Split between</label>
            {errors.members&&<p style={s.err}>{errors.members}</p>}
            {members.map(member=>{
              const checked=selectedMembers.includes(member.uid)
              return(
                <div key={member.uid} onClick={()=>toggleMember(member.uid)}
                  style={{...s.memberRow,borderColor:checked?'rgba(255,255,255,0.2)':'rgba(255,255,255,0.06)',background:checked?'rgba(255,255,255,0.05)':'transparent'}}>
                  <div style={{width:'16px',height:'16px',borderRadius:'4px',border:'1px solid',borderColor:checked?'rgba(255,255,255,0.5)':'rgba(255,255,255,0.15)',background:checked?'rgba(255,255,255,0.9)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    {checked&&<svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="#000" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                  </div>
                  <span style={{fontSize:'13px',color:checked?'#fff':'rgba(255,255,255,0.4)',flex:1}}>{member.name}{member.uid===user?.uid?' (you)':''}</span>
                  {form.splitType==='percentage'&&checked&&(
                    <div onClick={e=>e.stopPropagation()} style={{display:'flex',alignItems:'center',gap:'4px'}}>
                      <input type="number" min="0" max="100" value={percentages[member.uid]??''} onChange={e=>setPercentages(p=>({...p,[member.uid]:e.target.value}))}
                        style={{width:'52px',background:'rgba(255,255,255,0.08)',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'8px',padding:'4px 8px',fontSize:'13px',color:'#fff',outline:'none',textAlign:'right'}}/>
                      <span style={{fontSize:'12px',color:'rgba(255,255,255,0.3)'}}>%</span>
                    </div>
                  )}
                  {form.splitType==='equal'&&checked&&form.amount&&(
                    <span style={{fontSize:'11px',color:'rgba(255,255,255,0.35)'}}>{currency}{(Number(form.amount)/selectedMembers.length).toFixed(2)}</span>
                  )}
                </div>
              )
            })}
            {form.splitType==='percentage'&&(
              <p style={{fontSize:'11px',color:Math.abs(percentTotal-100)>0.5?'rgba(220,100,100,0.7)':'rgba(255,255,255,0.2)',marginTop:'6px'}}>Total: {percentTotal}%</p>
            )}
          </div>

          <button type="submit" disabled={loading} style={{...s.btn,opacity:loading?0.5:1}}>
            {loading?(editingExpense?'Saving…':'Adding…'):(editingExpense?'Save changes':'Add expense')}
          </button>
        </form>
      </div>
    </div>
  )
}
