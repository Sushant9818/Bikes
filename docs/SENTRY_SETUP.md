# Sentry Error Tracking Setup

**Status:** Code Ready - Configuration Needed  
**Integration:** Client + Server Error Tracking

---

## 1. Sentry Account Setup

### Create Project
1. Visit https://sentry.io
2. Sign up or log in
3. Create new project: "Suzuki Bike"
4. Select platform: "Next.js"
5. Copy DSN (Data Source Name)

### DSN Example
```
https://examplePublicKey@o0.ingest.sentry.io/0
```

---

## 2. Environment Configuration

### Local Development
Add to `.env.local`:
```
SENTRY_DSN=your_dsn_here
NEXT_PUBLIC_SENTRY_DSN=your_dsn_here
NODE_ENV=development
```

### Production
Add to production environment variables:
```
SENTRY_DSN=your_dsn_here
NEXT_PUBLIC_SENTRY_DSN=your_dsn_here
NODE_ENV=production
```

---

## 3. Implementation

### Server-Side (instrumentation.ts)
- Automatically catches unhandled exceptions
- Tracks promise rejections
- 10% transaction sampling
- Enabled only in production

### Client-Side (lib/sentry-client.ts)
- Session replay (10% sample)
- Error replay (100% sample)
- User context tracking
- Custom event capture

---

## 4. Usage Examples

### Capture Errors
```typescript
import { captureException, captureMessage } from '@/lib/sentry-client'

try {
  await fetchData()
} catch (error) {
  captureException(error as Error, { 
    endpoint: '/api/data',
    userId: user.id 
  })
}
```

### Track User
```typescript
import { setUser, clearUser } from '@/lib/sentry-client'

// On sign in
setUser(user.id, user.email, user.username)

// On sign out
clearUser()
```

### Custom Messages
```typescript
import { captureMessage } from '@/lib/sentry-client'

captureMessage('Payment processing started', 'info')
captureMessage('High cart abandonment rate detected', 'warning')
```

---

## 5. Error Categories to Track

### Critical (Immediate Alert)
- Payment processing failures
- Database connection errors
- API 5xx errors
- Authentication failures
- Data corruption events

### High (Alert Within Hour)
- Form validation errors
- Image loading failures
- API timeouts
- Session errors
- Cart operation failures

### Medium (Daily Digest)
- 404 errors (non-critical)
- Slow API responses (>2s)
- Deprecation warnings
- Client-side script errors
- CSS parsing errors

### Low (Weekly Report)
- Analytics tracking failures
- Ad network errors
- Third-party service issues
- Browser compatibility issues

---

## 6. Alert Configuration

### Sentry Alerts
1. Go to Alerts → Create Alert Rule
2. Set conditions:
   - **Error rate >1%** → Slack #dev-alerts
   - **New issue** → Email team@example.com
   - **5xx errors** → SMS to on-call
   - **Performance degradation** → Slack #performance

### Alert Thresholds
- Error spike: >5 new errors/min
- Performance: >500ms p95 latency
- Uptime: <99.9%

---

## 7. Release Tracking

### Tag Releases
```bash
export SENTRY_AUTH_TOKEN=your_token
export SENTRY_ORG=your-org
export SENTRY_PROJECT=suzuki-bike

npm run build
sentry-cli releases create "1.0.0"
sentry-cli releases set-commits "1.0.0" --auto
sentry-cli releases files "1.0.0" upload-sourcemaps ./.next/static
```

### Benefits
- Source map upload for error tracing
- Associate commits with releases
- Suspect commit detection
- Release health monitoring

---

## 8. Dashboard Setup

### Key Metrics
```
Issues:          5 unresolved
Error Rate:      0.3%
Users Affected:  12 this week
Stability:       99.7%

Top Issues:
1. TypeError: Cannot read property 'id' (45 events)
2. NetworkError: timeout (23 events)
3. SyntaxError: Unexpected token (8 events)
```

### Views
- **Issues**: Grouped by type/frequency
- **Performance**: Transaction traces
- **Releases**: Deploy health
- **Replays**: Session video on errors

---

## 9. GitHub Integration

### Setup
1. Sentry Settings → Integrations
2. Click "GitHub"
3. Install on your repository
4. Enable features:
   - [x] Suspect Commits
   - [x] Suggested Assignees
   - [x] PR Comments
   - [x] Webhook

### Benefits
- Auto-assigns issues to authors
- Suggests fixes based on commits
- Comments on PRs with errors
- Tracks fix verification

---

## 10. Testing

### Test Error Tracking
```typescript
// In development (won't send to Sentry)
import { captureMessage } from '@/lib/sentry-client'

// This will appear in Sentry when NODE_ENV=production
captureMessage('Test error', 'error')
```

### Verify Setup
1. Set `NODE_ENV=production`
2. Build: `npm run build`
3. Trigger error: throw new Error('Test')
4. Check Sentry dashboard

---

## 11. Next Steps

- [ ] Create Sentry account
- [ ] Get DSN from project
- [ ] Add environment variables
- [ ] Deploy to production
- [ ] Verify errors are tracked
- [ ] Set up alerts in Slack
- [ ] Configure GitHub integration
- [ ] Create release for current version

---

## 12. References

- **Sentry Docs:** https://docs.sentry.io/product/
- **Next.js Integration:** https://docs.sentry.io/platforms/javascript/guides/nextjs/
- **Alerts:** https://docs.sentry.io/product/alerts/
- **Releases:** https://docs.sentry.io/product/releases/

---

**Last Updated:** 2026-12-04  
**Author:** Claude Code
