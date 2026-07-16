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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-[0_0_30px_-8px_rgba(129,140,248,0.35)]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-slate-950/70 px-2.5 py-1 text-xs font-medium text-emerald-300 backdrop-blur-md">
          <Newspaper className="h-3 w-3" />
          {item.category ?? 'AI News'}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-400">{item.source}</span>
          <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>
        </div>

        <h2 className="font-display text-lg font-semibold leading-snug text-slate-100">
          {item.title}
        </h2>

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">
          {item.summary}
        </p>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex w-fit items-center gap-1 text-sm font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
        >
          Read full article
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </article>
  )
}
