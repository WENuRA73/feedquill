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
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-400">Checking access…</div>
  if (!authorized) return null
  return <div className="min-h-screen bg-slate-950 md:grid md:grid-cols-[16rem_1fr]"><aside className="border-b border-slate-800 bg-slate-900 p-4 md:min-h-screen md:border-b-0 md:border-r"><Link href="/admin" className="mb-7 block font-display text-xl font-bold"><span className="text-emerald-300">Prompt</span>Social Admin</Link><nav className="flex gap-1 overflow-x-auto md:block">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`mb-1 flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${path === href ? 'bg-emerald-400/10 text-emerald-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}><Icon size={17} />{label}</Link>)}<Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800"><ExternalLink size={17} />View website</Link></nav></aside><section><header className="flex items-center justify-between border-b border-slate-800 px-5 py-4"><div><p className="text-xs uppercase tracking-wider text-slate-500">Content management</p><h1 className="font-display text-lg font-semibold">{links.find(x => x.href === path)?.label ?? 'Admin'}</h1></div><div className="flex items-center gap-3 text-sm text-slate-300"><span className="hidden sm:block">{user?.email}</span><button onClick={() => auth && signOut(auth).then(() => router.replace('/admin/login'))} className="rounded-lg border border-slate-700 p-2 hover:text-emerald-300" aria-label="Log out"><LogOut size={17} /></button></div></header><div className="mx-auto max-w-7xl p-5 sm:p-7">{children}</div></section></div>
}
