'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, AlertTriangle, RefreshCcw, ImageOff } from 'lucide-react'
import PromptCard, { Post } from '@/components/PromptCard'
import PromptDetailSheet from '@/components/PromptDetailSheet'
import { PromptCardSkeleton } from '@/components/Skeletons'
import { getPublishedPosts } from '@/lib/blogService'
import { SAMPLE_PROMPTS } from '@/lib/samplePrompts'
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
    profiles: { username: post.authorName || 'FeedQuill' },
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
  const [isFinePointer, setIsFinePointer] = useState(true)
  const [expandedPost, setExpandedPost] = useState<Post | null>(null)
  const expandTriggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    setIsFinePointer(query.matches)
    const onChange = () => setIsFinePointer(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.body.style.overflow = expandedPost ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [expandedPost])

  function openDetail(post: Post, trigger: HTMLElement) {
    expandTriggerRef.current = trigger
    setExpandedPost(post)
  }

  function closeDetail() {
    setExpandedPost(null)
    expandTriggerRef.current?.focus()
    expandTriggerRef.current = null
  }

  const related = useMemo(() => {
    if (!expandedPost) return []
    return posts
      .filter((p) => p.id !== expandedPost.id && p.target_platform === expandedPost.target_platform)
      .concat(posts.filter((p) => p.id !== expandedPost.id && p.target_platform !== expandedPost.target_platform))
      .slice(0, 4)
  }, [expandedPost, posts])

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
        const live = (await getPublishedPosts()).map(blogToPrompt)
        const data = (live.length ? live : SAMPLE_PROMPTS)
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
    return `${posts.length} prompt${posts.length === 1 ? '' : 's'}`
  }, [isLoading, error, posts.length])

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-24 pt-14 sm:px-6 lg:px-8">
      {/* Eyebrow + headline + search — compact, the grid is the hero */}
      <section className="mx-auto max-w-3xl text-center">
        <span className="text-[13px] font-normal uppercase tracking-[0.04em] text-stone">
          The living library
        </span>
        <h1
          className="mt-4 text-balance font-display font-medium leading-[0.95] tracking-[-0.03em] text-bone"
          style={{ fontSize: 'clamp(40px, 7vw, 80px)' }}
        >
          <span className="font-tagline italic">Steal the prompt.</span>{' '}
          Skip the guesswork.
        </h1>
        <p className="mx-auto mt-5 max-w-[60ch] text-base text-stone">
          Copy a prompt. Paste it into your model. Post.
        </p>

        <div className="mx-auto mt-8 max-w-xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search prompts — “neon cityscape”, “minimalist product shot”…"
              className="w-full rounded-control border border-hairline bg-surface py-3 pl-11 pr-4 text-sm text-bone placeholder:text-stone focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
        </div>
      </section>

      {/* Filters — a single sticky row of pills */}
      <section className="sticky top-16 z-30 -mx-4 mt-10 border-b border-hairline bg-canvas/90 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                onClick={() => setActivePlatform(platform)}
                className={`rounded-control px-3.5 py-1.5 text-sm font-normal transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  activePlatform === platform
                    ? 'bg-accent text-accent-deep'
                    : 'text-stone hover:text-bone'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>

          {resultCountLabel && (
            <span className="text-sm text-stone">{resultCountLabel}</span>
          )}
        </div>
      </section>

      {/* Grid */}
      <section className="mt-10">
        {error ? (
          <ErrorState onRetry={() => setRefreshKey((k) => k + 1)} message={error} />
        ) : isLoading ? (
          <div className="masonry">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="mb-6 inline-block w-full break-inside-avoid">
                <PromptCardSkeleton />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="masonry">
            {posts.map((post, i) => (
              <PromptCard key={post.id} post={post} index={i} isFinePointer={isFinePointer} onExpand={openDetail} />
            ))}
          </div>
        )}
      </section>

      <PromptDetailSheet
        post={expandedPost}
        related={related}
        onClose={closeDetail}
        onSelectRelated={(post) => setExpandedPost(post)}
      />
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-hairline bg-surface px-6 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-stone" />
      <h3 className="mt-4 font-display text-lg font-medium text-bone">
        Couldn&apos;t load prompts
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-stone">{message}</p>
      <button
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-control border border-hairline bg-surface px-4 py-2 text-sm font-normal text-bone transition-colors duration-150 ease-out hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <RefreshCcw className="h-4 w-4" />
        Try again
      </button>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-hairline bg-surface px-6 py-16 text-center">
      <ImageOff className="h-8 w-8 text-stone" />
      <h3 className="mt-4 font-display text-lg font-medium text-bone">
        Nothing here yet
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-stone">
        Try another platform or clear your filters.
      </p>
    </div>
  )
}
