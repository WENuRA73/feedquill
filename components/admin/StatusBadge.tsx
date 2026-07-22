import type { PostStatus } from '@/types/blog'

const styles: Record<PostStatus, string> = {
  published: 'bg-accent/15 text-accent',
  draft: 'bg-surface-raised text-stone',
  scheduled: 'border border-hairline text-bone',
  unpublished: 'border border-hairline text-stone',
}

export default function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span className={`rounded-control px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  )
}
