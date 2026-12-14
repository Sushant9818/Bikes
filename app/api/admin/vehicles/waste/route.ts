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
        vehicleId: { not: null },
        createdAt: Object.keys(dateRange).length > 0 ? dateRange : undefined,
        reason: reason ? (reason as any) : undefined,
      },
      include: {
        vehicle: {
          select: { id: true, modelName: true, type: true, price: true, costPrice: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.wasteRecord.count({
      where: {
        vehicleId: { not: null },
        createdAt: Object.keys(dateRange).length > 0 ? dateRange : undefined,
        reason: reason ? (reason as any) : undefined,
      },
    })

    const summary = await prisma.wasteRecord.groupBy({
      by: ['reason'],
      where: { vehicleId: { not: null } },
      _count: true,
      _sum: { costImpact: true, quantity: true },
    })

    return NextResponse.json({
      records: records.map((r) => ({
        id: r.id,
        vehicleId: r.vehicleId,
        modelName: r.vehicle?.modelName,
        type: r.vehicle?.type,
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
    const { vehicleId, quantity, reason, notes } = body

    if (!vehicleId || !quantity || !reason) {
      return NextResponse.json(
        { error: 'vehicleId, quantity, and reason are required' },
        { status: 400 }
      )
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { quantity: true, costPrice: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    if (quantity > vehicle.quantity) {
      return NextResponse.json(
        { error: 'Waste quantity exceeds available stock' },
        { status: 400 }
      )
    }

    const costImpact = (vehicle.costPrice || 0) * quantity

    const waste = await prisma.wasteRecord.create({
      data: {
        vehicleId,
        quantity,
        reason,
        notes,
        costImpact,
      },
    })

    await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { quantity: { decrement: quantity } },
    })

    await prisma.stockHistory.create({
      data: {
        vehicleId,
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
