import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: { status: 'ACTIVE' },
      include: {
        partSuppliers: {
          select: { id: true, partId: true, costPrice: true, leadTime: true, minOrderQty: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(suppliers)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, address, city, country, contactPerson } = body

    const supplier = await prisma.supplier.create({
      data: {
        name,
        email,
        phone,
        address,
        city,
        country,
        contactPerson,
      },
    })

    return NextResponse.json(supplier, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
