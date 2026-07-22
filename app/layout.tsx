import type { Metadata } from 'next'
import { Instrument_Sans, Instrument_Serif, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import SiteChrome from '@/components/SiteChrome'
import { AuthProvider } from '@/components/AuthProvider'

const body = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-body', display: 'swap' })
const display = Instrument_Sans({ subsets: ['latin'], weight: '500', variable: '--font-display', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: '400', variable: '--font-mono', display: 'swap' })
const tagline = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-tagline', display: 'swap' })

export const metadata: Metadata = {
  title: 'FeedQuill — AI Prompts for Social Creators',
  description:
    'A living library of AI image prompts, tuned by creators for Instagram, LinkedIn, Pinterest and TikTok. Copy a prompt, drop it into your model, post.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${mono.variable} ${tagline.variable}`}>
      <body className="min-h-screen bg-canvas font-body font-normal text-bone antialiased">
        <AuthProvider><SiteChrome>{children}</SiteChrome></AuthProvider>
      </body>
    </html>
  )
}
