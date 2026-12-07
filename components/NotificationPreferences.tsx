'use client'

import { useEffect, useState } from 'react'
import { Bell, AlertCircle, Loader, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NotificationPrefs {
  id: number
  userId: number
  emailNotifs: boolean
  smsNotifs: boolean
  pushNotifs: boolean
  orderUpdates: boolean
  promotions: boolean
  reviews: boolean
  loyalty: boolean
}

export default function NotificationPreferences() {
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchPreferences()
  }, [])

  const fetchPreferences = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/notifications/preferences')
      if (!response.ok) throw new Error('Failed to fetch preferences')
      const data = await response.json()
      setPrefs(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load preferences')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = (key: keyof NotificationPrefs) => {
    if (prefs) {
      setPrefs({ ...prefs, [key]: !prefs[key] })
      setSaved(false)
    }
  }

  const handleSave = async () => {
    if (!prefs) return

    try {
      setSaving(true)
      const response = await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailNotifs: prefs.emailNotifs,
          smsNotifs: prefs.smsNotifs,
          pushNotifs: prefs.pushNotifs,
          orderUpdates: prefs.orderUpdates,
          promotions: prefs.promotions,
          reviews: prefs.reviews,
          loyalty: prefs.loyalty,
        }),
      })

      if (!response.ok) throw new Error('Failed to save preferences')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save preferences')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
        <div className="flex items-center justify-center py-12">
          <Loader className="h-8 w-8 text-[#C70010] animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8">
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-6 h-6 text-[#C70010]" />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Notification Preferences</h2>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      {saved && (
        <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3 mb-6">
          <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-green-700 dark:text-green-300">Preferences saved successfully</span>
        </div>
      )}

      {prefs && (
        <>
          {/* Primary notification channels */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Notification Channels</h3>
            <div className="space-y-4">
              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                <input
                  type="checkbox"
                  checked={prefs.emailNotifs}
                  onChange={() => handleToggle('emailNotifs')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Email Notifications</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Receive important updates via email</p>
                </div>
              </label>

              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors opacity-50">
                <input
                  type="checkbox"
                  checked={prefs.smsNotifs}
                  onChange={() => handleToggle('smsNotifs')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                  disabled
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">SMS Notifications</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Coming soon</p>
                </div>
              </label>

              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors opacity-50">
                <input
                  type="checkbox"
                  checked={prefs.pushNotifs}
                  onChange={() => handleToggle('pushNotifs')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                  disabled
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Push Notifications</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Coming soon</p>
                </div>
              </label>
            </div>
          </div>

          {/* Email preferences */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">Email Preferences</h3>
            <div className="space-y-4">
              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                <input
                  type="checkbox"
                  checked={prefs.orderUpdates}
                  onChange={() => handleToggle('orderUpdates')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Order Updates</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Get notified about order status changes, shipping, and delivery</p>
                </div>
              </label>

              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                <input
                  type="checkbox"
                  checked={prefs.promotions}
                  onChange={() => handleToggle('promotions')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Promotions & Offers</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Receive information about special offers, discounts, and new products</p>
                </div>
              </label>

              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                <input
                  type="checkbox"
                  checked={prefs.reviews}
                  onChange={() => handleToggle('reviews')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Review Reminders</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Receive reminders to review products you've purchased</p>
                </div>
              </label>

              <label className="flex items-center p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                <input
                  type="checkbox"
                  checked={prefs.loyalty}
                  onChange={() => handleToggle('loyalty')}
                  className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-[#C70010] cursor-pointer"
                />
                <div className="ml-4 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Loyalty Program</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Get notified about loyalty points, rewards, and special member offers</p>
                </div>
              </label>
            </div>
          </div>

          {/* Save button */}
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white py-3 rounded-lg font-semibold"
          >
            {saving ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </>
      )}
    </div>
  )
}
