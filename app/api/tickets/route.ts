import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'
import { z } from 'zod'

const createTicketSchema = z.object({
  title: z.string().min(5).max(200),
  description: z.string().min(10).max(2000),
  category: z.enum(['ORDER', 'PAYMENT', 'SHIPPING', 'PRODUCT', 'ACCOUNT']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  orderId: z.number().int().positive().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser()
    const body = await req.json()
    const data = createTicketSchema.parse(body)

    const ticket = await prisma.supportTicket.create({
      data: {
        userId: user.id,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        orderId: data.orderId,
      },
      include: { user: true },
    })

    return NextResponse.json(ticket, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()

    const tickets = await prisma.supportTicket.findMany({
      where: { userId: user.id },
      include: {
        user: true,
        assignedTo: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(tickets)
  } catch (err) {
    return handleApiError(err)
  }
}
