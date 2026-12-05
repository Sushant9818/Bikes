'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Check, X, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatNPR } from '@/lib/currency'

interface PaymentRecord {
  id: number
  clientUsername: string
  bikeModel: string
  status: string
  estimatedCost: number | null
  serviceNotes: string | null
  createdAt: string
}

interface ConfirmDialog {
  show: boolean
  appointmentId: number | null
  clientName: string
}

export default function AppointmentsPaymentsDashboard() {
  const [appointments, setAppointments] = useState<PaymentRecord[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleting, setDeleting] = useState<number | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({ show: false, appointmentId: null, clientName: '' })

  useEffect(() => {
    fetchAppointments()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [appointments, search, statusFilter])

  const fetchAppointments = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/appointments')
      if (!res.ok) throw new Error('Failed to fetch appointments')
      const data = await res.json()
      setAppointments(data.appointments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const filterAppointments = () => {
    let filtered = appointments.filter((apt) => {
      const matchesSearch = apt.clientUsername.toLowerCase().includes(search.toLowerCase()) ||
        apt.bikeModel.toLowerCase().includes(search.toLowerCase())
      const hasPayment = !!parsePaymentInfo(apt.serviceNotes)

      if (statusFilter === 'all') return matchesSearch
      if (statusFilter === 'paid') {
        return matchesSearch && hasPayment
      }
      if (statusFilter === 'completed') {
        return matchesSearch && apt.status === 'COMPLETED'
      }
      if (statusFilter === 'unpaid') {
        return matchesSearch && apt.status === 'COMPLETED' && !hasPayment
      }
      return matchesSearch
    })
    setFilteredAppointments(filtered)
  }

  const parsePaymentInfo = (serviceNotes: string | null) => {
    if (!serviceNotes || !serviceNotes.startsWith('PAYMENT_RECORD:')) {
      return null
    }
    try {
      const json = serviceNotes.replace('PAYMENT_RECORD: ', '')
      return JSON.parse(json)
    } catch {
      return null
    }
  }

  const getTotalPaid = () => {
    return filteredAppointments.reduce((sum, apt) => {
      const payment = parsePaymentInfo(apt.serviceNotes)
      return sum + (payment?.paidAmount || 0)
    }, 0)
  }

  const getPaidCount = () => {
    return filteredAppointments.filter((apt) => !!parsePaymentInfo(apt.serviceNotes)).length
  }

  const handleRemovePayment = async (appointmentId: number) => {
    setDeleting(appointmentId)
    setError('')
    try {
      const res = await fetch(`/api/admin/appointments/${appointmentId}/remove-payment`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to remove payment')

      // Update local state
      setAppointments(appointments.map(apt =>
        apt.id === appointmentId ? { ...apt, serviceNotes: null } : apt
      ))
      setConfirmDialog({ show: false, appointmentId: null, clientName: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove payment')
    } finally {
      setDeleting(null)
    }
  }

  const openConfirmDialog = (appointmentId: number, clientName: string) => {
    setConfirmDialog({ show: true, appointmentId, clientName })
  }

  const closeConfirmDialog = () => {
    setConfirmDialog({ show: false, appointmentId: null, clientName: '' })
  }

  if (loading) {
    return (
      <div className="py-12 px-4 text-center">
        <p className="text-zinc-600 dark:text-zinc-300">Loading appointments...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Appointment Payments</h1>
          <p className="text-zinc-600 dark:text-zinc-300">Track payment records</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Total Appointments</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{appointments.length}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Paid Appointments</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{getPaidCount()}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Total Amount Received</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{formatNPR(getTotalPaid())}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search by name or bike model..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAppointments}
            className="text-red-600 dark:text-red-400"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="border rounded-lg overflow-hidden dark:border-zinc-800 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Client
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Bike Model
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Status
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Paid Amount
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Payment Method
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Date
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-300">
                  No appointments found
                </td>
              </tr>
            ) : (
              filteredAppointments.map((apt) => {
                const payment = parsePaymentInfo(apt.serviceNotes)
                const isPaid = !!payment
                return (
                  <tr key={apt.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {apt.clientUsername}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {apt.bikeModel}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-2 rounded text-xs font-medium ${
                        isPaid
                          ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {apt.estimatedCost ? formatNPR(apt.estimatedCost) : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {payment && payment.paidAmount ? formatNPR(payment.paidAmount) : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {payment && payment.paymentMethod ? payment.paymentMethod : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {payment && payment.paidDate
                        ? new Date(payment.paidDate).toLocaleDateString()
                        : new Date(apt.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {isPaid ? (
                        <button
                          onClick={() => openConfirmDialog(apt.id, apt.clientUsername)}
                          disabled={deleting === apt.id}
                          className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50"
                          aria-label="Remove payment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-zinc-400 dark:text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialog */}
      {confirmDialog.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg max-w-sm mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                Remove Payment Record
              </h3>
              <p className="text-zinc-600 dark:text-zinc-300 mb-6">
                Are you sure you want to remove the payment record for <strong>{confirmDialog.clientName}</strong>? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={closeConfirmDialog}
                  disabled={deleting === confirmDialog.appointmentId}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (confirmDialog.appointmentId !== null) {
                      handleRemovePayment(confirmDialog.appointmentId)
                    }
                  }}
                  disabled={deleting === confirmDialog.appointmentId}
                >
                  {deleting === confirmDialog.appointmentId ? 'Removing...' : 'Remove'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
