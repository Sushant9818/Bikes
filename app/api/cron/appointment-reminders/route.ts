import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendAppointmentReminder } from '@/lib/email-service'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET || ''

    if (!cronSecret) {
      return NextResponse.json(
        { error: 'CRON_SECRET not configured' },
        { status: 500 }
      )
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    const appointments = await prisma.appointment.findMany({
      where: {
        preferredDate: {
          gte: new Date(now.toISOString().split('T')[0]),
          lt: new Date(tomorrow.toISOString().split('T')[0]),
        },
        reminderSentAt: null,
        status: { in: ['PENDING', 'CONFIRMED', 'APPROVED'] },
        user: { isNot: null },
      },
      include: {
        services: true,
        user: true,
      },
    })

    let sent = 0
    let failed = 0

    for (const appointment of appointments) {
      if (!appointment.user?.email) continue

      const appointmentDate = new Date(appointment.preferredDate).toLocaleDateString(
        'en-US',
        {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }
      )

      const services = appointment.services.map((s) => s.service)

      try {
        await sendAppointmentReminder({
          customerEmail: appointment.user.email,
          customerName: appointment.clientUsername,
          appointmentId: appointment.id,
          bikeModel: appointment.bikeModel,
          appointmentDate,
          appointmentTime: appointment.preferredTime,
          services,
        })

        await prisma.appointment.update({
          where: { id: appointment.id },
          data: { reminderSentAt: new Date() },
        })

        sent++
      } catch (error) {
        console.error(`Failed to send reminder for appointment ${appointment.id}:`, error)
        failed++
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Sent ${sent} reminders, ${failed} failed`,
        sent,
        failed,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Appointment reminder cron error:', error)
    return NextResponse.json(
      {
        error: 'Failed to process appointment reminders',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
