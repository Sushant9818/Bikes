export interface BlurDataURL {
  dataURL: string
  width: number
  height: number
}

export const PLACEHOLDER_COLORS = {
  bike: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f3f4f6" width="400" height="300"/%3E%3Crect fill="%23e5e7eb" x="100" y="75" width="200" height="150" rx="8"/%3E%3Crect fill="%23d1d5db" x="150" y="100" width="100" height="20" rx="4"/%3E%3C/svg%3E',
  product: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400"%3E%3Crect fill="%23f3f4f6" width="500" height="400"/%3E%3Crect fill="%23e5e7eb" x="50" y="50" width="400" height="300" rx="8"/%3E%3C/svg%3E',
  part: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"%3E%3Crect fill="%23f9fafb" width="300" height="300"/%3E%3Ccircle fill="%23f3f4f6" cx="150" cy="150" r="80"/%3E%3C/svg%3E',
  generic: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"%3E%3Crect fill="%23f3f4f6" width="400" height="400"/%3E%3Crect fill="%23e5e7eb" x="80" y="80" width="240" height="240" rx="8"/%3E%3C/svg%3E',
}

export function getPlaceholder(type: 'bike' | 'product' | 'part' | 'generic' = 'generic'): string {
  return PLACEHOLDER_COLORS[type]
}

export function generateShimmerBlur(width: number = 400, height: number = 300): string {
  const gradient = 'linear-gradient(to right, #f3f4f6 0%, #e5e7eb 50%, #f3f4f6 100%)'
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
      <defs>
        <style>
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .shimmer { animation: shimmer 2s infinite; }
        </style>
      </defs>
      <rect fill="#f3f4f6" width="${width}" height="${height}"/>
      <rect class="shimmer" fill="#e5e7eb" width="${width}" height="${height}"/>
    </svg>
  `
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

export const IMAGE_BLUR_HASH = {
  bikes: getPlaceholder('bike'),
  products: getPlaceholder('product'),
  parts: getPlaceholder('part'),
  default: getPlaceholder('generic'),
}

export function getLCP_Image_Priority(index: number, totalCount: number): boolean {
  // First 2 images are LCP candidates
  return index < 2
}

export function getImagePriority(position: 'hero' | 'featured' | 'grid' | 'list'): boolean {
  return position === 'hero' || position === 'featured'
}
