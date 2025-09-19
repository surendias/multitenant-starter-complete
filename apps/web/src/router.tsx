import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from './App'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import Events from './pages/Events'

const isAuthed = () => !!localStorage.getItem('token')

export const router = createBrowserRouter([
  { path: '/', element: isAuthed() ? <Navigate to="/app" /> : <Navigate to="/login" /> },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  {
    path: '/app',
    element: <App />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'events', element: <Events /> }
    ]
  },
  { path: '*', element: <NotFound /> }
])
