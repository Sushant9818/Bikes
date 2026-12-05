import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const walkIn = await prisma.walkIn.findUnique({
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

    if (paidAmount !== undefined || paymentMethod !== undefined || paidDate !== undefined) {
      const paymentRecord = {
        paidAmount: paidAmount || 0,
        paymentMethod: paymentMethod || 'CASH',
        paidDate: paidDate || new Date().toISOString(),
      }
      updateData.serviceNotes = `PAYMENT_RECORD: ${JSON.stringify(paymentRecord)}`
    }

    const walkIn = await prisma.walkIn.update({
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

    await prisma.walkIn.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
