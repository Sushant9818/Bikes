'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useUser } from '@clerk/nextjs'
import { getImageUrl } from '@/lib/images'
import { formatNPR } from '@/lib/currency'
import { PRODUCT_BLUR_DATA_URL } from '@/lib/blur-data-url'
import type { Part } from '@prisma/client'

interface ProductRecommendationsProps {
  currentPartId: number
}

export default function ProductRecommendations({ currentPartId }: ProductRecommendationsProps) {
  const { isSignedIn } = useUser()
  const [recommendations, setRecommendations] = useState<Part[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isSignedIn) return

    const fetchRecommendations = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/recommendations?partId=${currentPartId}&limit=4`)
        if (res.ok) {
          const data = await res.json()
          setRecommendations(data.recommendations || [])
        }
      } catch (err) {
        console.error('Failed to fetch recommendations:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [currentPartId, isSignedIn])

  if (!isSignedIn || loading || recommendations.length === 0) return null

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 mt-8">
      <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">
        Recommended For You
      </h2>
      <p className="text-zinc-600 dark:text-zinc-400 mb-6">
        Based on your purchase history
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {recommendations.map((part) => (
          <Link key={part.id} href={`/parts/${part.id}`}>
            <div className="group rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-lg dark:hover:shadow-black/30 transition-all h-full flex flex-col bg-white dark:bg-zinc-800">
              <div className="relative h-32 bg-zinc-100 dark:bg-zinc-700 overflow-hidden">
                <Image
                  src={getImageUrl(part)}
                  alt={part.partName}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  placeholder="blur"
                  blurDataURL={PRODUCT_BLUR_DATA_URL}
                />
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-[#C70010] transition-colors text-sm mb-2">
                  {part.partName}
                </h3>
                <div className="mt-auto">
                  <p className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {formatNPR(part.price)}
                  </p>
                  {(part.quantity ?? 0) <= 5 && (
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                      Low Stock
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
