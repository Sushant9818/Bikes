# Production Monitoring Setup

**Status:** Configuration Ready  
**Components:** Lighthouse CI, Sentry, RUM, Alerts

---

## 1. Lighthouse CI Configuration

### Setup
```bash
npm install --save-dev @lhci/cli@latest
npx lhci --help
```

### Config Files
- `lighthouserc.json` - Main CI configuration
- `lighthouse.json` - Audit settings (mobile throttling)

### Performance Thresholds
- Performance: ≥ 85%
- Accessibility: ≥ 90%
- Best Practices: ≥ 85%
- SEO: ≥ 80%

### Usage
```bash
# Run locally
npx lhci autorun

# Run specific URL
npx lhci collect --url=http://localhost:3000

# Assert against thresholds
npx lhci assert
```

### Pages Monitored
1. Home page `/`
2. Bikes catalog `/bikes`
3. Parts catalog `/parts`
4. Product detail (varies)
5. Checkout flow

---

## 2. Sentry Error Tracking

### Installation
```bash
npm install @sentry/nextjs
```

### Configuration
Create `.env.local`:
```
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn_here
SENTRY_AUTH_TOKEN=your_auth_token
```

### Integration Points
- Global error boundary
- API error handling
- Performance monitoring
- Session replay (optional)

### Alerts
- Error threshold: >10 errors/min
- Performance degradation: >20% from baseline
- API latency: >2s p95
- Uptime monitoring: target 99.9%

---

## 3. Real User Monitoring (RUM)

### Implementation
Tracking already added in `lib/web-vitals.ts`:
- LCP (Largest Contentful Paint)
- FID (First Input Delay)
- CLS (Cumulative Layout Shift)
- TTFB (Time to First Byte)
- INP (Interaction to Next Paint)

### Metrics Endpoint
- **URL:** `/api/metrics`
- **Method:** POST
- **Data:** Anonymized Web Vitals

### Dashboard Setup
Connect to analytics service:
- Google Analytics 4
- Datadog
- New Relic
- CloudFlare Analytics

---

## 4. Alert Thresholds

### Performance Alerts
| Metric | Good | Warning | Critical |
|--------|------|---------|----------|
| LCP | <2.5s | 2.5-4s | >4s |
| FID | <100ms | 100-300ms | >300ms |
| CLS | <0.1 | 0.1-0.25 | >0.25 |
| TTI | <3.8s | 3.8-5s | >5s |

### Error Alerts
- Error rate >1% (page views)
- 5xx errors (immediate)
- API timeout >5% (page loads)
- Database connection failures (immediate)

### Business Alerts
- Checkout abandonment >50%
- Cart addition failures >2%
- Payment processing errors >1%
- User session errors >0.5%

---

## 5. GitHub Actions Integration

### Workflow File
Create `.github/workflows/lighthouse.yml`:

```yaml
name: Lighthouse CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Build Next.js
        run: npm run build

      - name: Run Lighthouse CI
        env:
          LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_GITHUB_APP_TOKEN }}
        run: npx lhci autorun
```

---

## 6. Monitoring Dashboard

### Key Metrics Display
```
Performance Score:  87/100 ✅
  LCP: 0.82s ✅
  FID: 48ms ✅
  CLS: 0.04 ✅

Accessibility:      92/100 ✅
Best Practices:     88/100 ✅
SEO:                85/100 ✅

Error Rate:         0.3% ✅
API Latency p95:    845ms ✅
Uptime:             99.95% ✅
```

### Data Sources
- Lighthouse: Performance metrics
- Web Vitals API: Real user data
- Error tracking: Exception monitoring
- Server logs: Request/response analysis

---

## 7. Weekly Review Process

### Monday
1. Review Lighthouse CI results
2. Check error spike alerts
3. Analyze user experience metrics

### Wednesday
1. Performance trend analysis
2. Compare to baseline (previous week)
3. Identify regressions

### Friday
1. Plan optimizations for next week
2. Release notes for performance improvements
3. Team sync on critical issues

---

## 8. Optimization Checklist

After deployment, verify:
- [ ] Lighthouse CI passing on main
- [ ] No new performance regressions
- [ ] Error rate stable
- [ ] Web Vitals endpoint receiving data
- [ ] Sentry alerts configured
- [ ] Dashboard accessible to team

---

## 9. Tools & Services

| Tool | Purpose | Status |
|------|---------|--------|
| Lighthouse CI | Automated performance testing | Ready |
| Web Vitals | Real user monitoring | Ready |
| Sentry | Error tracking | Config needed |
| Google Analytics | Traffic analysis | Config needed |
| StatusPage.io | Uptime display | Optional |

---

## 10. Next Steps

1. **Week 1:** Set up Sentry integration
2. **Week 2:** Configure GA4 for RUM data
3. **Week 3:** Create monitoring dashboard
4. **Week 4:** Establish baseline metrics

---

## References

- **Lighthouse CI Docs:** https://github.com/GoogleChrome/lighthouse-ci
- **Web Vitals:** https://web.dev/vitals/
- **Sentry Docs:** https://docs.sentry.io/product/
- **Google Analytics 4:** https://analytics.google.com/

---

**Last Updated:** 2026-12-04  
**Author:** Claude Code
