'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, AlertCircle, CheckCircle, Clock, PlayCircle } from 'lucide-react'
import { formatNPR } from '@/lib/currency'

interface WalkIn {
  id: number
  clientUsername: string
  phoneNumber: string
  bikeModel: string
  description: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED'
  serviceNotes?: string
  createdAt: string
}

export default function WalkInDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [walkin, setWalkin] = useState<WalkIn | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [paidAmount, setPaidAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [paymentError, setPaymentError] = useState('')

  useEffect(() => {
    fetchWalkin()
  }, [id])

  const fetchWalkin = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/walk-ins/${id}`)
      if (!res.ok) throw new Error('Failed to fetch walk-in')
      const data = await res.json()
      setWalkin(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load walk-in')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (newStatus: string) => {
    if (!walkin) return

    // Show payment dialog before completing
    if (newStatus === 'COMPLETED') {
      setShowPaymentDialog(true)
      return
    }

    // For other transitions, proceed normally
    await updateWalkInStatus(newStatus)
  }

  const updateWalkInStatus = async (newStatus: string) => {
    setUpdating(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/walk-ins/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Failed to update status')

      if (newStatus === 'COMPLETED') {
        await fetch(`/api/admin/walk-ins/${id}/notify`, { method: 'POST' }).catch(() => {})
      }

      await fetchWalkin()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  const handleCompleteWithPayment = async () => {
    if (!paidAmount) {
      setPaymentError('Please enter amount paid')
      return
    }

    const amount = parseFloat(paidAmount)
    if (isNaN(amount) || amount <= 0) {
      setPaymentError('Please enter valid amount')
      return
    }

    setPaymentError('')
    setUpdating(true)

    try {
      const res = await fetch(`/api/admin/walk-ins/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'COMPLETED',
          paidAmount: amount,
          paymentMethod,
          paidDate: new Date().toISOString(),
        }),
      })

      if (!res.ok) throw new Error('Failed to complete walk-in')

      await fetch(`/api/admin/walk-ins/${id}/notify`, { method: 'POST' }).catch(() => {})

      setShowPaymentDialog(false)
      await fetchWalkin()
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to complete walk-in'
      setPaymentError(errorMsg)
    } finally {
      setUpdating(false)
    }
  }

  const getPaymentInfo = () => {
    if (!walkin?.serviceNotes?.includes('PAYMENT_RECORD:')) return null
    try {
      const json = walkin.serviceNotes.split('PAYMENT_RECORD: ')[1]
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Loading...</h1>
        </div>
      </div>
    )
  }

  if (!walkin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold text-red-600 dark:text-red-400">Walk-In Not Found</h1>
        </div>
      </div>
    )
  }

  const paymentInfo = getPaymentInfo()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Details</h1>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Customer Info */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800 space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Customer Info</h2>
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">Name</p>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{walkin.clientUsername}</p>
          </div>
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">Phone</p>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{walkin.phoneNumber}</p>
          </div>
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">Bike Model</p>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{walkin.bikeModel}</p>
          </div>
          {walkin.description && (
            <div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">Description</p>
              <p className="text-sm text-zinc-900 dark:text-zinc-100">{walkin.description}</p>
            </div>
          )}
        </div>

        {/* Status */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800 space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Status</h2>
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-3 py-2 rounded text-sm font-medium flex items-center gap-2 ${statusColors[walkin.status]}`}>
              {statusIcons[walkin.status]}
              {walkin.status}
            </span>
          </div>

          <div className="space-y-2">
            {walkin.status === 'SCHEDULED' && (
              <Button
                onClick={() => handleUpdateStatus('IN_PROGRESS')}
                disabled={updating}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
              >
                Mark In Progress
              </Button>
            )}
            {['SCHEDULED', 'IN_PROGRESS'].includes(walkin.status) && (
              <Button
                onClick={() => handleUpdateStatus('COMPLETED')}
                disabled={updating}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                Mark Completed & Record Payment
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Payment Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800 space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Payment</h2>

        {paymentInfo && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400">Amount Paid</p>
            <p className="text-lg font-semibold text-green-700 dark:text-green-300">{formatNPR(paymentInfo.paidAmount)}</p>
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Payment Method</p>
              <p className="font-medium text-green-700 dark:text-green-300">{paymentInfo.paymentMethod}</p>
            </div>
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Payment Date</p>
              <p className="font-medium text-green-700 dark:text-green-300">{new Date(paymentInfo.paidDate).toLocaleString()}</p>
            </div>
          </div>
        )}

        {!paymentInfo && walkin.status === 'COMPLETED' && (
          <p className="text-sm text-zinc-600 dark:text-zinc-300">No payment recorded for this walk-in.</p>
        )}
      </div>

      {/* Payment Dialog */}
      {showPaymentDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Complete Walk-In & Record Payment
            </h3>

            {paymentError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400">{paymentError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
                  Payment Method
                </label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                    <SelectItem value="ESEWA">eSewa</SelectItem>
                    <SelectItem value="KHALTI">Khalti</SelectItem>
                    <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2">
                  Amount Paid (Rs)
                </label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-700">
              <Button
                variant="outline"
                onClick={() => {
                  setShowPaymentDialog(false)
                  setPaymentError('')
                }}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCompleteWithPayment}
                disabled={updating}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                {updating ? 'Completing...' : 'Complete & Save'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
