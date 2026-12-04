import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const metric = {
      timestamp: body.timestamp,
      url: body.url,
      lcp: body.metrics?.lcp,
      fid: body.metrics?.fid,
      cls: body.metrics?.cls,
      userAgent: request.headers.get('user-agent'),
    }

    console.log('[Web Vitals]', {
      lcp: metric.lcp?.toFixed(2) + 'ms',
      fid: metric.fid?.toFixed(2) + 'ms',
      cls: metric.cls?.toFixed(3),
      url: metric.url,
    })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Error logging metrics:', error)
    return NextResponse.json({ error: 'Failed to log metrics' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'metrics endpoint active',
    endpoint: '/api/metrics',
    methods: ['POST'],
  })
}
