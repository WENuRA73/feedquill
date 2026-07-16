'use client'

import { useEffect } from 'react'
import { AlertOctagon, RefreshCcw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="rounded-full border border-red-400/30 bg-red-400/10 p-4">
        <AlertOctagon className="h-8 w-8 text-red-400" />
      </div>
      <h2 className="mt-6 font-display text-2xl font-semibold text-slate-100">
        Something broke on our end
      </h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The page hit an unexpected error. You can try reloading this section —
        your search and filters won&apos;t be lost.
      </p>
      <button
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-[1.02] active:scale-95"
      >
        <RefreshCcw className="h-4 w-4" />
        Reload
      </button>
    </div>
  )
}
