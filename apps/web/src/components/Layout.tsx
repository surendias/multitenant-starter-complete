import TopBar from './TopBar'
import Footer from './Footer'
import { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }){
  return (
    <div style={{display:'grid', gridTemplateRows:'auto 1fr auto', minHeight:'100vh'}}>
      <TopBar />
      <main style={{padding:'1rem'}}>{children}</main>
      <Footer />
    </div>
  )
}
