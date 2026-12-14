'use client'

import { useState, useEffect } from 'react'
import { DollarSign, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CostTrackingProps {
  partId: number
  sellingPrice: number
}

interface CostData {
  costPrice: number | null
  profitPerUnit: number | null
  profitMargin: string | null
  totalInventoryValue: number | null
  totalProfit: number | null
  currentStock: number
  partName: string
}

export default function CostTracking({ partId, sellingPrice }: CostTrackingProps) {
  const [costPrice, setCostPrice] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState<CostData | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchCostData()
  }, [partId])

  const fetchCostData = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/parts/${partId}/cost`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch cost data')
      const result = await res.json()
      setData(result)
      setCostPrice(result.costPrice?.toString() || '')
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load cost data' })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!costPrice) {
      setMessage({ type: 'error', text: 'Cost price is required' })
      return
    }

    const cost = parseFloat(costPrice)
    if (isNaN(cost) || cost < 0) {
      setMessage({ type: 'error', text: 'Cost price must be a valid non-negative number' })
      return
    }

    if (cost > sellingPrice) {
      setMessage({ type: 'error', text: 'Cost price cannot be higher than selling price' })
      return
    }

    setSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch(`/api/admin/parts/${partId}/cost`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ costPrice: cost }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update cost')
      }

      const result = await res.json()
      setData(result)
      setMessage({ type: 'success', text: 'Cost price updated successfully' })
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to update cost' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-zinc-600 dark:text-zinc-300">Loading cost data...</div>
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
          Profit & Cost Tracking
        </h3>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg mb-4 flex items-start gap-2 ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          )}
          <span className={`text-sm ${message.type === 'success' ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
            {message.text}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Selling Price</p>
          <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Rs {sellingPrice.toFixed(2)}</p>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Cost Price</p>
          <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {data?.costPrice ? `Rs ${data.costPrice.toFixed(2)}` : '—'}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${data?.profitPerUnit ? 'bg-green-50 dark:bg-green-900/20' : 'bg-zinc-50 dark:bg-zinc-800'}`}>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Profit/Unit</p>
          <p className={`text-lg font-bold ${data?.profitPerUnit ? 'text-green-600 dark:text-green-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
            {data?.profitPerUnit ? `Rs ${data.profitPerUnit.toFixed(2)}` : '—'}
          </p>
        </div>

        <div className={`p-4 rounded-lg ${data?.profitMargin ? 'bg-green-50 dark:bg-green-900/20' : 'bg-zinc-50 dark:bg-zinc-800'}`}>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Profit Margin</p>
          <p className={`text-lg font-bold ${data?.profitMargin ? 'text-green-600 dark:text-green-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
            {data?.profitMargin ? `${data.profitMargin}%` : '—'}
          </p>
        </div>
      </div>

      {data && data.totalProfit !== null && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Total Inventory Value</p>
            <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
              Rs {data.totalInventoryValue?.toFixed(2) || '0'}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-sm text-green-600 dark:text-green-400 mb-1">Total Potential Profit</p>
            <p className="text-xl font-bold text-green-700 dark:text-green-300">
              Rs {data.totalProfit?.toFixed(2) || '0'}
            </p>
          </div>
        </div>
      )}

      <div className="border-t border-zinc-200 dark:border-zinc-700 pt-6">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block mb-2">
          Set Cost Price
        </label>
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              placeholder="Enter cost price..."
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600"
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={submitting || !costPrice}
            className="bg-green-600 hover:bg-green-700"
          >
            {submitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          Cost price must be less than or equal to Rs {sellingPrice.toFixed(2)}
        </p>
      </div>
    </div>
  )
}
