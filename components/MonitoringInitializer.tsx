'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { initGA4, setUserProperties } from '@/lib/ga4-config'
import { initDatadog, setDatadogUser } from '@/lib/datadog-config'
import { initSentryClient, captureMessage } from '@/lib/sentry-client'

export default function MonitoringInitializer() {
  const { user, isLoaded } = useUser()
  const router = useRouter()

  useEffect(() => {
    // Initialize Sentry (client-side)
    initSentryClient()

    // Initialize GA4
    initGA4()

    // Initialize Datadog
    initDatadog()
  }, [])

  useEffect(() => {
    if (!isLoaded || !user) return

    // Set user properties for GA4
    setUserProperties(user.id, {
      email: user.primaryEmailAddress?.emailAddress,
      created_at: user.createdAt?.toISOString(),
    })

    // Set user for Datadog
    setDatadogUser(user.id, user.primaryEmailAddress?.emailAddress, user.fullName || undefined)

    // Set Sentry user context
    if (window.Sentry) {
      window.Sentry.setUser({
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress,
        username: user.username || undefined,
      })
    }
  }, [user, isLoaded])

  return null
}

declare global {
  interface Window {
    Sentry?: any
  }
}
