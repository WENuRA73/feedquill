'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sparkles, Menu, X, ArrowUpRight } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

const NAV_LINKS = [
  { href: '/', label: 'Gallery' },
  { href: '/ai-agent', label: 'AI Agent' },
  { href: '/news', label: 'AI News' },
  { href: '/blog', label: 'Blog' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const { profile, isInitializing, isAuthenticated, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2" onClick={() => setIsOpen(false)}>
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10 text-emerald-400 transition-colors group-hover:bg-emerald-400/20">
            <Sparkles className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-slate-100">
            Prompt<span className="text-gradient-neon">Social</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-800/80 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* CTA */}
        <div className="hidden items-center gap-3 md:flex">
          {isInitializing ? <span className="h-9 w-24 animate-pulse rounded-lg bg-slate-800" /> : isAuthenticated ? <><span className="max-w-36 truncate text-sm text-slate-300">{profile?.displayName || profile?.email || 'Account'}</span>{profile?.role === 'admin' && <Link href="/admin" className="text-sm font-medium text-emerald-300">Admin</Link>}<button onClick={() => void logout()} className="text-sm font-medium text-slate-300 hover:text-white">Log out</button></> : <><Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white">Sign in</Link><Link href="/register" className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg bg-gradient-to-r from-emerald-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-transform hover:scale-[1.03] active:scale-95">
            Create account
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link></>}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800/60 md:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {isOpen && (
        <div className="border-t border-slate-800/80 bg-slate-950/95 px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-800/80 text-emerald-400'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
            {!isInitializing && !isAuthenticated && <><Link href="/login" onClick={() => setIsOpen(false)} className="mt-2 rounded-lg px-4 py-2.5 text-center text-sm font-medium text-slate-300 hover:bg-slate-800">Sign in</Link><Link href="/register" onClick={() => setIsOpen(false)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-slate-950">
              Create account
              <ArrowUpRight className="h-4 w-4" />
            </Link></>}{!isInitializing && isAuthenticated && <button onClick={() => void logout().then(() => setIsOpen(false))} className="mt-2 rounded-lg px-4 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-slate-800">Log out</button>}
          </div>
        </div>
      )}
    </header>
  )
}
