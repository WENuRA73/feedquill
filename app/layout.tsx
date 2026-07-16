import type { Metadata } from 'next'
import './globals.css'
import SiteChrome from '@/components/SiteChrome'
import { AuthProvider } from '@/components/AuthProvider'

export const metadata: Metadata = {
  title: 'PromptSocial — AI Prompts for Social Creators',
  description:
    'Discover and share AI image prompts optimized for Instagram, LinkedIn, Pinterest and TikTok. Plus, the latest AI news.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 font-body text-slate-100 antialiased">
        <AuthProvider><SiteChrome>{children}</SiteChrome></AuthProvider>
      </body>
    </html>
  )
}
