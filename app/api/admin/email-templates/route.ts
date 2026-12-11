import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET() {
  try {
    await requireAdmin()

    const templates = await prisma.emailTemplate.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(templates)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const body = await req.json()
    const { key, name, subject, htmlContent, textContent, isActive } = body

    if (!key || !name || !subject || !htmlContent) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const template = await prisma.emailTemplate.create({
      data: {
        key,
        name,
        subject,
        htmlContent,
        textContent,
        isActive: isActive ?? true,
      },
    })

    return NextResponse.json(template, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
