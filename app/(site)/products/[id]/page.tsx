'use client'

import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import Footer from '@/components/Footer'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Heart, Share2, Zap } from 'lucide-react'
import { formatNPR } from '@/lib/currency'
import { getImageUrl } from '@/lib/images'
import { vehicleDescription, vehicleTypeLabel } from '@/lib/catalogDescriptions'
import { PRODUCT_BLUR_DATA_URL } from '@/lib/blur-data-url'
import type { Vehicle } from '@prisma/client'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'features'>('overview')
  const [wishlist, setWishlist] = useState(false)
  const [relatedVehicles, setRelatedVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    fetch(`/api/vehicles/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setVehicle)
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (vehicle?.type) {
      fetch(`/api/vehicles?type=${vehicle.type}&limit=4`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => setRelatedVehicles(data?.vehicles?.filter((v: Vehicle) => v.id !== vehicle.id) || []))
        .catch(() => {})
    }
  }, [vehicle?.type, vehicle?.id])

  if (loading) return <LoadingSpinner className="min-h-[60vh]" label="Loading..." />
  if (!vehicle) return <div className="py-24 text-center text-zinc-500 dark:text-zinc-300">Vehicle not found.</div>

  const typeLabel = vehicleTypeLabel(vehicle.type)
  const isLowStock = (vehicle.quantity ?? 0) <= 5

  return (
    <>
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="ghost" onClick={() => router.back()} className="text-zinc-500 -ml-2 mb-6 dark:text-zinc-300">← Back</Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2">
              <div className="bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-zinc-800 rounded-2xl overflow-hidden flex items-center justify-center p-8 aspect-[4/3] relative">
                <Image
                  src={getImageUrl(vehicle)}
                  alt={vehicle.modelName}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-contain drop-shadow-xl"
                  priority
                  placeholder="blur"
                  blurDataURL={PRODUCT_BLUR_DATA_URL}
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800">
                <Badge className="mb-3 bg-[#C70010]/10 text-[#C70010] border-0 text-xs uppercase">Suzuki {typeLabel}</Badge>
                <h1 className="text-2xl font-bold text-zinc-900 mb-2 dark:text-zinc-100">{vehicle.modelName}</h1>
                <p className="text-zinc-500 text-sm mb-4 dark:text-zinc-400">Suzuki{vehicle.year ? ` · ${vehicle.year}` : ''}</p>
                <p className="text-3xl font-extrabold text-[#C70010] mb-4">{formatNPR(vehicle.price)}</p>
                <Badge variant={isLowStock ? 'destructive' : 'success'} className="mb-6">
                  {isLowStock ? `Only ${vehicle.quantity} left` : `${vehicle.quantity} in stock`}
                </Badge>

                <div className="space-y-3 mb-6">
                  <Button asChild className="w-full bg-[#C70010] hover:bg-[#C5000F]"><Link href="/test-drive">Book Test Drive</Link></Button>
                  <Button asChild variant="outline" className="w-full"><Link href="/contact">Enquire Now</Link></Button>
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
                  <p className="flex items-center gap-2"><Zap className="w-4 h-4 text-[#C70010]" /> Test Drive Available</p>
                  <p className="flex items-center gap-2"><Zap className="w-4 h-4 text-[#C70010]" /> Expert Support</p>
                  <p className="flex items-center gap-2"><Zap className="w-4 h-4 text-[#C70010]" /> Genuine Suzuki</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 overflow-hidden">
            <div className="border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex">
                {(['overview', 'specs', 'features'] as const).map((tab) => (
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
                  <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">{vehicleDescription(vehicle)}</p>
                  {vehicle.colors && vehicle.colors.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-zinc-900 mb-3 dark:text-zinc-100">Available Colors</h3>
                      <div className="flex flex-wrap gap-2">
                        {vehicle.colors.map((color) => (
                          <Badge key={color} variant="secondary">{color}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Type</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{typeLabel}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Year</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{vehicle.year || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Brand</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{vehicle.brand}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">Price</p>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">{formatNPR(vehicle.price)}</p>
                    </div>
                    {vehicle.specs && Object.entries(vehicle.specs as Record<string, string>).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 capitalize">{key}</p>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'features' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {vehicle.description && (
                      <div className="col-span-full">
                        <h3 className="font-semibold text-zinc-900 mb-2 dark:text-zinc-100">About this vehicle</h3>
                        <p className="text-zinc-600 dark:text-zinc-300">{vehicle.description}</p>
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-zinc-900 mb-2 dark:text-zinc-100">Availability</h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300">
                        {isLowStock ? `Limited stock: ${vehicle.quantity} units` : `In stock: ${vehicle.quantity} units`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {relatedVehicles.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-zinc-900 mb-8 dark:text-zinc-100">Related {typeLabel}s</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedVehicles.map((v) => (
                  <Link key={v.id} href={`/products/${v.id}`}>
                    <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-lg transition-shadow dark:bg-zinc-900 dark:border-zinc-800">
                      <div className="aspect-square bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-zinc-800 relative flex items-center justify-center p-4">
                        <Image
                          src={getImageUrl(v)}
                          alt={v.modelName}
                          fill
                          className="object-contain"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-zinc-900 text-sm mb-2 line-clamp-2 dark:text-zinc-100">{v.modelName}</h3>
                        <p className="text-lg font-bold text-[#C70010]">{formatNPR(v.price)}</p>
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
