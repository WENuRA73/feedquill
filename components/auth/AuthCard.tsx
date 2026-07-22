'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Facebook, Feather, Mail, UserRound } from 'lucide-react'
import { login, messageFor, register, resetPassword, socialLogin } from '@/lib/authService'
import { useRouter } from 'next/navigation'

export default function AuthCard({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const registering = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState<'email' | 'google' | 'facebook' | ''>('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (registering && name.trim().length < 2) {
      setError('Please enter your name.')
      return
    }
    if (password.length < 6) {
      setError('Use a password with at least 6 characters.')
      return
    }
    setLoading('email')
    try {
      registering ? await register(email, password, name.trim()) : await login(email, password)
      router.replace('/')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setLoading('')
    }
  }

  async function social(provider: 'google' | 'facebook') {
    setError('')
    setNotice('')
    setLoading(provider)
    try {
      await socialLogin(provider)
      router.replace('/')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setLoading('')
    }
  }

  async function forgot() {
    if (!email) {
      setError('Enter your email address first, then choose Forgot password.')
      return
    }
    try {
      await resetPassword(email)
      setNotice('Password reset email sent. Check your inbox.')
      setError('')
    } catch (err) {
      setError(messageFor(err))
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md rounded-card border border-hairline bg-surface p-6 sm:p-8">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas text-accent">
            <Feather size={16} />
          </span>
          <span className="font-tagline text-lg italic text-bone">
            Feed<span className="text-accent">Quill</span>
          </span>
        </Link>

        <h1 className="font-display text-3xl font-medium text-bone">
          {registering ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-sm text-stone">
          {registering ? 'Join the community and keep your creative work organized.' : 'Sign in to continue where you left off.'}
        </p>

        {error && (
          <p role="alert" className="mt-5 flex items-start gap-2 rounded-control border border-hairline bg-canvas p-3 text-sm text-bone">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-stone" />
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-5 flex items-start gap-2 rounded-control border border-hairline bg-canvas p-3 text-sm text-bone">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-stone" />
            {notice}
          </p>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={!!loading}
            onClick={() => social('google')}
            className="flex items-center justify-center gap-2 rounded-control border border-hairline px-3 py-2.5 text-sm font-normal text-bone transition-colors duration-150 ease-out hover:border-stone disabled:opacity-60"
          >
            <span className="font-medium text-stone">G</span>
            {loading === 'google' ? 'Connecting…' : 'Google'}
          </button>
          <button
            type="button"
            disabled={!!loading}
            onClick={() => social('facebook')}
            className="flex items-center justify-center gap-2 rounded-control border border-hairline px-3 py-2.5 text-sm font-normal text-bone transition-colors duration-150 ease-out hover:border-stone disabled:opacity-60"
          >
            <Facebook size={18} className="text-stone" />
            {loading === 'facebook' ? 'Connecting…' : 'Facebook'}
          </button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-stone before:h-px before:flex-1 before:bg-hairline after:h-px after:flex-1 after:bg-hairline">
          or continue with email
        </div>

        <form onSubmit={submit} className="space-y-4">
          {registering && (
            <label className="block text-sm font-normal text-bone">
              Name
              <div className="relative mt-1.5">
                <UserRound className="pointer-events-none absolute left-3 top-3 text-stone" size={18} />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  className="w-full rounded-control border border-hairline bg-canvas py-2.5 pl-10 pr-3 text-bone outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  placeholder="Your name"
                />
              </div>
            </label>
          )}
          <label className="block text-sm font-normal text-bone">
            Email address
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-3 text-stone" size={18} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full rounded-control border border-hairline bg-canvas py-2.5 pl-10 pr-3 text-bone outline-none focus-visible:ring-2 focus-visible:ring-accent"
                placeholder="you@example.com"
              />
            </div>
          </label>
          <label className="block text-sm font-normal text-bone">
            Password
            <div className="relative mt-1.5">
              <input
                required
                minLength={6}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={registering ? 'new-password' : 'current-password'}
                className="w-full rounded-control border border-hairline bg-canvas px-3 py-2.5 pr-11 text-bone outline-none focus-visible:ring-2 focus-visible:ring-accent"
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label="Show or hide password"
                className="absolute right-3 top-3 text-stone"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {!registering && (
            <button type="button" onClick={forgot} className="block w-full text-right text-sm text-accent">
              Forgot password?
            </button>
          )}
          <button
            disabled={!!loading}
            className="w-full rounded-control bg-accent px-4 py-2.5 text-sm font-medium text-accent-deep transition-colors duration-150 ease-out active:scale-[0.98] disabled:opacity-60"
          >
            {loading === 'email' ? (registering ? 'Creating account…' : 'Signing in…') : registering ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone">
          {registering ? 'Already have an account?' : 'New to FeedQuill?'}{' '}
          <Link href={registering ? '/login' : '/register'} className="font-medium text-accent">
            {registering ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </div>
  )
}
