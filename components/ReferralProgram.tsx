'use client'

import { useEffect, useState } from 'react'
import { Share2, Copy, AlertCircle, Loader, TrendingUp } from 'lucide-react'

interface ReferralStats {
  code: string | null
  commissionRate: number
  totalEarnings: number
  totalReferrals: number
  isActive: boolean
  referrals: Array<{
    id: number
    createdAt: string
    commissionEarned: number
    status: string
    referee?: {
      username: string
      email?: string
    }
  }>
}

export default function ReferralProgram() {
  const [stats, setStats] = useState<ReferralStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/referrals/stats')
      if (!response.ok) throw new Error('Failed to fetch referral stats')
      const data = await response.json()
      setStats(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load referral stats')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = async () => {
    if (!stats?.code) return
    try {
      await navigator.clipboard.writeText(stats.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
        <div className="flex items-center justify-center py-12">
          <Loader className="h-8 w-8 text-[#C70010] animate-spin" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
        <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-6 h-6 text-[#C70010]" />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Referral Program</h2>
      </div>

      {stats?.code ? (
        <>
          {/* Referral Code */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Your Referral Code</h3>
            <div className="flex gap-3">
              <div className="flex-1 p-4 bg-gradient-to-r from-[#C70010]/10 to-red-500/10 dark:from-[#C70010]/20 dark:to-red-500/20 rounded-lg border border-[#C70010]/20 dark:border-[#C70010]/30">
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Code</p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white font-mono">{stats.code}</p>
              </div>
              <button
                onClick={handleCopyCode}
                className="px-4 py-2 bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white rounded-lg font-medium flex items-center gap-2 transition-colors h-fit"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2">
              Share your code with friends. They'll get {stats.commissionRate}% discount on their first order!
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-900/10 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-blue-600 dark:text-blue-400 uppercase font-semibold mb-1">Total Earnings</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">Rs {stats.totalEarnings.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-900/10 rounded-lg p-4 border border-green-200 dark:border-green-800">
              <p className="text-xs text-green-600 dark:text-green-400 uppercase font-semibold mb-1">Referrals</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300">{stats.totalReferrals}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-900/10 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
              <p className="text-xs text-purple-600 dark:text-purple-400 uppercase font-semibold mb-1">Rate</p>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">{stats.commissionRate}%</p>
            </div>
          </div>

          {/* Share Button */}
          <button className="w-full mb-8 px-4 py-3 bg-gradient-to-r from-[#C70010] to-red-700 hover:from-red-700 hover:to-red-800 dark:from-red-700 dark:to-red-800 dark:hover:from-red-800 dark:hover:to-red-900 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all">
            <Share2 className="w-5 h-5" />
            Share Your Code
          </button>

          {/* Recent Referrals */}
          {stats.referrals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Recent Referrals</h3>
              <div className="space-y-3">
                {stats.referrals.slice(0, 5).map((referral) => (
                  <div
                    key={referral.id}
                    className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-start justify-between"
                  >
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-white text-sm">
                        {referral.referee?.username || 'Anonymous'}
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                        {new Date(referral.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded ${
                          referral.status === 'COMPLETED'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                            : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                        }`}
                      >
                        {referral.status}
                      </span>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white mt-2">
                        +Rs {referral.commissionEarned}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <Share2 className="mx-auto h-12 w-12 text-zinc-400 mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">Your referral code will be generated automatically</p>
          <button
            onClick={fetchStats}
            className="px-4 py-2 bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white rounded-lg font-medium"
          >
            Generate Code
          </button>
        </div>
      )}
    </div>
  )
}
