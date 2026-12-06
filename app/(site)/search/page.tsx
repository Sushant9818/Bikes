'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search } from 'lucide-react'

interface SearchResult {
  id: string
  type: 'bike' | 'scooter' | 'part'
  name: string
  price: number
  image?: string
}

function SearchPageContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!q.trim()) {
      setResults([])
      return
    }

    const search = async () => {
      setLoading(true)
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(q)}`
        )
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
  }, [q])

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

        {!loading && results.length === 0 && q && (
          <div className="text-center py-12">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              No results found for &quot;{q}&quot;
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              Try different keywords or browse our categories
            </p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-6">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Found {results.length} result{results.length !== 1 ? 's' : ''} •
              {bikesCount > 0 && ` ${bikesCount} bike${bikesCount !== 1 ? 's' : ''}`}
              {scootersCount > 0 &&
                `${bikesCount > 0 ? ' •' : ''} ${scootersCount} scooter${scootersCount !== 1 ? 's' : ''}`}
              {partsCount > 0 &&
                `${bikesCount > 0 || scootersCount > 0 ? ' •' : ''} ${partsCount} part${partsCount !== 1 ? 's' : ''}`}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  )
}
