import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: { offer: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() } },
}))

const requireAdminMock = vi.fn()
vi.mock('@/lib/auth', () => ({ requireAdmin: () => requireAdminMock() }))

import { prisma } from '@/lib/prisma'
import { ApiError } from '@/lib/api-error'
import { GET, POST } from '@/app/api/offers/route'

describe('GET /api/offers', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lists offers ordered by id desc', async () => {
    ;(prisma.offer.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([{ id: 2 }, { id: 1 }])
    const req = { nextUrl: new URL('http://localhost/api/offers') } as never
    const res = await GET(req)
    expect(res.status).toBe(200)
    expect(prisma.offer.findMany).toHaveBeenCalledWith({ orderBy: { id: 'desc' } })
  })
})

describe('POST /api/offers', () => {
  beforeEach(() => vi.clearAllMocks())

  it('rejects non-admin callers', async () => {
    requireAdminMock.mockRejectedValue(new ApiError(403, 'Admin access required'))
    const req = {
      json: async () => ({ title: 'Sale', discountPercent: 20, startDate: '2026-12-01', endDate: '2026-12-31' }),
    } as never
    const res = await POST(req)
    expect(res.status).toBe(403)
  })

  it('creates an offer for an admin caller', async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: 'ADMIN' })
    ;(prisma.offer.create as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 3, title: 'Sale' })
    const req = {
      json: async () => ({ title: 'Sale', discountPercent: 20, startDate: '2026-12-01', endDate: '2026-12-31' }),
    } as never
    const res = await POST(req)
    expect(res.status).toBe(201)
  })
})
