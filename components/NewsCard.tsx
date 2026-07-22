import { ArrowUpRight, Newspaper } from 'lucide-react'

export type NewsItem = {
  id: string | number
  title: string
  summary: string
  source: string
  url: string
  image_url: string
  created_at: string
  category?: string
}

function formatDate(dateString: string) {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateString
  }
}

export default function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="card-lift flex flex-col overflow-hidden rounded-card border border-hairline bg-surface">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-raised">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-control border border-hairline bg-canvas/80 px-2.5 py-1 text-xs font-normal text-stone backdrop-blur-md">
          <Newspaper className="h-3 w-3" />
          {item.category ?? 'AI News'}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-center justify-between text-xs text-stone">
          <span className="font-normal">{item.source}</span>
          <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>
        </div>

        <h2 className="font-display text-lg font-medium leading-snug text-bone">
          {item.title}
        </h2>

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-stone">
          {item.summary}
        </p>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex w-fit items-center gap-1 text-sm font-medium text-accent transition-colors duration-150 ease-out hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Read full article
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  )
}
