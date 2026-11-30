import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@clerk/nextjs/server', () => ({
  auth: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    order: { create: vi.fn() },
  },
}))

vi.mock('@/lib/pickup-code', () => ({
  generatePickupCode: vi.fn(() => 'PKP-20261121-0001'),
}))

vi.mock('@/lib/api-error', () => ({
  handleApiError: vi.fn((err) => ({
    status: 500,
    json: () => Promise.resolve({ error: 'Internal server error' }),
  })),
}))

import { POST } from '@/app/api/orders/route'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { generatePickupCode } from '@/lib/pickup-code'
import { NextRequest } from 'next/server'

describe('POST /api/orders - Create Order with Pickup Data', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates order with pickup data and returns pickup code, estimated time, and location', async () => {
    // Mock auth to simulate logged-in user
    ;(auth as any).mockResolvedValue({ userId: 'user-123' })

    // Mock user lookup
    ;(prisma.user.findUnique as any).mockResolvedValue({
      id: 1,
      clerkUserId: 'user-123',
    })

    // Mock order creation
    ;(prisma.order.create as any).mockResolvedValue({
      id: 123,
      customerName: 'John Doe',
      phone: '9800000000',
      email: 'john@example.com',
      address: 'Kathmandu',
      totalAmount: 5000,
      status: 'PENDING',
      userId: 1,
      pickupLocation: 'Main Store',
      pickupCode: 'PKP-20261121-0001',
      estimatedPickupTime: new Date('2026-11-21T15:00:00Z'),
      items: [
        {
          id: 1,
          partId: 10,
          partName: 'Air Filter',
          price: 2500,
          quantity: 2,
          orderId: 123,
        },
      ],
    })

    const requestBody = {
      customerName: 'John Doe',
      phone: '9800000000',
      email: 'john@example.com',
      address: 'Kathmandu',
      totalAmount: 5000,
      items: [
        {
          partId: 10,
          partName: 'Air Filter',
          price: 2500,
          quantity: 2,
        },
      ],
      pickupLocation: 'Main Store',
      pickupTimeSlot: 'today-3-5pm',
    }

    const req = new NextRequest('http://localhost/api/orders', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })

    const res = await POST(req)

    expect(res.status).toBe(201)
    expect(generatePickupCode).toHaveBeenCalledWith(expect.any(Number), expect.any(Date))

    const resBody = await res.json()
    expect(resBody).toHaveProperty('orderId', 123)
    expect(resBody).toHaveProperty('pickupCode', 'PKP-20261121-0001')
    expect(resBody).toHaveProperty('estimatedPickupTime')
    expect(resBody).toHaveProperty('pickupLocation', 'Main Store')

    // Verify prisma.order.create was called with correct pickup data
    expect(prisma.order.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          pickupLocation: 'Main Store',
          pickupCode: 'PKP-20261121-0001',
          estimatedPickupTime: expect.any(Date),
        }),
      })
    )
  })

  it('returns 400 when missing required fields', async () => {
    ;(auth as any).mockResolvedValue({ userId: 'user-123' })

    const requestBody = {
      customerName: 'John Doe',
      // Missing phone, address, totalAmount, and items
    }

    const req = new NextRequest('http://localhost/api/orders', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })

    const res = await POST(req)

    expect(res.status).toBe(400)
    const resBody = await res.json()
    expect(resBody).toHaveProperty('error', 'Missing required fields')
  })

  it('allows guest checkout without userId', async () => {
    // Mock auth to simulate no logged-in user
    ;(auth as any).mockResolvedValue({ userId: null })

    // Mock order creation for guest
    ;(prisma.order.create as any).mockResolvedValue({
      id: 456,
      customerName: 'Jane Guest',
      phone: '9811111111',
      email: null,
      address: 'Pokhara',
      totalAmount: 3000,
      status: 'PENDING',
      userId: null,
      pickupLocation: 'Branch Store',
      pickupCode: 'PKP-20261121-0002',
      estimatedPickupTime: new Date('2026-11-22T10:00:00Z'),
      items: [],
    })

    const requestBody = {
      customerName: 'Jane Guest',
      phone: '9811111111',
      address: 'Pokhara',
      totalAmount: 3000,
      items: [],
      pickupLocation: 'Branch Store',
      pickupTimeSlot: 'tomorrow-10-12pm',
    }

    const req = new NextRequest('http://localhost/api/orders', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })

    const res = await POST(req)

    expect(res.status).toBe(201)
    const resBody = await res.json()
    expect(resBody).toHaveProperty('orderId', 456)
    expect(resBody).toHaveProperty('pickupCode')

    // Verify user.findUnique was not called for null userId
    expect(prisma.user.findUnique).not.toHaveBeenCalled()
  })

  it('handles all supported pickup time slots correctly', async () => {
    ;(auth as any).mockResolvedValue({ userId: null })

    const timeSlots = [
      'today-3-5pm',
      'today-5-7pm',
      'tomorrow-10-12pm',
      'tomorrow-2-4pm',
    ]

    for (const slot of timeSlots) {
      ;(prisma.order.create as any).mockResolvedValue({
        id: 789,
        customerName: 'Test User',
        phone: '9800000000',
        address: 'Test Address',
        totalAmount: 1000,
        status: 'PENDING',
        userId: null,
        pickupLocation: 'Store',
        pickupCode: 'PKP-20261121-0001',
        estimatedPickupTime: new Date(),
        items: [],
      })

      const requestBody = {
        customerName: 'Test User',
        phone: '9800000000',
        address: 'Test Address',
        totalAmount: 1000,
        items: [],
        pickupLocation: 'Store',
        pickupTimeSlot: slot,
      }

      const req = new NextRequest('http://localhost/api/orders', {
        method: 'POST',
        body: JSON.stringify(requestBody),
      })

      const res = await POST(req)
      expect(res.status).toBe(201)
    }

    expect(prisma.order.create).toHaveBeenCalledTimes(4)
  })
})
