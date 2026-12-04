export const DATADOG_CONFIG = {
  APPLICATION_ID: process.env.NEXT_PUBLIC_DATADOG_APPLICATION_ID || '',
  CLIENT_TOKEN: process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN || '',
  SITE: process.env.NEXT_PUBLIC_DATADOG_SITE || 'datadoghq.com',
  SERVICE_NAME: 'suzuki-bike-web',
  ENVIRONMENT: process.env.NODE_ENV || 'development',
  VERSION: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
  TRACE_SAMPLE_RATE: process.env.NODE_ENV === 'production' ? 0.1 : 1,
  REPLAY_SAMPLE_RATE: process.env.NODE_ENV === 'production' ? 0.1 : 0.5,
  ENABLED: !!(process.env.NEXT_PUBLIC_DATADOG_APPLICATION_ID && process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN),
}

export async function initDatadog() {
  if (!DATADOG_CONFIG.ENABLED) {
    return
  }

  if (typeof window === 'undefined') return

  try {
    // @ts-ignore - optional dependency
    const { datadogRum } = await import('@datadog/browser-rum')

    datadogRum.init({
      applicationId: DATADOG_CONFIG.APPLICATION_ID,
      clientToken: DATADOG_CONFIG.CLIENT_TOKEN,
      site: DATADOG_CONFIG.SITE,
      service: DATADOG_CONFIG.SERVICE_NAME,
      env: DATADOG_CONFIG.ENVIRONMENT,
      version: DATADOG_CONFIG.VERSION,
      sessionSampleRate: DATADOG_CONFIG.REPLAY_SAMPLE_RATE,
      sessionReplaySampleRate: DATADOG_CONFIG.REPLAY_SAMPLE_RATE,
      trackUserInteractions: true,
      trackResources: true,
      trackLongTasks: true,
      defaultPrivacyLevel: 'mask-user-input',
    })

    datadogRum.startSessionReplayRecording()
  } catch (err) {
    // Datadog not installed or not configured
  }
}

export function trackDatadogEvent(eventName: string, context?: Record<string, any>) {
  if (typeof window === 'undefined' || !DATADOG_CONFIG.ENABLED) return

  try {
    const datadogRum = (window as any).__DATADOG_RUM__
    if (datadogRum?.addAction) {
      datadogRum.addAction(eventName, context)
    }
  } catch {
    // Datadog not initialized
  }
}

export function setDatadogUser(userId: string, email?: string, name?: string) {
  if (typeof window === 'undefined' || !DATADOG_CONFIG.ENABLED) return

  try {
    const datadogRum = (window as any).__DATADOG_RUM__
    if (datadogRum?.setUser) {
      datadogRum.setUser({
        id: userId,
        email: email,
        name: name,
      })
    }
  } catch {
    // Datadog not initialized
  }
}

export function captureDatadogError(error: Error, context?: Record<string, any>) {
  if (typeof window === 'undefined' || !DATADOG_CONFIG.ENABLED) return

  try {
    const datadogRum = (window as any).__DATADOG_RUM__
    if (datadogRum?.addError) {
      datadogRum.addError(error, context)
    }
  } catch {
    // Datadog not initialized
  }
}
