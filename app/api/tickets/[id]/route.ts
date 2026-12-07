import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireUser()
    const ticketId = parseInt(params.id)

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
      include: {
        user: true,
        assignedTo: true,
        replies: {
          orderBy: { createdAt: 'asc' },
          include: { user: true },
        },
      },
    })

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      )
    }

    if (ticket.userId !== user.id) {
      return NextResponse.json(
        { error: 'You do not have access to this ticket' },
        { status: 403 }
      )
    }

    return NextResponse.json(ticket)
  } catch (err) {
    return handleApiError(err)
  }
}
