import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()

    const referralCode = await prisma.referralCode.findFirst({
      where: { userId: user.id },
      include: {
        referrals: {
          include: {
            referee: true,
            order: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!referralCode) {
      return NextResponse.json({
        code: null,
        totalEarnings: 0,
        totalReferrals: 0,
        referrals: [],
      })
    }

    return NextResponse.json({
      code: referralCode.code,
      commissionRate: referralCode.commissionRate,
      totalEarnings: referralCode.totalEarnings,
      totalReferrals: referralCode.totalReferrals,
      isActive: referralCode.isActive,
      referrals: referralCode.referrals,
    })
  } catch (err) {
    return handleApiError(err)
  }
}
