import { Outlet, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'

export default function App(){
  const navigate = useNavigate()
  if (!localStorage.getItem('token')) navigate('/login')
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
