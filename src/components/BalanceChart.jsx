import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from 'recharts'
import { formatAmount } from '../utils/splitAlgorithm'

function CustomTooltip({active,payload,currency}){
  if(!active||!payload?.length)return null
  const {name,balance}=payload[0].payload
  return(
    <div style={{background:'#1a1a1a',border:'1px solid rgba(255,255,255,0.12)',borderRadius:'12px',padding:'10px 14px'}}>
      <p style={{fontSize:'13px',fontWeight:500,color:'#fff',margin:'0 0 2px'}}>{name}</p>
      <p style={{fontSize:'12px',fontWeight:500,color:balance>=0?'rgba(255,255,255,0.8)':'rgba(220,100,100,0.8)',margin:0}}>{balance>=0?'+':''}{formatAmount(balance,currency)}</p>
    </div>
  )
}

export default function BalanceChart({members,balances,currency='₹'}){
  const data=useMemo(()=>members.map(m=>({name:m.name.split(' ')[0],balance:balances[m.uid]??0})).filter(d=>Math.abs(d.balance)>0.01).sort((a,b)=>b.balance-a.balance),[members,balances])

  if(!data.length)return(
    <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'40px',textAlign:'center'}}>
      <p style={{fontFamily:'"Playfair Display",Georgia,serif',fontStyle:'italic',fontSize:'28px',color:'rgba(255,255,255,0.15)',margin:'0 0 8px'}}>All clear</p>
      <p style={{fontSize:'11px',letterSpacing:'0.15em',textTransform:'uppercase',color:'rgba(255,255,255,0.2)',margin:0}}>No outstanding balances</p>
    </div>
  )

  return(
    <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'24px'}}>
      <p style={{fontSize:'10px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.3)',margin:'0 0 16px'}}>Balances</p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{top:4,right:4,left:4,bottom:0}}>
          <XAxis dataKey="name" tick={{fontSize:11,fill:'rgba(255,255,255,0.3)'}} axisLine={false} tickLine={false}/>
          <YAxis hide/>
          <Tooltip content={<CustomTooltip currency={currency}/>} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
          <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" strokeWidth={1}/>
          <Bar dataKey="balance" radius={[4,4,0,0]} maxBarSize={40}>
            {data.map((entry,i)=><Cell key={i} fill={entry.balance>=0?'rgba(255,255,255,0.5)':'rgba(220,80,80,0.5)'}/>)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
