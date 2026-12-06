import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim().toLowerCase() || ''

    if (!q || q.length < 2) {
      return NextResponse.json({ results: [] })
    }

    const vehicleFilter = {
      OR: [
        { modelName: { contains: q, mode: 'insensitive' as const } },
        { description: { contains: q, mode: 'insensitive' as const } },
      ],
    }

    const partFilter = {
      OR: [
        { partName: { contains: q, mode: 'insensitive' as const } },
        { compatibleModel: { contains: q, mode: 'insensitive' as const } },
      ],
    }

    const [vehicles, parts] = await Promise.all([
      prisma.vehicle.findMany({
        where: vehicleFilter,
        select: { id: true, type: true, modelName: true, price: true, imageUrl: true },
        take: 15,
      }),
      prisma.part.findMany({
        where: partFilter,
        select: { id: true, partName: true, price: true, imageUrl: true },
        take: 10,
      }),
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

    return NextResponse.json({ results })
  } catch (err) {
    console.error('Search error:', err)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
