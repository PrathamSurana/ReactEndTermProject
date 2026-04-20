export default function LoadingSpinner({fullscreen=false,size='md'}){
  const sz={sm:'16px',md:'32px',lg:'48px'}[size]
  const spinner=(
    <div style={{width:sz,height:sz,borderRadius:'50%',border:'1px solid rgba(255,255,255,0.1)',borderTopColor:'rgba(255,255,255,0.6)',animation:'spin 0.8s linear infinite'}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
  if(fullscreen) return(
    <div style={{position:'fixed',inset:0,background:'#0a0a0a',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'12px'}}>
      {spinner}
      <p style={{fontSize:'11px',letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,0.2)'}}>Loading</p>
    </div>
  )
  return <div style={{display:'flex',justifyContent:'center',padding:'32px'}}>{spinner}</div>
}
