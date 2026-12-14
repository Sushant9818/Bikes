'use client'

import { useEffect, useState } from 'react'
import { Calendar, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HistoryItem {
  id: number
  quantityChange: number
  reason: string
  notes?: string | null
  createdAt: string
  balance: number
}

interface StockHistoryProps {
  partId: number
}

export default function StockHistory({ partId }: StockHistoryProps) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [limit, setLimit] = useState(50)

  useEffect(() => {
    fetchHistory()
  }, [partId, limit])

  const fetchHistory = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/parts/${partId}/history?limit=${limit}&offset=0`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Failed to fetch history')
      const data = await res.json()
      setHistory(data.history)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  const getReasonColor = (reason: string) => {
    if (reason.includes('received') || reason.includes('purchase')) {
      return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
    }
    if (reason.includes('Damage') || reason.includes('Loss')) {
      return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
    }
    return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
  }

  const getReasonIcon = (reason: string) => {
    if (reason.includes('received') || reason.includes('purchase')) {
      return <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
    }
    if (reason.includes('Damage') || reason.includes('Loss')) {
      return <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
    }
    return <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
  }

  if (loading) {
    return <div className="text-center py-8 text-zinc-600 dark:text-zinc-300">Loading history...</div>
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Stock History
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Track all inventory changes</p>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-600 dark:text-zinc-300">No history records found</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-6">
            {history.map((item) => {
              const date = new Date(item.createdAt)
              const isPositive = item.quantityChange > 0

              return (
                <div
                  key={item.id}
                  className={`border rounded-lg p-4 flex items-start justify-between ${getReasonColor(item.reason)}`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    {getReasonIcon(item.reason)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.reason}</p>
                        <span
                          className={`text-sm font-semibold ${
                            isPositive
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {isPositive ? '+' : ''}{item.quantityChange}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">
                        {date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {item.notes && (
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 italic">"{item.notes}"</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      Balance: {item.balance}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {history.length >= limit && (
            <Button
              onClick={() => setLimit((prev) => prev + 50)}
              variant="outline"
              className="w-full"
            >
              Load More History
            </Button>
          )}
        </>
      )}
    </div>
  )
}
