'use client';

import { Check, Clock, Calendar } from 'lucide-react';

interface PickupStatusProps {
  status: string;
  createdAt?: string;
  estimatedPickupTime?: string;
  actualPickupTime?: string;
}

const STEPS = [
  { key: 'PENDING', label: 'Order Placed', description: 'Your order has been received' },
  { key: 'CONFIRMED', label: 'Confirmed', description: 'Payment received and confirmed' },
  { key: 'READY_FOR_PICKUP', label: 'Ready', description: 'Ready for pickup' },
  { key: 'PICKED_UP', label: 'Picked Up', description: 'Order collected' },
];

const STATUS_TO_STEP: Record<string, number> = {
  PENDING: 0,
  PAID: 1,
  CONFIRMED: 1,
  READY_FOR_PICKUP: 2,
  PICKED_UP: 3,
  SHIPPED: 3,
  CANCELLED: -1,
  PAYMENT_REVIEW: 0,
  FAILED: -1,
};

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PickupStatus({
  status,
  createdAt,
  estimatedPickupTime,
  actualPickupTime,
}: PickupStatusProps) {
  const currentStep = STATUS_TO_STEP[status] ?? 0;
  const isCancelled = status === 'CANCELLED' || status === 'FAILED';

  const stepTimestamps: Record<number, string | undefined> = {
    0: createdAt,
    1: createdAt,
    2: estimatedPickupTime,
    3: actualPickupTime,
  };

  if (isCancelled) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">Order Status</h2>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-3">
              <span className="text-red-600 dark:text-red-400 text-lg font-bold">×</span>
            </div>
            <p className="text-lg font-semibold text-red-600 dark:text-red-400">
              {status === 'CANCELLED' ? 'Order Cancelled' : 'Order Failed'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">Order Timeline</h2>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 top-10 bottom-0 w-1 bg-zinc-200 dark:bg-zinc-700"></div>

        {/* Steps */}
        <div className="space-y-6">
          {STEPS.map((step, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const timestamp = stepTimestamps[index];

            return (
              <div key={step.key} className="relative pl-20">
                {/* Step circle */}
                <div
                  className={`absolute left-0 top-1 w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                    isCompleted || isCurrent
                      ? 'bg-blue-600 dark:bg-blue-700'
                      : 'bg-zinc-200 dark:bg-zinc-700'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-6 w-6 text-white" />
                  ) : isCurrent ? (
                    <Clock className="h-6 w-6 text-white animate-pulse" />
                  ) : (
                    <div className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500"></div>
                  )}
                </div>

                {/* Step content */}
                <div>
                  <h3
                    className={`font-semibold ${
                      isCompleted || isCurrent
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-zinc-500 dark:text-zinc-300'
                    }`}
                  >
                    {step.label}
                  </h3>
                  <p
                    className={`text-sm ${
                      isCompleted || isCurrent
                        ? 'text-zinc-600 dark:text-zinc-300'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {step.description}
                  </p>
                  {timestamp && (
                    <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(timestamp)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
