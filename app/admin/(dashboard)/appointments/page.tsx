'use client'

import { useState, useEffect } from 'react'
import { Suspense } from 'react'
import { AlertCircle, X, Eye, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AppointmentsTable } from '@/components/admin/AppointmentsTable'
import { AppointmentsPaymentsDashboard } from '@/components/admin/AppointmentsPaymentsDashboard'
import { formatNPR } from '@/lib/currency'

interface CancelledAppointment {
  id: number
  clientUsername: string
  bikeModel: string
  preferredDate: string
  preferredTime: string
  reason?: string
  cancelledAt: string
}

export default function AppointmentsPage() {
  const [activeTab, setActiveTab] = useState<'list' | 'payments' | 'cancelled'>('list')
  const [cancelledAppointments, setCancelledAppointments] = useState<CancelledAppointment[]>([])
  const [filteredCancelled, setFilteredCancelled] = useState<CancelledAppointment[]>([])
  const [loadingCancelled, setLoadingCancelled] = useState(false)
  const [errorCancelled, setErrorCancelled] = useState('')
  const [searchCancelled, setSearchCancelled] = useState('')
  const [selectedCancel, setSelectedCancel] = useState<CancelledAppointment | null>(null)

  useEffect(() => {
    if (activeTab === 'cancelled') {
      fetchCancelledAppointments()
    }
  }, [activeTab])

  useEffect(() => {
    filterCancelledAppointments()
  }, [cancelledAppointments, searchCancelled])

  const fetchCancelledAppointments = async () => {
    setLoadingCancelled(true)
    setErrorCancelled('')
    try {
      const res = await fetch('/api/admin/appointments?status=CANCELLED')
      if (!res.ok) throw new Error('Failed to fetch cancelled appointments')
      const data = await res.json()
      setCancelledAppointments(data.appointments?.filter((apt: any) => apt.status === 'CANCELLED') || [])
    } catch (err) {
      setErrorCancelled(err instanceof Error ? err.message : 'Failed to load cancelled appointments')
    } finally {
      setLoadingCancelled(false)
    }
  }

  const filterCancelledAppointments = () => {
    const filtered = cancelledAppointments.filter((apt) =>
      apt.clientUsername.toLowerCase().includes(searchCancelled.toLowerCase()) ||
      apt.bikeModel.toLowerCase().includes(searchCancelled.toLowerCase())
    )
    setFilteredCancelled(filtered)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Appointments</h1>
        <p className="text-zinc-600 dark:text-zinc-300">Manage service appointments, payments, and cancellations</p>
      </div>

      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-700 overflow-x-auto">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'list'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'
          }`}
        >
          Appointments List
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'payments'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'
          }`}
        >
          Payment Records
        </button>
        <button
          onClick={() => setActiveTab('cancelled')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'cancelled'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'
          }`}
        >
          Cancelled Appointments
        </button>
      </div>

      {activeTab === 'list' && (
        <Suspense fallback={<div>Loading appointments...</div>}>
          <AppointmentsTable />
        </Suspense>
      )}

      {activeTab === 'payments' && (
        <Suspense fallback={<div>Loading payment records...</div>}>
          <AppointmentsPaymentsDashboard />
        </Suspense>
      )}

      {activeTab === 'cancelled' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <Input
              placeholder="Search by client name or bike model..."
              value={searchCancelled}
              onChange={(e) => setSearchCancelled(e.target.value)}
              className="flex-1"
            />
          </div>

          {errorCancelled && (
            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-700 dark:text-red-400">{errorCancelled}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchCancelledAppointments()}
                className="text-red-600 dark:text-red-400"
              >
                Retry
              </Button>
            </div>
          )}

          {loadingCancelled ? (
            <div className="text-center py-12">
              <p className="text-zinc-600 dark:text-zinc-300">Loading cancelled appointments...</p>
            </div>
          ) : (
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
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Cancelled On
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredCancelled.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-300">
                        No cancelled appointments
                      </td>
                    </tr>
                  ) : (
                    filteredCancelled.map((apt) => (
                      <tr key={apt.id} className="hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer">
                        <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {apt.clientUsername}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                          {apt.bikeModel}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                          {new Date(apt.preferredDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                          {apt.preferredTime}
                        </td>
                        <td className="px-6 py-4 text-sm text-red-700 dark:text-red-300">
                          {apt.reason || '—'}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                          {new Date(apt.cancelledAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <Button
                            onClick={() => setSelectedCancel(apt)}
                            variant="outline"
                            size="sm"
                            className="text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                          >
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {selectedCancel && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                Cancelled Appointment Details
              </h2>
              <button
                onClick={() => setSelectedCancel(null)}
                className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 py-4 border-y border-zinc-200 dark:border-zinc-700">
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">Client</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.clientUsername}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">Bike Model</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.bikeModel}</p>
              </div>
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">Scheduled Date & Time</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {new Date(selectedCancel.preferredDate).toLocaleDateString()} at {selectedCancel.preferredTime}
                </p>
              </div>
              {selectedCancel.reason && (
                <div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">Cancellation Reason</p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.reason}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-zinc-600 dark:text-zinc-300">Cancelled On</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {new Date(selectedCancel.cancelledAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => setSelectedCancel(null)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
