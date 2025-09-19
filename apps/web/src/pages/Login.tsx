import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'
import { auth } from '../store/auth'

export default function Login(){
  const [usernameOrEmail, setU] = useState('')
  const [password, setP] = useState('')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    try{
      const { data } = await api.post('/auth/login', { usernameOrEmail, password })
      auth.set(data.token, data.orgId)
      nav('/app')
    }catch(err: any){
      setError(err?.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div style={{maxWidth:360, margin:'10vh auto'}}>
      <h1>Login</h1>
      <form onSubmit={onSubmit}>
        <label>Username or Email</label>
        <input value={usernameOrEmail} onChange={e=>setU(e.target.value)} required style={{width:'100%'}} />
        <label>Password</label>
        <input type='password' value={password} onChange={e=>setP(e.target.value)} required style={{width:'100%'}} />
        <button type='submit' style={{marginTop:12}}>Login</button>
      </form>
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <p>New here? <Link to='/signup'>Create an account</Link></p>
    </div>
  )
}
