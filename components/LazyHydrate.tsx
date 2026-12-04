'use client'

import React, { ReactNode, useEffect, useState } from 'react'

interface LazyHydrateProps {
  children: ReactNode
  fallback?: ReactNode
  delay?: number
  onIntersect?: boolean
}

export function LazyHydrate({
  children,
  fallback = null,
  delay = 0,
  onIntersect = false,
}: LazyHydrateProps) {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    if (onIntersect) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsHydrated(true)
            observer.unobserve(entry.target)
          }
        },
        { rootMargin: '100px' }
      )

      const element = document.currentScript?.parentElement
      if (element) {
        observer.observe(element)
      }

      return () => observer.disconnect()
    }

    if (delay > 0) {
      const timer = setTimeout(() => setIsHydrated(true), delay)
      return () => clearTimeout(timer)
    }

    setIsHydrated(true)
  }, [delay, onIntersect])

  return <>{isHydrated ? children : fallback}</>
}

interface LazyHydrateWithFallbackProps extends LazyHydrateProps {
  skeletonHeight?: string
}

export function LazyHydrateWithSkeleton({
  children,
  skeletonHeight = '400px',
  delay = 2000,
  onIntersect = true,
}: LazyHydrateWithFallbackProps) {
  return (
    <LazyHydrate
      delay={delay}
      onIntersect={onIntersect}
      fallback={
        <div
          className="bg-gradient-to-r from-zinc-200 to-zinc-100 dark:from-zinc-800 dark:to-zinc-700 animate-pulse rounded-lg"
          style={{ height: skeletonHeight }}
        />
      }
    >
      {children}
    </LazyHydrate>
  )
}
