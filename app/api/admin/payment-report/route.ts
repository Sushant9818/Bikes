import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

const parsePaymentInfo = (serviceNotes: string | null) => {
  if (!serviceNotes || !serviceNotes.startsWith('PAYMENT_RECORD:')) {
    return null
  }
  try {
    const json = serviceNotes.replace('PAYMENT_RECORD: ', '')
    return JSON.parse(json)
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const source = url.searchParams.get('source') || 'all'

    let payments: any[] = []

    if (source === 'walk-in' || source === 'all') {
      const walkInPayments = await prisma.walkIn.findMany({
        where: {
          status: 'COMPLETED',
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          clientUsername: true,
          phoneNumber: true,
          bikeModel: true,
          serviceNotes: true,
          createdAt: true,
        },
      })
      
      const walkinWithPayments = walkInPayments
        .map(p => {
          const paymentInfo = parsePaymentInfo(p.serviceNotes)
          if (!paymentInfo) return null
          return {
            id: p.id,
            clientUsername: p.clientUsername,
            phoneNumber: p.phoneNumber,
            bikeModel: p.bikeModel,
            paidAmount: paymentInfo.paidAmount,
            paymentMethod: paymentInfo.paymentMethod,
            paidDate: paymentInfo.paidDate,
            createdAt: p.createdAt,
            source: 'walk-in',
          }
        })
        .filter(Boolean)
      
      payments = [...payments, ...walkinWithPayments]
    }

    if (source === 'appointment' || source === 'all') {
      const appointmentPayments = await prisma.appointment.findMany({
        where: {
          status: 'COMPLETED',
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          clientUsername: true,
          phoneNumber: true,
          bikeModel: true,
          serviceNotes: true,
          createdAt: true,
        },
      })
      
      const appointmentsWithPayments = appointmentPayments
        .map(p => {
          const paymentInfo = parsePaymentInfo(p.serviceNotes)
          if (!paymentInfo) return null
          return {
            id: p.id,
            clientUsername: p.clientUsername,
            phoneNumber: p.phoneNumber || '',
            bikeModel: p.bikeModel,
            paidAmount: paymentInfo.paidAmount,
            paymentMethod: paymentInfo.paymentMethod,
            paidDate: paymentInfo.paidDate,
            createdAt: p.createdAt,
            source: 'appointment',
          }
        })
        .filter(Boolean)
      
      payments = [...payments, ...appointmentsWithPayments]
    }

    payments.sort((a, b) => new Date(b.paidDate).getTime() - new Date(a.paidDate).getTime())

    return NextResponse.json({ payments })
  } catch (err) {
    return handleApiError(err)
  }
}
