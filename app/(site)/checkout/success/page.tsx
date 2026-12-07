'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { CheckCircle, Clock, AlertCircle, ArrowRight, Loader } from 'lucide-react'

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const status = searchParams.get('redirect_status')
  const paymentMethod = searchParams.get('method')
  const isCashOnPickup = paymentMethod === 'cash'

  if (status === 'succeeded') {
    return (
      <div className="bg-gradient-to-b from-green-50 to-white dark:from-green-900/20 dark:to-zinc-950">
        <div className="py-20 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-8">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            {isCashOnPickup ? (
              <>
                <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">Order Complete - Pay Cash on Pickup!</h1>
                <p className="text-lg text-zinc-600 mb-8 dark:text-zinc-400">Your order has been confirmed. Please pay cash when you pick up your order.</p>
              </>
            ) : (
              <>
                <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">Payment Successful!</h1>
                <p className="text-lg text-zinc-600 mb-8 dark:text-zinc-400">Your order has been placed successfully. We're processing it now.</p>
              </>
            )}

            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8 mb-8">
              <div className="space-y-4">
                {isCashOnPickup ? (
                  <>
                    <div className="flex items-center gap-3 text-left">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Order confirmed - Ready for pickup</span>
                    </div>
                    <div className="flex items-center gap-3 text-left">
                      <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Pay cash amount in full at pickup</span>
                    </div>
                    <div className="flex items-center gap-3 text-left">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Confirmation email with pickup details sent</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3 text-left">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Order confirmed and payment received</span>
                    </div>
                    <div className="flex items-center gap-3 text-left">
                      <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Email confirmation will be sent within minutes</span>
                    </div>
                    <div className="flex items-center gap-3 text-left">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="text-zinc-700 dark:text-zinc-300">Track your order in My Orders</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-[#C70010] hover:bg-[#C5000F] rounded-lg">
                <Link href="/my-orders" className="inline-flex items-center gap-2">
                  View My Orders
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-lg">
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'processing') {
    return (
      <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-zinc-950">
        <div className="py-20 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-8">
              <Loader className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
            </div>
            <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">Processing Payment</h1>
            <p className="text-lg text-zinc-600 mb-8 dark:text-zinc-400">Your payment is being processed. Please don't close this page.</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">This usually takes a few moments...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-b from-red-50 to-white dark:from-red-900/20 dark:to-zinc-950">
      <div className="py-20 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 mb-8">
            <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">Payment Failed</h1>
          <p className="text-lg text-zinc-600 mb-8 dark:text-zinc-400">Something went wrong during the payment process. Please try again.</p>
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 mb-8 text-left">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              If you continue to experience issues, please contact our support team for assistance.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-[#C70010] hover:bg-[#C5000F] rounded-lg">
              <Link href="/checkout" className="inline-flex items-center gap-2">
                Try Again
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-lg">
              <Link href="/contact">Contact Support</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <>
      <Suspense
        fallback={
          <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
            <div className="py-20 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
              <div className="max-w-2xl mx-auto text-center">
                <Loader className="w-12 h-12 text-[#C70010] animate-spin mx-auto mb-4" />
                <p className="text-zinc-600 dark:text-zinc-400">Loading your checkout status...</p>
              </div>
            </div>
          </div>
        }
      >
        <CheckoutSuccessContent />
      </Suspense>
      <Footer />
    </>
  )
}
