'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Feather, Menu, X, ArrowUpRight } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

const NAV_LINKS = [
  { href: '/', label: 'Gallery' },
  { href: '/news', label: 'AI News' },
  { href: '/blog', label: 'Blog' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { profile, isInitializing, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-150 ease-out ${
        scrolled ? 'border-hairline bg-canvas/85 backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-surface text-accent">
            <Feather className="h-4 w-4" strokeWidth={2} />
          </span>
          <span className="font-tagline text-lg italic text-bone">
            Feed<span className="text-accent">Quill</span>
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
                className={`rounded-control px-4 py-2 text-sm font-normal transition-colors duration-150 ease-out ${
                  isActive ? 'text-bone' : 'text-stone hover:text-bone'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* CTA */}
        <div className="hidden items-center gap-3 md:flex">
          {isInitializing ? (
            <span className="h-9 w-24 animate-pulse rounded-control bg-surface" />
          ) : isAuthenticated ? (
            <>
              <span className="max-w-36 truncate text-sm text-stone">{profile?.displayName || profile?.email || 'Account'}</span>
              {profile?.role === 'admin' && <Link href="/admin" className="text-sm font-normal text-accent">Admin</Link>}
              <button onClick={() => void logout()} className="text-sm font-normal text-stone hover:text-bone">Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-normal text-stone hover:text-bone">Sign in</Link>
              <Link
                href="/register"
                className="group inline-flex items-center gap-1.5 rounded-control bg-accent px-4 py-2 text-sm font-medium text-accent-deep transition-colors duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Create account
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-control p-2 text-stone hover:text-bone md:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile full-screen overlay */}
      {isOpen && (
        <div className="fixed inset-0 top-[65px] z-40 flex flex-col bg-canvas px-6 py-8 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-control px-2 py-3 text-2xl font-normal transition-colors duration-150 ${
                    isActive ? 'text-bone' : 'text-stone hover:text-bone'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
          <div className="mt-auto flex flex-col gap-3 border-t border-hairline pt-6">
            {!isInitializing && !isAuthenticated && (
              <>
                <Link href="/login" onClick={() => setIsOpen(false)} className="rounded-control px-4 py-3 text-center text-sm font-normal text-stone">
                  Sign in
                </Link>
                <Link href="/register" onClick={() => setIsOpen(false)} className="inline-flex items-center justify-center gap-1.5 rounded-control bg-accent px-4 py-3 text-sm font-medium text-accent-deep">
                  Create account
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </>
            )}
            {!isInitializing && isAuthenticated && (
              <button onClick={() => void logout().then(() => setIsOpen(false))} className="rounded-control px-4 py-3 text-left text-sm font-normal text-stone">
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
