'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useSignIn } from '@clerk/nextjs/legacy'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { Bike, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SignInPage() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const { user, isLoaded: userLoaded } = useUser()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  useEffect(() => {
    if (!shouldRedirect || !userLoaded) return

    const role = (user?.publicMetadata?.role as string | undefined) ?? 'USER'
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
      router.push('/admin')
    } else {
      router.push('/')
    }
  }, [shouldRedirect, user, userLoaded, router])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isLoaded) return
    setError('')
    setLoading(true)
    try {
      const result = await signIn.create({ identifier: email, password })
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        setShouldRedirect(true)
      } else {
        setError('Additional verification is required for this account.')
      }
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'errors' in err
          ? (err as { errors?: { message?: string }[] }).errors?.[0]?.message
          : undefined
      setError(message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 dark:bg-zinc-950">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-lg dark:bg-zinc-900 dark:border-zinc-800">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-[#C70010] rounded-xl flex items-center justify-center">
              <Bike className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Login</h1>
          </div>
          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            {error && <p className="text-[#C70010] text-sm">{error}</p>}
            <Button
              type="submit"
              className="w-full bg-[#C70010] hover:bg-[#C5000F] text-white"
              disabled={loading || !isLoaded}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
          <p className="text-center text-zinc-600 text-sm mt-6 dark:text-zinc-300">
            Don&apos;t have an account?{' '}
            <Link href="/sign-up" className="font-semibold text-[#C70010] hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
