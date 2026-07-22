'use client'

import { useEffect, useRef, useState } from 'react'
import { Expand } from 'lucide-react'

export type Post = {
  id: string | number
  title: string
  prompt_text: string
  image_url: string
  image_width?: number
  image_height?: number
  target_platform: string
  ai_tool?: string
  created_at?: string
  profiles?: { username?: string; avatar_url?: string } | null
  href?: string
  tags?: string[]
}

type CopyState = 'idle' | 'copied' | 'failed'

export default function PromptCard({
  post,
  index = 0,
  isFinePointer,
  onExpand,
}: {
  post: Post
  index?: number
  isFinePointer: boolean
  onExpand: (post: Post, trigger: HTMLElement) => void
}) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const fallbackRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (copyState === 'idle') return
    const timeout = window.setTimeout(() => setCopyState('idle'), 1500)
    return () => window.clearTimeout(timeout)
  }, [copyState])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(post.prompt_text)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
      const el = fallbackRef.current
      if (el) {
        el.focus()
        el.select()
      }
    }
  }

  const expandLabel = `Expand ${post.title}`
  const chipLabel = copyState === 'copied' ? 'Copied ✓' : copyState === 'failed' ? 'Press ⌘C' : 'Copy'
  const metaLabel = [post.target_platform, post.ai_tool].filter(Boolean).join(' · ')
  const aspect = post.image_width && post.image_height ? `${post.image_width} / ${post.image_height}` : undefined

  return (
    <div
      role="group"
      aria-label={post.title}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
      className={`prompt-card animate-card-in mb-6 w-full break-inside-avoid bg-surface ${copyState === 'copied' ? 'is-copied' : ''}`}
    >
      <button
        type="button"
        onClick={(e) => (isFinePointer ? handleCopy() : onExpand(post, e.currentTarget))}
        aria-label={isFinePointer ? `Copy prompt for ${post.title}` : expandLabel}
        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        {post.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image_url}
            alt=""
            loading="lazy"
            style={{ aspectRatio: aspect }}
            className="prompt-card-image w-full bg-surface object-cover"
          />
        ) : (
          <div className="prompt-card-image grid h-64 w-full place-items-center bg-surface text-stone">
            <Expand className="h-8 w-8 opacity-40" />
          </div>
        )}
        {metaLabel && (
          <span className="prompt-card-meta pointer-events-none absolute left-3 top-3 rounded-control bg-canvas/70 px-2 py-1 text-[12px] uppercase tracking-[0.04em] text-bone/70 backdrop-blur-sm">
            {metaLabel}
          </span>
        )}
        <span className="prompt-card-meta pointer-events-none absolute bottom-3 left-3 rounded-control bg-canvas/70 px-2 py-1 text-[13px] text-bone/70 backdrop-blur-sm">
          Tuned by {post.profiles?.username ?? 'a creator'}
        </span>
      </button>

      {isFinePointer && (
        <button
          type="button"
          onClick={(e) => onExpand(post, e.currentTarget)}
          aria-label={expandLabel}
          className="prompt-card-expand absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-control bg-canvas/70 text-bone/70 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Expand className="h-4 w-4" strokeWidth={1.5} />
        </button>
      )}

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy prompt for ${post.title}`}
        className={`prompt-card-chip absolute bottom-3 right-3 z-10 flex h-8 min-w-[84px] items-center justify-center gap-1 rounded-control px-2.5 font-mono text-[12px] uppercase tracking-[0.08em] backdrop-blur-sm transition-transform duration-100 ease-out after:absolute after:-inset-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.98] ${
          copyState === 'copied' ? 'is-copied' : ''
        }`}
      >
        {chipLabel}
      </button>

      <span className="sr-only" aria-live="polite">
        {copyState === 'copied' ? 'Prompt copied.' : copyState === 'failed' ? 'Copy failed. Prompt selected — press Command or Control C.' : ''}
      </span>
      <textarea
        ref={fallbackRef}
        readOnly
        value={post.prompt_text}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      />
    </div>
  )
}
