'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, Loader, ChevronLeft, Plus, MessageSquare, Calendar, AlertTriangle } from 'lucide-react'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'

interface Ticket {
  id: number
  title: string
  description: string
  category: string
  priority: string
  status: string
  createdAt: string
  updatedAt: string
}

const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  IN_PROGRESS: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  WAITING_CUSTOMER: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  RESOLVED: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  CLOSED: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300',
}

const priorityIcons: Record<string, JSX.Element> = {
  LOW: <div className="w-2 h-2 rounded-full bg-blue-500" />,
  MEDIUM: <div className="w-2 h-2 rounded-full bg-yellow-500" />,
  HIGH: <div className="w-2 h-2 rounded-full bg-orange-500" />,
  URGENT: <AlertTriangle className="w-4 h-4 text-red-500" />,
}

export default function SupportTicketsPage() {
  const { isSignedIn, isLoaded } = useAuth()
  const router = useRouter()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.push('/sign-in?redirect_url=/support-tickets')
      return
    }

    fetchTickets()
  }, [isSignedIn, isLoaded, router])

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/tickets')
      if (!response.ok) throw new Error('Failed to fetch tickets')
      const data = await response.json()
      setTickets(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
        <Loader className="h-12 w-12 text-[#C70010] animate-spin" />
      </div>
    )
  }

  return (
    <>
      <div className="bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 min-h-[60vh]">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-4 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Profile
            </Link>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-8 h-8 text-[#C70010]" />
                  Support Tickets
                </h1>
                <p className="text-zinc-600 dark:text-zinc-400 mt-2">Track and manage your support requests</p>
              </div>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Ticket
              </Button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 mb-8">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
            </div>
          )}

          {/* Create Ticket Form */}
          {showForm && (
            <CreateTicketForm onSuccess={() => { setShowForm(false); fetchTickets() }} />
          )}

          {/* Tickets List */}
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-12 text-center">
                <MessageSquare className="mx-auto h-12 w-12 text-zinc-400 mb-4" />
                <p className="text-zinc-600 dark:text-zinc-400">No support tickets yet</p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="mt-4 bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white"
                >
                  Create Your First Ticket
                </Button>
              </div>
            ) : (
              tickets.map((ticket) => (
                <Link
                  key={ticket.id}
                  href={`/support-tickets/${ticket.id}`}
                  className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {priorityIcons[ticket.priority]}
                        <h3 className="font-semibold text-zinc-900 dark:text-white">{ticket.title}</h3>
                      </div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3 line-clamp-2">{ticket.description}</p>
                      <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800">{ticket.category}</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[ticket.status]}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

function CreateTicketForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'ORDER',
    priority: 'MEDIUM',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error('Failed to create ticket')
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ticket')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 mb-8">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">Create New Support Ticket</h2>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded mb-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Title</label>
          <input
            type="text"
            required
            minLength={5}
            maxLength={200}
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-[#C70010] focus:border-transparent"
            placeholder="Brief description of your issue"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Description</label>
          <textarea
            required
            minLength={10}
            maxLength={2000}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-[#C70010] focus:border-transparent resize-none"
            placeholder="Provide detailed information about your issue"
            rows={4}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-[#C70010] focus:border-transparent"
            >
              <option value="ORDER">Order</option>
              <option value="PAYMENT">Payment</option>
              <option value="SHIPPING">Shipping</option>
              <option value="PRODUCT">Product</option>
              <option value="ACCOUNT">Account</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:ring-2 focus:ring-[#C70010] focus:border-transparent"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-[#C70010] hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-medium py-2 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}
