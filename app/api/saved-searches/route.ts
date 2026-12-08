import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { handleApiError } from '@/lib/api-error'

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser()

    const searches = await prisma.savedSearch.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(searches)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser()
    const body = await req.json()
    const { name, query, filters, sortBy } = body

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: 'Query must be at least 2 characters' }, { status: 400 })
    }

    const search = await prisma.savedSearch.create({
      data: {
        userId: user.id,
        name: name.trim(),
        query: query.trim(),
        filters: filters || null,
        sortBy: sortBy || 'relevance',
      },
    })

    return NextResponse.json(search, { status: 201 })
  } catch (err) {
    return handleApiError(err)
  }
}
