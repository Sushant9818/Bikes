# Cloudflare Pages Deployment Guide

## Prerequisites

1. Cloudflare account (free or paid)
2. GitHub account with this repo
3. Supabase account (database already set up)
4. Clerk authentication keys

## Step 1: Connect GitHub to Cloudflare Pages

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Pages → Create a project → Connect to Git
3. Select repository: Sushant9818/Bikes
4. Configure build settings (auto-detected as Next.js):
   - **Build command**: `npm run build`
   - **Build output directory**: `.next`
   - **Root directory**: `/`
   - **Deploy command**: (LEAVE EMPTY - Pages auto-deploys)

## Step 2: Set Environment Variables

In Cloudflare Pages project settings, add under "Settings → Environment variables":

```
DATABASE_URL = postgresql://user:password@host:port/database
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = pk_test_...
CLERK_SECRET_KEY = sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL = /sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL = /sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL = /admin
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL = /admin
NEXT_PUBLIC_APP_URL = https://suzuki-bike.pages.dev
NODE_ENV = production
```

## Step 3: Configure Database Access

Supabase PostgreSQL is external:

1. DATABASE_URL pointing to Supabase (set in Step 2)
2. Supabase must allow connections from Cloudflare IPs
3. Optional: Enable connection pooling in Supabase for better performance

## Step 4: Deploy

Push to main branch - Cloudflare will auto-deploy:

```bash
git push origin main
```

Monitor deployment at: https://dash.cloudflare.com → Pages → suzuki-bike

## Step 5: Custom Domain (Optional)

1. Cloudflare Pages → suzuki-bike → Custom domains
2. Add your domain (e.g., bikes.suzuki.com)
3. Update DNS if needed

## Troubleshooting

### Build fails
- Check build logs in Cloudflare Pages dashboard
- Verify all env vars are set
- Run locally: `npm run build`

### Database connection errors
- Verify DATABASE_URL is correct
- Check Supabase connection pooling
- Ensure Cloudflare IPs aren't blocked

### Authentication issues
- Verify Clerk keys are correct
- Add pages.dev domain to Clerk allowed domains
- Check callback URLs match deployment URL

### Cold start timeouts
- Increase timeout in wrangler.toml (cpu_ms = 50000)
- Optimize database queries
- Use connection pooling

## Performance Optimization

1. **Enable Cloudflare cache** (Cache Rules)
   - Cache static assets (images, CSS, JS)
   - Cache API responses with short TTL

2. **Database optimization**
   - Use Supabase connection pooling
   - Add database indexes
   - Use read replicas for reporting queries

3. **Code splitting**
   - Next.js handles automatically
   - Monitor bundle size

## Monitoring

- Cloudflare Analytics: Dashboard → suzuki-bike
- Supabase: Monitoring tab
- Clerk: Analytics → Dashboard

## Rollback

If deployment fails:

```bash
git revert HEAD
git push origin main
# Cloudflare auto-redeploys previous version
```

## CI/CD Pipeline

Cloudflare automatically:
- Runs on every push to main
- Builds Next.js app
- Deploys to edge
- Keeps previous version as fallback

## Pricing

- **Cloudflare Pages**: Free tier includes 500 deployments/month
- **Supabase**: Depends on database usage
- **Clerk**: Free tier up to 500 monthly active users

## Support

- Cloudflare Docs: https://developers.cloudflare.com/pages/
- Next.js on Pages: https://developers.cloudflare.com/pages/framework-guides/nextjs/
- Issues: Create in GitHub or contact support
