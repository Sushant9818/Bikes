export const SW_CONFIG = {
  CACHE_VERSION: 'v1',
  CACHE_NAME: 'suzuki-images-v1',
  MAX_CACHE_SIZE: 50 * 1024 * 1024, // 50MB
  MAX_AGE_DAYS: 7,
  PRECACHE_URLS: [
    '/_next/image?url=%2Fassets%2Fimages%2Fhero.jpg',
  ],
  IMAGE_PATTERNS: [
    /\/_next\/image/,
    /\/assets\/images\//,
    /https:\/\/m\.media-amazon\.com\/images\//,
  ],
}

export function registerServiceWorker() {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      })
      console.log('Service Worker registered:', registration)
    } catch (err) {
      console.error('Service Worker registration failed:', err)
    }
  })
}

export function unregisterServiceWorker() {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator)) return

  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister())
  })
}

export async function clearImageCache() {
  if (!('caches' in window)) return
  
  const cacheNames = await caches.keys()
  const imageCaches = cacheNames.filter((name) => name.startsWith('suzuki-images-'))
  
  await Promise.all(imageCaches.map((name) => caches.delete(name)))
  console.log('Image cache cleared')
}

export async function getCacheStats() {
  if (!('caches' in window)) return null

  const cache = await caches.open(SW_CONFIG.CACHE_NAME)
  const keys = await cache.keys()
  
  let totalSize = 0
  for (const request of keys) {
    const response = await cache.match(request)
    if (response) {
      totalSize += parseInt(response.headers.get('content-length') || '0', 10)
    }
  }

  return {
    itemCount: keys.length,
    totalSize: totalSize,
    maxSize: SW_CONFIG.MAX_CACHE_SIZE,
    percentUsed: ((totalSize / SW_CONFIG.MAX_CACHE_SIZE) * 100).toFixed(1),
  }
}
