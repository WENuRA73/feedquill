'use client'

import { LayoutDashboard, FileText, Plus, Image as ImageIcon, Settings, LogOut, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebaseClient'
import { useAdmin } from '@/hooks/useAdmin'

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/posts', label: 'Blog posts', icon: FileText },
  { href: '/admin/posts/new', label: 'Add new post', icon: Plus },
  { href: '/admin/media', label: 'Media library', icon: ImageIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter(); const { user, loading, authorized } = useAdmin()
  useEffect(() => { if (path !== '/admin/login' && !loading && !authorized) router.replace('/admin/login') }, [path, loading, authorized, router])
  if (path === '/admin/login') return children
  if (loading) return <div className="grid min-h-screen place-items-center text-stone">Checking access…</div>
  if (!authorized) return null
  return <div className="min-h-screen bg-canvas md:grid md:grid-cols-[16rem_1fr]"><aside className="border-b border-hairline bg-surface p-4 md:min-h-screen md:border-b-0 md:border-r"><Link href="/admin" className="mb-7 flex items-center gap-2 font-tagline text-xl italic text-bone"><span className="text-accent">Feed</span>Quill Admin</Link><nav className="flex gap-1 overflow-x-auto md:block">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`mb-1 flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${path === href ? 'bg-surface-raised text-accent' : 'text-stone hover:bg-surface-raised hover:text-bone'}`}><Icon size={17} />{label}</Link>)}<Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-stone hover:bg-surface-raised"><ExternalLink size={17} />View website</Link></nav></aside><section><header className="flex items-center justify-between border-b border-hairline px-5 py-4"><div><p className="text-xs uppercase tracking-wider text-stone">Content management</p><h1 className="font-display text-lg font-medium">{links.find(x => x.href === path)?.label ?? 'Admin'}</h1></div><div className="flex items-center gap-3 text-sm text-stone"><span className="hidden sm:block">{user?.email}</span><button onClick={() => auth && signOut(auth).then(() => router.replace('/admin/login'))} className="rounded-lg border border-hairline p-2 hover:text-accent" aria-label="Log out"><LogOut size={17} /></button></div></header><div className="mx-auto max-w-7xl p-5 sm:p-7">{children}</div></section></div>
}
