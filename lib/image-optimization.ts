import Image from 'next/image'

export interface OptimizedImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  priority?: boolean
  fill?: boolean
  className?: string
  objectFit?: 'contain' | 'cover' | 'fill' | 'scale-down'
  objectPosition?: string
  sizes?: string
  quality?: number
}

export const AVIF_SUPPORT = {
  primary: 'image/avif',
  fallback1: 'image/webp',
  fallback2: 'image/jpeg',
}

export const IMAGE_SIZES = {
  thumbnail: 128,
  small: 256,
  medium: 512,
  large: 1024,
  xlarge: 1920,
}

export const RESPONSIVE_SIZES = {
  full: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  half: '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw',
  third: '(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 33vw',
  container: '(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 1200px',
}

export function getImageSrcSet(src: string): string {
  if (!src.includes('_next/image')) {
    return src
  }
  return src
}

export function getResponsiveSizes(variant: keyof typeof RESPONSIVE_SIZES = 'full'): string {
  return RESPONSIVE_SIZES[variant]
}

export function getOptimizedImageUrl(src: string, width: number, format: 'avif' | 'webp' | 'jpeg' = 'avif'): string {
  if (src.startsWith('http')) {
    return src
  }
  const params = new URLSearchParams({
    url: src,
    w: width.toString(),
    q: '75',
  })
  return `/_next/image?${params.toString()}`
}

export function getImageLoader(src: string, width: number, quality?: number): string {
  const params = new URLSearchParams({
    url: src,
    w: width.toString(),
    q: (quality || 75).toString(),
  })
  return `/_next/image?${params.toString()}`
}
