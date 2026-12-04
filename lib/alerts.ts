export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low'

export interface AlertConfig {
  severity: AlertSeverity
  title: string
  message: string
  context?: Record<string, any>
  url?: string
}

export const ALERT_THRESHOLDS = {
  error_rate: {
    critical: 0.05,
    high: 0.02,
    medium: 0.01,
  },
  lcp: {
    critical: 4000,
    high: 2500,
    medium: 2000,
  },
  cls: {
    critical: 0.25,
    high: 0.1,
    medium: 0.05,
  },
  api_latency_p95: {
    critical: 3000,
    high: 2000,
    medium: 1000,
  },
  conversion_drop: {
    critical: 0.3,
    high: 0.2,
    medium: 0.1,
  },
}

export function shouldAlert(metric: string, value: number, severity: AlertSeverity): boolean {
  const thresholds = ALERT_THRESHOLDS as Record<string, Record<AlertSeverity, number>>
  if (!thresholds[metric]) return false

  const threshold = thresholds[metric][severity]
  return value > threshold
}

export async function sendAlert(config: AlertConfig) {
  const { severity, title, message, context, url } = config

  if (typeof window === 'undefined') {
    // Server-side: use backend
    return fetch('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        severity,
        title,
        message,
        context,
        url,
        timestamp: new Date().toISOString(),
      }),
    }).catch(console.error)
  }

  // Client-side: send to analytics
  const event = {
    name: `alert_${severity}`,
    timestamp: Date.now(),
    url: window.location.href,
    properties: {
      title,
      message,
      context,
    },
  }

  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', JSON.stringify(event))
  }
}

export function formatAlertMessage(config: AlertConfig): string {
  const severity_emoji = {
    critical: '🚨',
    high: '⚠️',
    medium: '⚡',
    low: 'ℹ️',
  }

  return `${severity_emoji[config.severity]} ${config.title}\n${config.message}`
}
