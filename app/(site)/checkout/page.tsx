'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useCart } from '@/cart/CartContext'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatNPR } from '@/lib/currency'
import StoreSelector from '@/components/checkout/StoreSelector'
import TimeSlotSelector from '@/components/checkout/TimeSlotSelector'
import CouponInput from '@/components/checkout/CouponInput'
import { CreditCard, Wallet, Truck, ChevronRight, Check } from 'lucide-react'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? 'pk_test_placeholder')

type PaymentMethod = 'card' | 'esewa' | 'khalti' | 'cash' | null

interface CheckoutFormData {
  customerName: string
  phone: string
  email: string
  address: string
}

function PaymentForm({ totalAmount, onSuccess }: { totalAmount: number; onSuccess: () => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError(null)

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success` },
    })

    if (confirmError) {
      setError(confirmError.message ?? 'Payment failed')
      setLoading(false)
    } else {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <Button type="submit" disabled={!stripe || loading} size="lg" className="w-full bg-[#C70010] hover:bg-[#C5000F]">
        {loading ? 'Processing...' : `Pay ${formatNPR(totalAmount)}`}
      </Button>
    </form>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const { user } = useUser()
  const { items, totalAmount, clearCart } = useCart()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'payment-method' | 'payment'>('form')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [formData, setFormData] = useState<CheckoutFormData>({ customerName: '', phone: '', email: '', address: '' })
  const [pickupLocation, setPickupLocation] = useState('')
  const [pickupTimeSlot, setPickupTimeSlot] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [userId, setUserId] = useState<number | null>(null)
  const [couponCode, setCouponCode] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState<number | null>(null)

  useEffect(() => {
    setMounted(true)
    if (user) {
      const fullName = user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim()
      const phone = (user.publicMetadata?.phone as string) || ''
      const email = user.primaryEmailAddress?.emailAddress || ''
      setFormData(prev => ({
        ...prev,
        customerName: fullName,
        phone,
        email,
      }))
    }
  }, [user])

  useEffect(() => {
    let active = true
    fetch('/api/users/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.id) setUserId(data.id)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const finalTotal = Math.max(0, totalAmount - (discountAmount ?? 0))

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    if (couponCode && discountAmount === null) {
      setError('Please re-apply your coupon code before continuing')
      return
    }

    if (!formData.customerName.trim()) {
      setError('Customer name is required')
      return
    }

    if (!formData.phone.trim()) {
      setError('Phone number is required')
      return
    }

    if (!formData.address.trim()) {
      setError('Address is required')
      return
    }

    if (!pickupLocation) {
      setError('Please select a pick-up location')
      return
    }

    if (!pickupTimeSlot) {
      setError('Please select a pick-up time slot')
      return
    }

    setError(null)
    setStep('payment-method')
  }

  const handlePaymentMethodSelect = async (method: PaymentMethod) => {
    if (!method) return
    setPaymentMethod(method)
    setLoading(true)
    setError(null)

    try {
      const orderData = {
        customerName: formData.customerName,
        phone: formData.phone,
        email: formData.email || undefined,
        address: formData.address,
        pickupLocation: `Store ${pickupLocation}`,
        pickupTimeSlot: pickupTimeSlot,
        totalAmount: finalTotal,
        items: items.map((item) => ({ partId: item.partId, partName: item.partName, price: item.price, quantity: item.quantity })),
        couponCode: couponCode ?? undefined,
        paymentMethod: method,
      }

      if (method === 'cash') {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData),
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setError(body.message ?? 'Failed to create order')
          setLoading(false)
          return
        }

        clearCart()
        router.push('/checkout/success?redirect_status=succeeded&method=cash')
      } else if (method === 'card') {
        const res = await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData),
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setError(body.message ?? 'Failed to create payment')
          setLoading(false)
          return
        }

        const body = await res.json()
        setClientSecret(body.clientSecret)
        setStep('payment')
      } else if (method === 'esewa') {
        const res = await fetch('/api/payments/esewa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData),
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setError(body.message ?? 'Failed to initiate Esewa payment')
          setLoading(false)
          return
        }

        const body = await res.json()
        clearCart()
        window.location.href = body.paymentUrl
      } else if (method === 'khalti') {
        const res = await fetch('/api/payments/khalti', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData),
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          setError(body.message ?? 'Failed to initiate Khalti payment')
          setLoading(false)
          return
        }

        const body = await res.json()
        clearCart()
        window.location.href = body.paymentUrl
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setLoading(false)
    }
  }

  const onPaymentSuccess = () => {
    clearCart()
    router.push('/checkout/success?redirect_status=succeeded')
  }

  if (!mounted) {
    return (
      <>
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-10 bg-zinc-200 rounded mb-8 dark:bg-zinc-800" />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="h-64 bg-zinc-200 rounded dark:bg-zinc-800" />
                </div>
                <div className="lg:col-span-1">
                  <div className="h-48 bg-zinc-200 rounded sticky top-24 dark:bg-zinc-800" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  if (items.length === 0 && step === 'form') {
    return (
      <>
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
              <p className="text-zinc-600 text-lg mb-4 dark:text-zinc-300">Your cart is empty.</p>
              <Button asChild className="bg-[#C70010] hover:bg-[#C5000F]"><Link href="/parts">Browse Parts</Link></Button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  const steps = [
    { id: 'form', label: 'Shipping', title: 'Shipping Information' },
    { id: 'payment-method', label: 'Payment', title: 'Select Payment Method' },
    { id: 'payment', label: 'Confirm', title: 'Pay with Card' },
  ]
  const currentStepIndex = steps.findIndex(s => s.id === step)
  const isStepComplete = (stepId: string) => {
    const stepIndex = steps.findIndex(s => s.id === stepId)
    return stepIndex < currentStepIndex
  }

  return (
    <>
      <div className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-b border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-zinc-900 mb-8 dark:text-zinc-100">Checkout</h1>

          <div className="flex items-center gap-2 mb-8">
            {steps.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center justify-center h-10 w-10 rounded-full font-semibold transition-colors ${
                  isStepComplete(s.id)
                    ? 'bg-green-600 text-white'
                    : s.id === step
                    ? 'bg-[#C70010] text-white'
                    : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                }`}>
                  {isStepComplete(s.id) ? <Check className="h-5 w-5" /> : idx + 1}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{s.label}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{s.title}</p>
                </div>
                {idx < steps.length - 1 && (
                  <ChevronRight className={`h-4 w-4 ml-auto ${idx < currentStepIndex ? 'text-green-600' : 'text-zinc-300 dark:text-zinc-700'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {step === 'form' ? (
                <form onSubmit={onFormSubmit} className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm space-y-6 dark:bg-zinc-900 dark:border-zinc-800">
                  <h2 className="text-xl font-bold text-zinc-900 mb-4 dark:text-zinc-100">Shipping Information</h2>
                  {error && <p id="form-error" className="text-red-600 text-sm">{error}</p>}
                  <div><Label htmlFor="customerName">Full Name *</Label><Input id="customerName" aria-describedby={error ? "form-error" : undefined} value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} required className="mt-2" /></div>
                  <div><Label htmlFor="phone">Phone *</Label><Input id="phone" aria-describedby={error ? "form-error" : undefined} type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required className="mt-2" /></div>
                  <div><Label htmlFor="email">Email</Label><Input id="email" aria-describedby={error ? "form-error" : undefined} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="mt-2" /></div>
                  <div><Label htmlFor="address">Address *</Label><Textarea id="address" aria-describedby={error ? "form-error" : undefined} value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} rows={4} required className="mt-2" /></div>

                  <div className="mb-6 p-4 border border-zinc-200 rounded-lg dark:border-zinc-700">
                    <h3 className="font-semibold mb-4 text-zinc-900 dark:text-zinc-100">Pick-up Details</h3>
                    <StoreSelector value={pickupLocation} onChange={setPickupLocation} />
                    <div className="mt-4">
                      <TimeSlotSelector value={pickupTimeSlot} onChange={setPickupTimeSlot} />
                    </div>
                  </div>

                  {userId !== null && (
                    <div className="mb-6 p-4 border border-zinc-200 rounded-lg dark:border-zinc-700">
                      <CouponInput
                        orderTotal={totalAmount}
                        onDiscountChange={setDiscountAmount}
                        onCodeChange={setCouponCode}
                      />
                    </div>
                  )}

                  <Button type="submit" disabled={loading} size="lg" className="w-full bg-[#C70010] hover:bg-[#C5000F]">
                    {loading ? 'Loading...' : 'Continue to Payment Method'}
                  </Button>
                </form>
              ) : step === 'payment-method' ? (
                <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                  <h2 className="text-xl font-bold text-zinc-900 mb-6 dark:text-zinc-100">Select Payment Method</h2>
                  {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
                  <div className="space-y-3">
                    <button
                      onClick={() => handlePaymentMethodSelect('card')}
                      disabled={loading}
                      className="w-full p-4 border-2 border-zinc-200 rounded-lg hover:border-[#C70010] hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                    >
                      <CreditCard className="h-5 w-5 text-[#C70010]" />
                      <div className="text-left">
                        <p className="font-semibold text-zinc-900 dark:text-white">Credit/Debit Card</p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300">Visa, Mastercard</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handlePaymentMethodSelect('esewa')}
                      disabled={loading}
                      className="w-full p-4 border-2 border-zinc-200 rounded-lg hover:border-[#C70010] hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                    >
                      <Wallet className="h-5 w-5 text-green-600" />
                      <div className="text-left">
                        <p className="font-semibold text-zinc-900 dark:text-white">Esewa</p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300">Digital wallet payment</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handlePaymentMethodSelect('khalti')}
                      disabled={loading}
                      className="w-full p-4 border-2 border-zinc-200 rounded-lg hover:border-[#C70010] hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                    >
                      <Wallet className="h-5 w-5 text-purple-600" />
                      <div className="text-left">
                        <p className="font-semibold text-zinc-900 dark:text-white">Khalti</p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300">Digital wallet payment</p>
                      </div>
                    </button>

                    <button
                      onClick={() => handlePaymentMethodSelect('cash')}
                      disabled={loading}
                      className="w-full p-4 border-2 border-zinc-200 rounded-lg hover:border-[#C70010] hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                    >
                      <Truck className="h-5 w-5 text-blue-600" />
                      <div className="text-left">
                        <p className="font-semibold text-zinc-900 dark:text-white">Cash on Pickup</p>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300">Pay when you pick up your order</p>
                      </div>
                    </button>
                  </div>

                  <Button
                    onClick={() => setStep('form')}
                    variant="outline"
                    className="w-full mt-4"
                  >
                    ← Back to Shipping
                  </Button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                  <h2 className="text-xl font-bold text-zinc-900 mb-4 dark:text-zinc-100">Pay with Card</h2>
                  {clientSecret && (
                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#C70010' } } }}>
                      <PaymentForm totalAmount={finalTotal} onSuccess={onPaymentSuccess} />
                    </Elements>
                  )}
                </div>
              )}
            </div>
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm sticky top-24 dark:bg-zinc-900 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 mb-4 dark:text-zinc-100">Order Summary</h3>
                <div className="space-y-3 mb-4">
                  {items.map((item) => (
                    <div key={item.partId} className="flex justify-between text-sm">
                      <span className="text-zinc-600 dark:text-zinc-300">{item.partName} × {item.quantity}</span>
                      <span className="font-semibold">{formatNPR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                {discountAmount !== null && discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600 dark:text-green-400 mb-2">
                    <span>Discount {couponCode ? `(${couponCode})` : ''}</span>
                    <span>-{formatNPR(discountAmount)}</span>
                  </div>
                )}
                <div className="border-t border-zinc-200 pt-4 flex justify-between font-bold text-lg dark:border-zinc-800">
                  <span>Total</span><span className="text-[#C70010]">{formatNPR(finalTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
