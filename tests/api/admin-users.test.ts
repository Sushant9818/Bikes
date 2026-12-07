import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ApiError } from '@/lib/api-error'

const requireAdminMock = vi.fn()
vi.mock('@/lib/auth', () => ({ requireAdmin: () => requireAdminMock() }))

const authMock = vi.fn()
const getUserListMock = vi.fn()
const updateUserMetadataMock = vi.fn()
const banUserMock = vi.fn()
const unbanUserMock = vi.fn()
vi.mock('@clerk/nextjs/server', () => ({
  auth: () => authMock(),
  clerkClient: async () => ({
    users: {
      getUserList: (...args: unknown[]) => getUserListMock(...args),
      updateUserMetadata: (...args: unknown[]) => updateUserMetadataMock(...args),
      banUser: (...args: unknown[]) => banUserMock(...args),
      unbanUser: (...args: unknown[]) => unbanUserMock(...args),
    },
  }),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: vi.fn(), findMany: vi.fn() } },
}))

const sampleClerkUser = {
  id: 'user_1', username: 'johndoe',
  emailAddresses: [{ id: 'e1', emailAddress: 'john@example.com' }], primaryEmailAddressId: 'e1',
  phoneNumbers: [], primaryPhoneNumberId: null,
  publicMetadata: { role: 'CLIENT' }, banned: false, createdAt: 1700000000000,
}

import { GET as LIST } from '@/app/api/admin/users/route'
import { PUT as UPDATE_ROLE } from '@/app/api/admin/users/[id]/role/route'
import { PUT as UPDATE_ENABLED } from '@/app/api/admin/users/[id]/enable/route'
import { prisma } from '@/lib/prisma'

describe('GET /api/admin/users', () => {
  beforeEach(() => vi.clearAllMocks())

  it('rejects non-admin callers', async () => {
    authMock.mockResolvedValue({ userId: 'user_1' })
    ;(prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1, role: 'CLIENT' })
    const req = { nextUrl: new URL('http://localhost/api/admin/users') } as never
    const res = await LIST(req)
    expect(res.status).toBe(403)
  })

  it('maps the Clerk user list to AdminUserDto', async () => {
    authMock.mockResolvedValue({ userId: 'user_1' })
    ;(prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1, role: 'ADMIN' })
    ;(prisma.user.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      { id: 1, username: 'admin1', fullName: 'Admin User', email: 'admin@example.com', role: 'ADMIN', status: 'ACTIVE', createdAt: new Date(), lastLogin: null, _count: { orders: 5 } }
    ])
    const req = { nextUrl: new URL('http://localhost/api/admin/users') } as never
    const res = await LIST(req)
    expect(res.status).toBe(200)
  })
})

describe('PUT /api/admin/users/[id]/role', () => {
  beforeEach(() => vi.clearAllMocks())

  it('updates Clerk publicMetadata.role', async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: 'ADMIN' })
    updateUserMetadataMock.mockResolvedValue({ ...sampleClerkUser, publicMetadata: { role: 'ADMIN' } })
    const req = new Request('http://localhost/api/admin/users/user_1/role', { method: 'PUT', body: JSON.stringify({ role: 'ADMIN' }) })
    const res = await UPDATE_ROLE(req as never, { params: Promise.resolve({ id: 'user_1' }) })
    expect(res.status).toBe(200)
    expect(updateUserMetadataMock).toHaveBeenCalledWith('user_1', { publicMetadata: { role: 'ADMIN' } })
  })
})

describe('PUT /api/admin/users/[id]/enable', () => {
  beforeEach(() => vi.clearAllMocks())

  it('calls banUser when enabled=false', async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: 'ADMIN' })
    banUserMock.mockResolvedValue({ ...sampleClerkUser, banned: true })
    const req = new Request('http://localhost/api/admin/users/user_1/enable', { method: 'PUT', body: JSON.stringify({ enabled: false }) })
    const res = await UPDATE_ENABLED(req as never, { params: Promise.resolve({ id: 'user_1' }) })
    expect(res.status).toBe(200)
    expect(banUserMock).toHaveBeenCalledWith('user_1')
  })

  it('calls unbanUser when enabled=true', async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: 'ADMIN' })
    unbanUserMock.mockResolvedValue(sampleClerkUser)
    const req = new Request('http://localhost/api/admin/users/user_1/enable', { method: 'PUT', body: JSON.stringify({ enabled: true }) })
    const res = await UPDATE_ENABLED(req as never, { params: Promise.resolve({ id: 'user_1' }) })
    expect(res.status).toBe(200)
    expect(unbanUserMock).toHaveBeenCalledWith('user_1')
  })
})
