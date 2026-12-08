let client: any = null

// Only initialize Twilio on the server side
if (typeof window === 'undefined') {
  try {
    const twilio = require('twilio')
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    if (accountSid && authToken) {
      client = twilio(accountSid, authToken)
    }
  } catch (err) {
    console.log('Twilio not available:', err instanceof Error ? err.message : 'unknown error')
  }
}

const fromNumber = process.env.TWILIO_PHONE_NUMBER

interface OrderSMSData {
  phoneNumber: string
  customerName: string
  orderId: number
  totalAmount: number
  estimatedDelivery?: string
}

interface AppointmentSMSData {
  phoneNumber: string
  customerName: string
  appointmentId: number
  bikeModel: string
  appointmentDate: string
  appointmentTime: string
}

interface PaymentReminderData {
  phoneNumber: string
  customerName: string
  orderId: number
  amountDue: number
  dueDate: string
}

export async function sendOrderConfirmationSMS(data: OrderSMSData): Promise<void> {
  try {
    if (!client || !fromNumber) {
      console.log('Twilio not configured, skipping SMS')
      return
    }

    const message = `Hi ${data.customerName}, your order #${data.orderId} has been confirmed. Total: Rs ${data.totalAmount.toLocaleString()}. ${data.estimatedDelivery ? `Estimated delivery: ${data.estimatedDelivery}.` : ''} Thank you for your purchase!`

    await client.messages.create({
      body: message,
      from: fromNumber,
      to: data.phoneNumber,
    })
  } catch (error) {
    console.error('Failed to send order confirmation SMS:', error)
  }
}

export async function sendAppointmentConfirmationSMS(data: AppointmentSMSData): Promise<void> {
  try {
    if (!client || !fromNumber) {
      console.log('Twilio not configured, skipping SMS')
      return
    }

    const message = `Hi ${data.customerName}, your service appointment #${data.appointmentId} is confirmed. Bike: ${data.bikeModel}, Date: ${data.appointmentDate}, Time: ${data.appointmentTime}. See you soon!`

    await client.messages.create({
      body: message,
      from: fromNumber,
      to: data.phoneNumber,
    })
  } catch (error) {
    console.error('Failed to send appointment confirmation SMS:', error)
  }
}

export async function sendAppointmentReminderSMS(data: AppointmentSMSData): Promise<void> {
  try {
    if (!client || !fromNumber) {
      console.log('Twilio not configured, skipping SMS')
      return
    }

    const message = `Reminder: ${data.customerName}, your service appointment #${data.appointmentId} is coming up on ${data.appointmentDate} at ${data.appointmentTime}. Bike: ${data.bikeModel}. Please arrive 10 minutes early.`

    await client.messages.create({
      body: message,
      from: fromNumber,
      to: data.phoneNumber,
    })
  } catch (error) {
    console.error('Failed to send appointment reminder SMS:', error)
  }
}

export async function sendPaymentReminderSMS(data: PaymentReminderData): Promise<void> {
  try {
    if (!client || !fromNumber) {
      console.log('Twilio not configured, skipping SMS')
      return
    }

    const message = `Hi ${data.customerName}, payment reminder for order #${data.orderId}. Amount due: Rs ${data.amountDue.toLocaleString()}. Due by: ${data.dueDate}. Please complete payment at your earliest convenience.`

    await client.messages.create({
      body: message,
      from: fromNumber,
      to: data.phoneNumber,
    })
  } catch (error) {
    console.error('Failed to send payment reminder SMS:', error)
  }
}

export async function sendOrderStatusUpdateSMS(
  phoneNumber: string,
  customerName: string,
  orderId: number,
  status: string
): Promise<void> {
  try {
    if (!client || !fromNumber) {
      console.log('Twilio not configured, skipping SMS')
      return
    }

    const statusMessages: Record<string, string> = {
      CONFIRMED: 'confirmed and being prepared',
      SHIPPED: 'shipped and on its way',
      DELIVERED: 'delivered',
      CANCELLED: 'cancelled',
    }

    const message = statusMessages[status] || `updated to ${status}`

    const sms = `Hi ${customerName}, your order #${orderId} has been ${message}. Thank you for shopping with Suzuki Bike!`

    await client.messages.create({
      body: sms,
      from: fromNumber,
      to: phoneNumber,
    })
  } catch (error) {
    console.error('Failed to send order status update SMS:', error)
  }
}
