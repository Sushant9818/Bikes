'use client'

import { useState } from 'react'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Check, Calendar, Zap, Users } from 'lucide-react'

export default function TestDrivePage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', preferredDate: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const res = await fetch('/api/test-drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, email: form.email || null, preferredDate: form.preferredDate || null, message: form.message || null }),
    })
    setSubmitting(false)
    if (res.ok) {
      setSent(true)
      setForm({ name: '', email: '', phone: '', preferredDate: '', message: '' })
    } else {
      const body = await res.json().catch(() => ({}))
      setError(body.message ?? 'Failed to submit booking request')
    }
  }

  const benefits = [
    { icon: Zap, title: 'Feel the Power', description: 'Experience superior performance' },
    { icon: Calendar, title: 'Flexible Timing', description: 'Choose your preferred date' },
    { icon: Users, title: 'Expert Guidance', description: 'Professional assistance included' },
  ]

  return (
    <>
      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-zinc-900 mb-4 dark:text-zinc-100">Book Your Test Drive</h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">Experience the thrill of riding a Suzuki motorcycle or scooter with our professional team</p>
            </div>

            {sent ? (
              <div className="bg-white rounded-2xl border border-zinc-200 p-12 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-6">
                  <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Booking Request Submitted!</h2>
                <p className="text-zinc-600 dark:text-zinc-400 mb-6">We've received your test drive request. Our team will contact you within 24 hours to confirm your booking.</p>
                <Button asChild className="bg-[#C70010] hover:bg-[#C5000F]">
                  <a href="/">Return Home</a>
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                  {benefits.map((benefit, i) => {
                    const Icon = benefit.icon
                    return (
                      <div key={i} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#C70010]/10 mb-4">
                          <Icon className="w-6 h-6 text-[#C70010]" />
                        </div>
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">{benefit.title}</h3>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{benefit.description}</p>
                      </div>
                    )
                  })}
                </div>

                <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm dark:bg-zinc-900 dark:border-zinc-800 max-w-2xl mx-auto">
                  <form onSubmit={onSubmit} className="space-y-6">
                    {error && (
                      <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                        <Input
                          id="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                          placeholder="John Doe"
                          className="mt-2 rounded-lg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-sm font-medium">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          required
                          placeholder="+977 98..."
                          className="mt-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="john@example.com"
                          className="mt-2 rounded-lg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="preferredDate" className="text-sm font-medium">Preferred Date</Label>
                        <Input
                          id="preferredDate"
                          type="date"
                          value={form.preferredDate}
                          onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                          className="mt-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-sm font-medium">Additional Message</Label>
                      <Textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        rows={4}
                        placeholder="Tell us which bike/scooter model interests you..."
                        className="mt-2 rounded-lg resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      size="lg"
                      className="w-full bg-[#C70010] hover:bg-[#C5000F] rounded-lg"
                    >
                      {submitting ? 'Submitting...' : 'Book Test Drive'}
                    </Button>

                    <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                      We respect your privacy. Your information will only be used to confirm your test drive.
                    </p>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
