'use client'

import { useState, useEffect } from 'react'
import { Download, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Payment {
  id: number
  clientUsername: string
  phoneNumber: string
  bikeModel: string
  paidAmount: number
  paymentMethod: string
  paidDate: string
  createdAt: string
  source: 'appointment' | 'walk-in'
}

export default function PaymentReportPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'appointment' | 'walk-in'>('all')

  useEffect(() => {
    fetchPayments()
  }, [filter])

  const fetchPayments = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/payment-report?source=${filter}`)
      if (!res.ok) throw new Error('Failed to fetch payment report')
      const data = await res.json()
      setPayments(data.payments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  const filteredPayments = payments.filter(p =>
    p.clientUsername?.toLowerCase().includes(search.toLowerCase()) ||
    p.phoneNumber?.includes(search) ||
    p.bikeModel?.toLowerCase().includes(search.toLowerCase())
  )

  const totalAmount = filteredPayments.reduce((sum, p) => sum + p.paidAmount, 0)
  const appointmentTotal = filteredPayments.filter(p => p.source === 'appointment').reduce((sum, p) => sum + p.paidAmount, 0)
  const walkInTotal = filteredPayments.filter(p => p.source === 'walk-in').reduce((sum, p) => sum + p.paidAmount, 0)

  const exportToCSV = () => {
    const headers = ['Customer', 'Phone', 'Bike', 'Amount (Rs)', 'Method', 'Paid Date']
    const rows = filteredPayments.map(p => [
      p.clientUsername,
      p.phoneNumber,
      p.bikeModel,
      p.paidAmount,
      p.paymentMethod,
      new Date(p.paidDate).toLocaleDateString(),
    ])

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payment-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Payment Report</h1>
        <Button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700 text-white">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          onClick={() => setFilter('all')}
          className={`${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100'}`}
        >
          All
        </Button>
        <Button
          onClick={() => setFilter('appointment')}
          className={`${filter === 'appointment' ? 'bg-blue-600 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100'}`}
        >
          Appointment Payment
        </Button>
        <Button
          onClick={() => setFilter('walk-in')}
          className={`${filter === 'walk-in' ? 'bg-blue-600 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100'}`}
        >
          Walk-In
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-zinc-200 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Total Paid</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">Rs {totalAmount.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-zinc-200 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Transactions</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{filteredPayments.length}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-zinc-200 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Appointment Payment</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">Rs {appointmentTotal.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-zinc-200 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Walk-In Payment</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">Rs {walkInTotal.toLocaleString()}</p>
        </div>
      </div>

      <Input
        placeholder="Search by name, phone, or bike..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="text-center py-12">
          <p className="text-zinc-600 dark:text-zinc-300">Loading payment report...</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden dark:border-zinc-800 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Bike</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Method</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Paid Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-zinc-600 dark:text-zinc-300">
                    No payments recorded yet
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                    <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">{payment.clientUsername}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{payment.phoneNumber}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{payment.bikeModel}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-green-600 dark:text-green-400">Rs {payment.paidAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">{payment.paymentMethod}</td>
                    <td className="px-6 py-4 text-sm text-zinc-700 dark:text-zinc-300">
                      {new Date(payment.paidDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
