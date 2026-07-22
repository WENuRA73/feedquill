'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, RefreshCcw } from 'lucide-react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebaseClient'
import NewsCard, { NewsItem } from '@/components/NewsCard'
import { NewsCardSkeleton } from '@/components/Skeletons'

// Shown only if the 'news' table is empty or unreachable, so the page never
// ships blank during setup or a temporary outage.
const FALLBACK_NEWS: NewsItem[] = [
  {
    id: 'fallback-1',
    title: 'OpenAI Ships New Multimodal Reasoning Model for Developers',
    summary:
      'The latest release focuses on tighter tool-use loops and faster image understanding, aimed squarely at production agents rather than chat demos.',
    source: 'OpenAI Blog',
    url: 'https://openai.com/blog',
    image_url:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-08T09:00:00Z',
    category: 'Models',
  },
  {
    id: 'fallback-2',
    title: 'Anthropic Expands Claude Access Across Enterprise Tools',
    summary:
      'New integrations push Claude deeper into everyday workflows, from spreadsheets to slide decks, as the assistant race shifts from raw benchmarks to daily utility.',
    source: 'Anthropic News',
    url: 'https://anthropic.com/news',
    image_url:
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-07T14:30:00Z',
    category: 'Product',
  },
  {
    id: 'fallback-3',
    title: 'Google DeepMind Publishes Breakthrough in Protein Folding Speed',
    summary:
      'Researchers report order-of-magnitude gains in inference speed for structural prediction, potentially accelerating drug discovery pipelines industry-wide.',
    source: 'DeepMind Research',
    url: 'https://deepmind.google/research',
    image_url:
      'https://images.unsplash.com/photo-1583912267670-c6ff3d0c4d5f?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-06T11:15:00Z',
    category: 'Research',
  },
  {
    id: 'fallback-4',
    title: 'Midjourney Rolls Out Consistent-Character Feature for Creators',
    summary:
      'Creators can now lock a character across an entire generation batch, closing a long-standing gap for storyboard and comic-style workflows.',
    source: 'Midjourney Updates',
    url: 'https://www.midjourney.com/updates',
    image_url:
      'https://images.unsplash.com/photo-1547954575-855750c57bd3?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-05T16:45:00Z',
    category: 'Creative Tools',
  },
  {
    id: 'fallback-5',
    title: 'EU Finalizes Guidance on AI Act Enforcement Timeline',
    summary:
      'Regulators clarified phased compliance deadlines for general-purpose AI providers, giving smaller labs more runway before the strictest obligations kick in.',
    source: 'Reuters Tech',
    url: 'https://www.reuters.com/technology/',
    image_url:
      'https://images.unsplash.com/photo-1526378722484-bd91ca387e72?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-04T08:00:00Z',
    category: 'Policy',
  },
  {
    id: 'fallback-6',
    title: 'Runway Debuts Real-Time Video Editing With Text Prompts',
    summary:
      'The new toolset lets creators restyle footage frame-by-frame on the fly, narrowing the gap between generative video and traditional NLEs.',
    source: 'Runway Blog',
    url: 'https://runwayml.com/blog',
    image_url:
      'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1200&auto=format&fit=crop',
    created_at: '2026-07-03T13:20:00Z',
    category: 'Creative Tools',
  },
]

function serializeTimestamp(value: any) {
  return typeof value?.toDate === 'function' ? value.toDate().toISOString() : value
}

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usingFallback, setUsingFallback] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let isCancelled = false

    async function fetchNews() {
      setIsLoading(true)
      setError(null)

      try {
        if (!db) {
          throw new Error('Firebase is not configured. Add valid credentials to .env.local.')
        }

        const snapshot = await getDocs(collection(db, 'news'))
        const data = snapshot.docs
          .map((document) => {
            const item = document.data() as Omit<NewsItem, 'id' | 'created_at'> & {
              created_at?: unknown
            }
            return {
              ...item,
              id: document.id,
              created_at: serializeTimestamp(item.created_at) ?? new Date(0).toISOString(),
            } as NewsItem
          })
          .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))

        if (!isCancelled) {
          if (data && data.length > 0) {
            setNews(data as NewsItem[])
            setUsingFallback(false)
          } else {
            setNews(FALLBACK_NEWS)
            setUsingFallback(true)
          }
        }
      } catch (err: any) {
        console.error('Error fetching news:', err)
        if (!isCancelled) {
          // Fail soft: show curated fallback content instead of a dead page.
          setNews(FALLBACK_NEWS)
          setUsingFallback(true)
          setError(
            err?.message ??
              'Live news feed is temporarily unavailable — showing recent highlights.'
          )
        }
      } finally {
        if (!isCancelled) setIsLoading(false)
      }
    }

    fetchNews()
    return () => {
      isCancelled = true
    }
  }, [refreshKey])

  return (
    <div>
      {/* HEADER */}
      <section className="border-b border-hairline">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <span className="text-[13px] font-normal uppercase tracking-[0.04em] text-stone">
            Updated daily
          </span>
          <h1 className="mt-4 text-balance font-display font-medium leading-[1.05] tracking-[-0.02em] text-bone" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>
            AI News Desk
          </h1>
          <p className="mx-auto mt-4 max-w-[60ch] text-base text-stone">
            Model releases, research breakthroughs, and policy shifts —
            the signal, without the hype cycle.
          </p>
        </div>
      </section>

      {/* GRID */}
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
        {usingFallback && !isLoading && (
          <div className="mb-8 flex items-center gap-2 rounded-control border border-hairline bg-surface px-4 py-3 text-sm text-stone">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error
              ? error
              : 'No live articles in the database yet — showing curated highlights.'}
          </div>
        )}

        {error && !usingFallback ? (
          <div className="flex flex-col items-center justify-center rounded-card border border-hairline bg-surface px-6 py-16 text-center">
            <AlertTriangle className="h-8 w-8 text-stone" />
            <h3 className="mt-4 font-display text-lg font-medium text-bone">
              Couldn&apos;t load the news feed
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-stone">{error}</p>
            <button
              onClick={() => setRefreshKey((k) => k + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-control border border-hairline bg-surface px-4 py-2 text-sm font-normal text-bone transition-colors duration-150 ease-out hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RefreshCcw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <NewsCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
