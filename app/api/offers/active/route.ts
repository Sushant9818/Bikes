import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET() {
  try {
    const now = new Date()
    const offers = await prisma.offer.findMany({
      where: {
        AND: [
          { startDate: { lte: now } },
          { endDate: { gte: now } }
        ]
      },
      orderBy: { id: 'desc' },
      take: 1
    })
    return NextResponse.json(offers)
  } catch (err) {
    return handleApiError(err)
  }
}
