import { useMe } from '../hooks/useAuth'

export default function Dashboard(){
  const { me, loading } = useMe()
  if (loading) return <p>Loading…</p>
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome {me?.username || me?.email}</p>
      <section style={{marginTop:16}}>
        <h3>Team (Org users)</h3>
        <p>Build your widgets here…</p>
      </section>
    </div>
  )
}
