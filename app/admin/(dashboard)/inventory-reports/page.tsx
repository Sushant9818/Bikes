'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import InventoryReports from '@/components/admin/InventoryReports'

export default function InventoryReportsPage() {
  return (
    <div>
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Inventory Reports</h1>
        <p className="text-zinc-600 dark:text-zinc-300 mt-2">Monthly and yearly inventory analytics</p>
      </div>

      <InventoryReports />
    </div>
  )
}
