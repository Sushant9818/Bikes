import { prisma } from '@/lib/prisma'

const DEFAULT_TEMPLATES = {
  ORDER_CONFIRMATION: {
    subject: 'Order Confirmed - Suzuki Bike',
    htmlContent: '<p>Your order has been confirmed. Order ID: {{orderId}}</p>',
    textContent: 'Your order has been confirmed. Order ID: {{orderId}}',
  },
  APPOINTMENT_CONFIRMATION: {
    subject: 'Appointment Confirmed - Suzuki Bike',
    htmlContent: '<p>Your appointment is confirmed for {{date}} at {{time}}</p>',
    textContent: 'Your appointment is confirmed for {{date}} at {{time}}',
  },
  APPOINTMENT_REMINDER: {
    subject: 'Appointment Reminder - Suzuki Bike',
    htmlContent: '<p>Your appointment is tomorrow at {{time}}</p>',
    textContent: 'Your appointment is tomorrow at {{time}}',
  },
}

export async function getEmailTemplate(key: string) {
  try {
    const template = await prisma.emailTemplate.findUnique({
      where: { key },
    })

    if (template && template.isActive) {
      return template
    }
  } catch (err) {
    console.error('Error fetching email template:', err)
  }

  const defaultTemplate = DEFAULT_TEMPLATES[key as keyof typeof DEFAULT_TEMPLATES]
  if (!defaultTemplate) {
    throw new Error(`Unknown email template: ${key}`)
  }

  return {
    id: 0,
    key,
    name: key,
    subject: defaultTemplate.subject,
    htmlContent: defaultTemplate.htmlContent,
    textContent: defaultTemplate.textContent || null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

export function renderTemplate(
  template: { htmlContent: string; subject: string; textContent?: string | null },
  variables: Record<string, string>
) {
  let html = template.htmlContent
  let subject = template.subject
  let text = template.textContent || ''

  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{{${key}}}`
    html = html.replace(new RegExp(placeholder, 'g'), value)
    subject = subject.replace(new RegExp(placeholder, 'g'), value)
    text = text.replace(new RegExp(placeholder, 'g'), value)
  })

  return { html, subject, text }
}
