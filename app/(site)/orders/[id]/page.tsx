'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { formatNPR } from '@/lib/currency';
import { AlertCircle, Loader, ChevronLeft, Package } from 'lucide-react';
import PickupStatus from '@/components/order/PickupStatus';
import PickupInfo from '@/components/order/PickupInfo';

interface OrderItem {
  id: number;
  partId: number;
  partName: string;
  price: number;
  quantity: number;
}

interface Order {
  id: number;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
  pickupLocation?: string;
  estimatedPickupTime?: string;
  actualPickupTime?: string;
  pickupCode?: string;
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  PENDING: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-300', label: 'Pending' },
  PAID: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', label: 'Paid' },
  CONFIRMED: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', label: 'Confirmed' },
  READY_FOR_PICKUP: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-300', label: 'Ready for Pickup' },
  PICKED_UP: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', label: 'Picked Up' },
  SHIPPED: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', label: 'Shipped' },
  CANCELLED: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-300', label: 'Cancelled' },
  FAILED: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-700 dark:text-red-300', label: 'Failed' },
  PAYMENT_REVIEW: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-300', label: 'Review' },
};

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isSignedIn, isLoaded } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const orderId = params?.id as string;

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=/orders/${orderId}`);
      return;
    }

    fetchOrder();
  }, [isSignedIn, isLoaded, orderId, router]);

  const fetchOrder = async () => {
    if (!orderId) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Order not found');
        } else if (response.status === 403) {
          throw new Error('You do not have access to this order');
        }
        throw new Error('Failed to fetch order');
      }
      const data = await response.json();
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
        <Loader className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-96">
            <Loader className="h-12 w-12 text-blue-600 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Orders
          </Link>
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-white dark:bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-6 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Orders
          </Link>
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-zinc-400 mb-4" />
            <p className="text-zinc-600 dark:text-zinc-300">Order not found</p>
          </div>
        </div>
      </div>
    );
  }

  const statusInfo = statusColors[order.status] || statusColors.PENDING;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Header with back button */}
        <div className="mb-8">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white mb-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Orders
          </Link>

          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
                Order #{order.id}
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2">
                {new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div
              className={`px-4 py-2 rounded-full text-sm font-medium ${statusInfo.bg} ${statusInfo.text}`}
            >
              {statusInfo.label}
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="space-y-6 mb-8">
          {/* Pickup Timeline */}
          <PickupStatus
            status={order.status}
            createdAt={order.createdAt}
            estimatedPickupTime={order.estimatedPickupTime}
            actualPickupTime={order.actualPickupTime}
          />

          {/* Pickup Information */}
          {(order.pickupCode || order.pickupLocation || order.estimatedPickupTime) && (
            <PickupInfo
              pickupCode={order.pickupCode || null}
              pickupLocation={order.pickupLocation || null}
              estimatedPickupTime={order.estimatedPickupTime || null}
            />
          )}

          {/* Order Details */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
              Order Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Customer Name
                </h3>
                <p className="text-zinc-900 dark:text-white">{order.customerName}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Phone Number
                </h3>
                <p className="text-zinc-900 dark:text-white">{order.phone}</p>
              </div>
              {order.email && (
                <div>
                  <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Email
                  </h3>
                  <p className="text-zinc-900 dark:text-white break-all">{order.email}</p>
                </div>
              )}
              <div>
                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Delivery Address
                </h3>
                <p className="text-zinc-900 dark:text-white">{order.address}</p>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
                Items
              </h3>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center py-3 px-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-zinc-900 dark:text-white font-medium">
                        {item.partName}
                      </p>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300">
                        Quantity: {item.quantity} × {formatNPR(item.price)}
                      </p>
                    </div>
                    <p className="text-zinc-900 dark:text-white font-semibold text-right">
                      {formatNPR(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-zinc-900 dark:text-white">
                Total Amount
              </span>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatNPR(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
