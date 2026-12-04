import { NextRequest, NextResponse } from 'next/server'

interface AnalyticsEvent {
  name: string
  timestamp: number
  url: string
  userId?: string
  sessionId: string
  properties?: Record<string, any>
}

export async function POST(request: NextRequest) {
  try {
    const event: AnalyticsEvent = await request.json()

    const enriched = {
      ...event,
      userAgent: request.headers.get('user-agent'),
      timestamp: new Date(event.timestamp).toISOString(),
    }

    if (event.name === 'web_vitals') {
      console.log('[Analytics] Web Vitals:', {
        lcp: event.properties?.lcp?.toFixed(2),
        fid: event.properties?.fid?.toFixed(2),
        cls: event.properties?.cls?.toFixed(3),
        url: event.url,
      })
    } else if (event.name === 'page_view') {
      console.log('[Analytics] Page View:', {
        url: event.url,
        userId: event.userId,
      })
    } else if (event.name.startsWith('conversion_')) {
      console.log('[Analytics] Conversion:', {
        action: event.properties?.action,
        value: event.properties?.value,
        userId: event.userId,
      })
    } else if (event.name === 'error') {
      console.error('[Analytics] Error:', {
        message: event.properties?.message,
        url: event.url,
        userId: event.userId,
      })
    }

    return NextResponse.json({ success: true }, { status: 202 })
  } catch (error) {
    console.error('Error logging analytics:', error)
    return NextResponse.json({ error: 'Failed to log event' }, { status: 400 })
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'analytics endpoint active',
    methods: ['POST'],
    events: [
      'web_vitals',
      'page_view',
      'conversion_*',
      'error',
    ],
  })
}
