import { useNavigate } from 'react-router-dom'
import { auth } from '../store/auth'

export default function TopBar(){
  const nav = useNavigate()
  return (
    <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.75rem 1rem', borderBottom:'1px solid #eee'}}>
      <strong>Starter</strong>
      <nav>
        <button onClick={()=> nav('/app')}>Dashboard</button>
        <button onClick={()=> nav('/app/events')} style={{marginLeft:8}}>Events</button>
        <button onClick={()=> { auth.clear(); nav('/login') }} style={{marginLeft:8}}>Logout</button>
      </nav>
    </header>
  )
}
