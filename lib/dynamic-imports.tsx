import dynamic from 'next/dynamic'
import React from 'react'

const LoadingSpinner = () => (
  <div className="animate-pulse h-screen bg-zinc-100 dark:bg-zinc-900" />
)

export const DynamicAdmin = {
  Dashboard: dynamic(() => import('@/app/admin/(dashboard)/page'), {
    loading: LoadingSpinner,
    ssr: true,
  }),
}

export function useDynamicImport(
  importFn: () => Promise<{ default: React.ComponentType<any> }>,
  options?: { ssr?: boolean; loading?: () => React.ReactNode }
) {
  return dynamic(() => importFn(), {
    ssr: options?.ssr ?? true,
    loading: options?.loading,
  })
}
