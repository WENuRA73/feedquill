import Link from 'next/link'
import { Sparkles, Github, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-emerald-400/30 bg-emerald-400/10 text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          <span className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} PromptSocial. All prompts, no filler.
          </span>
        </div>

        <div className="flex items-center gap-5 text-sm text-slate-500">
          <Link href="/" className="hover:text-emerald-400">Gallery</Link>
          <Link href="/news" className="hover:text-emerald-400">AI News</Link>
          <a href="#" aria-label="GitHub" className="hover:text-emerald-400"><Github className="h-4 w-4" /></a>
          <a href="#" aria-label="Twitter" className="hover:text-emerald-400"><Twitter className="h-4 w-4" /></a>
        </div>
      </div>
    </footer>
  )
}
