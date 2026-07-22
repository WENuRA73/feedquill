'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'

// Exact ink bounding box of "FeedQuill" set in Instrument Serif Italic at
// letter-spacing -0.04em, measured by rasterizing the real loaded font and
// scanning pixel alpha (not CSS layout metrics, which include side bearings
// and half-leading). Coordinates are in a local space where x=0/y=0 is the
// text's drawing origin (baseline, start of advance) at font-size 400.
// Bottom edge is pulled up ~18% of cap-height (222) above the Q tail's true
// tip (65) so the descender bleeds off and is deliberately, not accidentally, cropped.
const WORDMARK_VIEWBOX = '5 -234 1236 259'

const COLUMNS = [
  { title: 'Explore', links: [{ label: 'Gallery', href: '/' }, { label: 'Blog', href: '/blog' }] },
  { title: 'More', links: [{ label: 'AI News', href: '/news' }] },
  { title: 'Account', links: [{ label: 'Sign in', href: '/login' }, { label: 'Create account', href: '/register' }] },
  { title: 'Connect', links: [{ label: 'GitHub', href: '#' }, { label: 'Twitter', href: '#' }] },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [wordmarkFontReady, setWordmarkFontReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    // Instrument Serif Italic is the one exception face used for the wordmark;
    // never paint it until this exact font is loaded, so there's no fallback-font flash at this size.
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-tagline').trim()
    Promise.all([document.fonts.load(`italic 400 100px ${family}`), document.fonts.ready]).then(() => {
      if (!cancelled) setWordmarkFontReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  function subscribe(event: FormEvent) {
    event.preventDefault()
    if (!email.trim()) return
    setSent(true)
    setEmail('')
  }

  return (
    <footer className="relative overflow-clip border-t border-hairline bg-canvas">
      {/* Oversized wordmark — full viewport width, ignores the 1320px container on purpose */}
      {wordmarkFontReady && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 w-full select-none"
          viewBox={WORDMARK_VIEWBOX}
          preserveAspectRatio="xMidYMax slice"
        >
          <text
            x="0"
            y="0"
            fontSize="400"
            fontStyle="italic"
            fontWeight="400"
            letterSpacing="-0.04em"
            fill="#EFEBE3"
            fillOpacity="0.06"
            style={{ fontFamily: 'var(--font-tagline), ui-serif, Georgia, serif' }}
          >
            FeedQuill
          </text>
        </svg>
      )}

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pb-[clamp(6rem,24vw,35rem)] pt-16 sm:px-6 lg:px-8">
        {/* Top row: line + email capture */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-12 md:flex-row md:items-center">
          <p className="max-w-sm text-lg text-bone">Fresh prompts land every week. Get the short version in your inbox.</p>
          <form onSubmit={subscribe} className="flex w-full max-w-sm items-center gap-2">
            <label htmlFor="footer-email" className="sr-only">Email address</label>
            <input
              id="footer-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-w-0 flex-1 rounded-control border border-hairline bg-surface px-4 py-2.5 text-sm text-bone placeholder:text-stone focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button
              type="submit"
              className="shrink-0 rounded-control bg-accent px-4 py-2.5 text-sm font-medium text-accent-deep transition-colors duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {sent ? 'Thanks' : 'Subscribe'}
            </button>
          </form>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-4">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-xs font-normal uppercase tracking-[0.04em] text-stone">{column.title}</p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-stone/60 transition-colors duration-150 ease-out hover:text-bone">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-hairline pt-6 text-xs text-stone sm:flex-row">
          <span>&copy; {new Date().getFullYear()} FeedQuill. All prompts, no filler.</span>
          <span>Prompts, no filler, no tracking beyond the basics.</span>
        </div>
      </div>
    </footer>
  )
}
