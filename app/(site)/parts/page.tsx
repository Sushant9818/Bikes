'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useMemo } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useCart } from '@/cart/CartContext'
import PartCard from '@/components/PartCard'
import SearchFilters from '@/components/SearchFilters'
import FilterSidebar from '@/components/FilterSidebar'
import Footer from '@/components/Footer'
import { PartCategoryTabs } from '@/components/CategoryTabs'
import AddEditModal from '@/components/AddEditModal'
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog'
import SkeletonGrid from '@/components/SkeletonGrid'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search, Grid3x3, List, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import type { Part } from '@prisma/client'
import type { SortOption } from '@/components/CatalogFilters'

interface PartFormState {
  type: 'BIKE_PART' | 'SCOOTER_PART'
  partName: string
  compatibleModel: string
  price: number
  quantity: number
  imageUrl: string
}

const emptyForm: PartFormState = { type: 'BIKE_PART', partName: '', compatibleModel: '', price: 0, quantity: 0, imageUrl: '' }

export default function PartsPage() {
  const { user, isSignedIn } = useUser()
  const isAdmin = (user?.publicMetadata?.role as string | undefined) === 'ADMIN'
  const { addToCart } = useCart()
  const router = useRouter()

  const [parts, setParts] = useState<Part[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState<'BIKE_PART' | 'SCOOTER_PART'>('BIKE_PART')
  const [searchQuery, setSearchQuery] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState<SortOption>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Part | null>(null)
  const [editing, setEditing] = useState<Part | null>(null)
  const [form, setForm] = useState<PartFormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const activeFilterCount = [searchQuery, minPrice, maxPrice, sort].filter(Boolean).length

  const handleSearch = (params: { q: string; category: string; minPrice: number; maxPrice: number; minRating: number }) => {
    setSearchQuery(params.q)
    setTypeFilter(params.category !== 'ALL' ? (params.category as 'BIKE_PART' | 'SCOOTER_PART') : 'BIKE_PART')
    setMinPrice(params.minPrice.toString())
    setMaxPrice(params.maxPrice.toString())
    fetchData()
  }

  const fetchData = async () => {
    setLoading(true)
    const params = new URLSearchParams({ type: typeFilter })
    if (searchQuery.trim()) params.set('q', searchQuery.trim())
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)
    if (sort) params.set('sort', sort)
    const res = await fetch(`/api/parts?${params}`)
    setParts(res.ok ? await res.json() : [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [typeFilter, minPrice, maxPrice, sort])

  const displayList = useMemo(() => (sort ? parts : [...parts].sort((a, b) => a.id - b.id)), [parts, sort])

  const openAdd = () => { setEditing(null); setForm({ ...emptyForm, type: typeFilter }); setModalOpen(true) }
  const openEdit = (p: Part) => {
    setEditing(p)
    setForm({ type: p.type, partName: p.partName, compatibleModel: p.compatibleModel ?? '', price: p.price, quantity: p.quantity, imageUrl: p.imageUrl ?? '' })
    setModalOpen(true)
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, compatibleModel: form.compatibleModel || undefined, imageUrl: form.imageUrl || undefined }
    const url = editing ? `/api/parts/${editing.id}` : '/api/parts'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    setSaving(false)
    if (res.ok) { setModalOpen(false); await fetchData() }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const res = await fetch(`/api/parts/${deleteTarget.id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) { setDeleteTarget(null); await fetchData() }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setMinPrice('')
    setMaxPrice('')
    setSort('')
  }

  const removeFilter = (filterType: 'search' | 'minPrice' | 'maxPrice' | 'sort') => {
    switch (filterType) {
      case 'search':
        setSearchQuery('')
        break
      case 'minPrice':
        setMinPrice('')
        break
      case 'maxPrice':
        setMaxPrice('')
        break
      case 'sort':
        setSort('')
        break
    }
  }

  return (
    <>
      <div className="py-8 px-4 sm:px-6 lg:px-8 min-h-[60vh]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{typeFilter === 'BIKE_PART' ? 'Suzuki Bike Parts' : 'Suzuki Scooter Parts'}</h1>
              <p className="text-zinc-600 text-sm mt-2 dark:text-zinc-300">{displayList.length} result{displayList.length !== 1 ? 's' : ''}</p>
            </div>
            {isAdmin && (
              <Button onClick={openAdd} className="bg-[#C70010] hover:bg-[#C5000F] rounded-xl">
                <Plus className="w-4 h-4 mr-2" /> Add Part
              </Button>
            )}
          </div>

          <SearchFilters onSearch={handleSearch} />

          <div className="mb-6 flex gap-4">
            <PartCategoryTabs value={typeFilter} onValueChange={(v) => setTypeFilter(v as 'BIKE_PART' | 'SCOOTER_PART')} />
            <form onSubmit={(e) => { e.preventDefault(); fetchData() }} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                <Input placeholder="Search parts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 rounded-xl" />
              </div>
              <Button type="submit" variant="outline" className="rounded-xl shrink-0">Search</Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="lg:hidden rounded-xl"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <X className="w-4 h-4" /> : '⚙️'}
              </Button>
            </form>
            <div className="hidden sm:flex gap-1 border border-zinc-200 dark:border-zinc-800 rounded-xl p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-lg"
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-lg"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {activeFilterCount > 0 && (
            <div className="mb-6 flex flex-wrap gap-2 items-center">
              {searchQuery && (
                <Badge variant="secondary" className="gap-2">
                  Search: "{searchQuery}"
                  <button onClick={() => removeFilter('search')} className="ml-1 hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {minPrice && (
                <Badge variant="secondary" className="gap-2">
                  Min: Rs {minPrice}
                  <button onClick={() => removeFilter('minPrice')} className="ml-1 hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {maxPrice && (
                <Badge variant="secondary" className="gap-2">
                  Max: Rs {maxPrice}
                  <button onClick={() => removeFilter('maxPrice')} className="ml-1 hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {sort && (
                <Badge variant="secondary" className="gap-2">
                  Sort: {sort === 'price_asc' ? 'Low-High' : 'High-Low'}
                  <button onClick={() => removeFilter('sort')} className="ml-1 hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-[#C70010]">
                Clear all
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {sidebarOpen && (
              <div className="lg:col-span-1 lg:block">
                <FilterSidebar
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  sort={sort}
                  onMinPriceChange={setMinPrice}
                  onMaxPriceChange={setMaxPrice}
                  onSortChange={(val) => setSort(val as SortOption)}
                  onClearFilters={clearFilters}
                  activeFilterCount={activeFilterCount}
                  isMobile={true}
                  onClose={() => setSidebarOpen(false)}
                />
              </div>
            )}
            <div className="hidden lg:block lg:col-span-1">
              <FilterSidebar
                minPrice={minPrice}
                maxPrice={maxPrice}
                sort={sort}
                onMinPriceChange={setMinPrice}
                onMaxPriceChange={setMaxPrice}
                onSortChange={(val) => setSort(val as SortOption)}
                onClearFilters={clearFilters}
                activeFilterCount={activeFilterCount}
                isMobile={false}
              />
            </div>
            <div className="lg:col-span-3">
              {loading ? (
                <SkeletonGrid cols={viewMode === 'grid' ? 3 : 1} rows={viewMode === 'grid' ? 1 : 2} />
              ) : displayList.length === 0 ? (
                <div className="text-center py-20 bg-zinc-50 rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800">
                  <p className="text-zinc-600 text-lg font-medium dark:text-zinc-300">No parts found</p>
                  <p className="text-zinc-500 text-sm mt-2 dark:text-zinc-400">Try adjusting your filters</p>
                </div>
              ) : (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                  {displayList.map((p, i) => (
                    <PartCard
                      key={p.id}
                      serialNumber={i + 1}
                      part={p}
                      onEdit={isAdmin ? openEdit : undefined}
                      onDelete={isAdmin ? (part) => setDeleteTarget(part) : undefined}
                      onAddToCart={
                        !isAdmin
                          ? (part) => {
                              if (!isSignedIn) { router.push('/sign-in'); return }
                              addToCart(part)
                            }
                          : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AddEditModal open={modalOpen} onOpenChange={setModalOpen} title={editing ? 'Edit Part' : 'Add Part'} onSubmit={onSubmit} loading={saving} submitLabel={editing ? 'Update' : 'Add'}>
        <div>
          <Label>Category</Label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'BIKE_PART' | 'SCOOTER_PART' })} className="w-full h-11 px-3 border border-zinc-200 rounded-xl mt-2">
            <option value="BIKE_PART">Bike Part</option>
            <option value="SCOOTER_PART">Scooter Part</option>
          </select>
        </div>
        <div><Label>Part Name *</Label><Input value={form.partName} onChange={(e) => setForm({ ...form, partName: e.target.value })} className="mt-2" required /></div>
        <div><Label>Compatible Model</Label><Input value={form.compatibleModel} onChange={(e) => setForm({ ...form, compatibleModel: e.target.value })} className="mt-2" /></div>
        <div><Label>Price (Rs)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="mt-2" /></div>
        <div><Label>Quantity</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="mt-2" /></div>
        <div><Label>Image URL</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="mt-2" /></div>
      </AddEditModal>

      <ConfirmDeleteDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)} title="Delete Part" itemName={deleteTarget?.partName} onConfirm={handleDelete} loading={deleting} />

      <Footer />
    </>
  )
}
