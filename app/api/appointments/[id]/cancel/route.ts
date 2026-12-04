import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { ApiError, handleApiError } from '@/lib/api-error'
import { toAppointmentDto } from '@/lib/appointments'

type Params = { params: Promise<{ id: string }> }

export async function PUT(_req: NextRequest, { params }: Params) {
  try {
    const user = await requireUser()
    const { id } = await params
    const existing = await prisma.appointment.findUnique({ where: { id: Number(id) } })
    if (!existing) throw new ApiError(404, 'Appointment not found')
    if (existing.userId !== user.id) throw new ApiError(403, 'Access denied')
    if (!['PENDING', 'APPROVED', 'SCHEDULED'].includes(existing.status)) throw new ApiError(400, 'Only pending, approved, or scheduled appointments can be cancelled')

    const updated = await prisma.appointment.update({
      where: { id: Number(id) },
      data: { status: 'CANCELLED' },
      include: { services: true },
    })
    return NextResponse.json(toAppointmentDto(updated))
  } catch (err) {
    return handleApiError(err)
  }
}
