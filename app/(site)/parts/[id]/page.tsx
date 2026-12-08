'use client'

import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useCart } from '@/cart/CartContext'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import ReviewForm from '@/components/ReviewForm'
import ReviewsList from '@/components/ReviewsList'
import ProductRecommendations from '@/components/ProductRecommendations'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, Heart, Share2 } from 'lucide-react'
import { formatNPR } from '@/lib/currency'
import { getImageUrl } from '@/lib/images'
import { partDescription } from '@/lib/catalogDescriptions'
import { PRODUCT_BLUR_DATA_URL } from '@/lib/blur-data-url'
import type { Part } from '@prisma/client'

export default function PartDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { isSignedIn } = useUser()
  const { addToCart } = useCart()
  const router = useRouter()
  const [part, setPart] = useState<Part | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews'>('overview')
  const [wishlist, setWishlist] = useState(false)
  const [relatedParts, setRelatedParts] = useState<Part[]>([])

  useEffect(() => {
    fetch(`/api/parts/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setPart)
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (part?.type) {
      fetch(`/api/parts?type=${part.type}&limit=4`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => setRelatedParts(data?.parts?.filter((p: Part) => p.id !== parseInt(id)) || []))
        .catch(() => {})
    }
  }, [part?.type, id])

  if (loading) return <LoadingSpinner className="min-h-[60vh]" label="Loading..." />
  if (!part) return <div className="py-24 text-center text-zinc-500 dark:text-zinc-300">Part not found.</div>

  const isLowStock = (part.quantity ?? 0) <= 5

  return (
    <>
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="ghost" asChild className="mb-6"><Link href="/parts">← Back to Parts</Link></Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 aspect-[4/3] relative">
                <Image
                  src={getImageUrl(part)}
                  alt={part.partName}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                  priority
                  placeholder="blur"
                  blurDataURL={PRODUCT_BLUR_DATA_URL}
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800">
                <Badge variant="secondary" className="mb-3">{part.type.replace('_', ' ')}</Badge>
                <h1 className="text-2xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">{part.partName}</h1>
                <p className="text-zinc-600 text-sm mb-4 dark:text-zinc-300">SKU: {part.sku}</p>
                <p className="text-4xl font-bold text-[#C70010] mb-4">{formatNPR(part.price)}</p>
                <Badge variant={isLowStock ? 'destructive' : 'success'} className="mb-6">
                  Stock: {part.quantity ?? 0} {isLowStock && '(Low)'}
                </Badge>

                <div className="space-y-3 mb-6">
                  <Button
                    className="w-full bg-[#C70010] hover:bg-[#C5000F]"
                    onClick={() => {
                      if (!isSignedIn) { router.push('/sign-in'); return }
                      addToCart(part)
                    }}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setWishlist(!wishlist)}
                    >
                      <Heart className={`w-4 h-4 mr-2 ${wishlist ? 'fill-current text-red-600' : ''}`} />
                      Save
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="text-sm text-zinc-600 dark:text-zinc-300 space-y-2">
                  <p>✓ Genuine Suzuki Parts</p>
                  <p>✓ 1-Year Warranty</p>
                  <p>✓ Free Shipping</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 overflow-hidden">
            <div className="border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex">
                {(['overview', 'specs', 'reviews'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 px-6 py-4 font-medium text-center transition-colors ${
                      activeTab === tab
                        ? 'text-[#C70010] border-b-2 border-[#C70010]'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-8">
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <p className="text-zinc-600 dark:text-zinc-300">{partDescription(part)}</p>
                  {part.compatibleModel && (
                    <div>
                      <h3 className="font-semibold text-zinc-900 mb-2 dark:text-zinc-100">Compatible With</h3>
                      <p className="text-zinc-600 dark:text-zinc-300">{part.compatibleModel}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Part Type</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{part.type.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">SKU</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{part.sku}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Brand</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{part.brand}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Price</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{formatNPR(part.price)}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-8">
                  <ReviewForm partId={parseInt(id)} onSuccess={() => window.location.reload()} />
                  <ReviewsList partId={parseInt(id)} />
                </div>
              )}
            </div>
          </div>

          <ProductRecommendations currentPartId={parseInt(id)} />

          {relatedParts.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-zinc-900 mb-8 dark:text-zinc-100">Related Parts</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedParts.map((p) => (
                  <Link key={p.id} href={`/parts/${p.id}`}>
                    <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-lg transition-shadow dark:bg-zinc-900 dark:border-zinc-800">
                      <div className="aspect-square bg-zinc-100 dark:bg-zinc-800 relative">
                        <Image
                          src={getImageUrl(p)}
                          alt={p.partName}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-zinc-900 text-sm mb-2 line-clamp-2 dark:text-zinc-100">{p.partName}</h3>
                        <p className="text-lg font-bold text-[#C70010]">{formatNPR(p.price)}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
