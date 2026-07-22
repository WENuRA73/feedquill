'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { getPublishedPosts } from '@/lib/blogService'
import type { BlogPost } from '@/types/blog'

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getPublishedPosts().then(setPosts).catch(() => setError('The blog is currently unavailable.'))
  }, [])

  const categories = [...new Set(posts.map((p) => p.categoryName).filter(Boolean))]
  const visible = useMemo(
    () =>
      posts.filter(
        (p) =>
          (!category || p.categoryName === category) &&
          `${p.title} ${p.excerpt}`.toLowerCase().includes(search.toLowerCase())
      ),
    [posts, category, search]
  )

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-[13px] font-normal uppercase tracking-[0.04em] text-stone">The living library</span>
      <h1 className="mt-4 font-display font-medium leading-[1.05] tracking-[-0.02em] text-bone" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>
        The blog
      </h1>
      <p className="mt-3 max-w-[60ch] text-stone">Ideas, updates, and inspiration for better creative work.</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles"
          className="rounded-control border border-hairline bg-surface px-3 py-2 text-sm text-bone placeholder:text-stone focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-control border border-hairline bg-surface px-3 py-2 text-sm text-bone focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="mt-8 text-stone">{error}</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <Link
              href={`/blog/${post.slug}`}
              key={post.id}
              className="card-lift overflow-hidden rounded-card border border-hairline bg-surface"
            >
              {post.featuredImage?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.featuredImage.url}
                  alt={post.featuredImage.altText}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
              )}
              <div className="p-5">
                <p className="text-xs font-normal text-accent">{post.categoryName || 'Article'}</p>
                <h2 className="mt-2 font-display text-xl font-medium text-bone">{post.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm text-stone">{post.excerpt}</p>
                <p className="mt-4 text-xs text-stone">
                  {post.authorName} · {post.readingTime} min read
                </p>
              </div>
            </Link>
          ))}
          {!visible.length && <p className="text-stone">No published posts found.</p>}
        </div>
      )}
    </section>
  )
}
