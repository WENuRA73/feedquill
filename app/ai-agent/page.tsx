'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { Bot, SendHorizonal, Sparkles } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

type Message = {
  id: number
  role: 'assistant' | 'user'
  content: string
}

const quickPrompts = ['hi', 'I am tired', 'I miss you', 'Good morning', 'Help me']

export default function AIAgentPage() {
  const { profile, isAuthenticated, isInitializing } = useAuth()
  const [guestId, setGuestId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'hii 🙈 mama this site eka AI agent. oyage message ekata reply karanawa 😌',
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [providerName, setProviderName] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const existingGuestId = window.localStorage.getItem('life-partner-guest-id')
    if (existingGuestId) {
      setGuestId(existingGuestId)
      return
    }

    const nextGuestId = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    window.localStorage.setItem('life-partner-guest-id', nextGuestId)
    setGuestId(nextGuestId)
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = input.trim()

    if (!trimmed || isTyping) {
      return
    }

    if (isInitializing) {
      setStatusMessage('Preparing your chat session...')
      return
    }

    const nextUserMessage = { id: Date.now(), role: 'user' as const, content: trimmed }
    const nextHistory = [...messages, nextUserMessage]

    setMessages((prev) => [...prev, nextUserMessage])
    setInput('')
    setIsTyping(true)
    setStatusMessage(isAuthenticated && profile ? '' : 'Guest mode enabled — you can chat without signing in.')

    try {
      const response = await fetch('/api/life-partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile?.uid ?? guestId ?? `guest-${Date.now()}`,
          message: trimmed,
          history: nextHistory,
        }),
      })

      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.error || 'Unable to respond right now.')
      }

      if (payload.provider) {
        setProviderName(payload.provider.replace('_', ' ').toUpperCase())
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: payload.reply || 'ane... ada mokada one?',
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: 'assistant',
          content: 'sorry... 🥺 mama eka now reply karanna puluwanda na. please try again.',
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <section className="border-b border-slate-800/80 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.18),_transparent_55%)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-medium text-emerald-300">
            <Bot className="h-4 w-4" />
            Live AI agent on this website
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Chat with the AI agent directly from the site.
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-slate-400 sm:text-xl">
            This page now works as a simple, friendly AI chat experience for visitors who want to talk to the agent right here.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-4 shadow-2xl shadow-emerald-950/10 sm:p-6">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-white">AI Agent</h2>
                <p className="text-sm text-slate-400">Online and ready to chat</p>
                {providerName ? (
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-emerald-300">
                    Provider: {providerName}
                  </p>
                ) : null}
              </div>
            </div>

            <div ref={scrollRef} className="mt-5 flex h-[420px] flex-col gap-3 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'}`}>
                    {message.content}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-slate-800 px-4 py-3 text-sm text-slate-300">
                    typing...
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex gap-3">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={isInitializing ? 'Loading...' : 'Type your message...'}
                disabled={isInitializing}
                className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none ring-0 placeholder:text-slate-500 focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isInitializing}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 p-3 text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SendHorizonal className="h-5 w-5" />
              </button>
            </form>
            {statusMessage ? <p className="mt-3 text-sm text-emerald-300">{statusMessage}</p> : null}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <h3 className="font-semibold text-white">Try these prompts</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setInput(prompt)}
                    className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="font-semibold text-white">What this agent can do</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>• Chat naturally in short, casual messages</li>
                <li>• Respond warmly when the user is tired or sad</li>
                <li>• Keep the conversation soft, playful, and human-like</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
