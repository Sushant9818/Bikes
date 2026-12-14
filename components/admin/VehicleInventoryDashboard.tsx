'use client'

import { useEffect, useState } from 'react'
import { Plus, Minus, TrendingUp, AlertTriangle } from 'lucide-react'

interface VehicleInventory {
  id: number
  modelName: string
  currentStock: number
  minStock: number
  status: string
  outOfStock: boolean
  price: number
  costPrice?: number
}

interface CostData {
  modelName: string
  sellingPrice: number
  costPrice?: number
  profitPerUnit: number
  profitMargin: number
  totalInventoryValue: number
  totalProfit: number
}

export default function VehicleInventoryDashboard({ vehicleId }: { vehicleId: number }) {
  const [inventory, setInventory] = useState<VehicleInventory | null>(null)
  const [cost, setCost] = useState<CostData | null>(null)
  const [loading, setLoading] = useState(true)
  const [reason, setReason] = useState('Sale')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchData()
  }, [vehicleId])

  const fetchData = async () => {
    try {
      const [invRes, costRes] = await Promise.all([
        fetch(`/api/admin/vehicles/${vehicleId}/inventory`, { credentials: 'include' }),
        fetch(`/api/admin/vehicles/${vehicleId}/cost`, { credentials: 'include' }),
      ])
      if (invRes.ok) setInventory(await invRes.json())
      if (costRes.ok) setCost(await costRes.json())
    } catch (err) {
      console.error('Failed to fetch vehicle data:', err)
    } finally {
      setLoading(false)
    }
  }

  const adjustStock = async (change: number) => {
    try {
      const res = await fetch(`/api/admin/vehicles/${vehicleId}/inventory`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantityChange: change,
          reason,
          notes: '',
        }),
      })
      if (res.ok) {
        await fetchData()
        setQuantity(1)
      }
    } catch (err) {
      console.error('Failed to adjust stock:', err)
    }
  }

  if (loading) return <div className="text-zinc-600 dark:text-zinc-300">Loading...</div>
  if (!inventory) return <div className="text-red-600">Failed to load inventory</div>

  return (
    <div className="space-y-6">
      {/* Stock Status */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Stock Status</h3>
          {inventory.status === 'LOW_STOCK' && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-full text-sm font-medium">
              <AlertTriangle className="w-4 h-4" /> Low Stock
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Current Stock</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{inventory.currentStock}</p>
          </div>
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Minimum Stock</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{inventory.minStock}</p>
          </div>
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Unit Price</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">Rs {inventory.price}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Adjust Stock</label>
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => adjustStock(-quantity)}
              className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center gap-2"
            >
              <Minus className="w-4 h-4" /> Remove
            </button>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-20 px-2 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
            <button
              onClick={() => adjustStock(quantity)}
              className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          >
            <option>Sale</option>
            <option>Return</option>
            <option>Damage</option>
            <option>Stock Check</option>
          </select>
        </div>
      </div>

      {/* Cost Tracking */}
      {cost && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Cost Tracking
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Selling Price</p>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Rs {cost.sellingPrice}</p>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Cost Price</p>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Rs {cost.costPrice || '-'}</p>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Profit/Unit</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">Rs {cost.profitPerUnit}</p>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Margin %</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{cost.profitMargin}%</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Total Inventory Value</p>
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Rs {cost.totalInventoryValue.toFixed(2)}</p>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Total Potential Profit</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">Rs {cost.totalProfit.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
