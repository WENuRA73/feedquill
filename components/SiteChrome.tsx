'use client'

import { usePathname } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const isAdmin = usePathname().startsWith('/admin')
  return <>{!isAdmin && <Navbar />}<main className={isAdmin ? 'min-h-screen' : 'min-h-[calc(100vh-8rem)]'}>{children}</main>{!isAdmin && <Footer />}</>
}
