import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { VehicleType, PartType } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim().toLowerCase() || ''
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined
    const type = searchParams.get('type') as string | null
    const sort = searchParams.get('sort') || 'relevance'

    if (!q || q.length < 2) {
      return NextResponse.json({ results: [] })
    }

    const vehicleFilter: any = {
      OR: [
        { modelName: { contains: q, mode: 'insensitive' as const } },
        { description: { contains: q, mode: 'insensitive' as const } },
      ],
    }

    const partFilter: any = {
      OR: [
        { partName: { contains: q, mode: 'insensitive' as const } },
        { compatibleModel: { contains: q, mode: 'insensitive' as const } },
      ],
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      vehicleFilter.AND = [
        {
          price: {
            ...(minPrice !== undefined && { gte: minPrice }),
            ...(maxPrice !== undefined && { lte: maxPrice }),
          },
        },
      ]
      partFilter.AND = [
        {
          price: {
            ...(minPrice !== undefined && { gte: minPrice }),
            ...(maxPrice !== undefined && { lte: maxPrice }),
          },
        },
      ]
    }

    const orderBy: any = []
    if (sort === 'price_asc') orderBy.push({ price: 'asc' })
    else if (sort === 'price_desc') orderBy.push({ price: 'desc' })
    else if (sort === 'newest') orderBy.push({ createdAt: 'desc' })

    const vehicleType = type?.toUpperCase()
    const shouldFetchVehicles = !type || ['BIKE', 'SCOOTER'].includes(vehicleType!)
    const shouldFetchParts = !type || ['PART'].includes(type)

    const [vehicles, parts] = await Promise.all([
      shouldFetchVehicles
        ? prisma.vehicle.findMany({
            where: {
              ...vehicleFilter,
              ...(vehicleType && vehicleType !== 'BIKE' && vehicleType !== 'SCOOTER' ? {} : vehicleType ? { type: vehicleType as VehicleType } : {}),
            },
            select: { id: true, type: true, modelName: true, price: true, imageUrl: true, createdAt: true },
            orderBy: orderBy.length > 0 ? orderBy : undefined,
            take: 15,
          })
        : [],
      shouldFetchParts
        ? prisma.part.findMany({
            where: partFilter,
            select: { id: true, partName: true, price: true, imageUrl: true, createdAt: true },
            orderBy: orderBy.length > 0 ? orderBy : undefined,
            take: 10,
          })
        : [],
    ])

    const results = [
      ...vehicles.map(v => ({
        id: String(v.id),
        type: v.type.toLowerCase() as 'bike' | 'scooter',
        name: v.modelName,
        price: v.price,
        image: v.imageUrl,
      })),
      ...parts.map(p => ({
        id: String(p.id),
        type: 'part' as const,
        name: p.partName,
        price: p.price,
        image: p.imageUrl,
      })),
    ]

    if (sort === 'price_asc') {
      results.sort((a, b) => a.price - b.price)
    } else if (sort === 'price_desc') {
      results.sort((a, b) => b.price - a.price)
    }

    return NextResponse.json({ results })
  } catch (err) {
    console.error('Search error:', err)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
