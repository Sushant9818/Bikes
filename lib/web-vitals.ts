export interface WebVitalsMetric {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  delta: number
}

export interface WebVitalsData {
  lcp?: WebVitalsMetric
  fid?: WebVitalsMetric
  cls?: WebVitalsMetric
  ttfb?: WebVitalsMetric
  inp?: WebVitalsMetric
}

export function getWebVitalsRating(metric: string, value: number): WebVitalsMetric['rating'] {
  switch (metric) {
    case 'LCP':
      return value <= 2.5 ? 'good' : value <= 4 ? 'needs-improvement' : 'poor'
    case 'FID':
      return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor'
    case 'CLS':
      return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor'
    case 'TTFB':
      return value <= 600 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor'
    case 'INP':
      return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor'
    default:
      return 'needs-improvement'
  }
}

export function trackWebVitals(callback?: (metric: WebVitalsData) => void) {
  if (typeof window === 'undefined') return

  const metrics: WebVitalsData = {}

  if ('web-vital' in window) {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const name = entry.name as string

        if (name === 'largest-contentful-paint') {
          metrics.lcp = {
            name: 'LCP',
            value: entry.startTime,
            rating: getWebVitalsRating('LCP', entry.startTime),
            delta: 0,
          }
        }

        if (name === 'first-input') {
          const dur = (entry as any).processingDuration
          metrics.fid = {
            name: 'FID',
            value: dur,
            rating: getWebVitalsRating('FID', dur),
            delta: 0,
          }
        }

        if (name === 'layout-shift' && !(entry as any).hadRecentInput) {
          const cls = (entry as any).value
          metrics.cls = {
            name: 'CLS',
            value: cls,
            rating: getWebVitalsRating('CLS', cls),
            delta: 0,
          }
        }
      }

      if (callback) {
        callback(metrics)
      }
    })

    try {
      observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] })
    } catch (e) {
      console.warn('Web Vitals observer not supported')
    }
  }
}

export function sendMetricsToAnalytics(metrics: WebVitalsData) {
  if (!metrics) return

  const payload = {
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    metrics: {
      lcp: metrics.lcp?.value,
      fid: metrics.fid?.value,
      cls: metrics.cls?.value,
    },
  }

  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/metrics', JSON.stringify(payload))
  }
}

export function getMetricsContext() {
  if (typeof window === 'undefined') {
    return { device: 'unknown', connection: 'unknown' }
  }

  const nav = navigator as any
  return {
    device: nav.deviceMemory ? `${nav.deviceMemory}GB` : 'unknown',
    connection: nav.connection?.effectiveType || 'unknown',
    userAgent: navigator.userAgent.substring(0, 50),
  }
}
