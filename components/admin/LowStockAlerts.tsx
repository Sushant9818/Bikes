'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, AlertCircle, Zap } from 'lucide-react'
import Link from 'next/link'

interface Alert {
  id: number
  partName: string
  sku: string
  currentStock: number
  minStock: number
  type: string
  price: number
  stockValue: number
  severity: 'critical' | 'warning' | 'low'
  percentOfMin: number
}

interface Summary {
  total: number
  critical: number
  warning: number
  low: number
}

export default function LowStockAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'warning' | 'critical'>('all')

  useEffect(() => {
    fetchAlerts()
  }, [filterSeverity])

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const query = filterSeverity !== 'all' ? `?severity=${filterSeverity}` : ''
      const res = await fetch(`/api/admin/parts/low-stock${query}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch alerts')
      const data = await res.json()
      setAlerts(data.alerts)
      setSummary(data.summary)
    } catch (err) {
      console.error('Failed to load low stock alerts:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-6 text-zinc-600 dark:text-zinc-300">Loading alerts...</div>
  }

  if (!summary || summary.total === 0) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <p className="text-green-700 dark:text-green-300">All stock levels normal</p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              Low Stock Alerts
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {summary.total} part{summary.total !== 1 ? 's' : ''} below minimum
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <button
            onClick={() => setFilterSeverity('all')}
            className={`p-3 rounded-lg text-left transition-colors ${
              filterSeverity === 'all'
                ? 'bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700'
                : 'bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <p className="text-sm text-zinc-600 dark:text-zinc-400">All</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{summary.total}</p>
          </button>

          <button
            onClick={() => setFilterSeverity('critical')}
            className={`p-3 rounded-lg text-left transition-colors ${
              filterSeverity === 'critical'
                ? 'bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800'
                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
            }`}
          >
            <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-1">
              <Zap className="w-4 h-4" /> Critical
            </p>
            <p className="text-2xl font-bold text-red-700 dark:text-red-300">{summary.critical}</p>
          </button>

          <button
            onClick={() => setFilterSeverity('warning')}
            className={`p-3 rounded-lg text-left transition-colors ${
              filterSeverity === 'warning'
                ? 'bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-800'
                : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
            }`}
          >
            <p className="text-sm text-amber-700 dark:text-amber-300">Warning</p>
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{summary.warning}</p>
          </button>
        </div>
      </div>

      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {alerts.map((alert) => (
          <Link
            key={alert.id}
            href={`/admin/parts/${alert.id}`}
            className="block p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  {alert.severity === 'critical' && (
                    <span className="inline-block w-2 h-2 bg-red-600 dark:bg-red-400 rounded-full" />
                  )}
                  {alert.severity === 'warning' && (
                    <span className="inline-block w-2 h-2 bg-amber-600 dark:bg-amber-400 rounded-full" />
                  )}
                  {alert.severity === 'low' && (
                    <span className="inline-block w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full" />
                  )}
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{alert.partName}</p>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">({alert.sku})</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                  <span>Stock: {alert.currentStock} / {alert.minStock}</span>
                  <div className="w-32 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        alert.severity === 'critical'
                          ? 'bg-red-600'
                          : alert.severity === 'warning'
                            ? 'bg-amber-600'
                            : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.min(alert.percentOfMin, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs">Rs {alert.stockValue.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
