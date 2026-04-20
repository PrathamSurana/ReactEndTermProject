import { Link } from 'react-router-dom'
import { formatAmount } from '../utils/splitAlgorithm'

function groupEmoji(name=''){
  const l=name.toLowerCase()
  if(l.includes('trip')||l.includes('travel')||l.includes('holiday'))return'✈'
  if(l.includes('home')||l.includes('flat')||l.includes('house'))return'⌂'
  if(l.includes('food')||l.includes('dinner')||l.includes('lunch'))return'◈'
  if(l.includes('party')||l.includes('fest')||l.includes('wedding'))return'◆'
  return'◉'
}

export default function GroupCard({group}){
  const {id,name,description,members=[],totalExpenses=0,currency='₹'}=group
  return(
    <Link to={`/groups/${id}`} style={{textDecoration:'none',display:'block',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'16px',padding:'20px',transition:'border-color 0.2s,background 0.2s'}}
      onMouseOver={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.18)';e.currentTarget.style.background='rgba(255,255,255,0.06)'}}
      onMouseOut={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.08)';e.currentTarget.style.background='rgba(255,255,255,0.04)'}}>
      <div style={{display:'flex',alignItems:'flex-start',gap:'14px'}}>
        <div style={{width:'40px',height:'40px',borderRadius:'10px',border:'1px solid rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'18px',color:'rgba(255,255,255,0.5)',flexShrink:0}}>
          {groupEmoji(name)}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <p style={{fontWeight:500,color:'#fff',margin:'0 0 2px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',fontSize:'15px'}}>{name}</p>
          {description&&<p style={{fontSize:'12px',color:'rgba(255,255,255,0.3)',margin:'0 0 12px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{description}</p>}
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'12px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <div style={{display:'flex'}}>
                {members.slice(0,4).map((m,i)=>(
                  <div key={m.uid} style={{width:'20px',height:'20px',borderRadius:'50%',background:'rgba(255,255,255,0.1)',border:'1.5px solid #0a0a0a',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'8px',color:'rgba(255,255,255,0.6)',marginLeft:i>0?'-4px':0,zIndex:4-i}}>
                    {m.name?.[0]?.toUpperCase()}
                  </div>
                ))}
              </div>
              <span style={{fontSize:'11px',color:'rgba(255,255,255,0.25)',letterSpacing:'0.05em'}}>{members.length} member{members.length!==1?'s':''}</span>
            </div>
            <div style={{textAlign:'right'}}>
              <p style={{fontSize:'10px',color:'rgba(255,255,255,0.25)',letterSpacing:'0.1em',textTransform:'uppercase',margin:'0 0 2px'}}>Total</p>
              <p style={{fontSize:'13px',fontWeight:500,color:'rgba(255,255,255,0.8)',margin:0}}>{formatAmount(totalExpenses,currency)}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
