import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const reason = searchParams.get('reason')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const dateRange: any = {}
    if (startDate) dateRange.gte = new Date(startDate)
    if (endDate) {
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)
      dateRange.lte = end
    }

    const records = await prisma.wasteRecord.findMany({
      where: {
        partId: { not: null },
        createdAt: Object.keys(dateRange).length > 0 ? dateRange : undefined,
        reason: reason ? (reason as any) : undefined,
      },
      include: {
        part: {
          select: { id: true, partName: true, sku: true, type: true, price: true, costPrice: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.wasteRecord.count({
      where: {
        partId: { not: null },
        createdAt: Object.keys(dateRange).length > 0 ? dateRange : undefined,
        reason: reason ? (reason as any) : undefined,
      },
    })

    const summary = await prisma.wasteRecord.groupBy({
      by: ['reason'],
      where: { partId: { not: null } },
      _count: true,
      _sum: { costImpact: true, quantity: true },
    })

    return NextResponse.json({
      records: records.map((r) => ({
        id: r.id,
        partId: r.partId,
        partName: r.part?.partName,
        sku: r.part?.sku,
        quantity: r.quantity,
        reason: r.reason,
        costImpact: r.costImpact,
        notes: r.notes,
        date: r.createdAt.toISOString().split('T')[0],
      })),
      pagination: { limit, offset, total },
      summary: summary.map((s) => ({
        reason: s.reason,
        count: s._count,
        totalQuantity: s._sum.quantity || 0,
        totalCost: s._sum.costImpact || 0,
      })),
    })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { partId, quantity, reason, notes } = body

    if (!partId || !quantity || !reason) {
      return NextResponse.json(
        { error: 'partId, quantity, and reason are required' },
        { status: 400 }
      )
    }

    const part = await prisma.part.findUnique({
      where: { id: partId },
      select: { quantity: true, costPrice: true },
    })

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    if (quantity > part.quantity) {
      return NextResponse.json(
        { error: 'Waste quantity exceeds available stock' },
        { status: 400 }
      )
    }

    const costImpact = (part.costPrice || 0) * quantity

    const waste = await prisma.wasteRecord.create({
      data: {
        partId,
        quantity,
        reason,
        notes,
        costImpact,
      },
    })

    await prisma.part.update({
      where: { id: partId },
      data: { quantity: { decrement: quantity } },
    })

    await prisma.stockHistory.create({
      data: {
        partId,
        quantityChange: -quantity,
        reason: `Waste: ${reason}`,
        notes,
      },
    })

    return NextResponse.json(waste, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
