import { prisma } from '@/lib/prisma'
import { sendOrderConfirmation } from '@/lib/email-service'

function getEstimatedPickupTime(slotId: string): Date {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const date = now.getDate()

  if (slotId === 'today-3-5pm') {
    return new Date(year, month, date, 15, 0)
  }
  if (slotId === 'today-5-7pm') {
    return new Date(year, month, date, 17, 0)
  }
  if (slotId === 'tomorrow-10-12pm') {
    return new Date(year, month, date + 1, 10, 0)
  }
  if (slotId === 'tomorrow-2-4pm') {
    return new Date(year, month, date + 1, 14, 0)
  }
  return now
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { customerName, phone, email, address, totalAmount, items, pickupLocation, pickupTimeSlot } = body

    if (!customerName || !phone || !address || !totalAmount || !items) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      )
    }

    const estimatedPickupTime = getEstimatedPickupTime(pickupTimeSlot || '')

    const order = await prisma.order.create({
      data: {
        customerName,
        phone,
        email: email || null,
        address,
        totalAmount,
        status: 'PENDING',
        pickupLocation: pickupLocation || null,
        estimatedPickupTime,
        items: {
          create: items.map((item: any) => ({
            partId: item.partId,
            partName: item.partName,
            price: item.price,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    })

    if (email) {
      await sendOrderConfirmation({
        customerEmail: email,
        customerName,
        orderId: order.id,
        items: items.map((item: any) => ({
          partName: item.partName,
          quantity: item.quantity,
          price: item.price,
        })),
        totalAmount,
        orderDate: new Date().toLocaleDateString(),
      }).catch((err) => console.error('Failed to send order confirmation email:', err))
    }

    const khaltiPaymentUrl = `https://khalti.com/api/payment/?key=${process.env.KHALTI_PUBLIC_KEY}&amount=${totalAmount * 100}&mobile=&email=&product_identity=${order.id}&product_name=Suzuki%20Parts&success_url=${process.env.NEXT_PUBLIC_APP_URL}/checkout/success&failure_url=${process.env.NEXT_PUBLIC_APP_URL}/checkout/failed`

    return new Response(JSON.stringify({ paymentUrl: khaltiPaymentUrl, orderId: order.id }), { status: 200 })
  } catch (err) {
    console.error('Khalti payment error:', err)
    return new Response(
      JSON.stringify({ message: err instanceof Error ? err.message : 'Payment processing failed' }),
      { status: 500 }
    )
  }
}
