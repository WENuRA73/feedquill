'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, Wand2, UserCircle2 } from 'lucide-react'
import Link from 'next/link'

const PLATFORM_STYLES: Record<string, string> = {
  Instagram: 'border-pink-300/40 bg-pink-50 text-pink-700',
  LinkedIn: 'border-sky-300/40 bg-sky-50 text-sky-700',
  Pinterest: 'border-red-300/40 bg-red-50 text-red-700',
  TikTok: 'border-slate-300/40 bg-slate-100 text-slate-800',
}

export type Post = {
  id: string | number
  title: string
  prompt_text: string
  image_url: string
  target_platform: string
  ai_tool?: string
  created_at?: string
  profiles?: { username?: string; avatar_url?: string } | null
  href?: string
  tags?: string[]
}

export default function PromptCard({ post }: { post: Post }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), 1200)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(post.prompt_text)
      setCopied(true)
    } catch (err) {
      console.error('Failed to copy prompt:', err)
    }
  }

  const platformClass = PLATFORM_STYLES[post.target_platform] ?? 'border-emerald-300/40 bg-emerald-50 text-emerald-700'

  return (
    <article className="mb-6 inline-block w-full break-inside-avoid rounded-[20px] border border-line bg-surface text-ink transition duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(19,19,22,0.08)]">
      <div className="relative overflow-hidden rounded-[20px] bg-sunken">
        {post.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image_url}
            alt={post.title}
            loading="lazy"
            className="w-full object-cover transition duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:scale-105"
          />
        ) : (
          <div className="grid h-64 place-items-center bg-surface text-ink-soft">
            <Wand2 className="h-10 w-10" />
          </div>
        )}
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy prompt for ${post.title}`}
          className={`absolute right-4 top-4 inline-flex items-center gap-2 rounded-[12px] border px-3 py-2 text-sm font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            copied
              ? 'border-success bg-success text-accent-ink'
              : 'border-line bg-surface text-ink hover:border-accent hover:text-accent'
          }`}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
      </div>

      <div className="space-y-4 p-5">
        <div>
          {post.href ? (
            <Link href={post.href} className="line-clamp-2 text-lg font-semibold text-ink transition duration-150 hover:text-accent">
              {post.title}
            </Link>
          ) : (
            <h2 className="line-clamp-2 text-lg font-semibold text-ink">{post.title}</h2>
          )}
        </div>

        <div className="rounded-[16px] border border-line bg-sunken px-4 py-3 text-sm font-mono leading-6 text-ink-soft">
          {post.prompt_text}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <span className={`inline-flex items-center rounded-full border px-2.5 py-1 ${platformClass}`}>
            {post.target_platform}
          </span>
          {post.ai_tool && (
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-sunken px-2.5 py-1 text-xs text-ink-soft">
              <Wand2 className="h-3.5 w-3.5" />
              Works with {post.ai_tool}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-ink-soft">
          <UserCircle2 className="h-4 w-4" />
          <span>Tuned by {post.profiles?.username ?? 'creator'}</span>
        </div>

        <span className="sr-only" aria-live="polite">{copied ? 'Prompt copied.' : ''}</span>
      </div>
    </article>
  )
}
