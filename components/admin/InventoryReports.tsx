'use client'

import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Calendar, Package } from 'lucide-react'

interface MonthlyReport {
  month: string
  year: number
  monthNum: number
  quantityIn: number
  quantityOut: number
  netChange: number
  unitsCount: number
  value: number
}

interface ReportData {
  monthly: MonthlyReport[]
  totals: {
    totalQuantityIn: number
    totalQuantityOut: number
    totalValue: number
    totalUnits: number
    averageMonthlyValue: number
  }
}

export default function InventoryReports() {
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    setLoading(true)
    try {
      const query = new URLSearchParams()
      if (startDate) query.append('startDate', startDate)
      if (endDate) query.append('endDate', endDate)

      const res = await fetch(`/api/admin/parts/reports?${query}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to fetch reports')
      const result = await res.json()
      setData(result)
    } catch (err) {
      console.error('Failed to load reports:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = () => {
    fetchReports()
  }

  if (loading) {
    return <div className="text-center py-8 text-zinc-600 dark:text-zinc-300">Loading reports...</div>
  }

  if (!data) {
    return <div className="text-center py-8 text-red-600">Failed to load reports</div>
  }

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Inventory Reports
        </h3>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <button
          onClick={handleFilter}
          className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
        >
          Apply Filter
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Total Units In</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{data.totals.totalQuantityIn}</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Total Units Out</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{data.totals.totalQuantityOut}</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Total Value</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">Rs {data.totals.totalValue.toFixed(0)}</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">Avg Monthly</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">Rs {data.totals.averageMonthlyValue.toFixed(0)}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Monthly Trends
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.monthly}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="quantityIn" fill="#16a34a" name="Units In" />
            <Bar dataKey="quantityOut" fill="#dc2626" name="Units Out" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6">Monthly Value Trend</h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.monthly}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="value" stroke="#3b82f6" name="Transaction Value (Rs)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Monthly Breakdown
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Month</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">In</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Out</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Net</th>
                <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">Value</th>
              </tr>
            </thead>
            <tbody>
              {data.monthly.map((month) => (
                <tr key={month.month} className="border-b border-zinc-100 dark:border-zinc-800">
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 font-medium">{month.month}</td>
                  <td className="py-3 px-4 text-right text-green-600 dark:text-green-400">{month.quantityIn}</td>
                  <td className="py-3 px-4 text-right text-red-600 dark:text-red-400">{month.quantityOut}</td>
                  <td className={`py-3 px-4 text-right font-medium ${month.netChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {month.netChange > 0 ? '+' : ''}{month.netChange}
                  </td>
                  <td className="py-3 px-4 text-right text-zinc-900 dark:text-zinc-100 font-medium">Rs {month.value.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
