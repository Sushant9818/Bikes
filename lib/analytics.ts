import { WebVitalsData } from './web-vitals'

interface AnalyticsEvent {
  name: string
  timestamp: number
  url: string
  userId?: string
  sessionId: string
  properties?: Record<string, any>
}

class AnalyticsClient {
  private sessionId: string
  private userId?: string

  constructor() {
    this.sessionId = this.generateSessionId()
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  setUser(userId: string) {
    this.userId = userId
  }

  trackWebVitals(metrics: WebVitalsData) {
    const event: AnalyticsEvent = {
      name: 'web_vitals',
      timestamp: Date.now(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userId: this.userId,
      sessionId: this.sessionId,
      properties: {
        lcp: metrics.lcp?.value,
        fid: metrics.fid?.value,
        cls: metrics.cls?.value,
        ttfb: metrics.ttfb?.value,
        inp: metrics.inp?.value,
        lcp_rating: metrics.lcp?.rating,
        fid_rating: metrics.fid?.rating,
        cls_rating: metrics.cls?.rating,
      },
    }

    this.sendEvent(event)
  }

  trackPageView(pageTitle?: string) {
    const event: AnalyticsEvent = {
      name: 'page_view',
      timestamp: Date.now(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userId: this.userId,
      sessionId: this.sessionId,
      properties: {
        title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
        referrer: typeof document !== 'undefined' ? document.referrer : '',
      },
    }

    this.sendEvent(event)
  }

  trackConversion(action: string, value?: number) {
    const event: AnalyticsEvent = {
      name: `conversion_${action}`,
      timestamp: Date.now(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userId: this.userId,
      sessionId: this.sessionId,
      properties: {
        action,
        value,
      },
    }

    this.sendEvent(event)
  }

  trackError(error: Error, context?: Record<string, any>) {
    const event: AnalyticsEvent = {
      name: 'error',
      timestamp: Date.now(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userId: this.userId,
      sessionId: this.sessionId,
      properties: {
        message: error.message,
        stack: error.stack,
        ...context,
      },
    }

    this.sendEvent(event)
  }

  private sendEvent(event: AnalyticsEvent) {
    if (typeof window === 'undefined') return

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics', JSON.stringify(event))
    } else {
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
        keepalive: true,
      }).catch(console.error)
    }
  }
}

export const analytics = new AnalyticsClient()
