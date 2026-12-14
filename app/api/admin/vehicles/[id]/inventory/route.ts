import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicleId = parseInt(params.id)
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { id: true, modelName: true, quantity: true, minStock: true, price: true, costPrice: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: vehicle.id,
      modelName: vehicle.modelName,
      currentStock: vehicle.quantity,
      minStock: vehicle.minStock,
      price: vehicle.price,
      costPrice: vehicle.costPrice,
      status: vehicle.quantity <= vehicle.minStock ? 'LOW_STOCK' : 'IN_STOCK',
      outOfStock: vehicle.quantity === 0,
    })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const vehicleId = parseInt(params.id)
    const body = await req.json()
    const { quantityChange, reason = 'Manual adjustment', notes } = body

    if (typeof quantityChange !== 'number' || quantityChange === 0) {
      return NextResponse.json(
        { error: 'quantityChange must be a non-zero number' },
        { status: 400 }
      )
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: { quantity: true },
    })

    if (!vehicle) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
    }

    const newQuantity = vehicle.quantity + quantityChange
    if (newQuantity < 0) {
      return NextResponse.json(
        { error: 'Insufficient stock for this operation' },
        { status: 400 }
      )
    }

    const updated = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { quantity: newQuantity },
      select: { id: true, modelName: true, quantity: true, minStock: true },
    })

    // Log to stock history
    await prisma.stockHistory.create({
      data: {
        vehicleId,
        quantityChange,
        reason,
        notes,
      },
    })

    return NextResponse.json({
      id: updated.id,
      modelName: updated.modelName,
      previousQuantity: vehicle.quantity,
      newQuantity: updated.quantity,
      minStock: updated.minStock,
      status: updated.quantity <= updated.minStock ? 'LOW_STOCK' : 'IN_STOCK',
    })
  } catch (err) {
    return handleApiError(err)
  }
}
