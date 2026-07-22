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
      <div className="rounded-control border border-hairline bg-surface p-4">
        <AlertOctagon className="h-8 w-8 text-stone" />
      </div>
      <h2 className="mt-6 font-display text-2xl font-medium text-bone">
        Something broke on our end
      </h2>
      <p className="mt-2 max-w-md text-sm text-stone">
        The page hit an unexpected error. You can try reloading this section —
        your search and filters won&apos;t be lost.
      </p>
      <button
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-deep transition-colors duration-150 ease-out active:scale-[0.98]"
      >
        <RefreshCcw className="h-4 w-4" />
        Reload
      </button>
    </div>
  )
}
