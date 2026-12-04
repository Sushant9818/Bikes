const CACHE_VERSION = 'v1'
const CACHE_NAME = `suzuki-images-${CACHE_VERSION}`
const MAX_CACHE_SIZE = 50 * 1024 * 1024 // 50MB
const MAX_AGE_DAYS = 7

const PRECACHE_URLS = [
  '/_next/image?url=%2Fassets%2Fimages%2Fhero.jpg',
]

const IMAGE_PATTERNS = [
  /\/_next\/image/,
  /\/assets\/images\//,
  /https:\/\/m\.media-amazon\.com\/images\//,
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        PRECACHE_URLS.map((url) => cache.add(url).catch(() => {}))
      )
    })
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('suzuki-images-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    })
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (request.method !== 'GET' || !isImageRequest(url)) {
    return
  }

  event.respondWith(cacheImageRequest(request))
})

function isImageRequest(url) {
  return IMAGE_PATTERNS.some((pattern) => pattern.test(url.href))
}

async function cacheImageRequest(request) {
  const cache = await caches.open(CACHE_NAME)
  const cached = await cache.match(request)

  if (cached) {
    const age = getResponseAge(cached)
    if (age < MAX_AGE_DAYS * 24 * 60 * 60 * 1000) {
      return cached
    }
  }

  try {
    const response = await fetch(request)
    if (response && response.status === 200) {
      await trimCacheSize()
      const responseToCache = response.clone()
      cache.put(request, responseToCache)
    }
    return response
  } catch (err) {
    return cached || new Response('Image unavailable', { status: 404 })
  }
}

function getResponseAge(response) {
  const dateHeader = response.headers.get('date')
  if (!dateHeader) return 0
  return Date.now() - new Date(dateHeader).getTime()
}

async function trimCacheSize() {
  const cache = await caches.open(CACHE_NAME)
  const keys = await cache.keys()
  
  let totalSize = 0
  const entries = []

  for (const request of keys) {
    const response = await cache.match(request)
    if (response) {
      const size = parseInt(response.headers.get('content-length') || '0', 10)
      entries.push({ request, size, date: response.headers.get('date') })
      totalSize += size
    }
  }

  if (totalSize > MAX_CACHE_SIZE) {
    entries.sort((a, b) => new Date(b.date) - new Date(a.date))
    
    for (const entry of entries) {
      if (totalSize <= MAX_CACHE_SIZE * 0.8) break
      cache.delete(entry.request)
      totalSize -= entry.size
    }
  }
}
