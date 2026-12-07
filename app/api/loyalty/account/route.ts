import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()

    let loyaltyAccount = await prisma.loyaltyAccount.findUnique({
      where: { userId: user.id },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        redemptions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    if (!loyaltyAccount) {
      loyaltyAccount = await prisma.loyaltyAccount.create({
        data: { userId: user.id },
        include: {
          transactions: true,
          redemptions: true,
        },
      })
    }

    return NextResponse.json(loyaltyAccount)
  } catch (err) {
    return handleApiError(err)
  }
}
