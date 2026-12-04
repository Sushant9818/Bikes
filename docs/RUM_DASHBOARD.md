# Real User Monitoring (RUM) Dashboard

**Status:** Infrastructure Ready - Integration Needed  
**Components:** Web Vitals + Analytics + Dashboards

---

## 1. Architecture Overview

```
Browser (Web Vitals API)
    ↓
lib/analytics.ts (Track events)
    ↓
app/api/analytics (Collect data)
    ↓
Analytics Provider (GA4, Datadog, New Relic)
    ↓
Dashboard (Visualization & Alerts)
```

---

## 2. Core Metrics Tracked

### Performance Metrics
- **LCP:** Largest Contentful Paint (goal: <2.5s)
- **FID:** First Input Delay (goal: <100ms)
- **CLS:** Cumulative Layout Shift (goal: <0.1)
- **TTFB:** Time to First Byte (goal: <600ms)
- **INP:** Interaction to Next Paint (goal: <200ms)

### User Metrics
- Page views by URL
- Unique sessions
- User conversions
- Error rates
- Device/browser breakdown

### Business Metrics
- Checkout completion rate
- Cart additions
- Product views
- Search queries
- Payment failures

---

## 3. Analytics Implementation

### Client Integration
```typescript
import { analytics } from '@/lib/analytics'
import { trackWebVitals } from '@/lib/web-vitals'

// Track Web Vitals
trackWebVitals((metrics) => {
  analytics.trackWebVitals(metrics)
})

// Track page view
analytics.trackPageView()

// Track conversion
analytics.trackConversion('checkout', 99.99)

// Track errors
analytics.trackError(error, { endpoint: '/api/data' })
```

### Events Sent
1. **web_vitals** - Performance metrics
2. **page_view** - Navigation
3. **conversion_*** - Business actions
4. **error** - Exception tracking

---

## 4. Google Analytics 4 Integration

### Setup
1. Create GA4 property
2. Add measurement ID to `.env.local`
3. Install `@react-ga/react-ga4`

### Configuration
```bash
npm install @react-ga/react-ga4
```

```typescript
import ReactGA from 'react-ga4'

ReactGA.initialize('G-XXXXXXXXXX')

// Send custom event
ReactGA.event({
  category: 'web_vitals',
  action: 'LCP',
  value: 1200,
})
```

### Dashboards
- **Overview:** Sessions, users, bounce rate
- **Performance:** LCP, FID, CLS by page
- **Conversions:** Funnel analysis, checkout flow
- **Audiences:** Device, browser, location

---

## 5. Datadog Integration

### Setup
```bash
npm install @datadog/rum-core @datadog/rum-react
```

### Configuration
```typescript
import { datadogRum } from '@datadog/rum-core'

datadogRum.init({
  applicationId: 'YOUR_APP_ID',
  clientToken: 'YOUR_CLIENT_TOKEN',
  site: 'datadoghq.com',
  service: 'suzuki-bike',
  env: 'production',
})

datadogRum.startSessionReplayRecording()
```

### Dashboards
- **Performance Monitoring:** Services, traces
- **RUM Events:** User interactions
- **Error Tracking:** Exceptions with replay
- **Synthetic Monitoring:** Uptime checks

---

## 6. Custom Dashboard SQL

### Google Analytics 4 (BigQuery)
```sql
SELECT
  user_pseudo_id,
  event_timestamp,
  event_name,
  (SELECT value.string_value FROM UNNEST(event_params) 
   WHERE key = 'lcp') as lcp,
  (SELECT value.string_value FROM UNNEST(event_params) 
   WHERE key = 'fid') as fid,
  (SELECT value.string_value FROM UNNEST(event_params) 
   WHERE key = 'cls') as cls
FROM `project.dataset.events_*`
WHERE event_name = 'web_vitals'
  AND _TABLE_SUFFIX = FORMAT_DATE('%Y%m%d', CURRENT_DATE())
LIMIT 1000
```

### Key Queries
1. **LCP Distribution:** Median, p75, p95
2. **Core Web Vitals Pass Rate:** % meeting targets
3. **Performance by Device:** Mobile vs desktop
4. **Conversion Funnel:** Steps to purchase
5. **Error Rate:** % of sessions with errors

---

## 7. Alert Configuration

### Performance Degradation
- Alert if LCP increases >20% from baseline
- Alert if error rate >1%
- Alert if conversion rate drops >10%

### Thresholds
| Metric | Good | Warning | Critical |
|--------|------|---------|----------|
| CWV Pass Rate | >90% | 75-90% | <75% |
| Error Rate | <0.5% | 0.5-1% | >1% |
| Conversion Rate | >3% | 2-3% | <2% |
| Bounce Rate | <30% | 30-50% | >50% |

---

## 8. Dashboard Layout

### Main Dashboard
```
┌─────────────────────────────────────┐
│ Core Web Vitals (Last 7 Days)       │
├─────────────────────────────────────┤
│ LCP: 0.82s ✅ │ FID: 48ms ✅ │ CLS: 0.04 ✅ │
├─────────────────────────────────────┤
│ Performance Trend                   │
│ ┌──────────────────────────────────┐│
│ │ [Line chart: LCP, FID over time] ││
│ └──────────────────────────────────┘│
├─────────────────────────────────────┤
│ Top Issues     │ Conversions         │
│ 1. Timeout (45)│ Checkout: 1,234    │
│ 2. 404 (23)    │ Cart Add: 5,678    │
│ 3. Error (8)   │ Product View: 45k  │
└─────────────────────────────────────┘
```

### Performance Dashboard
```
Page Performance Breakdown:
- / (home):           LCP 0.65s, CLS 0.03
- /bikes:            LCP 0.92s, CLS 0.05
- /products/[id]:    LCP 0.82s, CLS 0.04
- /checkout:         LCP 1.2s, CLS 0.08
```

### Conversion Dashboard
```
Funnel Analysis:
- Product View:      100%
- Cart Add:          12%
- Checkout Start:    6%
- Payment:           5%
- Order Complete:    4.8%

Drop-off Analysis:
- View → Cart:       88% drop
- Cart → Checkout:   50% drop
- Checkout → Pay:    5% drop
```

---

## 9. Weekly Review Checklist

### Monday
- [ ] Review Core Web Vitals scores
- [ ] Check error spike alerts
- [ ] Compare to baseline metrics

### Wednesday
- [ ] Analyze conversion funnel
- [ ] Identify performance regressions
- [ ] Review device/browser breakdowns

### Friday
- [ ] Plan optimizations for next week
- [ ] Update stakeholder dashboard
- [ ] Team sync on critical issues

---

## 10. Integration Timeline

### Week 1
- [ ] Set up Google Analytics 4
- [ ] Configure custom events
- [ ] Create basic dashboard

### Week 2
- [ ] Add Datadog RUM
- [ ] Set up alerts
- [ ] Create performance dashboard

### Week 3
- [ ] Analyze baseline metrics
- [ ] Establish performance targets
- [ ] Create conversion dashboard

### Week 4
- [ ] Team training on dashboards
- [ ] Establish review process
- [ ] Deploy monitoring

---

## 11. Data Privacy

### GDPR Compliance
- PII is NOT tracked (no emails, phone)
- Anonymous session IDs only
- 30-day data retention
- Opt-out mechanism available

### Data Collection
```typescript
// ✅ Allowed
- Page URLs
- Performance metrics
- Error messages
- Device type
- Browser version

// ❌ Not Allowed
- Email addresses
- Phone numbers
- Payment info
- Personal data
```

---

## 12. References

- **Google Analytics 4:** https://analytics.google.com
- **Datadog RUM:** https://docs.datadoghq.com/real_user_monitoring/
- **BigQuery:** https://cloud.google.com/bigquery/docs
- **Web Vitals:** https://web.dev/vitals/

---

**Last Updated:** 2026-12-04  
**Author:** Claude Code
