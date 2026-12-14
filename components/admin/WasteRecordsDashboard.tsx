'use client'

import { useEffect, useState } from 'react'
import { Trash2, TrendingDown, Calendar } from 'lucide-react'

interface WasteRecord {
  id: number
  partId?: number
  vehicleId?: number
  partName?: string
  modelName?: string
  quantity: number
  reason: string
  costImpact: number
  date: string
}

interface Summary {
  reason: string
  count: number
  totalQuantity: number
  totalCost: number
}

export default function WasteRecordsDashboard({ type = 'parts' }: { type?: 'parts' | 'vehicles' }) {
  const [records, setRecords] = useState<WasteRecord[]>([])
  const [summary, setSummary] = useState<Summary[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [itemId, setItemId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [reason, setReason] = useState('DAMAGE')
  const [notes, setNotes] = useState('')

  const endpoint = type === 'parts' ? '/api/admin/parts/waste' : '/api/admin/vehicles/waste'

  useEffect(() => {
    fetchRecords()
  }, [])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const res = await fetch(endpoint, { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setRecords(data.records)
        setSummary(data.summary)
      }
    } catch (err) {
      console.error('Failed to fetch waste records:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = type === 'parts' 
        ? { partId: parseInt(itemId), quantity: parseInt(quantity as any), reason, notes }
        : { vehicleId: parseInt(itemId), quantity: parseInt(quantity as any), reason, notes }
      
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        await fetchRecords()
        setItemId('')
        setQuantity(1)
        setReason('DAMAGE')
        setNotes('')
        setShowForm(false)
      }
    } catch (err) {
      console.error('Failed to record waste:', err)
    }
  }

  if (loading) return <div className="text-zinc-600 dark:text-zinc-300">Loading...</div>

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summary.map((s) => (
          <div key={s.reason} className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">{s.reason}</p>
            <div className="space-y-2">
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{s.count}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {s.totalQuantity} units · Rs {s.totalCost.toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Record Button & Form */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
            Record Waste/Damage
          </h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
          >
            {showForm ? 'Cancel' : 'New Record'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  {type === 'parts' ? 'Part ID' : 'Vehicle ID'}
                </label>
                <input
                  type="number"
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  required
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
              >
                <option value="DAMAGE">Damage</option>
                <option value="EXPIRY">Expiry</option>
                <option value="QUALITY_ISSUE">Quality Issue</option>
                <option value="OBSOLETE">Obsolete</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                rows={2}
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium"
            >
              Record Waste
            </button>
          </form>
        )}
      </div>

      {/* Records Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          Recent Records
        </h3>

        {records.length === 0 ? (
          <p className="text-zinc-600 dark:text-zinc-400 text-center py-4">No waste records yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {type === 'parts' ? 'Part' : 'Vehicle'}
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Qty</th>
                  <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Reason</th>
                  <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Cost Impact</th>
                  <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Date</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100 font-medium">
                      {type === 'parts' ? r.partName : r.modelName}
                    </td>
                    <td className="py-3 px-4 text-right text-zinc-700 dark:text-zinc-300">{r.quantity}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded text-xs font-medium">
                        {r.reason}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-red-600 dark:text-red-400 font-medium">
                      Rs {r.costImpact.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
