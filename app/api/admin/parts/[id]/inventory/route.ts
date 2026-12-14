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

    const part = await prisma.part.findUnique({
      where: { id: partId },
      select: { id: true, partName: true, quantity: true, minStock: true, price: true, sku: true },
    })

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: part.id,
      partName: part.partName,
      sku: part.sku,
      currentStock: part.quantity,
      minStock: part.minStock,
      price: part.price,
      status: part.quantity <= part.minStock ? 'LOW_STOCK' : 'IN_STOCK',
      outOfStock: part.quantity === 0,
    })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()
    const partId = parseInt(params.id)
    const body = await req.json()
    const { quantityChange, reason = 'Manual adjustment', notes } = body

    if (typeof quantityChange !== 'number' || quantityChange === 0) {
      return NextResponse.json(
        { error: 'quantityChange must be a non-zero number' },
        { status: 400 }
      )
    }

    const part = await prisma.part.findUnique({
      where: { id: partId },
      select: { quantity: true },
    })

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    const newQuantity = part.quantity + quantityChange
    if (newQuantity < 0) {
      return NextResponse.json(
        { error: 'Insufficient stock for this operation' },
        { status: 400 }
      )
    }

    const updated = await prisma.part.update({
      where: { id: partId },
      data: { quantity: newQuantity },
      select: { id: true, partName: true, quantity: true, minStock: true },
    })

    // Log to stock history
    await prisma.stockHistory.create({
      data: {
        partId,
        quantityChange,
        reason,
        notes,
      },
    })

    return NextResponse.json({
      id: updated.id,
      partName: updated.partName,
      previousQuantity: part.quantity,
      newQuantity: updated.quantity,
      minStock: updated.minStock,
      status: updated.quantity <= updated.minStock ? 'LOW_STOCK' : 'IN_STOCK',
    })
  } catch (err) {
    return handleApiError(err)
  }
}
