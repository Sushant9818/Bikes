import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplierId = parseInt(params.id)
    const supplier = await prisma.supplier.findUnique({
      where: { id: supplierId },
      include: {
        partSuppliers: {
          include: { part: { select: { id: true, partName: true, sku: true } } },
        },
      },
    })

    if (!supplier) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(supplier)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplierId = parseInt(params.id)
    const body = await req.json()
    const { name, email, phone, address, city, country, contactPerson, status } = body

    const supplier = await prisma.supplier.update({
      where: { id: supplierId },
      data: { name, email, phone, address, city, country, contactPerson, status },
    })

    return NextResponse.json(supplier)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supplierId = parseInt(params.id)
    await prisma.supplier.update({
      where: { id: supplierId },
      data: { status: 'INACTIVE' },
    })

    return NextResponse.json({ message: 'Supplier deactivated' })
  } catch (err) {
    return handleApiError(err)
  }
}
