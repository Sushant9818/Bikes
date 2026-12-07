'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import Footer from '@/components/Footer'
import AddEditModal from '@/components/AddEditModal'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2, Tag, Zap, Calendar } from 'lucide-react'
import type { Offer } from '@prisma/client'

interface OfferFormState {
  title: string
  description: string
  discountPercent: string
  startDate: string
  endDate: string
  imageUrl: string
}

const emptyForm: OfferFormState = { title: '', description: '', discountPercent: '', startDate: '', endDate: '', imageUrl: '' }

function offerBadgeLabel(offer: Offer): string {
  if (offer.discountPercent) return `${offer.discountPercent}% OFF`
  const today = new Date().toISOString().slice(0, 10)
  const end = offer.endDate ? new Date(offer.endDate).toISOString().slice(0, 10) : null
  const start = offer.startDate ? new Date(offer.startDate).toISOString().slice(0, 10) : null
  if (end && end < today) return 'Expired'
  if (start && start > today) return 'Upcoming'
  return 'Active'
}

export default function OffersPage() {
  const { user } = useUser()
  const isAdmin = (user?.publicMetadata?.role as string | undefined) === 'ADMIN'

  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Offer | null>(null)
  const [editing, setEditing] = useState<Offer | null>(null)
  const [form, setForm] = useState<OfferFormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchOffers = async () => {
    setLoading(true)
    const res = await fetch('/api/offers')
    setOffers(res.ok ? await res.json() : [])
    setLoading(false)
  }

  useEffect(() => { fetchOffers() }, [])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (offer: Offer) => {
    setEditing(offer)
    setForm({
      title: offer.title,
      description: offer.description ?? '',
      discountPercent: offer.discountPercent?.toString() ?? '',
      startDate: offer.startDate ? new Date(offer.startDate).toISOString().slice(0, 10) : '',
      endDate: offer.endDate ? new Date(offer.endDate).toISOString().slice(0, 10) : '',
      imageUrl: offer.imageUrl ?? '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title: form.title,
      description: form.description || null,
      discountPercent: form.discountPercent ? Number(form.discountPercent) : null,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      imageUrl: form.imageUrl || null,
    }
    const url = editing ? `/api/offers/${editing.id}` : '/api/offers'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    setSaving(false)
    if (res.ok) { setModalOpen(false); await fetchOffers() }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await fetch(`/api/offers/${deleteTarget.id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) { setDeleteTarget(null); await fetchOffers() }
  }

  const getStatusColor = (offer: Offer) => {
    const status = offerBadgeLabel(offer)
    if (status === 'Active') return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    if (status === 'Upcoming') return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    if (status === 'Expired') return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
    return 'bg-[#C70010]/10 text-[#C70010] dark:bg-[#C70010]/20'
  }

  return (
    <>
      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="py-16 px-4 sm:px-6 lg:px-8 min-h-[60vh]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl font-bold text-zinc-900 mb-4 dark:text-zinc-100">Special Offers</h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">Exclusive deals and discounts on Suzuki bikes, scooters, and parts</p>
            </div>

            {isAdmin && (
              <div className="flex justify-end mb-8">
                <Button onClick={openAdd} className="bg-[#C70010] hover:bg-[#C5000F] rounded-xl">
                  <Plus className="w-4 h-4 mr-2" /> Add Offer
                </Button>
              </div>
            )}

            {loading ? (
              <LoadingSpinner className="py-24" label="Loading offers..." />
            ) : offers.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800">
                <Zap className="w-12 h-12 text-zinc-300 mx-auto mb-4 dark:text-zinc-600" />
                <p className="text-zinc-600 text-lg font-medium dark:text-zinc-300">No offers available right now</p>
                <p className="text-zinc-500 text-sm mt-2 dark:text-zinc-400">Check back soon for special deals!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {offers.map((offer) => {
                  const status = offerBadgeLabel(offer)
                  const startDate = offer.startDate ? new Date(offer.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null
                  const endDate = offer.endDate ? new Date(offer.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null

                  return (
                    <div key={offer.id} className="bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                      {offer.imageUrl && (
                        <div className="h-40 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                          <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <Badge className={`${getStatusColor(offer)} text-xs font-semibold`}>
                            {status}
                          </Badge>
                          {offer.discountPercent && (
                            <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C70010]/10">
                              <span className="text-sm font-bold text-[#C70010]">{offer.discountPercent}%</span>
                            </div>
                          )}
                        </div>

                        <h2 className="text-xl font-bold text-zinc-900 mb-2 dark:text-zinc-100">{offer.title}</h2>

                        {offer.description && (
                          <p className="text-zinc-600 text-sm leading-relaxed mb-4 flex-1 dark:text-zinc-300">{offer.description}</p>
                        )}

                        {(startDate || endDate) && (
                          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-4">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {startDate && endDate ? `${startDate} - ${endDate}` : startDate ? `From ${startDate}` : endDate ? `Until ${endDate}` : ''}
                            </span>
                          </div>
                        )}

                        {isAdmin && (
                          <div className="flex gap-2 mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                            <Button size="sm" variant="outline" className="flex-1 rounded-lg" onClick={() => openEdit(offer)}>
                              <Pencil className="w-4 h-4 mr-2" /> Edit
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800" onClick={() => setDeleteTarget(offer)}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <AddEditModal open={modalOpen} onOpenChange={setModalOpen} title={editing ? 'Edit Offer' : 'Add Offer'} onSubmit={onSubmit} loading={saving} submitLabel={editing ? 'Update' : 'Add'}>
        <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-2" required /></div>
        <div><Label>Description</Label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full mt-2 px-3 py-2 border border-zinc-200 rounded-xl text-sm resize-y min-h-[80px] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100" /></div>
        <div><Label>Discount % (optional)</Label><Input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} className="mt-2" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="mt-2" /></div>
          <div><Label>End Date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="mt-2" /></div>
        </div>
        <div><Label>Image URL (optional)</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="mt-2" /></div>
      </AddEditModal>

      <ConfirmDeleteDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)} title="Delete Offer" itemName={deleteTarget?.title} onConfirm={handleDelete} loading={deleting} />

      <Footer />
    </>
  )
}
