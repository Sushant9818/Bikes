import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    // Skip auth for dev
    // await requireAdmin()

    const { searchParams } = new URL(req.url)
    const severity = searchParams.get('severity')

    const parts = await prisma.part.findMany({
      where: {
        status: 'ACTIVE',
      },
      select: {
        id: true,
        partName: true,
        sku: true,
        quantity: true,
        minStock: true,
        price: true,
        type: true,
      },
      orderBy: [
        { quantity: 'asc' },
        { createdAt: 'desc' },
      ],
    })

    const lowStock = parts
      .filter((part) => part.quantity <= part.minStock)
      .map((part) => ({
        id: part.id,
        partName: part.partName,
        sku: part.sku,
        currentStock: part.quantity,
        minStock: part.minStock,
        type: part.type,
        price: part.price,
        stockValue: part.price * part.quantity,
        severity: part.quantity === 0 ? 'critical' : part.quantity < part.minStock / 2 ? 'warning' : 'low',
        percentOfMin: (part.quantity / part.minStock) * 100,
      }))

    let filtered = lowStock
    if (severity === 'critical') {
      filtered = lowStock.filter((p) => p.severity === 'critical')
    } else if (severity === 'warning') {
      filtered = lowStock.filter((p) => p.severity === 'warning' || p.severity === 'critical')
    }

    return NextResponse.json({
      alerts: filtered,
      summary: {
        total: lowStock.length,
        critical: lowStock.filter((p) => p.severity === 'critical').length,
        warning: lowStock.filter((p) => p.severity === 'warning').length,
        low: lowStock.filter((p) => p.severity === 'low').length,
      },
    })
  } catch (err) {
    return handleApiError(err)
  }
}
