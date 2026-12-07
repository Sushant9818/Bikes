'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser, useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Footer from '@/components/Footer'
import NotificationPreferences from '@/components/NotificationPreferences'
import ReferralProgram from '@/components/ReferralProgram'
import LoyaltyProgram from '@/components/LoyaltyProgram'
import { Button } from '@/components/ui/button'
import { User, LogOut, AlertCircle, Loader, ShoppingBag, Calendar, Heart, MessageSquare, Mail, Phone } from 'lucide-react'

interface UserProfile {
  id: number
  username: string
  email: string
  phoneNumber?: string
  avatar?: string
}

interface Stats {
  totalOrders: number
  totalAppointments: number
  totalReviews: number
  totalWishlistItems: number
}

export default function ProfilePage() {
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const { signOut } = useClerk()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }

    fetchProfile()
    fetchStats()
  }, [isSignedIn, isLoaded, router])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/users/me')
      if (!response.ok) throw new Error('Failed to fetch profile')
      const data = await response.json()
      setProfile(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile')
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/users/me/stats')
      if (!response.ok) throw new Error('Failed to fetch stats')
      const data = await response.json()
      setStats(data)
    } catch (err) {
      console.error('Failed to load stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950 flex items-center justify-center">
        <Loader className="h-12 w-12 text-[#C70010] animate-spin" />
      </div>
    )
  }

  if (!isSignedIn) {
    return null
  }

  const userPhone = user?.publicMetadata?.phone as string | undefined
  const avatarUrl = user?.imageUrl

  return (
    <>
      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="max-w-5xl mx-auto px-4 py-16 sm:px-6 lg:px-8 min-h-[60vh]">
          {/* Header Card */}
          <div className="bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 p-8 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#C70010] to-red-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={user?.username || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-white" />
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{user?.firstName || user?.username}</h1>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-1">{user?.primaryEmailAddress?.emailAddress}</p>
                  {userPhone && (
                    <p className="text-zinc-600 dark:text-zinc-400 text-sm mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {userPhone}
                    </p>
                  )}
                </div>
              </div>
              <Button
                onClick={() => signOut({ redirectUrl: '/' })}
                className="bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white rounded-lg flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 mb-8">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
            </div>
          )}

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Link href="/my-orders" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:shadow-lg transition-shadow group">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 mb-3 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                  <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{stats.totalOrders}</p>
              </Link>

              <Link href="/my-appointments" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:shadow-lg transition-shadow group">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 mb-3 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                  <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Service Appointments</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{stats.totalAppointments}</p>
              </Link>

              <Link href="/wishlist" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:shadow-lg transition-shadow group">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 mb-3 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
                  <Heart className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Wishlist Items</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{stats.totalWishlistItems}</p>
              </Link>

              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 mb-3">
                  <MessageSquare className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Your Reviews</p>
                <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{stats.totalReviews}</p>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Link href="/my-orders" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-lg transition-all">
              <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-3" />
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Order History</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">View your past and current orders</p>
            </Link>

            <Link href="/my-appointments" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-green-500 dark:hover:border-green-500 hover:shadow-lg transition-all">
              <Calendar className="w-6 h-6 text-green-600 dark:text-green-400 mb-3" />
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">My Appointments</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">View and manage service appointments</p>
            </Link>

            <Link href="/support-tickets" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-orange-500 dark:hover:border-orange-500 hover:shadow-lg transition-all">
              <MessageSquare className="w-6 h-6 text-orange-600 dark:text-orange-400 mb-3" />
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Support Tickets</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Track and manage support requests</p>
            </Link>

            <Link href="/wishlist" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-lg transition-all">
              <Heart className="w-6 h-6 text-purple-600 dark:text-purple-400 mb-3" />
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Wishlist</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">View your saved items</p>
            </Link>

            <Link href="/cart" className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-[#C70010] dark:hover:border-[#C70010] hover:shadow-lg transition-all">
              <ShoppingBag className="w-6 h-6 text-[#C70010] mb-3" />
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Shopping Cart</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Continue shopping</p>
            </Link>
          </div>

          {/* Account Information */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8 mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">Account Information</h2>
            {profile && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-2">Full Name</p>
                    <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{user?.firstName} {user?.lastName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-2 flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      Email
                    </p>
                    <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{profile.email}</p>
                  </div>
                  {userPhone && (
                    <div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-2 flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        Phone
                      </p>
                      <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{userPhone}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notification Preferences */}
          <NotificationPreferences />

          {/* Referral Program */}
          <div className="mt-8">
            <ReferralProgram />
          </div>

          {/* Loyalty Program */}
          <div className="mt-8">
            <LoyaltyProgram />
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
