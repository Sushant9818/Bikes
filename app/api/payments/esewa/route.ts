import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { sendOrderConfirmation } from '@/lib/email-service'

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

    const order = await prisma.order.create({
      data: {
        customerName,
        phone,
        email: email || null,
        address,
        totalAmount,
        status: 'PENDING',
        pickupLocation: pickupLocation || null,
        pickupTimeSlot: pickupTimeSlot || null,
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

    const esewaPaymentUrl = `https://esewa.com.np/epay/main?amt=${totalAmount}&psc=0&pdc=0&txAmt=${totalAmount}&tAmt=${totalAmount}&pid=${order.id}&scd=EPAYTEST&su=${process.env.NEXT_PUBLIC_APP_URL}/checkout/success&fu=${process.env.NEXT_PUBLIC_APP_URL}/checkout/failed`

    return new Response(JSON.stringify({ paymentUrl: esewaPaymentUrl, orderId: order.id }), { status: 200 })
  } catch (err) {
    console.error('Esewa payment error:', err)
    return new Response(
      JSON.stringify({ message: err instanceof Error ? err.message : 'Payment processing failed' }),
      { status: 500 }
    )
  }
}
