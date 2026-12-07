'use client'

import { useState } from 'react'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Phone, Mail, MapPin, Check, Clock } from 'lucide-react'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, phone: form.phone || null, subject: form.subject || null }),
    })
    setSubmitting(false)
    if (res.ok) {
      setSent(true)
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } else {
      const body = await res.json().catch(() => ({}))
      setError(body.message ?? 'Failed to send message')
    }
  }

  return (
    <>
      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl font-bold text-zinc-900 mb-4 dark:text-zinc-100">Get in Touch</h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">Have questions? We'd love to hear from you. Reach out and we'll get back to you as soon as possible.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-xl border border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800 hover:shadow-lg transition-shadow">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C70010]/10 mb-4">
                    <Phone className="w-5 h-5 text-[#C70010]" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 mb-1 dark:text-zinc-100">Phone</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">+977-1-XXXXXXX</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">Available Mon-Fri, 9am-6pm</p>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800 hover:shadow-lg transition-shadow">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C70010]/10 mb-4">
                    <Mail className="w-5 h-5 text-[#C70010]" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 mb-1 dark:text-zinc-100">Email</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">info@suzukimotorcycle.com.np</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">Response within 24 hours</p>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800 hover:shadow-lg transition-shadow">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C70010]/10 mb-4">
                    <MapPin className="w-5 h-5 text-[#C70010]" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 mb-1 dark:text-zinc-100">Address</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">Balkumari, Lalitpur, Nepal</p>
                  <a
                    href="https://www.openstreetmap.org/?mlat=27.6697&mlon=85.3261#map=16/27.6697/85.3261"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C70010] text-xs hover:underline inline-block"
                  >
                    Open in maps →
                  </a>
                </div>
              </div>

              <div className="lg:col-span-2">
                {sent ? (
                  <div className="bg-white rounded-xl border border-zinc-200 p-12 dark:bg-zinc-900 dark:border-zinc-800 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-6">
                      <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Message Sent!</h2>
                    <p className="text-zinc-600 dark:text-zinc-400 mb-6">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                    <Button asChild className="bg-[#C70010] hover:bg-[#C5000F]">
                      <a href="/">Return Home</a>
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} className="bg-white rounded-xl border border-zinc-200 p-8 dark:bg-zinc-900 dark:border-zinc-800 space-y-6">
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
                        <Label htmlFor="email" className="text-sm font-medium">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          required
                          placeholder="john@example.com"
                          className="mt-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+977 98..."
                          className="mt-2 rounded-lg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="subject" className="text-sm font-medium">Subject *</Label>
                        <Input
                          id="subject"
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          required
                          placeholder="How can we help?"
                          className="mt-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-sm font-medium">Message *</Label>
                      <Textarea
                        id="message"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        rows={6}
                        required
                        placeholder="Tell us more about your inquiry..."
                        className="mt-2 rounded-lg resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      size="lg"
                      className="w-full bg-[#C70010] hover:bg-[#C5000F] rounded-lg"
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>
                )}
              </div>
            </div>

          <div className="mt-10">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-[#C70010]" />
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Find Us</h2>
            </div>
            <div className="rounded-2xl overflow-hidden border border-zinc-200 shadow-sm dark:border-zinc-800">
              <iframe
                title="Suzuki Motorcycle Nepal — Balkumari, Lalitpur"
                src="https://www.openstreetmap.org/export/embed.html?bbox=85.3161%2C27.6647%2C85.3361%2C27.6747&layer=mapnik&marker=27.6697%2C85.3261"
                width="100%"
                height="420"
                style={{ border: 0, display: 'block' }}
                loading="lazy"
                allowFullScreen
              />
            </div>
            <p className="text-xs text-zinc-400 mt-2 text-right dark:text-zinc-500">
              Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> contributors
            </p>
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </>
  )
}
