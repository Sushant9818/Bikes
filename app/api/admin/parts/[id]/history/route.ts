import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const partId = parseInt(params.id)
    const { searchParams } = new URL(req.url)

    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const reason = searchParams.get('reason')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = { partId }

    if (reason) {
      where.reason = { contains: reason, mode: 'insensitive' }
    }

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = new Date(startDate)
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate)
      }
    }

    const [history, total] = await Promise.all([
      prisma.stockHistory.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      prisma.stockHistory.count({ where }),
    ])

    // Calculate running balance (simple approach - traverse chronologically and sum)
    const chronological = [...history].reverse()
    let runningBalance = 0
    const withBalance = chronological.map((item) => {
      runningBalance += item.quantityChange
      return { ...item, balance: runningBalance }
    })

    return NextResponse.json({
      history: withBalance.reverse(),
      total,
      limit,
      offset,
      pages: Math.ceil(total / limit),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
