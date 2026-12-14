'use client'

import { useState } from 'react'
import { Plus, Minus, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface InventoryAdjustmentProps {
  partId: number
  currentStock: number
  minStock: number
  partName: string
}

export default function InventoryAdjustment({
  partId,
  currentStock,
  minStock,
  partName,
}: InventoryAdjustmentProps) {
  const [quantity, setQuantity] = useState(0)
  const [reason, setReason] = useState('Manual adjustment')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleAdjust = async (change: number) => {
    if (change === 0) return

    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch(`/api/admin/parts/${partId}/inventory`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantityChange: change,
          reason: reason || 'Manual adjustment',
          notes: notes || undefined,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to adjust inventory')
      }

      const data = await res.json()
      setMessage({ type: 'success', text: `Stock updated: ${data.previousQuantity} → ${data.newQuantity}` })
      setQuantity(0)
      setReason('Manual adjustment')
      setNotes('')

      // Reload parent component data
      window.location.reload()
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to adjust inventory',
      })
    } finally {
      setLoading(false)
    }
  }

  const isLowStock = currentStock <= minStock
  const isOutOfStock = currentStock === 0

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
          Inventory Management
        </h3>
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Current Stock</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{currentStock}</p>
          </div>
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Min Stock</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{minStock}</p>
          </div>
          {isOutOfStock ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 rounded-full">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-sm font-medium text-red-700 dark:text-red-400">Out of Stock</span>
            </div>
          ) : isLowStock ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
              <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Low Stock</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-400">In Stock</span>
            </div>
          )}
        </div>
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
          <span
            className={`text-sm ${
              message.type === 'success'
                ? 'text-green-700 dark:text-green-300'
                : 'text-red-700 dark:text-red-300'
            }`}
          >
            {message.text}
          </span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block mb-2">
            Reason for Adjustment
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          >
            <option value="Manual adjustment">Manual adjustment</option>
            <option value="Stock received">Stock received</option>
            <option value="Damage/Loss">Damage/Loss</option>
            <option value="Inventory correction">Inventory correction</option>
            <option value="Return">Return</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block mb-2">
            Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about this adjustment..."
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => handleAdjust(-10)}
            disabled={loading || currentStock < 10}
            variant="outline"
            className="flex-1"
          >
            <Minus className="w-4 h-4 mr-2" />
            Remove 10
          </Button>
          <Button
            onClick={() => handleAdjust(-1)}
            disabled={loading || currentStock < 1}
            variant="outline"
            className="flex-1"
          >
            <Minus className="w-4 h-4 mr-2" />
            Remove 1
          </Button>
          <Button
            onClick={() => handleAdjust(1)}
            disabled={loading}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add 1
          </Button>
          <Button
            onClick={() => handleAdjust(10)}
            disabled={loading}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add 10
          </Button>
        </div>
      </div>
    </div>
  )
}
