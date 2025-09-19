import { useEffect, useState } from 'react'
import { EventsAPI } from '../api/events'

export default function Events(){
  const [items, setItems] = useState<any[]>([])
  const [name, setName] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')

  async function refresh(){ setItems(await EventsAPI.list()) }
  useEffect(() => { refresh() }, [])

  async function create(e: React.FormEvent){
    e.preventDefault()
    await EventsAPI.create({ name, startsAt, endsAt })
    setName(''); setStartsAt(''); setEndsAt('')
    refresh()
  }

  return (
    <div>
      <h2>Events</h2>
      <form onSubmit={create} style={{display:'grid', gap:8, maxWidth:360}}>
        <input placeholder='Name' value={name} onChange={e=>setName(e.target.value)} required />
        <input type='datetime-local' value={startsAt} onChange={e=>setStartsAt(e.target.value)} required />
        <input type='datetime-local' value={endsAt} onChange={e=>setEndsAt(e.target.value)} required />
        <button type='submit'>Create</button>
      </form>

      <ul style={{marginTop:16}}>
        {items.map(e => (
          <li key={e.id}>{e.name} — {new Date(e.startsAt).toLocaleString()}</li>
        ))}
      </ul>
    </div>
  )
}
