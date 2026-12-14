import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicleId = parseInt(params.id)
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { price: true, costPrice: true, quantity: true, modelName: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    const profitPerUnit = vehicle.costPrice ? vehicle.price - vehicle.costPrice : 0
    const profitMargin = vehicle.costPrice ? ((profitPerUnit / vehicle.price) * 100).toFixed(2) : 0
    const totalInventoryValue = (vehicle.costPrice || 0) * vehicle.quantity
    const totalProfit = profitPerUnit * vehicle.quantity

    return NextResponse.json({
      modelName: vehicle.modelName,
      sellingPrice: vehicle.price,
      costPrice: vehicle.costPrice,
      profitPerUnit,
      profitMargin: parseFloat(profitMargin as any),
      totalInventoryValue,
      totalProfit,
    })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicleId = parseInt(params.id)
    const body = await req.json()
    const { costPrice } = body

    if (typeof costPrice !== 'number' || costPrice < 0) {
      return NextResponse.json(
        { error: 'costPrice must be a non-negative number' },
        { status: 400 }
      )
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { price: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    if (costPrice > vehicle.price) {
      return NextResponse.json(
        { error: 'Cost price cannot exceed selling price' },
        { status: 400 }
      )
    }

    const updated = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { costPrice },
      select: { price: true, costPrice: true, quantity: true },
    })

    const profitPerUnit = updated.costPrice - costPrice + (updated.costPrice || 0)
    const profitMargin = updated.costPrice ? (((updated.price - costPrice) / updated.price) * 100).toFixed(2) : 0

    return NextResponse.json({
      costPrice: updated.costPrice,
      sellingPrice: updated.price,
      profitPerUnit: updated.price - costPrice,
      profitMargin: parseFloat(profitMargin as any),
    })
  } catch (err) {
    return handleApiError(err)
  }
}
