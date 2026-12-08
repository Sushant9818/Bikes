import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()
    const { searchParams } = new URL(req.url)
    const partId = searchParams.get('partId')
    const limit = parseInt(searchParams.get('limit') || '8')

    if (!partId) {
      return NextResponse.json({ error: 'partId required' }, { status: 400 })
    }

    const currentPart = await prisma.part.findUnique({ where: { id: parseInt(partId) } })
    if (!currentPart) {
      return NextResponse.json({ error: 'Part not found' }, { status: 404 })
    }

    const userOrders = await prisma.order.findMany({
      where: { userId: user.id, status: 'PAID' },
      include: { items: { include: { part: true } } },
      take: 10,
      orderBy: { createdAt: 'desc' },
    })

    const userPurchasedPartIds = new Set<number>()
    const userPartTypes = new Set<string>()

    userOrders.forEach((order) => {
      order.items.forEach((item) => {
        userPurchasedPartIds.add(item.partId)
        userPartTypes.add(item.part.type)
      })
    })

    const recommendedParts = await prisma.part.findMany({
      where: {
        id: { not: parseInt(partId) },
        type: currentPart.type,
        status: 'ACTIVE',
      },
      select: { id: true, partName: true, price: true, imageUrl: true, type: true, quantity: true },
      take: limit,
    })

    const sortedParts = recommendedParts
      .sort((a, b) => {
        const aInHistory = userPurchasedPartIds.has(a.id) ? 1 : 0
        const bInHistory = userPurchasedPartIds.has(b.id) ? 1 : 0
        return bInHistory - aInHistory
      })
      .slice(0, limit)

    return NextResponse.json({ recommendations: sortedParts })
  } catch (err) {
    return handleApiError(err)
  }
}
