import Link from 'next/link'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="rounded-full border border-indigo-400/30 bg-indigo-400/10 p-4">
        <Compass className="h-8 w-8 text-indigo-300" />
      </div>
      <h2 className="mt-6 font-display text-2xl font-semibold text-slate-100">
        This page doesn&apos;t exist
      </h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The prompt or page you&apos;re looking for may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.02]"
      >
        Back to Gallery
      </Link>
    </div>
  )
}
