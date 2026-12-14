import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicleId = parseInt(params.id)
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { quantity: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    const history = await prisma.stockHistory.findMany({
      where: { vehicleId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.stockHistory.count({
      where: { vehicleId },
    })

    let runningBalance = vehicle.quantity
    const enriched = history
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((entry, idx) => {
        if (idx === 0) {
          runningBalance = vehicle.quantity
        }
        const balance = runningBalance
        runningBalance -= entry.quantityChange
        return {
          id: entry.id,
          date: entry.createdAt.toISOString().split('T')[0],
          time: entry.createdAt.toLocaleTimeString(),
          quantityChange: entry.quantityChange,
          reason: entry.reason,
          notes: entry.notes,
          balance,
          severity: balance === 0 ? 'critical' : balance < 10 ? 'warning' : 'info',
        }
      })

    return NextResponse.json({
      history: enriched,
      pagination: { limit, offset, total },
    })
  } catch (err) {
    return handleApiError(err)
  }
}
