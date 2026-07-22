'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import type { Post } from '@/components/PromptCard'

type CopyState = 'idle' | 'copied' | 'failed'

export default function PromptDetailSheet({
  post,
  related,
  onClose,
  onSelectRelated,
}: {
  post: Post | null
  related: Post[]
  onClose: () => void
  onSelectRelated: (post: Post) => void
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const fallbackRef = useRef<HTMLTextAreaElement>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (!post) return
    setCopyState('idle')
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [post, onClose])

  useEffect(() => {
    if (copyState === 'idle') return
    const timeout = window.setTimeout(() => setCopyState('idle'), 1500)
    return () => window.clearTimeout(timeout)
  }, [copyState])

  if (!post) return null

  async function handleCopy() {
    if (!post) return
    try {
      await navigator.clipboard.writeText(post.prompt_text)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
      fallbackRef.current?.focus()
      fallbackRef.current?.select()
    }
  }

  const metaLabel = [post.target_platform, post.ai_tool].filter(Boolean).join(' · ')
  const copyLabel = copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Press ⌘C' : 'Copy prompt'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed inset-0 bg-canvas/90"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-meta"
        className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-card border border-hairline bg-surface"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-control bg-canvas/70 text-bone/80 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="h-4 w-4" />
        </button>

        {post.image_url && (
          <div className="flex max-h-[50vh] items-center justify-center bg-canvas">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image_url} alt="" className="max-h-[50vh] w-full object-contain" />
          </div>
        )}

        <div className="space-y-4 p-6">
          <div id="sheet-meta" className="flex flex-wrap items-center justify-between gap-2 text-[13px] uppercase tracking-[0.04em] text-stone">
            <span>{metaLabel}</span>
            <span>Tuned by {post.profiles?.username ?? 'a creator'}</span>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-control border border-hairline bg-canvas p-4">
            <p className="select-text whitespace-pre-wrap font-mono text-sm leading-normal text-bone">{post.prompt_text}</p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-2 rounded-control px-4 py-2.5 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.98] ${
              copyState === 'copied' ? 'bg-bone text-accent-deep' : 'bg-accent text-accent-deep hover:opacity-90'
            }`}
          >
            {copyState === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copyLabel}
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

          {related.length > 0 && (
            <div className="border-t border-hairline pt-4">
              <p className="text-[13px] uppercase tracking-[0.04em] text-stone">Related</p>
              <div className="mt-3 grid grid-cols-4 gap-3">
                {related.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectRelated(item)}
                    aria-label={`View ${item.title}`}
                    className="overflow-hidden rounded-control border border-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image_url} alt="" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
