import Link from 'next/link'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="rounded-control border border-hairline bg-surface p-4">
        <Compass className="h-8 w-8 text-stone" />
      </div>
      <h2 className="mt-6 font-display text-2xl font-medium text-bone">
        This page doesn&apos;t exist
      </h2>
      <p className="mt-2 max-w-md text-sm text-stone">
        The prompt or page you&apos;re looking for may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-deep transition-colors duration-150 ease-out active:scale-[0.98]"
      >
        Back to Gallery
      </Link>
    </div>
  )
}
