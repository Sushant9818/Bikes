'use client'

import { useState, useEffect } from 'react'
import Footer from '@/components/Footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatNPR } from '@/lib/currency'
import { ShoppingBag, Calendar, Check, Clock, XCircle, Package } from 'lucide-react'
import type { Order, OrderItem } from '@prisma/client'

type OrderWithItems = Order & { items: OrderItem[] }

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null)

  useEffect(() => {
    fetch('/api/orders/my')
      .then((res) => (res.ok ? res.json() : []))
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'PAID':
        return { icon: Check, color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', label: 'Paid' }
      case 'PENDING':
        return { icon: Clock, color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', label: 'Pending' }
      case 'CANCELLED':
        return { icon: XCircle, color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', label: 'Cancelled' }
      default:
        return { icon: Package, color: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400', label: status }
    }
  }

  if (loading) {
    return (
      <>
        <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
          <div className="py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <Skeleton className="h-10 w-48 mb-4" />
              <Skeleton className="h-6 w-96 mb-12" />
              <Skeleton className="h-24 w-full rounded-xl mb-4" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <div className="bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="py-16 px-4 sm:px-6 lg:px-8 min-h-[60vh]">
          <div className="max-w-4xl mx-auto">
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-zinc-900 mb-3 dark:text-zinc-100">My Orders</h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">Track and manage your Suzuki purchases</p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center dark:bg-zinc-900 dark:border-zinc-800">
                <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto mb-4 dark:text-zinc-600" />
                <p className="text-zinc-600 text-lg font-medium dark:text-zinc-300">No orders yet</p>
                <p className="text-zinc-500 text-sm mt-2 dark:text-zinc-400">Start shopping to place your first order</p>
                <Button asChild className="mt-6 bg-[#C70010] hover:bg-[#C5000F]">
                  <a href="/bikes">Start Shopping</a>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusInfo = getStatusInfo(order.status)
                  const StatusIcon = statusInfo.icon
                  const orderDate = new Date(order.createdAt)

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${statusInfo.color}`}>
                                <StatusIcon className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">Order #{order.id}</p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-1">
                                  <Calendar className="w-3 h-3" />
                                  {orderDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                              </div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-4">
                              <div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Total</p>
                                <p className="text-lg font-bold text-[#C70010]">{formatNPR(order.totalAmount)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Items</p>
                                <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{order.items.length}</p>
                              </div>
                              <div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Status</p>
                                <p className={`text-lg font-bold ${statusInfo.color.split(' ')[1]}`}>{statusInfo.label}</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Order #{selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-zinc-50 rounded-lg dark:bg-zinc-800">
                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-[#C70010]">{formatNPR(selectedOrder.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-1">Status</p>
                  <div>
                    <Badge className={getStatusInfo(selectedOrder.status).color}>{getStatusInfo(selectedOrder.status).label}</Badge>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-3">Items ({selectedOrder.items.length})</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.partName}</p>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100">{formatNPR(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <p className="text-xs text-zinc-600 dark:text-zinc-400 uppercase font-semibold mb-2">Order Date</p>
                <p className="text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(selectedOrder.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </>
  )
}
