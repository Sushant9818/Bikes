import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError } from '@/lib/api-error'
import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const walkIn = await prisma.walkIn.findUnique({
      where: { id: parseInt(id) },
    })

    if (!walkIn) {
      return NextResponse.json({ message: 'Walk-in not found' }, { status: 404 })
    }

    let customerEmail = ''
    if (walkIn.serviceNotes?.startsWith('EMAIL:')) {
      customerEmail = walkIn.serviceNotes.replace('EMAIL: ', '')
    }

    if (customerEmail && customerEmail.includes('@') && resend) {
      await resend.emails.send({
        from: 'Suzuki Bike <noreply@suzukibike.com>',
        to: customerEmail,
        subject: 'Your Bike Service is Complete!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px;">
            <h2>Service Completed!</h2>
            <p>Hi ${walkIn.clientUsername},</p>
            <p>Your <strong>${walkIn.bikeModel}</strong> service has been completed and is ready to ride.</p>
            <div style="background-color: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Service Details:</strong></p>
              <p>Bike Model: ${walkIn.bikeModel}</p>
              <p>Completed on: ${new Date().toLocaleDateString()}</p>
            </div>
            <p>Thank you for choosing Suzuki Bike Service!</p>
            <p>Best regards,<br/>Suzuki Bike Team</p>
          </div>
        `,
      })
    }

    return NextResponse.json({ success: true, message: 'Notification sent' })
  } catch (err) {
    console.error('Notification error:', err)
    return handleApiError(err)
  }
}
