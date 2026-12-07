import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

interface OrderEmailData {
  customerEmail: string
  customerName: string
  orderId: number
  items: Array<{ partName: string; quantity: number; price: number }>
  totalAmount: number
  orderDate: string
}

interface ReviewEmailData {
  adminEmail: string
  reviewerName: string
  partName: string
  rating: number
  title: string
  content?: string
}

interface AppointmentReminderData {
  customerEmail: string
  customerName: string
  appointmentId: number
  bikeModel: string
  appointmentDate: string
  appointmentTime: string
  services: string[]
}

interface AppointmentNotificationData {
  customerEmail: string
  customerName: string
  appointmentId: number
  bikeModel: string
  message: string
}

export async function sendOrderConfirmation(data: OrderEmailData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    const itemsList = data.items.map((item) => `${item.partName} x${item.quantity}`).join(', ')

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: data.customerEmail,
      subject: `Order Confirmation #${data.orderId}`,
      html: `
        <h1>Order Confirmed!</h1>
        <p>Hi ${data.customerName},</p>
        <p>Thank you for your order. Your order has been confirmed and is being processed.</p>

        <h2>Order Details</h2>
        <p><strong>Order ID:</strong> #${data.orderId}</p>
        <p><strong>Items:</strong> ${itemsList}</p>
        <p><strong>Total Amount:</strong> Rs ${data.totalAmount.toLocaleString()}</p>
        <p><strong>Order Date:</strong> ${data.orderDate}</p>

        <p>You can track your order in your account dashboard.</p>
        <p>Thank you for shopping with Suzuki Bike!</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send order confirmation email:', error)
  }
}

export async function sendNewReviewAlert(data: ReviewEmailData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: data.adminEmail,
      subject: `New Review: ${data.partName} (${data.rating}★)`,
      html: `
        <h1>New Review Received</h1>
        <p>A new review has been submitted for <strong>${data.partName}</strong></p>

        <h2>Review Details</h2>
        <p><strong>Reviewer:</strong> ${data.reviewerName}</p>
        <p><strong>Rating:</strong> ${data.rating}★</p>
        <p><strong>Title:</strong> ${data.title}</p>
        ${data.content ? `<p><strong>Content:</strong> ${data.content}</p>` : ''}

        <p><a href="https://suzuki-bike.com/admin/reviews">View all reviews in admin panel</a></p>
      `,
    })
  } catch (error) {
    console.error('Failed to send review alert email:', error)
  }
}

export async function sendAppointmentReminder(data: AppointmentReminderData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    const servicesList = data.services.join(', ')

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: data.customerEmail,
      subject: `Appointment Reminder: ${data.bikeModel}`,
      html: `
        <h1>Service Appointment Reminder</h1>
        <p>Hi ${data.customerName},</p>
        <p>This is a reminder about your upcoming service appointment.</p>

        <h2>Appointment Details</h2>
        <p><strong>Appointment ID:</strong> #${data.appointmentId}</p>
        <p><strong>Bike Model:</strong> ${data.bikeModel}</p>
        <p><strong>Date:</strong> ${data.appointmentDate}</p>
        <p><strong>Time:</strong> ${data.appointmentTime}</p>
        <p><strong>Services:</strong> ${servicesList}</p>

        <p>Please arrive 10 minutes early. If you need to reschedule, visit your account dashboard.</p>
        <p>Thank you for choosing Suzuki Bike service center!</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send appointment reminder email:', error)
  }
}

export async function sendOrderStatusUpdate(
  customerEmail: string,
  customerName: string,
  orderId: number,
  status: string
) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    const statusMessages: Record<string, string> = {
      CONFIRMED: 'Your order has been confirmed and is being prepared for shipment.',
      SHIPPED: 'Your order is on its way! You can track your shipment.',
      DELIVERED: 'Your order has been delivered. Thank you for your purchase!',
      CANCELLED: 'Your order has been cancelled.',
    }

    const message = statusMessages[status] || 'Your order status has been updated.'

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: customerEmail,
      subject: `Order #${orderId} ${status}`,
      html: `
        <h1>Order Status Update</h1>
        <p>Hi ${customerName},</p>
        <p>${message}</p>

        <p><strong>Order ID:</strong> #${orderId}</p>
        <p>Log in to your account to view more details.</p>
        <p>Thank you for shopping with Suzuki Bike!</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send order status update email:', error)
  }
}

export async function sendAppointmentNotification(data: AppointmentNotificationData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: data.customerEmail,
      subject: `Your ${data.bikeModel} Service is Complete!`,
      html: `
        <h1>Service Complete - Ready to Ride! 🎉</h1>
        <p>Hi ${data.customerName},</p>
        <p>${data.message}</p>

        <h2>Appointment Details</h2>
        <p><strong>Appointment ID:</strong> #${data.appointmentId}</p>
        <p><strong>Bike Model:</strong> ${data.bikeModel}</p>

        <p>Visit our service center to pick up your bike. If you have any questions, feel free to contact us.</p>
        <p>Thank you for choosing Suzuki Bike service center!</p>
      `,
    })
  } catch (error) {
    console.error('Failed to send appointment notification email:', error)
  }
}

interface AdminOrderAlertData {
  orderId: number
  customerName: string
  customerEmail: string
  items: Array<{ partName: string; quantity: number; price: number }>
  totalAmount: number
  paymentMethod: string
}

export async function sendAdminOrderAlert(data: AdminOrderAlertData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@suzuki-bike.com'
    const itemsList = data.items
      .map((item) => `${item.partName} (qty: ${item.quantity}, Rs ${item.price})`)
      .join('<br>')

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: adminEmail,
      subject: `🛒 New Order #${data.orderId}`,
      html: `
        <h1>New Order Received</h1>
        <p><strong>Order ID:</strong> #${data.orderId}</p>

        <h2>Customer Information</h2>
        <p><strong>Name:</strong> ${data.customerName}</p>
        <p><strong>Email:</strong> ${data.customerEmail}</p>

        <h2>Order Items</h2>
        <p>${itemsList}</p>

        <h2>Order Summary</h2>
        <p><strong>Total Amount:</strong> Rs ${data.totalAmount.toLocaleString()}</p>
        <p><strong>Payment Method:</strong> ${data.paymentMethod}</p>

        <p><a href="https://suzuki-bike.com/admin/orders/${data.orderId}">View Order Details</a></p>
      `,
    })
  } catch (error) {
    console.error('Failed to send admin order alert email:', error)
  }
}

interface AdminAppointmentAlertData {
  appointmentId: number
  customerName: string
  customerEmail: string
  bikeModel: string
  appointmentDate: string
  appointmentTime: string
  services: string[]
  phoneNumber?: string
}

export async function sendAdminAppointmentAlert(data: AdminAppointmentAlertData) {
  try {
    if (!resend) {
      console.log('Resend API key not configured, skipping email')
      return
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@suzuki-bike.com'
    const servicesList = data.services.join(', ')

    await resend.emails.send({
      from: 'Suzuki Bike <noreply@suzuki-bike.com>',
      to: adminEmail,
      subject: `📅 New Service Appointment #${data.appointmentId}`,
      html: `
        <h1>New Service Appointment</h1>
        <p><strong>Appointment ID:</strong> #${data.appointmentId}</p>

        <h2>Customer Information</h2>
        <p><strong>Name:</strong> ${data.customerName}</p>
        <p><strong>Email:</strong> ${data.customerEmail}</p>
        ${data.phoneNumber ? `<p><strong>Phone:</strong> ${data.phoneNumber}</p>` : ''}

        <h2>Appointment Details</h2>
        <p><strong>Bike Model:</strong> ${data.bikeModel}</p>
        <p><strong>Date:</strong> ${data.appointmentDate}</p>
        <p><strong>Time:</strong> ${data.appointmentTime}</p>
        <p><strong>Services:</strong> ${servicesList}</p>

        <p><a href="https://suzuki-bike.com/admin/appointments/${data.appointmentId}">View Appointment Details</a></p>
      `,
    })
  } catch (error) {
    console.error('Failed to send admin appointment alert email:', error)
  }
}
