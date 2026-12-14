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
      select: { id: true, partName: true, price: true, costPrice: true, quantity: true },
    })

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    const profitPerUnit = part.costPrice ? part.price - part.costPrice : null
    const profitMargin = part.costPrice ? ((part.price - part.costPrice) / part.price) * 100 : null
    const totalInventoryValue = part.costPrice ? part.costPrice * part.quantity : null
    const totalProfit = profitPerUnit ? profitPerUnit * part.quantity : null

    return NextResponse.json({
      id: part.id,
      partName: part.partName,
      sellingPrice: part.price,
      costPrice: part.costPrice || null,
      profitPerUnit,
      profitMargin: profitMargin ? profitMargin.toFixed(2) : null,
      currentStock: part.quantity,
      totalInventoryValue,
      totalProfit,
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
    const { costPrice } = body

    if (typeof costPrice !== 'number' || costPrice < 0) {
      return NextResponse.json(
        { error: 'costPrice must be a non-negative number' },
        { status: 400 }
      )
    }

    const part = await prisma.part.findUnique({
      where: { id: partId },
      select: { price: true },
    })

    if (!part) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    if (costPrice > part.price) {
      return NextResponse.json(
        { error: 'Cost price cannot be higher than selling price' },
        { status: 400 }
      )
    }

    const updated = await prisma.part.update({
      where: { id: partId },
      data: { costPrice },
      select: { id: true, partName: true, price: true, costPrice: true, quantity: true },
    })

    const profitPerUnit = updated.price - updated.costPrice
    const profitMargin = ((updated.price - updated.costPrice) / updated.price) * 100

    return NextResponse.json({
      id: updated.id,
      partName: updated.partName,
      sellingPrice: updated.price,
      costPrice: updated.costPrice,
      profitPerUnit,
      profitMargin: profitMargin.toFixed(2),
      currentStock: updated.quantity,
      totalInventoryValue: updated.costPrice * updated.quantity,
      totalProfit: profitPerUnit * updated.quantity,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
