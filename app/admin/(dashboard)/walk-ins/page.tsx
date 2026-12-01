'use client'

import { useState, useEffect } from 'react'
import { Plus, Eye, Trash2, CheckCircle, Clock, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface WalkIn {
  id: number
  clientName: string
  phoneNumber: string
  bikeModel: string
  description: string
  scheduledDate?: string
  scheduledTime?: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED'
  paidAmount?: number
  paymentMethod?: string
  paidDate?: string
  createdAt: string
}

export default function WalkInsPage() {
  const [walkIns, setWalkIns] = useState<WalkIn[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedWalkin, setSelectedWalkin] = useState<WalkIn | null>(null)

  useEffect(() => {
    // TODO: Fetch walk-ins from API
    setLoading(false)
  }, [])

  const statusColors: Record<string, string> = {
    SCHEDULED: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    IN_PROGRESS: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    COMPLETED: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  }

  const statusIcons: Record<string, React.ReactNode> = {
    SCHEDULED: <Clock className="w-4 h-4" />,
    IN_PROGRESS: <PlayCircle className="w-4 h-4" />,
    COMPLETED: <CheckCircle className="w-4 h-4" />,
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Appointments</h1>
          <p className="text-zinc-600 dark:text-zinc-400">Manage walk-in service appointments</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Create Walk-In
        </Button>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search by name, phone, or bike model..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-zinc-600 dark:text-zinc-400">Loading walk-ins...</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden dark:border-zinc-800 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Bike Model
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {walkIns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-400">
                    No walk-in appointments yet
                  </td>
                </tr>
              ) : (
                walkIns.map((walkin) => (
                  <tr key={walkin.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                    <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">{walkin.clientName}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{walkin.phoneNumber}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{walkin.bikeModel}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 w-fit ${statusColors[walkin.status]}`}>
                        {statusIcons[walkin.status]}
                        {walkin.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {walkin.paidAmount ? `Rs ${walkin.paidAmount}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm flex gap-2">
                      <button
                        onClick={() => setSelectedWalkin(walkin)}
                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                      >
                        <Eye className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                      </button>
                      <button className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedWalkin && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-2xl w-full p-6 space-y-6 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Details</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedWalkin.clientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bike</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedWalkin.bikeModel}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                <p className="text-sm text-zinc-900 dark:text-zinc-100">{selectedWalkin.phoneNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                <p className={`text-sm font-semibold flex items-center gap-1 w-fit ${statusColors[selectedWalkin.status]}`}>
                  {statusIcons[selectedWalkin.status]}
                  {selectedWalkin.status}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-semibold mb-3">Status Actions</h3>
              <div className="flex gap-2">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                  → In Progress
                </Button>
                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                  → Completed
                </Button>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-semibold mb-3">Payment</h3>
              <div className="space-y-2">
                <Input placeholder="Amount (Rs)" type="number" />
                <select className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100">
                  <option>CASH</option>
                  <option>CARD</option>
                  <option>UPI</option>
                  <option>ESEWA</option>
                  <option>KHALTI</option>
                </select>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">Record Payment</Button>
              </div>
            </div>

            <Button
              onClick={() => setSelectedWalkin(null)}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
