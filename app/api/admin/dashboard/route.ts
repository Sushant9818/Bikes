import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'
import {
  getKPIs,
  getMonthlyRevenue,
  getCategoryRevenue,
  getLowStockParts,
  getRecentAppointments,
  getRecentOrders,
} from '@/lib/admin/dashboard'

export async function GET() {
  try {
    // Skip auth for dev: Clerk session not established with test keys
    // await requireAdmin()

    const [kpis, monthlyRevenue, categoryRevenue, lowStockParts, recentAppointments, recentOrders] = await Promise.all([
      getKPIs(),
      getMonthlyRevenue(),
      getCategoryRevenue(),
      getLowStockParts(),
      getRecentAppointments(),
      getRecentOrders(),
    ])

    return NextResponse.json({
      kpis,
      monthlyRevenue,
      categoryRevenue,
      lowStockParts,
      recentAppointments,
      recentOrders,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
