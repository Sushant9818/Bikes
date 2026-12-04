declare global {
  interface Window {
    gtag: (command: string, action: string, config?: Record<string, any>) => void
  }
}

export const GA4_CONFIG = {
  MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || '',
  DEBUG_MODE: process.env.NODE_ENV === 'development',
}

export function initGA4() {
  if (!GA4_CONFIG.MEASUREMENT_ID) {
    console.warn('GA4 Measurement ID not configured')
    return
  }

  if (typeof window === 'undefined') return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_CONFIG.MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.gtag = window.gtag || function () {
    if (!window.gtag) return
    // @ts-ignore
    gtag.q = gtag.q || []
    // @ts-ignore
    gtag.q.push(arguments)
  }

  // @ts-ignore
  window.gtag('js', new Date())
  window.gtag('config', GA4_CONFIG.MEASUREMENT_ID, {
    send_page_view: true,
    allow_google_signals: true,
    allow_ad_personalization_signals: true,
    debug_mode: GA4_CONFIG.DEBUG_MODE,
  })
}

export function trackEvent(eventName: string, eventData?: Record<string, any>) {
  if (!window.gtag) return
  window.gtag('event', eventName, eventData)
}

export function trackPageView(pagePath: string, pageTitle?: string) {
  if (!window.gtag) return
  window.gtag('config', GA4_CONFIG.MEASUREMENT_ID, {
    page_path: pagePath,
    page_title: pageTitle,
  })
}

export function trackConversion(conversionValue: number, currency: string = 'NPR') {
  if (!window.gtag) return
  window.gtag('event', 'purchase', {
    value: conversionValue,
    currency: currency,
  })
}

export function trackAddToCart(itemId: string, itemName: string, price: number, quantity: number) {
  if (!window.gtag) return
  window.gtag('event', 'add_to_cart', {
    items: [
      {
        item_id: itemId,
        item_name: itemName,
        price: price,
        quantity: quantity,
      },
    ],
  })
}

export function trackViewItem(itemId: string, itemName: string, itemCategory: string, price: number) {
  if (!window.gtag) return
  window.gtag('event', 'view_item', {
    items: [
      {
        item_id: itemId,
        item_name: itemName,
        item_category: itemCategory,
        price: price,
      },
    ],
  })
}

export function setUserProperties(userId: string, userProperties?: Record<string, any>) {
  if (!window.gtag) return
  window.gtag('config', GA4_CONFIG.MEASUREMENT_ID, {
    user_id: userId,
    user_properties: userProperties,
  })
}
