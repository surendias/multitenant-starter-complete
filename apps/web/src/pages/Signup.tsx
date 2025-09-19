import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'
import { auth } from '../store/auth'

export default function Signup(){
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [organizationName, setOrg] = useState('')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    try{
      const { data } = await api.post('/auth/signup', { email, username, password, organizationName })
      auth.set(data.token, data.org.id)
      nav('/app')
    }catch(err: any){
      setError(err?.response?.data?.error || 'Signup failed')
    }
  }

  return (
    <div style={{maxWidth:420, margin:'10vh auto'}}>
      <h1>Sign up</h1>
      <form onSubmit={onSubmit}>
        <label>Organization</label>
        <input value={organizationName} onChange={e=>setOrg(e.target.value)} required style={{width:'100%'}} />
        <label>Email</label>
        <input type='email' value={email} onChange={e=>setEmail(e.target.value)} required style={{width:'100%'}} />
        <label>Username</label>
        <input value={username} onChange={e=>setUsername(e.target.value)} required style={{width:'100%'}} />
        <label>Password</label>
        <input type='password' value={password} onChange={e=>setPassword(e.target.value)} required style={{width:'100%'}} />
        <button type='submit' style={{marginTop:12}}>Create account</button>
      </form>
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <p>Already have an account? <Link to='/login'>Login</Link></p>
    </div>
  )
}
