# Monitoring Infrastructure Setup Guide

Complete guide to set up Sentry, GA4, and Datadog monitoring for Suzuki Bike platform.

## Table of Contents

1. [Sentry Setup](#sentry-setup)
2. [GA4 Setup](#ga4-setup)
3. [Datadog Setup](#datadog-setup)
4. [Environment Variables](#environment-variables)
5. [Integration Verification](#integration-verification)
6. [Dashboard Configuration](#dashboard-configuration)

---

## Sentry Setup

Sentry captures errors, performance issues, and provides session replay.

### 1. Create Sentry Account

- Visit [sentry.io](https://sentry.io)
- Sign up / log in
- Create organization (e.g., "Suzuki Bike")
- Create project: Select "Next.js"

### 2. Get Sentry DSN

From Sentry dashboard:
1. Go to Settings → Projects → suzuki-bike
2. Click "Client Keys (DSN)"
3. Copy the DSN value

Example format: `https://abc123def456@ghi789.ingest.sentry.io/1234567`

### 3. Configure Environment Variables

Add to `.env.local`:
```bash
SENTRY_DSN=https://abc123def456@ghi789.ingest.sentry.io/1234567
NEXT_PUBLIC_SENTRY_DSN=https://abc123def456@ghi789.ingest.sentry.io/1234567
```

### 4. Sentry Features Enabled

- ✅ Error tracking (server & client)
- ✅ Performance monitoring
- ✅ Release tracking
- ✅ User feedback (optional)
- ✅ Uptime monitoring

### 5. Verification

Trigger a test error:
```typescript
// In browser console
Sentry.captureException(new Error('Test error'))
```

Check Sentry dashboard — error should appear within 1 minute.

---

## GA4 Setup

GA4 provides user behavior analytics, conversion tracking, and funnel analysis.

### 1. Create GA4 Property

- Visit [analytics.google.com](https://analytics.google.com)
- Create new account: "Suzuki Bike Analytics"
- Create property: "Suzuki Bike Web"
- Select "Web" as platform
- Set website URL: `https://suzuki-bike.com`

### 2. Get Measurement ID

From GA4:
1. Go to Admin → Data Streams
2. Click your web stream
3. Copy Measurement ID (format: G-XXXXXXXXXX)

### 3. Configure Environment Variables

Add to `.env.local`:
```bash
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 4. GA4 Events Configured

Events automatically tracked:

| Event | Trigger |
|-------|---------|
| `page_view` | Page load |
| `add_to_cart` | Product added to cart |
| `view_item` | Product/part viewed |
| `purchase` | Order completed |
| `search` | Search performed |

### 5. Custom Events

Track custom events in code:

```typescript
import { trackEvent } from '@/lib/ga4-config'

trackEvent('filter_applied', {
  filter_type: 'brand',
  filter_value: 'Suzuki',
})
```

### 6. Verification

1. Add GA4 Measurement ID to env
2. Open app in browser
3. Go to GA4 → Real-time
4. Load a page — should see activity within 5 seconds

---

## Datadog Setup

Datadog provides infrastructure monitoring, APM, and advanced analytics.

### 1. Create Datadog Account

- Visit [datadog.com](https://www.datadog.com)
- Sign up for account
- Select region (US or EU)
- Create organization

### 2. Create RUM Application

From Datadog:
1. Go to UX Monitoring → Real User Monitoring
2. Click "Create New Application"
3. Select "Browser" platform
4. Name: "Suzuki Bike Web"
5. Create application

### 3. Get Credentials

From RUM application settings:
- Copy **Application ID** (looks like: abc123def456)
- Copy **Client Token** (looks like: pub1234567890)

### 4. Datadog Site

Default site is `datadoghq.com` (US). If EU: `datadoghq.eu`

### 5. Configure Environment Variables

Add to `.env.local`:
```bash
NEXT_PUBLIC_DATADOG_APPLICATION_ID=abc123def456
NEXT_PUBLIC_DATADOG_CLIENT_TOKEN=pub1234567890
NEXT_PUBLIC_DATADOG_SITE=datadoghq.com
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 6. Datadog Features

- Session replay
- Error tracking
- Performance monitoring
- User behavior analytics
- Real-time dashboards

### 7. Verification

1. Start dev server
2. Open app in browser
3. Go to Datadog → UX Monitoring → Sessions
4. Should see session within 1-2 minutes

---

## Environment Variables

### Complete .env.local Template

```bash
# Sentry
SENTRY_DSN=https://[your-sentry-dsn]
NEXT_PUBLIC_SENTRY_DSN=https://[your-sentry-dsn]

# GA4
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX

# Datadog
NEXT_PUBLIC_DATADOG_APPLICATION_ID=[your-app-id]
NEXT_PUBLIC_DATADOG_CLIENT_TOKEN=[your-client-token]
NEXT_PUBLIC_DATADOG_SITE=datadoghq.com
NEXT_PUBLIC_APP_VERSION=1.0.0

# Other existing vars...
DATABASE_URL=[...]
CLERK_SECRET_KEY=[...]
```

### Production Environment

For production, add to Vercel/deployment:
1. Go to Settings → Environment Variables
2. Add all NEXT_PUBLIC_* variables
3. Add SENTRY_DSN (server-side only)
4. Deploy

---

## Integration Verification

### Checklist

- [ ] Sentry DSN configured
- [ ] GA4 Measurement ID configured
- [ ] Datadog credentials configured
- [ ] MonitoringInitializer in layout.tsx
- [ ] Components import monitoring utilities
- [ ] Dev server starts without errors
- [ ] Page loads in browser
- [ ] Sentry dashboard shows session
- [ ] GA4 shows real-time activity
- [ ] Datadog shows session

### Testing Each Service

**Sentry:**
```typescript
import Sentry from '@sentry/nextjs'
Sentry.captureException(new Error('Test error'))
```

**GA4:**
```typescript
import { trackEvent } from '@/lib/ga4-config'
trackEvent('test_event', { test: true })
```

**Datadog:**
```typescript
import { trackDatadogEvent } from '@/lib/datadog-config'
trackDatadogEvent('test_event', { test: true })
```

---

## Dashboard Configuration

### Sentry Dashboard Setup

1. Create Dashboard widget:
   - Error rate (24h)
   - Top errors (10)
   - Performance p95 (LCP, FID)
   - Release health

2. Set alerts:
   - Error spike (2x in 1h) → Slack
   - P95 latency > 2s → Email
   - New issue → Slack

### GA4 Dashboard Setup

1. Create custom report:
   - Users (daily)
   - Conversions (funnel)
   - Add to cart events
   - Purchase events

2. Set goals:
   - Purchase (goal)
   - Sign up (goal)
   - Add to cart (goal)

### Datadog Dashboard Setup

1. Create dashboard: "Suzuki Bike - Overview"
   - Session count (24h)
   - Error rate
   - Page load time (p95)
   - API latency

2. Create monitor:
   - Alert if error rate > 5%
   - Alert if p95 > 3s
   - Alert if availability < 99%

---

## Usage in Components

### Track Custom Events

```typescript
import { trackEvent } from '@/lib/ga4-config'
import { trackDatadogEvent } from '@/lib/datadog-config'

export function ProductCard({ product }) {
  const handleAddToCart = () => {
    trackEvent('add_to_cart', {
      item_id: product.id,
      item_name: product.name,
      price: product.price,
    })
    trackDatadogEvent('product_added_to_cart', {
      product_id: product.id,
    })
  }

  return <button onClick={handleAddToCart}>Add to Cart</button>
}
```

### Capture Errors

```typescript
import { captureException } from '@/lib/sentry-client'
import { captureDatadogError } from '@/lib/datadog-config'

try {
  await fetchData()
} catch (error) {
  captureException(error as Error, { context: 'fetch_data' })
  captureDatadogError(error as Error, { context: 'fetch_data' })
}
```

---

## Troubleshooting

### Sentry not receiving errors

- Verify DSN is correct
- Check NEXT_PUBLIC_SENTRY_DSN is set
- Ensure NODE_ENV != 'development' or enabled explicitly
- Look for browser console errors

### GA4 not showing events

- Verify Measurement ID format (G-XXXXXXXXXX)
- Wait 1-2 minutes for data to appear
- Check GA4 Real-time report
- Verify gtag script loaded (check Network tab)

### Datadog not receiving data

- Verify Application ID and Client Token
- Confirm Datadog site (datadoghq.com or .eu)
- Check NEXT_PUBLIC_DATADOG_* env vars
- Look for errors in browser console

### Performance overhead

- GA4: ~25KB gzipped, ~100ms init
- Datadog RUM: ~100KB gzipped, ~200ms init
- Sentry: Already included, negligible overhead
- Total: ~125KB added, typical 300ms init time

---

## Production Considerations

1. **Rate Limiting**: Configure sample rates in production
   - Sentry: tracesSampleRate: 0.1 (10%)
   - Datadog: sessionSampleRate: 0.1 (10%)
   - GA4: Automatic sampling after 10M+ events/day

2. **Data Privacy**: Configure data scrubbing
   - Sentry: Mask PII, exclude headers
   - Datadog: Set `defaultPrivacyLevel: 'mask-user-input'`
   - GA4: Set data retention to 2 months

3. **Cost Optimization**:
   - Sentry: ~$29/month (pro), $99/month (team)
   - GA4: Free
   - Datadog: ~$15/host + RUM pricing

4. **Compliance**:
   - Review data processing agreement (DPA)
   - Ensure GDPR compliance
   - Configure cookie consent before GA4

---

## References

- [Sentry Next.js Docs](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [GA4 Events](https://support.google.com/analytics/answer/9267744)
- [Datadog RUM Docs](https://docs.datadoghq.com/real_user_monitoring/browser/)
