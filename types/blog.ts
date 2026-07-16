export type PostStatus = 'draft' | 'published' | 'scheduled' | 'unpublished'

export type FeaturedImage = {
  url: string
  storagePath: string
  altText: string
  caption: string
}

export type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  featuredImage?: FeaturedImage | null
  authorId: string
  authorName: string
  categoryId: string
  categoryName: string
  tags: string[]
  status: PostStatus
  publishedAt?: string | null
  scheduledAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  readingTime: number
  seo: { title: string; description: string; canonicalUrl: string; ogTitle: string; ogDescription: string; ogImage: string; noIndex: boolean }
}

export type Category = { id: string; name: string; slug: string; description?: string }

export const emptyPost = (): Omit<BlogPost, 'id'> => ({
  title: '', slug: '', excerpt: '', content: '', featuredImage: null,
  authorId: '', authorName: '', categoryId: '', categoryName: '', tags: [], status: 'draft',
  publishedAt: null, scheduledAt: null, readingTime: 1,
  seo: { title: '', description: '', canonicalUrl: '', ogTitle: '', ogDescription: '', ogImage: '', noIndex: false },
})
