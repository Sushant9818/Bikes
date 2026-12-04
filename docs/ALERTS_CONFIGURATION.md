# Alert Configuration Guide

**Status:** Ready to Configure  
**Channels:** Slack, Email, SMS, PagerDuty

---

## 1. Alert Severity Levels

### Critical (Immediate)
- 5xx errors (payment/checkout)
- Error rate >5%
- Database connection failure
- CWV score <60%
- Payment processing failed
- **Notification:** SMS + Slack + Email + PagerDuty

### High (Within 1 Hour)
- Error rate >2%
- LCP >4s (all pages)
- CLS >0.25
- API latency p95 >3s
- Conversion rate drop >15%
- **Notification:** Slack + Email

### Medium (Daily Digest)
- Error rate >1%
- Performance regression >10%
- Deployment issues
- API warnings
- **Notification:** Daily email digest

### Low (Weekly)
- Minor performance changes
- 404 errors spike
- Browser compatibility issues
- **Notification:** Weekly summary

---

## 2. Sentry Alerts

### Setup Steps
1. Sentry Dashboard → Alerts → Create Alert Rule
2. Select trigger type
3. Set conditions
4. Choose notification channel

### Alert Rules

#### Rule 1: Critical Error Rate
```
Trigger:  Error count
Condition: When >50 errors in 5 minutes
Action:   Notify #sentry-critical + SMS
Severity: Critical
```

#### Rule 2: Payment Errors
```
Trigger:  Error events
Condition: When event matches pattern "payment|checkout"
           AND count >3 in 10 minutes
Action:   Notify #payment-alerts + SMS
Severity: Critical
```

#### Rule 3: 5xx Errors
```
Trigger:  HTTP 500 errors
Condition: When >10 errors in 15 minutes
Action:   Notify #dev-alerts + Email
Severity: High
```

#### Rule 4: New Issue
```
Trigger:  New issue detected
Condition: First occurrence
Action:   Notify #sentry-new + Email
Severity: Medium
```

---

## 3. Lighthouse CI Alerts

### GitHub Actions Integration
```yaml
- name: Check Lighthouse Results
  run: |
    if [ $(cat score.txt) -lt 85 ]; then
      echo "::error::Performance score below 85"
      exit 1
    fi
```

### Alert Thresholds
```json
{
  "performance": 85,
  "accessibility": 90,
  "best-practices": 85,
  "seo": 80
}
```

### Notifications
- **PR Comment:** Auto-comment with scores
- **GitHub Status:** Fail if score <85
- **Email:** Daily digest if trend ↓

---

## 4. Web Vitals Alerts

### Client-Side Monitoring
```typescript
import { getWebVitalsRating } from '@/lib/web-vitals'

export function alertIfPoor(metric: WebVitalsMetric) {
  if (metric.rating === 'poor') {
    // Send to analytics
    analytics.trackError(new Error(`Poor ${metric.name}`), {
      value: metric.value,
      threshold: getThreshold(metric.name),
    })
  }
}
```

### Thresholds by Page
| Page | LCP | FID | CLS |
|------|-----|-----|-----|
| Home | 2.5s | 100ms | 0.1 |
| Product | 2.5s | 100ms | 0.1 |
| Checkout | 2.0s | 80ms | 0.08 |
| Search | 3.0s | 150ms | 0.15 |

---

## 5. Slack Integration

### Setup
1. Sentry Settings → Integrations → Slack
2. Click "Install" or "Link"
3. Select workspace
4. Choose channels for each severity

### Channel Mapping
```
#critical-alerts      ← 5xx errors, payment failures
#performance-alerts   ← CWV degradation, LCP issues
#dev-alerts          ← General errors, warnings
#analytics-insights  ← Conversion trends, funnel drops
```

### Message Format
```
[CRITICAL] Payment Error
━━━━━━━━━━━━━━━━━━━━━━━━━
Error: Stripe API timeout
Errors (5 min): 23
Affected Users: 456
Link: [View in Sentry](https://sentry.io/...)
Silence: 1h | 24h | Never
```

---

## 6. Email Alerts

### Daily Digest (8 AM)
```
Subject: Performance Report - 2026-12-05

Performance Metrics:
✅ LCP: 0.82s (target 2.5s)
✅ CLS: 0.04 (target 0.1)
✅ Error Rate: 0.3% (target <1%)

Changes:
• LCP +0.05s since yesterday
• Errors: 23 total (down 15%)

Action Items:
[ ] Review image optimization
[ ] Check API latencies
```

### Critical Alerts (Immediate)
```
Subject: 🚨 CRITICAL: Payment Processing Down

Time: 2026-12-05 14:32 UTC
Type: 500 Error Spike
Errors: 150+ in 5 minutes
Status: ONGOING

Affected: Checkout flow
Impact: Transactions blocked

Actions:
1. SSH to prod-api-01
2. Check Stripe integration logs
3. Restart payment service if needed

Responder: oncall@team.com
Escalate: @engineering-lead
```

---

## 7. PagerDuty Integration

### Setup
1. PagerDuty → Services → Create Service
2. Add escalation policy
3. Integrate with Sentry/Datadog

### Escalation Policy
```
Level 1: Oncall Dev (5 min)
Level 2: Tech Lead (15 min)
Level 3: Engineering Manager (30 min)
```

### Alert Rules
- **P1:** Immediate + escalate
- **P2:** Notify oncall only
- **P3:** Create incident, no escalation

---

## 8. Custom Webhooks

### Slack Webhook Alert
```typescript
async function sendSlackAlert(message: string, severity: 'critical' | 'high' | 'medium') {
  const color = {
    critical: 'danger',
    high: 'warning',
    medium: 'good',
  }[severity]

  await fetch(process.env.SLACK_WEBHOOK_URL!, {
    method: 'POST',
    body: JSON.stringify({
      attachments: [{
        color,
        title: `[${severity.toUpperCase()}] Alert`,
        text: message,
        ts: Math.floor(Date.now() / 1000),
      }],
    }),
  })
}
```

### Discord Webhook Alert
```typescript
async function sendDiscordAlert(message: string, severity: 'critical' | 'high' | 'medium') {
  const color = {
    critical: 16711680, // Red
    high: 16776960,     // Yellow
    medium: 65280,      // Green
  }[severity]

  await fetch(process.env.DISCORD_WEBHOOK_URL!, {
    method: 'POST',
    body: JSON.stringify({
      embeds: [{
        color,
        title: `${severity.toUpperCase()} Alert`,
        description: message,
      }],
    }),
  })
}
```

---

## 9. Alert Suppress & Maintenance

### Suppress Rules
```
Suppress during:
- Deployments (15 min grace)
- Database migrations (30 min)
- Scheduled maintenance (pre-announced)
```

### Maintenance Windows
```json
{
  "maintenance_windows": [
    {
      "name": "Weekly backup",
      "day": "Sunday",
      "start": "02:00 UTC",
      "duration": 30,
      "suppress": ["database", "api_latency"]
    }
  ]
}
```

---

## 10. Alert Fatigue Prevention

### Best Practices
1. **Avoid duplicate alerts** - Aggregate similar errors
2. **Set smart thresholds** - Based on baseline, not arbitrary
3. **Suppress during deploys** - Don't alert for expected blips
4. **Use routing** - Send to right team, right severity
5. **Regular review** - Disable stale rules quarterly

### Rules of Thumb
- Alert only on actionable events
- Group correlated errors (not 1000 messages)
- Quiet hours: suppress low/medium 10 PM - 6 AM
- Escalate only P1 to oncall

---

## 11. Runbooks

### Payment Error Response
```
1. Check Sentry for error pattern
2. SSH to payment-service-01
3. Review recent deployments (git log --oneline -10)
4. Check Stripe status page
5. If service crashed: systemctl restart payment-service
6. Verify: curl -X POST https://api.local/health/payments
7. Create incident post-mortem if >5 min outage
```

### High Latency Response
```
1. Check /api/metrics for p95 latency spike
2. Review CloudWatch for CPU/memory usage
3. Check slow queries: SELECT * FROM pg_stat_statements ORDER BY mean_time DESC
4. Scale up if CPU >80% or memory >90%
5. If query slow: analyze EXPLAIN plan
6. Add index if needed, or refactor query
```

---

## 12. Implementation Checklist

### Week 1: Setup
- [ ] Connect Sentry to Slack
- [ ] Set up Lighthouse CI alerts
- [ ] Configure email digests
- [ ] Test alerts (trigger manually)

### Week 2: Fine-tune
- [ ] Adjust thresholds based on baseline
- [ ] Suppress false positives
- [ ] Add PagerDuty integration
- [ ] Create runbooks

### Week 3: Team Training
- [ ] Demo alert system to team
- [ ] Review oncall rotation
- [ ] Practice incident response
- [ ] Document on-call procedures

### Week 4: Monitor & Iterate
- [ ] Review alert volume (goal: <10/day)
- [ ] Adjust routing if needed
- [ ] Disable stale rules
- [ ] Update runbooks from incidents

---

## 13. References

- **Sentry Alerts:** https://docs.sentry.io/product/alerts/
- **GitHub Actions:** https://github.com/features/actions
- **PagerDuty:** https://www.pagerduty.com/
- **Slack Webhooks:** https://api.slack.com/messaging/webhooks

---

**Last Updated:** 2026-12-04  
**Author:** Claude Code
