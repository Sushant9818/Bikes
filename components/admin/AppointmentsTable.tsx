'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  type ColumnDef,
} from '@tanstack/react-table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircle, Trash2, Eye } from 'lucide-react'
import type { Appointment } from '@prisma/client'

export function AppointmentsTable() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [deleting, setDeleting] = useState<number | null>(null)
  const pageSize = 10

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['appointments', page, search, status],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        search,
        status,
      })
      const res = await fetch(`/api/admin/appointments?${params}`)
      if (!res.ok) throw new Error('Failed to fetch')
      return res.json()
    },
  })

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this appointment? This cannot be undone.')) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      await refetch()
    } finally {
      setDeleting(null)
    }
  }

  const columnHelper = createColumnHelper<Appointment>()
  const columns: ColumnDef<Appointment>[] = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: 'ID',
        cell: (info) => `#${info.getValue()}`,
      }),
      columnHelper.accessor('clientUsername', {
        header: 'Client',
      }),
      columnHelper.accessor('bikeModel', {
        header: 'Bike',
      }),
      columnHelper.accessor('preferredDate', {
        header: 'Date',
        cell: (info) => new Date(info.getValue()).toLocaleDateString(),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const status = info.getValue()
          const appointment = info.row.original
          const colors: Record<string, string> = {
            PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
            APPROVED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
            IN_PROGRESS: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
            COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
            CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
          }

          let displayText: string = status
          if (status === 'COMPLETED' && appointment.serviceNotes?.includes('PAYMENT_RECORD:')) {
            try {
              const json = appointment.serviceNotes.split('PAYMENT_RECORD: ')[1]
              const payment = JSON.parse(json)
              displayText = `Paid - Rs ${payment.paidAmount} - ${payment.paymentMethod}`
            } catch {
              displayText = status
            }
          }

          return (
            <span className={`px-2 py-2 rounded text-xs font-medium ${colors[status]}`}>
              {displayText}
            </span>
          )
        },
      }),
      columnHelper.accessor('mechanicName', {
        header: 'Mechanic',
        cell: (info) => info.getValue() || '—',
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/admin/appointments/${info.row.original.id}`)}
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600"
              onClick={() => handleDelete(info.row.original.id)}
              disabled={deleting === info.row.original.id}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ),
      }),
    ] as any,
    [columnHelper]
  )

  const table = useReactTable({
    data: data?.appointments || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (isLoading) return <div className="text-center py-10">Loading appointments...</div>

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold text-red-900 dark:text-red-200 mb-2">Error Loading Data</h3>
          <p className="text-sm text-red-800 dark:text-red-300">Failed to load data. Please try again.</p>
        </div>
        <button
          onClick={() => refetch()}
          className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline whitespace-nowrap"
        >
          Retry
        </button>
      </div>
    )
  }


  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Search client, bike model, VIN..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="flex-1"
        />
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1) }}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg overflow-hidden dark:border-zinc-800">
        <table className="w-full">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-6 py-4 text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center">
        <div className="text-sm text-zinc-600 dark:text-zinc-300">
          Page {page} of {Math.ceil((data?.total || 0) / pageSize)}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            Previous
          </Button>
          <Button variant="outline" onClick={() => setPage((p) => p + 1)} disabled={page * pageSize >= (data?.total || 0)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
