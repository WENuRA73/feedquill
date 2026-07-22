'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getPublishedPostBySlug } from '@/lib/blogService'
import type { BlogPost } from '@/types/blog'

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const [post, setPost] = useState<BlogPost | null | undefined>(undefined)

  useEffect(() => {
    getPublishedPostBySlug(params.slug).then(setPost).catch(() => setPost(null))
  }, [params.slug])

  if (post === undefined) {
    return <p className="mx-auto max-w-3xl p-10 text-stone">Loading article…</p>
  }

  if (!post) {
    return (
      <section className="mx-auto max-w-3xl p-10">
        <h1 className="font-display text-3xl font-medium text-bone">Post not found</h1>
        <Link href="/blog" className="mt-4 inline-block text-accent">Back to blog</Link>
      </section>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/blog" className="text-sm text-accent">← All posts</Link>
      <p className="mt-8 text-[13px] font-normal uppercase tracking-[0.04em] text-stone">{post.categoryName}</p>
      <h1 className="mt-2 text-balance font-display font-medium leading-tight tracking-[-0.02em] text-bone" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>
        {post.title}
      </h1>
      <p className="mt-5 max-w-[60ch] text-lg text-stone">{post.excerpt}</p>
      <p className="mt-5 text-sm text-stone">
        By {post.authorName} · {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ''} · {post.readingTime} min read
      </p>
      {post.featuredImage?.url && (
        <figure className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.featuredImage.url} alt={post.featuredImage.altText} className="w-full rounded-card" />
          {post.featuredImage.caption && (
            <figcaption className="mt-2 text-center text-sm text-stone">{post.featuredImage.caption}</figcaption>
          )}
        </figure>
      )}
      <div className="prose prose-invert max-w-none prose-headings:font-display prose-headings:font-medium prose-a:text-accent" dangerouslySetInnerHTML={{ __html: post.content }} />
      <div className="mt-10 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span key={tag} className="rounded-control border border-hairline px-3 py-1 text-sm text-stone">
            #{tag}
          </span>
        ))}
      </div>
    </article>
  )
}
