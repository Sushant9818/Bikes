'use client'

import { useEffect, useState } from 'react'
import { Gift, AlertCircle, Loader, Award, Flame } from 'lucide-react'

interface Transaction {
  id: number
  points: number
  reason: string
  createdAt: string
}

interface Redemption {
  id: number
  pointsUsed: number
  discountAmount: number
  status: string
  createdAt: string
}

interface LoyaltyAccount {
  totalPoints: number
  availablePoints: number
  tier: string
  joinedAt: string
  transactions: Transaction[]
  redemptions: Redemption[]
}

const tierColors: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
  BRONZE: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-700 dark:text-amber-300',
    icon: <Flame className="w-6 h-6 text-amber-500" />,
  },
  SILVER: {
    bg: 'bg-slate-50 dark:bg-slate-900/20',
    text: 'text-slate-700 dark:text-slate-300',
    icon: <Award className="w-6 h-6 text-slate-400" />,
  },
  GOLD: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    text: 'text-yellow-700 dark:text-yellow-300',
    icon: <Award className="w-6 h-6 text-yellow-500" />,
  },
  PLATINUM: {
    bg: 'bg-cyan-50 dark:bg-cyan-900/20',
    text: 'text-cyan-700 dark:text-cyan-300',
    icon: <Award className="w-6 h-6 text-cyan-400" />,
  },
}

const tierBenefits: Record<string, { name: string; benefits: string[] }> = {
  BRONZE: {
    name: 'Bronze Member',
    benefits: ['1 point per Rs 100 spent', 'Birthday bonus 50 points'],
  },
  SILVER: {
    name: 'Silver Member',
    benefits: ['1.5 points per Rs 100 spent', 'Free shipping on select items', 'Birthday bonus 100 points'],
  },
  GOLD: {
    name: 'Gold Member',
    benefits: ['2 points per Rs 100 spent', 'Free shipping on all orders', 'Early access to sales', 'Birthday bonus 200 points'],
  },
  PLATINUM: {
    name: 'Platinum Member',
    benefits: ['2.5 points per Rs 100 spent', 'Free shipping on all orders', 'VIP support', 'Exclusive events', 'Birthday bonus 500 points'],
  },
}

export default function LoyaltyProgram() {
  const [loyalty, setLoyalty] = useState<LoyaltyAccount | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchLoyalty()
  }, [])

  const fetchLoyalty = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loyalty/account')
      if (!response.ok) throw new Error('Failed to fetch loyalty account')
      const data = await response.json()
      setLoyalty(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load loyalty account')
    } finally {
      setLoading(false)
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

  if (!loyalty) return null

  const tierInfo = tierColors[loyalty.tier] || tierColors.BRONZE
  const tierBenefit = tierBenefits[loyalty.tier] || tierBenefits.BRONZE

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
      <div className="flex items-center gap-3 mb-6">
        <Gift className="w-6 h-6 text-[#C70010]" />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Loyalty Program</h2>
      </div>

      {/* Tier Card */}
      <div className={`rounded-lg p-6 mb-8 ${tierInfo.bg} border-2 border-transparent`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {tierInfo.icon}
              <span className={`text-lg font-semibold ${tierInfo.text}`}>{tierBenefit.name}</span>
            </div>
            <p className={`text-sm ${tierInfo.text} mb-4`}>Member since {new Date(loyalty.joinedAt).toLocaleDateString()}</p>
            <div className="space-y-1">
              {tierBenefit.benefits.map((benefit, idx) => (
                <p key={idx} className={`text-sm ${tierInfo.text}`}>
                  • {benefit}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Points Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-900/10 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
          <p className="text-xs text-purple-600 dark:text-purple-400 uppercase font-semibold mb-1">Total Points</p>
          <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">{loyalty.totalPoints.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-900/10 rounded-lg p-4 border border-green-200 dark:border-green-800">
          <p className="text-xs text-green-600 dark:text-green-400 uppercase font-semibold mb-1">Available Points</p>
          <p className="text-2xl font-bold text-green-900 dark:text-green-300">{loyalty.availablePoints.toLocaleString()}</p>
        </div>
      </div>

      {/* Transactions and Redemptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Transactions */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Recent Points Earned</h3>
          {loyalty.transactions.length > 0 ? (
            <div className="space-y-3">
              {loyalty.transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-start justify-between"
                >
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-white text-sm">{transaction.reason}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">+{transaction.points}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center py-6">No transactions yet</p>
          )}
        </div>

        {/* Redemptions */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Recent Redemptions</h3>
          {loyalty.redemptions.length > 0 ? (
            <div className="space-y-3">
              {loyalty.redemptions.map((redemption) => (
                <div
                  key={redemption.id}
                  className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-start justify-between"
                >
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-white text-sm">Points Redeemed</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      {new Date(redemption.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">-{redemption.pointsUsed}</p>
                    <p className="text-xs text-green-600 dark:text-green-400">Rs {redemption.discountAmount}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center py-6">No redemptions yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
