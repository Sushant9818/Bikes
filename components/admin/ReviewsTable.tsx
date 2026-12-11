'use client'

import { useState, useEffect } from 'react'
import { Star, Trash2, AlertCircle, Check, X } from 'lucide-react'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'

interface Review {
  id: string
  rating: number
  title: string
  content?: string
  approved: boolean
  createdAt: string
  user: {
    username: string
    email: string
  }
  part: {
    id: number
    partName: string
  }
}

export default function ReviewsTable() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [stats, setStats] = useState<any>(null)
  const [status, setStatus] = useState('pending')
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null as Review | null })
  const [deleting, setDeleting] = useState(false)
  const [approving, setApproving] = useState<string | null>(null)

  useEffect(() => {
    fetchReviews()
  }, [page, status])

  const fetchReviews = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/admin/reviews?status=${status}&page=${page}`, { credentials: 'include' })
      if (!response.ok) throw new Error('Failed to fetch reviews')
      const data = await response.json()
      setReviews(data.reviews)
      setTotalPages(data.pages || 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (reviewId: string) => {
    setApproving(reviewId)
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: true }),
      })
      if (!response.ok) throw new Error('Failed to approve review')
      setReviews((prev) => prev.map((r) => r.id === reviewId ? { ...r, approved: true } : r))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve review')
    } finally {
      setApproving(null)
    }
  }

  const handleReject = async (reviewId: string) => {
    setApproving(reviewId)
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: false }),
      })
      if (!response.ok) throw new Error('Failed to reject review')
      setReviews((prev) => prev.map((r) => r.id === reviewId ? { ...r, approved: false } : r))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject review')
    } finally {
      setApproving(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteDialog.item) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/reviews/${deleteDialog.item.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      if (!response.ok) throw new Error('Failed to delete review')

      setReviews((prev) => prev.filter((r) => r.id !== deleteDialog.item!.id))
      setDeleteDialog({ open: false, item: null })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-zinc-600 dark:text-zinc-300">Loading reviews...</div>
  }

  return (
    <div>
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Total Reviews</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-white">{stats.total}</p>
          </div>
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Average Rating</p>
            <div className="flex items-center gap-3">
              <p className="text-3xl font-bold text-zinc-900 dark:text-white">{stats.averageRating.toFixed(1)}</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={16}
                    className={star <= Math.round(stats.averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-300 dark:text-zinc-600'}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-2">Rating Distribution</p>
            <div className="space-y-1 text-sm">
              {[5, 4, 3, 2, 1].map((r) => (
                <div key={r} className="flex items-center gap-2">
                  <span className="w-6 text-zinc-600 dark:text-zinc-300">{r}★</span>
                  <div className="w-20 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400"
                      style={{ width: `${stats.ratingDistribution[r] ? (stats.ratingDistribution[r] / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-zinc-600 dark:text-zinc-300">{stats.ratingDistribution[r] || 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        {['pending', 'approved'].map((tab) => (
          <button
            key={tab}
            onClick={() => { setStatus(tab); setPage(1); }}
            className={`px-4 py-3 font-medium transition-colors ${
              status === tab
                ? 'text-[#C70010] border-b-2 border-[#C70010]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Part</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Title</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Rating</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-zinc-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-zinc-600 dark:text-zinc-300">
                    No reviews found
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                    <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white font-medium">
                      {review.part.partName}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white">
                      <div>
                        <p className="font-medium">{review.title}</p>
                        {review.content && <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 mt-2">{review.content}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-900 dark:text-white">
                      <div>
                        <p className="font-medium">{review.user.username}</p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300">{review.user.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-300 dark:text-zinc-600'}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        review.approved
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                      }`}>
                        {review.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-300">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        {!review.approved && (
                          <button
                            onClick={() => handleApprove(review.id)}
                            disabled={approving === review.id}
                            className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Approve review"
                          >
                            <Check size={18} />
                          </button>
                        )}
                        {!review.approved && (
                          <button
                            onClick={() => handleReject(review.id)}
                            disabled={approving === review.id}
                            className="p-2 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors disabled:opacity-50"
                            title="Reject review"
                          >
                            <X size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteDialog({ open: true, item: review })}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete review"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg disabled:opacity-50 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Previous
          </button>
          <div className="flex items-center gap-2 px-4">
            Page {page} of {totalPages}
          </div>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg disabled:opacity-50 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Delete Dialog */}
      <ConfirmDeleteDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open, item: deleteDialog.item })}
        title="Delete Review"
        message={`Delete review by ${deleteDialog.item?.user.username}: "${deleteDialog.item?.title}"?`}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  )
}
