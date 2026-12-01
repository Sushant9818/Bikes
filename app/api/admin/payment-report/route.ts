import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const source = url.searchParams.get('source') || 'all'

    let payments: any[] = []

    if (source === 'walk-in' || source === 'all') {
      const walkInPayments = await prisma.walkIn.findMany({
        where: {
          status: 'COMPLETED',
          paidAmount: { not: null },
          paidDate: { not: null },
        },
        orderBy: { paidDate: 'desc' },
        select: {
          id: true,
          clientUsername: true,
          phoneNumber: true,
          bikeModel: true,
          paidAmount: true,
          paymentMethod: true,
          paidDate: true,
          createdAt: true,
        },
      })
      payments = [...payments, ...walkInPayments.map(p => ({ ...p, source: 'walk-in' }))]
    }

    if (source === 'appointment' || source === 'all') {
      const appointmentPayments = await prisma.appointment.findMany({
        where: {
          status: 'COMPLETED',
          paidAmount: { not: null },
          paidDate: { not: null },
        },
        orderBy: { paidDate: 'desc' },
        select: {
          id: true,
          clientUsername: true,
          phoneNumber: true,
          bikeModel: true,
          paidAmount: true,
          paymentMethod: true,
          paidDate: true,
          createdAt: true,
        },
      })
      payments = [...payments, ...appointmentPayments.map(p => ({ ...p, source: 'appointment' }))]
    }

    payments.sort((a, b) => new Date(b.paidDate).getTime() - new Date(a.paidDate).getTime())

    return NextResponse.json({ payments })
  } catch (err) {
    return handleApiError(err)
  }
}
