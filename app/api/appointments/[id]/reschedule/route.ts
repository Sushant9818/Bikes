import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireUser()
    const body = await req.json()
    const { preferredDate, preferredTime } = body

    if (!preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: 'Date and time required' },
        { status: 400 }
      )
    }

    const dateObj = new Date(preferredDate)
    if (isNaN(dateObj.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      )
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: parseInt(params.id) },
    })

    if (!appointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    if (appointment.userId !== user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const conflict = await prisma.appointment.findFirst({
      where: {
        preferredDate: dateObj,
        preferredTime: preferredTime,
        status: { not: 'CANCELLED' },
        id: { not: appointment.id },
      },
    })

    if (conflict) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please select a different date or time.' },
        { status: 409 }
      )
    }

    const updated = await prisma.appointment.update({
      where: { id: parseInt(params.id) },
      data: {
        preferredDate: dateObj,
        preferredTime: preferredTime,
      },
      include: { services: true },
    })

    return NextResponse.json(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
