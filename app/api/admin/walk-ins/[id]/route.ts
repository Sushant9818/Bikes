import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const walkIn = await prisma.appointment.findUnique({
      where: { id: parseInt(id) },
    })

    if (!walkIn) {
      return NextResponse.json({ message: 'Walk-in not found' }, { status: 404 })
    }

    return NextResponse.json(walkIn)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const { status, paidAmount, paymentMethod, paidDate } = body

    const updateData: any = {}

    if (status) {
      updateData.status = status
    }

    if (paidAmount !== undefined || paymentMethod !== undefined) {
      const walkIn = await prisma.appointment.findUnique({
        where: { id: parseInt(id) },
      })

      let emailInfo = ''
      if (walkIn?.serviceNotes?.startsWith('EMAIL:')) {
        emailInfo = walkIn.serviceNotes
      }

      const paymentInfo = {
        paidAmount: paidAmount || 0,
        paymentMethod: paymentMethod || 'CASH',
        paidDate: paidDate || new Date().toISOString(),
      }
      updateData.serviceNotes = `${emailInfo}${emailInfo ? '\n' : ''}PAYMENT_RECORD: ${JSON.stringify(paymentInfo)}`
    }

    const walkIn = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: updateData,
    })

    return NextResponse.json(walkIn)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    await prisma.appointment.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
