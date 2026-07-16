'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, Sparkles, AlertTriangle, RefreshCcw, ImageOff } from 'lucide-react'
import PromptCard, { Post } from '@/components/PromptCard'
import { PromptCardSkeleton } from '@/components/Skeletons'
import { getPublishedPosts } from '@/lib/blogService'
import type { BlogPost } from '@/types/blog'

const PLATFORMS = ['All', 'Instagram', 'LinkedIn', 'Pinterest', 'TikTok']

function platformFromTags(tags: string[]) {
  return PLATFORMS.slice(1).find((platform) =>
    tags.some((tag) => tag.toLowerCase() === platform.toLowerCase())
  ) ?? 'General'
}

function blogToPrompt(post: BlogPost): Post {
  return {
    id: post.id,
    title: post.title,
    prompt_text: post.excerpt || post.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
    image_url: post.featuredImage?.url ?? '',
    target_platform: platformFromTags(post.tags ?? []),
    ai_tool: (post.tags ?? []).find(
      (tag) => !PLATFORMS.slice(1).some((platform) => platform.toLowerCase() === tag.toLowerCase())
    ),
    created_at: post.publishedAt ?? post.createdAt ?? undefined,
    profiles: { username: post.authorName || 'PromptSocial' },
    href: `/blog/${post.slug}`,
    tags: post.tags ?? [],
  }
}

export default function GalleryPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [activePlatform, setActivePlatform] = useState('All')
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // Debounce the raw text input before it drives the Supabase query.
  useEffect(() => {
    const handle = setTimeout(() => setSearchTerm(searchInput.trim()), 350)
    return () => clearTimeout(handle)
  }, [searchInput])

  useEffect(() => {
    let isCancelled = false

    async function fetchPosts() {
      setIsLoading(true)
      setError(null)

      try {
        const data = (await getPublishedPosts())
          .map(blogToPrompt)
          .filter((post) => activePlatform === 'All' || post.target_platform === activePlatform)
          .filter((post) => {
            if (!searchTerm) return true
            const haystack = `${post.title} ${post.prompt_text} ${(post.tags ?? []).join(' ')}`.toLowerCase()
            return haystack.includes(searchTerm.toLowerCase())
          })
          .sort((a, b) => Date.parse(b.created_at ?? '') - Date.parse(a.created_at ?? ''))

        if (!isCancelled) setPosts(data)
      } catch (err: any) {
        console.error('Error fetching posts:', err)
        if (!isCancelled) {
          setError(
            err?.message ??
              'Something went wrong while loading prompts. Please try again.'
          )
          setPosts([])
        }
      } finally {
        if (!isCancelled) setIsLoading(false)
      }
    }

    fetchPosts()
    return () => {
      isCancelled = true
    }
  }, [activePlatform, searchTerm, refreshKey])

  const resultCountLabel = useMemo(() => {
    if (isLoading) return 'Loading prompts…'
    if (error) return null
    return `${posts.length} prompt${posts.length === 1 ? '' : 's'} found`
  }, [isLoading, error, posts.length])

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="absolute inset-0 bg-cyber-grid" />
        <div className="absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[100px] animate-pulse-glow" />

        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Prompts built for the algorithm
          </span>

          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-slate-50 sm:text-5xl md:text-6xl">
            Steal the prompt.{' '}
            <span className="text-gradient-neon">Skip the guesswork.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-400 sm:text-lg">
            A living library of AI image prompts, tuned by creators for Instagram,
            LinkedIn, Pinterest and TikTok — copy one, drop it into your favorite
            model, and post.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/ai-agent"
              className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Open AI Agent
            </Link>
            <button
              type="button"
              onClick={() => document.getElementById('prompts-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
            >
              View prompts
            </button>
          </div>

          {/* Search */}
          <div className="mx-auto mt-8 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search prompts — “neon cityscape”, “minimalist product shot”…"
                className="glass-panel w-full rounded-xl py-3.5 pl-12 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FILTERS + GRID */}
      <section id="prompts-section" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                onClick={() => setActivePlatform(platform)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                  activePlatform === platform
                    ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300 glow-emerald'
                    : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>

          {resultCountLabel && (
            <span className="text-sm text-slate-500">{resultCountLabel}</span>
          )}
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorState onRetry={() => setRefreshKey((k) => k + 1)} message={error} />
          ) : isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <PromptCardSkeleton key={i} />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {posts.map((post) => (
                <PromptCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/5 px-6 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-red-400" />
      <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
        Couldn&apos;t load prompts
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{message}</p>
      <button
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:border-emerald-400/40 hover:text-emerald-300"
      >
        <RefreshCcw className="h-4 w-4" />
        Try again
      </button>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 px-6 py-16 text-center">
      <ImageOff className="h-8 w-8 text-slate-600" />
      <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
        No prompts match yet
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">
        Try a different platform filter or search term.
      </p>
    </div>
  )
}
