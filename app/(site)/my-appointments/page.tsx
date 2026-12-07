'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { STATUS_CONFIG, getServiceLabel, TIME_SLOTS } from '@/lib/appointmentConstants'
import type { AppointmentDto } from '@/lib/appointments'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'
import { Plus, Wrench, CalendarDays, Clock, Eye, XCircle, RefreshCw, X, CheckCircle, AlertCircle } from 'lucide-react'

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, color: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300' }
  let icon = null
  let bgColor = cfg.color

  if (status === 'APPROVED') {
    icon = <CheckCircle className="w-4 h-4" />
    bgColor = 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
  } else if (status === 'PENDING') {
    icon = <AlertCircle className="w-4 h-4" />
    bgColor = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
  } else if (status === 'CANCELLED') {
    icon = <XCircle className="w-4 h-4" />
    bgColor = 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold ${bgColor}`}>
      {icon}
      {cfg.label}
    </span>
  )
}

function RescheduleModal({ appt, onClose, onSuccess }: { appt: AppointmentDto; onClose: () => void; onSuccess: () => void }) {
  const today = new Date().toISOString().split('T')[0]
  const [date, setDate] = useState(appt.preferredDate.toString().slice(0, 10))
  const [time, setTime] = useState(appt.preferredTime)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const res = await fetch(`/api/appointments/${appt.id}/reschedule`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bikeModel: appt.bikeModel, preferredDate: date, preferredTime: time }),
    })
    setSaving(false)
    if (res.ok) { onSuccess() } else { const body = await res.json().catch(() => ({})); setError(body.message ?? 'Failed to reschedule') }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md dark:bg-zinc-900">
        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="font-bold text-zinc-900 text-lg dark:text-zinc-100 flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            Reschedule Appointment
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:bg-zinc-800"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}
          <div>
            <Label htmlFor="rs-date" className="text-sm font-medium">New Date</Label>
            <Input id="rs-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 rounded-lg" required />
          </div>
          <div>
            <Label htmlFor="rs-time" className="text-sm font-medium">New Time Slot</Label>
            <select id="rs-time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full mt-2 h-11 px-3 border border-zinc-200 rounded-lg text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100" required>
              <option value="">Select a time slot</option>
              {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving} className="flex-1 bg-[#C70010] hover:bg-[#C5000F] rounded-lg">{saving ? 'Saving...' : 'Confirm Reschedule'}</Button>
            <Button type="button" variant="outline" className="rounded-lg" onClick={onClose} disabled={saving}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function MyAppointmentsPage() {
  const router = useRouter()
  const [appointments, setAppointments] = useState<AppointmentDto[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelTarget, setCancelTarget] = useState<AppointmentDto | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [rescheduleTarget, setRescheduleTarget] = useState<AppointmentDto | null>(null)

  const fetchAppointments = async () => {
    setLoading(true)
    const res = await fetch('/api/appointments/my')
    setAppointments(res.ok ? await res.json() : [])
    setLoading(false)
  }

  useEffect(() => { fetchAppointments() }, [])

  const handleCancel = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    await fetch(`/api/appointments/${cancelTarget.id}/cancel`, { method: 'PUT' })
    setCancelling(false)
    setCancelTarget(null)
    fetchAppointments()
  }

  return (
    <>
      {rescheduleTarget && (
        <RescheduleModal appt={rescheduleTarget} onClose={() => setRescheduleTarget(null)} onSuccess={() => { setRescheduleTarget(null); fetchAppointments() }} />
      )}

      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="py-16 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
          <div className="max-w-4xl mx-auto">
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">Service Appointments</h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">Manage and reschedule your Suzuki service appointments</p>
            </div>

            <div className="flex justify-end mb-8">
              <Button onClick={() => router.push('/book-service')} className="bg-[#C70010] hover:bg-[#C5000F] rounded-lg">
                <Plus className="w-4 h-4 mr-2" /> Book Service
              </Button>
            </div>

            {loading ? (
              <LoadingSpinner className="py-24" label="Loading appointments..." />
            ) : appointments.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800">
                <Wrench className="w-12 h-12 text-zinc-300 mx-auto mb-4 dark:text-zinc-600" />
                <p className="text-zinc-600 text-lg font-medium dark:text-zinc-300">No appointments yet</p>
                <p className="text-zinc-500 text-sm mt-2 dark:text-zinc-400">Book a service appointment for your Suzuki</p>
                <Button onClick={() => router.push('/book-service')} className="mt-6 bg-[#C70010] hover:bg-[#C5000F] rounded-lg">
                  <Plus className="w-4 h-4 mr-2" /> Book Service
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt) => {
                  const appointmentDate = new Date(appt.preferredDate)
                  const isUpcoming = appointmentDate > new Date()

                  return (
                    <div key={appt.id} className="bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 hover:shadow-lg transition-shadow overflow-hidden">
                      <div className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                              <StatusBadge status={appt.status} />
                              <span className="text-xs text-zinc-500 dark:text-zinc-400">#{appt.id}</span>
                            </div>

                            <h3 className="text-xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">{appt.bikeModel}</h3>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                                <CalendarDays className="w-4 h-4 text-[#C70010]" />
                                <span>{appointmentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                                <Clock className="w-4 h-4 text-[#C70010]" />
                                <span>{appt.preferredTime}</span>
                              </div>
                            </div>

                            {appt.services.length > 0 && (
                              <div>
                                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-2">Services</p>
                                <div className="flex flex-wrap gap-2">
                                  {appt.services.slice(0, 3).map((s) => (
                                    <span key={s} className="text-xs bg-[#C70010]/10 text-[#C70010] dark:bg-[#C70010]/20 px-2.5 py-1.5 rounded-lg font-medium">
                                      {getServiceLabel(s)}
                                    </span>
                                  ))}
                                  {appt.services.length > 3 && (
                                    <span className="text-xs bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 px-2.5 py-1.5 rounded-lg font-medium">
                                      +{appt.services.length - 3} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <Link href={`/appointments/${appt.id}`}>
                              <Button size="sm" variant="outline" className="w-full rounded-lg justify-center">
                                <Eye className="w-4 h-4 mr-1.5" /> View
                              </Button>
                            </Link>
                            {(appt.status === 'PENDING' || appt.status === 'APPROVED') && isUpcoming && (
                              <>
                                <Button size="sm" variant="outline" className="w-full rounded-lg justify-center text-blue-600 border-blue-200 dark:border-blue-800" onClick={() => setRescheduleTarget(appt)}>
                                  <RefreshCw className="w-4 h-4 mr-1.5" /> Reschedule
                                </Button>
                                <Button size="sm" variant="outline" className="w-full rounded-lg justify-center text-red-600 border-red-200 dark:border-red-800" onClick={() => setCancelTarget(appt)}>
                                  <XCircle className="w-4 h-4 mr-1.5" /> Cancel
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDeleteDialog open={!!cancelTarget} onOpenChange={() => setCancelTarget(null)} title="Cancel Appointment" itemName={`${cancelTarget?.bikeModel}`} onConfirm={handleCancel} loading={cancelling} />
      <Footer />
    </>
  )
}
