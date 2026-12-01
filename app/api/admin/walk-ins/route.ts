import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const walkIns = await prisma.appointment.findMany({
      where: {
        status: { in: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED'] },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ walkIns })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      clientName,
      email,
      phoneNumber,
      bikeModel,
      description,
      scheduledDate,
      scheduledTime,
    } = body

    if (!clientName || !email || !phoneNumber || !bikeModel || !description) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    const walkIn = await prisma.appointment.create({
      data: {
        clientUsername: clientName,
        phoneNumber,
        bikeModel,
        description,
        preferredDate: scheduledDate || new Date().toISOString(),
        preferredTime: scheduledTime || '09:00 AM',
        status: 'SCHEDULED',
        serviceNotes: `EMAIL: ${email}`,
      },
    })

    return NextResponse.json(walkIn, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
