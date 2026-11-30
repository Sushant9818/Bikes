import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { sendAppointmentNotification } from '@/lib/email-service'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const appointmentId = Number(id)

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { user: true },
    })

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    const email = appointment.user?.email || undefined
    const phone = appointment.user?.phoneNumber || undefined

    if (!email && !phone) {
      return NextResponse.json(
        { error: 'No contact information available' },
        { status: 400 }
      )
    }

    if (email) {
      await sendAppointmentNotification({
        customerEmail: email,
        customerName: appointment.clientUsername,
        bikeModel: appointment.bikeModel,
        appointmentId: appointment.id,
        message: 'Your bike service is complete and ready to ride! Please visit us to pick it up.',
      }).catch((err) => console.error('Failed to send email:', err))
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Notification error:', err)
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    )
  }
}
