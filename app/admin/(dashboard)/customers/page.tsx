import { Suspense } from 'react'
import { CustomersTable } from '@/components/admin/CustomersTable'

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Customers</h1>
        <p className="text-zinc-600 dark:text-zinc-300">View and manage customer profiles</p>
      </div>

      <Suspense fallback={<div>Loading...</div>}>
        <CustomersTable />
      </Suspense>
    </div>
  )
}
