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

interface WalkInForm {
  clientName: string
  clientEmail: string
  phoneNumber: string
  bikeModel: string
  bikeYear?: string
  registrationNumber?: string
  description: string
  services: string[]
  scheduledDate?: string
  scheduledTime?: string
  status?: string
  paidAmount?: number
  paymentMethod?: string
  paidDate?: string
}

export default function AppointmentsPage() {
  const [activeTab, setActiveTab] = useState<'list' | 'payments' | 'cancelled' | 'walkin'>('list')
  const [cancelledAppointments, setCancelledAppointments] = useState<CancelledAppointment[]>([])
  const [filteredCancelled, setFilteredCancelled] = useState<CancelledAppointment[]>([])
  const [loadingCancelled, setLoadingCancelled] = useState(false)
  const [errorCancelled, setErrorCancelled] = useState('')
  const [searchCancelled, setSearchCancelled] = useState('')
  const [selectedCancel, setSelectedCancel] = useState<CancelledAppointment | null>(null)

  const [walkinForm, setWalkinForm] = useState<WalkInForm>({
    clientName: '',
    clientEmail: '',
    phoneNumber: '',
    bikeModel: '',
    bikeYear: '',
    registrationNumber: '',
    description: '',
    services: [],
    scheduledDate: '',
    scheduledTime: '',
    status: 'SCHEDULED',
    paidAmount: 0,
    paymentMethod: 'CASH',
    paidDate: '',
  })
  const [walkinLoading, setWalkinLoading] = useState(false)
  const [walkinError, setWalkinError] = useState('')
  const [walkinSuccess, setWalkinSuccess] = useState('')
  const [showWalkinForm, setShowWalkinForm] = useState(false)
  const [walkinAppointments, setWalkinAppointments] = useState<any[]>([])
  const [loadingWalkins, setLoadingWalkins] = useState(false)
  const [selectedWalkin, setSelectedWalkin] = useState<any>(null)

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
        <p className="text-gray-600 dark:text-gray-400">Manage service appointments, payments, and cancellations</p>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'list'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
          }`}
        >
          Appointments List
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'payments'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
          }`}
        >
          Payment Records
        </button>
        <button
          onClick={() => setActiveTab('cancelled')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'cancelled'
              ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-500'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
          }`}
        >
          Cancelled Appointments
        </button>
        <button
          onClick={() => setActiveTab('walkin')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'walkin'
              ? 'border-green-600 text-green-600 dark:border-green-500 dark:text-green-500'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
          }`}
        >
          Walk In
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
              <p className="text-gray-600 dark:text-gray-400">Loading cancelled appointments...</p>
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
                      <td colSpan={7} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-400">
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

      {activeTab === 'walkin' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Appointments</h2>
              <p className="text-gray-600 dark:text-gray-400">Manage quick registration for walk-in customers</p>
            </div>
            <Button
              onClick={() => setShowWalkinForm(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              + Create Walk-In
            </Button>
          </div>

          {walkinSuccess && (
            <div className="p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-400">{walkinSuccess}</p>
            </div>
          )}

          <div className="border rounded-lg overflow-hidden dark:border-zinc-800 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 dark:bg-zinc-900">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Customer Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Phone
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Bike Model
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Issue
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {walkinAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-400">
                      No walk-in appointments yet
                    </td>
                  </tr>
                ) : (
                  walkinAppointments.map((apt, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {apt.clientName}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                        {apt.phoneNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                        {apt.bikeModel}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                        {apt.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                        {apt.createdAt}
                      </td>
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <button
                          onClick={() => setSelectedWalkin(apt)}
                          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                        </button>
                        <button
                          onClick={() => setWalkinAppointments(walkinAppointments.filter((_, i) => i !== idx))}
                          className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showWalkinForm && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-2xl w-full p-6 space-y-4 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                Create Walk-In Appointment
              </h2>
              <button
                onClick={() => setShowWalkinForm(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {walkinError && (
              <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-700 dark:text-red-400">{walkinError}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Customer Name *"
                value={walkinForm.clientName}
                onChange={(e) => setWalkinForm({ ...walkinForm, clientName: e.target.value })}
              />
              <Input
                placeholder="Email"
                type="email"
                value={walkinForm.clientEmail}
                onChange={(e) => setWalkinForm({ ...walkinForm, clientEmail: e.target.value })}
              />
              <Input
                placeholder="Phone Number *"
                value={walkinForm.phoneNumber}
                onChange={(e) => setWalkinForm({ ...walkinForm, phoneNumber: e.target.value })}
              />
              <Input
                placeholder="Bike Model *"
                value={walkinForm.bikeModel}
                onChange={(e) => setWalkinForm({ ...walkinForm, bikeModel: e.target.value })}
              />
              <Input
                placeholder="Bike Year"
                value={walkinForm.bikeYear}
                onChange={(e) => setWalkinForm({ ...walkinForm, bikeYear: e.target.value })}
              />
              <Input
                placeholder="Registration Number"
                value={walkinForm.registrationNumber}
                onChange={(e) => setWalkinForm({ ...walkinForm, registrationNumber: e.target.value })}
              />
              <Input
                placeholder="Scheduled Date"
                type="date"
                value={walkinForm.scheduledDate}
                onChange={(e) => setWalkinForm({ ...walkinForm, scheduledDate: e.target.value })}
              />
              <Input
                placeholder="Scheduled Time"
                type="time"
                value={walkinForm.scheduledTime}
                onChange={(e) => setWalkinForm({ ...walkinForm, scheduledTime: e.target.value })}
              />
            </div>

            <div>
              <textarea
                placeholder="What needs to be serviced... *"
                value={walkinForm.description}
                onChange={(e) => setWalkinForm({ ...walkinForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (!walkinForm.clientName || !walkinForm.phoneNumber || !walkinForm.bikeModel || !walkinForm.description) {
                    setWalkinError('Please fill in all required fields (*)')
                    return
                  }
                  setWalkinLoading(true)
                  setWalkinError('')

                  setTimeout(() => {
                    const newWalkin = {
                      ...walkinForm,
                      createdAt: new Date().toLocaleString(),
                    }
                    setWalkinAppointments([newWalkin, ...walkinAppointments])
                    setWalkinSuccess(`Walk-in appointment created for ${walkinForm.clientName}`)
                    setWalkinForm({
                      clientName: '',
                      clientEmail: '',
                      phoneNumber: '',
                      bikeModel: '',
                      bikeYear: '',
                      registrationNumber: '',
                      description: '',
                      services: [],
                      scheduledDate: '',
                      scheduledTime: '',
                      status: 'SCHEDULED',
                      paidAmount: 0,
                      paymentMethod: 'CASH',
                      paidDate: '',
                    })
                    setShowWalkinForm(false)
                    setWalkinLoading(false)
                  }, 500)
                }}
                disabled={walkinLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                {walkinLoading ? 'Creating...' : 'Create'}
              </Button>
              <Button
                onClick={() => setShowWalkinForm(false)}
                variant="outline"
                disabled={walkinLoading}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {selectedWalkin && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-2xl w-full p-6 space-y-6 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Walk-In Details</h2>
              <button
                onClick={() => setSelectedWalkin(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Customer Name</p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedWalkin.clientName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Bike Model</p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedWalkin.bikeModel}</p>
                </div>
                {selectedWalkin.clientEmail && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                    <p className="text-sm text-zinc-900 dark:text-zinc-100">{selectedWalkin.clientEmail}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100">{selectedWalkin.phoneNumber}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Status Workflow</h3>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">1</div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">Scheduled</p>
                </div>
                <div className="flex-1 h-1 bg-gray-300 dark:bg-gray-700"></div>
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-yellow-600 text-white flex items-center justify-center text-sm font-semibold">2</div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">In Progress</p>
                </div>
                <div className="flex-1 h-1 bg-gray-300 dark:bg-gray-700"></div>
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-semibold">3</div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">Completed</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Payment</h3>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-green-700 dark:text-green-400 font-medium">Not Paid Yet</p>
                <p className="text-xs text-green-600 dark:text-green-500 mt-1">Awaiting payment confirmation</p>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              {selectedWalkin.description && (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Issue/Service</p>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100">{selectedWalkin.description}</p>
                </div>
              )}
            </div>

            <Button
              onClick={() => setSelectedWalkin(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Close
            </Button>
          </div>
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
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 py-4 border-y border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Client</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.clientUsername}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bike Model</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.bikeModel}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Scheduled Date & Time</p>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {new Date(selectedCancel.preferredDate).toLocaleDateString()} at {selectedCancel.preferredTime}
                </p>
              </div>
              {selectedCancel.reason && (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Cancellation Reason</p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedCancel.reason}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cancelled On</p>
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
