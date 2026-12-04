'use client'

import { useEffect, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface Offer {
  id: number
  title: string
  discountPercent: number | null
  description: string | null
  startDate: string
  endDate: string
}

export default function OfferBar() {
  const [offer, setOffer] = useState<Offer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOffer = async () => {
      try {
        const res = await fetch('/api/offers/active')
        if (res.ok) {
          const data = await res.json()
          if (data && data.length > 0) {
            setOffer(data[0])
          }
        }
      } catch (error) {
        console.error('Failed to fetch offers:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOffer()
  }, [])

  if (loading || !offer) return null

  return (
    <div className="bg-gradient-to-r from-[#C70010] to-red-700 text-white py-3 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 text-center">
          <p className="text-sm md:text-base font-semibold">
            {offer.title}
            {offer.discountPercent && (
              <span className="ml-2 bg-white/20 px-2 py-1 rounded inline-block">
                {offer.discountPercent}% OFF
              </span>
            )}
          </p>
          {offer.description && (
            <p className="text-xs md:text-sm opacity-90 mt-1">{offer.description}</p>
          )}
        </div>
        <Link
          href="/bikes"
          className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors whitespace-nowrap text-sm font-medium"
        >
          Shop Now
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
