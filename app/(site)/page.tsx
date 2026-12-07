'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import HeroSection from '@/components/HeroSection'
import Footer from '@/components/Footer'
import ProductCard from '@/components/ProductCard'
import RecommendationsSection from '@/components/RecommendationsSection'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import SkeletonGrid from '@/components/SkeletonGrid'
import { Zap, Shield, Truck, Users, Star, TrendingUp } from 'lucide-react'
import type { Vehicle } from '@prisma/client'

export default function HomePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/vehicles?type=BIKE')
      .then((res) => (res.ok ? res.json() : []))
      .then(setVehicles)
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Happy Customers', value: '50K+', icon: Users },
    { label: 'Bikes & Scooters', value: '100+', icon: TrendingUp },
    { label: 'Parts Available', value: '500+', icon: Zap },
    { label: 'Years Experience', value: '30+', icon: Shield },
  ]

  const features = [
    { icon: Shield, title: 'Genuine Parts', description: 'Authentic Suzuki parts with warranty' },
    { icon: Truck, title: 'Fast Delivery', description: 'Free shipping on orders above Rs 2000' },
    { icon: Zap, title: 'Expert Support', description: '24/7 customer support team' },
    { icon: Star, title: 'Quality Assured', description: 'Premium quality guaranteed' },
  ]

  const categories = [
    { name: 'Bikes', href: '/bikes', count: '25+' },
    { name: 'Scooters', href: '/scooters', count: '20+' },
    { name: 'Parts', href: '/parts', count: '500+' },
    { name: 'Offers', href: '/offers', count: 'View' },
  ]

  return (
    <>
      <HeroSection />

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon
              return (
                <div key={i} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#C70010]/10 mb-4">
                    <Icon className="w-6 h-6 text-[#C70010]" />
                  </div>
                  <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{stat.value}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{stat.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-12 text-center">Why Choose Suzuki</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return (
                <div key={i} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:shadow-lg transition-shadow">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C70010]/10 mb-4">
                    <Icon className="w-5 h-5 text-[#C70010]" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">{feature.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">Shop by Category</h2>
            <p className="text-zinc-600 dark:text-zinc-400">Browse our extensive collection of bikes, scooters, and parts</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {categories.map((cat, i) => (
              <Link key={i} href={cat.href}>
                <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 p-8 hover:shadow-lg hover:border-[#C70010] dark:hover:border-[#C70010] transition-all text-center group">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#C70010] transition-colors mb-2">{cat.name}</h3>
                  <Badge variant="secondary" className="text-xs">{cat.count}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Featured Bikes</h2>
              <p className="text-zinc-600 dark:text-zinc-400 mt-2">Check out our latest motorcycle collection</p>
            </div>
            <Button asChild variant="outline" className="border-[#C70010] text-[#C70010] hover:bg-[#C70010] hover:text-white">
              <Link href="/bikes">View All →</Link>
            </Button>
          </div>
          {loading ? (
            <SkeletonGrid rows={1} cols={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {vehicles.slice(0, 8).map((v) => <ProductCard key={v.id} item={v} type="vehicle" />)}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#C70010] to-red-700">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Ride?</h2>
          <p className="text-red-100 mb-8 text-lg">Book a test drive today and experience the Suzuki difference</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-[#C70010] hover:bg-zinc-100">
              <Link href="/test-drive">Book Test Drive</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>

      <RecommendationsSection />
      <Footer />
    </>
  )
}
