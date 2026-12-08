'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, X, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchResult {
  id: string
  type: 'bike' | 'scooter' | 'part'
  name: string
  price: number
  image?: string
}

interface SavedSearch {
  id: number
  name: string
  query: string
  filters?: { minPrice?: number; maxPrice?: number; type?: string }
  sortBy: string
}

function SearchPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')
  const type = searchParams.get('type')
  const sort = searchParams.get('sort') || 'relevance'

  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveName, setSaveName] = useState('')

  useEffect(() => {
    fetchSavedSearches()
  }, [])

  useEffect(() => {
    if (!q.trim()) {
      setResults([])
      return
    }

    const search = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ q })
        if (minPrice) params.append('minPrice', minPrice)
        if (maxPrice) params.append('maxPrice', maxPrice)
        if (type) params.append('type', type)
        if (sort) params.append('sort', sort)

        const response = await fetch(`/api/search?${params}`)
        if (response.ok) {
          const data = await response.json()
          setResults(data.results || [])
        }
      } catch (err) {
        console.error('Search failed:', err)
      } finally {
        setLoading(false)
      }
    }

    search()
  }, [q, minPrice, maxPrice, type, sort])

  const fetchSavedSearches = async () => {
    try {
      const res = await fetch('/api/saved-searches')
      if (res.ok) {
        const data = await res.json()
        setSavedSearches(data)
      }
    } catch (err) {
      console.error('Failed to fetch saved searches:', err)
    }
  }

  const saveSearch = async () => {
    if (!saveName.trim()) return

    try {
      const res = await fetch('/api/saved-searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: saveName,
          query: q,
          filters: { minPrice, maxPrice, type },
          sortBy: sort,
        }),
      })

      if (res.ok) {
        setSaveName('')
        setShowSaveDialog(false)
        fetchSavedSearches()
      }
    } catch (err) {
      console.error('Failed to save search:', err)
    }
  }

  const deleteSavedSearch = async (id: number) => {
    try {
      await fetch(`/api/saved-searches/${id}`, { method: 'DELETE' })
      fetchSavedSearches()
    } catch (err) {
      console.error('Failed to delete search:', err)
    }
  }

  const updateParams = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null) params.delete(key)
      else params.set(key, value)
    })
    router.push(`?${params.toString()}`)
  }

  const bikesCount = results.filter(r => r.type === 'bike').length
  const scootersCount = results.filter(r => r.type === 'scooter').length
  const partsCount = results.filter(r => r.type === 'part').length

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Search Results
            </h1>
          </div>
          {q && (
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Results for &quot;{q}&quot;
            </p>
          )}
        </div>

        {q && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                    Filters
                  </h3>
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Price Range
                  </label>
                  <div className="mt-3 space-y-2">
                    <input
                      type="number"
                      placeholder="Min price"
                      value={minPrice || ''}
                      onChange={(e) =>
                        updateParams({ minPrice: e.target.value || null })
                      }
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                    <input
                      type="number"
                      placeholder="Max price"
                      value={maxPrice || ''}
                      onChange={(e) =>
                        updateParams({ maxPrice: e.target.value || null })
                      }
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>

                {/* Type Filter */}
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Type
                  </label>
                  <div className="mt-3 space-y-2">
                    {['All', 'BIKE', 'SCOOTER', 'PART'].map((t) => (
                      <button
                        key={t}
                        onClick={() =>
                          updateParams({ type: t === 'All' ? null : t })
                        }
                        className={`block w-full text-left px-3 py-2 rounded transition ${
                          (t === 'All' && !type) || type === t
                            ? 'bg-[#C70010] text-white'
                            : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Sort By
                  </label>
                  <select
                    value={sort}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    className="w-full mt-2 px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price_asc">Price (Low to High)</option>
                    <option value="price_desc">Price (High to Low)</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>

                {/* Save Search */}
                <button
                  onClick={() => setShowSaveDialog(!showSaveDialog)}
                  className="w-full flex items-center gap-2 px-4 py-2 bg-[#C70010] hover:bg-[#C70010]/90 text-white rounded transition"
                >
                  <Bookmark className="w-4 h-4" />
                  Save Search
                </button>

                {showSaveDialog && (
                  <div className="border-t border-zinc-300 dark:border-zinc-700 pt-4">
                    <input
                      type="text"
                      placeholder="Name for this search"
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 mb-2"
                    />
                    <Button
                      onClick={saveSearch}
                      disabled={!saveName.trim()}
                      className="w-full"
                    >
                      Save
                    </Button>
                  </div>
                )}

                {/* Saved Searches */}
                {savedSearches.length > 0 && (
                  <div className="border-t border-zinc-300 dark:border-zinc-700 pt-4">
                    <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                      Saved Searches
                    </h4>
                    <div className="space-y-2">
                      {savedSearches.map((search) => (
                        <div
                          key={search.id}
                          className="p-2 bg-white dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"
                        >
                          <div className="flex items-start justify-between">
                            <button
                              onClick={() => {
                                const params = new URLSearchParams({
                                  q: search.query,
                                })
                                if (search.filters?.minPrice)
                                  params.set(
                                    'minPrice',
                                    String(search.filters.minPrice)
                                  )
                                if (search.filters?.maxPrice)
                                  params.set(
                                    'maxPrice',
                                    String(search.filters.maxPrice)
                                  )
                                if (search.filters?.type)
                                  params.set('type', search.filters.type)
                                if (search.sortBy)
                                  params.set('sort', search.sortBy)
                                router.push(`?${params.toString()}`)
                              }}
                              className="text-left text-sm text-zinc-900 dark:text-zinc-100 hover:text-[#C70010]"
                            >
                              <p className="font-medium line-clamp-1">
                                {search.name}
                              </p>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                {search.query}
                              </p>
                            </button>
                            <button
                              onClick={() => deleteSavedSearch(search.id)}
                              className="text-zinc-400 hover:text-red-500"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {loading && (
                <div className="text-center py-12">
                  <div className="inline-flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#C70010]" />
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Searching...
                    </span>
                  </div>
                </div>
              )}

              {!loading && results.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                    No results found
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-500">
                    Try adjusting your filters
                  </p>
                </div>
              )}

              {!loading && results.length > 0 && (
                <div className="space-y-4">
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">
                    Found {results.length} result{results.length !== 1 ? 's' : ''} •
                    {bikesCount > 0 &&
                      ` ${bikesCount} bike${bikesCount !== 1 ? 's' : ''}`}
                    {scootersCount > 0 &&
                      `${bikesCount > 0 ? ' •' : ''} ${scootersCount} scooter${scootersCount !== 1 ? 's' : ''}`}
                    {partsCount > 0 &&
                      `${bikesCount > 0 || scootersCount > 0 ? ' •' : ''} ${partsCount} part${partsCount !== 1 ? 's' : ''}`}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.map((item) => {
                      const href =
                        item.type === 'part'
                          ? `/parts/${item.id}`
                          : `/${item.type}s/${item.id}`

                      return (
                        <Link key={`${item.type}-${item.id}`} href={href}>
                          <div className="group rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-lg dark:hover:shadow-black/30 transition-shadow h-full flex flex-col">
                            {item.image && (
                              <div className="relative h-48 bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform"
                                />
                              </div>
                            )}
                            <div className="p-4 flex-1 flex flex-col">
                              <div className="mb-2">
                                <span className="text-xs font-medium text-[#C70010] uppercase">
                                  {item.type}
                                </span>
                              </div>
                              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2 line-clamp-2 group-hover:text-[#C70010] transition-colors">
                                {item.name}
                              </h3>
                              <div className="mt-auto">
                                <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                                  Rs {item.price.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!q && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-600 dark:text-zinc-400">
              Enter a search term to get started
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
          <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  )
}
