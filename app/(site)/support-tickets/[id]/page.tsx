'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, Loader, ChevronLeft, MessageSquare, Calendar, AlertTriangle } from 'lucide-react'
import Footer from '@/components/Footer'

interface TicketReply {
  id: number
  content: string
  createdAt: string
  user: {
    id: number
    username: string
    fullName?: string
  }
}

interface Ticket {
  id: number
  title: string
  description: string
  category: string
  priority: string
  status: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  replies: TicketReply[]
  user: {
    id: number
    username: string
  }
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

export default function TicketDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { isSignedIn, isLoaded } = useAuth()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const ticketId = params?.id as string

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=/support-tickets/${ticketId}`)
      return
    }

    fetchTicket()
  }, [isSignedIn, isLoaded, ticketId, router])

  const fetchTicket = async () => {
    if (!ticketId) return
    try {
      const response = await fetch(`/api/tickets/${ticketId}`)
      if (!response.ok) {
        if (response.status === 404) throw new Error('Ticket not found')
        if (response.status === 403) throw new Error('You do not have access to this ticket')
        throw new Error('Failed to fetch ticket')
      }
      const data = await response.json()
      setTicket(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ticket')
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

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/support-tickets"
            className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Tickets
          </Link>
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      </div>
    )
  }

  if (!ticket) return null

  return (
    <>
      <div className="bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 min-h-[60vh]">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/support-tickets"
              className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-4 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Tickets
            </Link>

            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {priorityIcons[ticket.priority]}
                  <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">{ticket.title}</h1>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400">Ticket #{ticket.id}</p>
              </div>
              <span className={`px-4 py-2 rounded-full font-medium whitespace-nowrap ${statusColors[ticket.status]}`}>
                {ticket.status.replace('_', ' ')}
              </span>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-3">
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Category</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">{ticket.category}</p>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-3">
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Priority</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">{ticket.priority}</p>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-3">
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Created</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </p>
              </div>
              {ticket.resolvedAt && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                  <p className="text-xs text-green-600 dark:text-green-400 uppercase font-semibold mb-1">Resolved</p>
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">
                    {new Date(ticket.resolvedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 mb-8">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3">Description</h2>
            <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          {/* Replies */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Updates ({ticket.replies.length})
            </h2>

            {ticket.replies.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-400 text-center py-8">No updates yet. We'll notify you when there's a response.</p>
            ) : (
              <div className="space-y-4">
                {ticket.replies.map((reply) => (
                  <div key={reply.id} className="bg-zinc-50 dark:bg-zinc-800/50 rounded-lg p-4 border border-zinc-200 dark:border-zinc-700">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-white">
                          {reply.user.fullName || reply.user.username}
                        </p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          {new Date(reply.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap text-sm">{reply.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
