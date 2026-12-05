'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Eye, Trash2, CheckCircle, Clock, PlayCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface WalkIn {
  id: number
  clientUsername: string
  phoneNumber: string
  bikeModel: string
  description: string
  preferredDate?: string
  preferredTime?: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED'
  paidAmount?: number
  paymentMethod?: string
  paidDate?: string
  serviceNotes?: string
  createdAt: string
}

export default function WalkInsPage() {
  const [walkIns, setWalkIns] = useState<WalkIn[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [creating, setCreating] = useState(false)

  const [formData, setFormData] = useState({
    clientName: '',
    email: '',
    phoneNumber: '',
    bikeModel: '',
    description: '',
    scheduledDate: '',
    scheduledTime: '',
  })

  useEffect(() => {
    fetchWalkIns()
  }, [])

  const fetchWalkIns = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/walk-ins')
      if (!res.ok) throw new Error('Failed to fetch walk-ins')
      const data = await res.json()
      setWalkIns(data.walkIns || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load walk-ins')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateWalkin = async () => {
    if (!formData.clientName || !formData.email || !formData.phoneNumber || !formData.bikeModel || !formData.description) {
      setError('Please fill in all required fields')
      return
    }

    setCreating(true)
    setError('')
    try {
      const res = await fetch('/api/admin/walk-ins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to create walk-in')
      await fetchWalkIns()
      setFormData({ clientName: '', email: '', phoneNumber: '', bikeModel: '', description: '', scheduledDate: '', scheduledTime: '' })
      setShowCreateForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create walk-in')
    } finally {
      setCreating(false)
    }
  }


  const handleDeleteWalkin = async (id: number) => {
    if (!confirm('Are you sure?')) return
    setError('')
    try {
      const res = await fetch(`/api/admin/walk-ins/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      await fetchWalkIns()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
    }
  }

  const getPaymentInfo = (walkin: WalkIn) => {
    if (!walkin.serviceNotes?.startsWith('PAYMENT_RECORD:')) return null
    try {
      const json = walkin.serviceNotes.replace('PAYMENT_RECORD: ', '')
      return JSON.parse(json)
    } catch {
      return null
    }
  }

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

  const filteredWalkIns = walkIns.filter(w =>
    w.clientUsername?.toLowerCase().includes(search.toLowerCase()) ||
    w.phoneNumber?.includes(search) ||
    w.bikeModel?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Appointments</h1>
          <p className="text-zinc-600 dark:text-zinc-300">Manage walk-in service appointments</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)} className="bg-green-600 hover:bg-green-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Create Walk-In
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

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
          <p className="text-zinc-600 dark:text-zinc-300">Loading walk-ins...</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden dark:border-zinc-800 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Bike</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Payment</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredWalkIns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-300">
                    No walk-in appointments yet
                  </td>
                </tr>
              ) : (
                filteredWalkIns.map((walkin) => {
                  const paymentInfo = getPaymentInfo(walkin)
                  return (
                    <tr key={walkin.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">{walkin.clientUsername}</td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{walkin.phoneNumber}</td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{walkin.bikeModel}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-2 rounded text-xs font-medium flex items-center gap-2 w-fit ${statusColors[walkin.status]}`}>
                          {statusIcons[walkin.status]}
                          {walkin.status === 'COMPLETED' && paymentInfo
                            ? `Paid - Rs ${paymentInfo.paidAmount} - ${paymentInfo.paymentMethod}`
                            : walkin.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                        {paymentInfo?.paidAmount ? `Rs ${paymentInfo.paidAmount}` : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <Link
                          href={`/admin/walk-ins/${walkin.id}`}
                          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                        >
                          <Eye className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                        </Link>
                        <button
                          onClick={() => handleDeleteWalkin(walkin.id)}
                          className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-md w-full p-6 space-y-4 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Create Walk-In</h2>
            <div className="space-y-3">
              <Input placeholder="Customer Name *" value={formData.clientName} onChange={(e) => setFormData({...formData, clientName: e.target.value})} />
              <Input placeholder="Email *" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              <Input placeholder="Phone *" value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
              <Input placeholder="Bike Model *" value={formData.bikeModel} onChange={(e) => setFormData({...formData, bikeModel: e.target.value})} />
              <Input placeholder="Scheduled Date" type="date" value={formData.scheduledDate} onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})} />
              <textarea placeholder="Description *" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100" rows={3} />
              <div className="flex gap-2">
                <Button onClick={handleCreateWalkin} disabled={creating} className="flex-1 bg-green-600 hover:bg-green-700 text-white">{creating ? 'Creating...' : 'Create'}</Button>
                <Button onClick={() => setShowCreateForm(false)} variant="outline" className="flex-1">Cancel</Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
