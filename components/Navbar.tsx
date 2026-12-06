'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useUser, useClerk } from '@clerk/nextjs'
import { Menu, X, User as UserIcon, LogOut, Search, ShoppingCart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import ThemeToggle from '@/components/ThemeToggle'
import { useCart } from '@/cart/CartContext'

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/bikes', label: 'Bikes' },
  { href: '/scooters', label: 'Scooters' },
  { href: '/parts', label: 'Parts' },
  { href: '/offers', label: 'Offers' },
  { href: '/test-drive', label: 'Test Drive' },
  { href: '/contact', label: 'Contact' },
  { href: '/book-service', label: 'Book Service', highlight: true },
]

export default function Navbar() {
  const { user, isSignedIn } = useUser()
  const { signOut } = useClerk()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { totalItems } = useCart()
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  const role = (user?.publicMetadata?.role as string | undefined) ?? 'CLIENT'

  const handleLogout = () => signOut({ redirectUrl: '/' })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const firstLink = mobileMenuRef.current?.querySelector('a')
    firstLink?.focus()

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-zinc-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/logo/suzuki.png"
              alt="Suzuki Logo"
              width={200}
              height={60}
              className="h-16 w-auto"
              priority
            />
          </Link>

          <div className="hidden lg:flex items-center gap-2 flex-1 max-w-2xl mx-6">
            {navItems.map(({ href, label, highlight }) => (
              <Link
                key={href}
                href={href}
                className={
                  highlight
                    ? 'px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap bg-[#C70010] text-white hover:bg-[#C5000F]'
                    : 'px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                <Input
                  placeholder="Search..."
                  aria-label="Search products by name, model, or category"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 w-40 lg:w-48 rounded-xl"
                />
              </div>
            </form>

            <Link href="/cart" aria-label={`Shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`} className="relative p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-[#C70010] text-white text-xs">
                  {totalItems}
                </Badge>
              )}
            </Link>

            {isSignedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-[#C70010] flex items-center justify-center">
                      <UserIcon className="w-4 h-4 text-white" />
                    </div>
                    <span className="hidden sm:inline font-medium">{user?.fullName ?? user?.username ?? user?.primaryEmailAddress?.emailAddress}</span>
                    <Badge variant="secondary" className="hidden sm:inline-flex text-xs">{role}</Badge>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild><Link href="/profile">Profile</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link href="/my-orders">My Orders</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link href="/my-appointments">My Appointments</Link></DropdownMenuItem>
                  {role === 'ADMIN' && (
                    <>
                      <DropdownMenuItem asChild><Link href="/bikes">Manage Bikes</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/parts">Manage Parts</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/admin/users">Admin Users</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/admin/orders">Orders</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/admin/analytics">Analytics</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/admin/appointments">Appointments</Link></DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm" className="border-[#C70010] text-[#C70010] hover:bg-[#C70010] hover:text-white rounded-xl">
                  <Link href="/sign-in">Login</Link>
                </Button>
                <Button asChild size="sm" className="bg-[#C70010] hover:bg-[#C5000F] text-white rounded-xl">
                  <Link href="/sign-up">Register</Link>
                </Button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div ref={mobileMenuRef} className="lg:hidden py-4 border-t border-zinc-200 flex flex-col gap-2 dark:border-zinc-800">
            {navItems.map(({ href, label, highlight }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={
                  highlight
                    ? 'px-4 py-3 rounded-xl font-medium bg-[#C70010] text-white'
                    : 'px-4 py-3 rounded-xl font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
