import type { PostStatus } from '@/types/blog'
const styles: Record<PostStatus, string> = { published: 'bg-emerald-400/10 text-emerald-300', draft: 'bg-slate-700 text-slate-200', scheduled: 'bg-indigo-400/10 text-indigo-300', unpublished: 'bg-amber-400/10 text-amber-200' }
export default function StatusBadge({ status }: { status: PostStatus }) { return <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>{status}</span> }
