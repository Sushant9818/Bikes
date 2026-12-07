import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'REF'
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()

    let referralCode = await prisma.referralCode.findFirst({
      where: { userId: user.id },
      include: {
        _count: {
          select: { referrals: true },
        },
      },
    })

    if (!referralCode) {
      const code = generateReferralCode()
      referralCode = await prisma.referralCode.create({
        data: {
          userId: user.id,
          code,
        },
        include: {
          _count: {
            select: { referrals: true },
          },
        },
      })
    }

    return NextResponse.json(referralCode)
  } catch (err) {
    return handleApiError(err)
  }
}
