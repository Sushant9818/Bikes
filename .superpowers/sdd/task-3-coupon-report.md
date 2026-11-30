# Task 3: Coupon Validation Logic + POST /api/coupons/validate — Report

**Status:** DONE

## Commits (since Task 2 head `0c5468b`)

```
3734d51 feat: coupon validation logic and endpoint
```

Touches exactly:
- `lib/coupon-validation.ts` (new)
- `app/api/coupons/validate/route.ts` (rewritten)
- `tests/api/coupons-validate.test.ts` (new)

Unrelated concurrent-task changes already in the working tree (order
pickup/tracking work touching `app/api/orders/[id]/route.ts`,
`app/api/orders/route.ts`, `lib/validations/order.ts`,
`tests/api/orders-post.test.ts`) were deliberately left unstaged/untouched —
only the 3 files above were `git add`-ed.

## Test summary

Task 3 tests 15/15 passed; full suite completed after commit: 172
passed / 46 failed (218 total, 66 files) — zero coupon regressions.

- `npx vitest run tests/api/coupons-validate.test.ts` → **15/15 passed**
  (covers: percentage discount calc, fixed discount calc, code
  normalization, not-found, inactive→not-found, expired, min-amount-not-met,
  exhausted, per-user-limit-reached, per-user-limit-not-yet-reached,
  precision 999×10%=99.90, plus 401/400/200-valid/200-invalid at the route
  level).
- `npm run build` → succeeded, no TypeScript errors; build output confirms
  `/api/coupons/validate` registered as a dynamic route.
- Full `npm test` (ran in background, finished after commit) → **172
  passed / 46 failed, 218 tests across 66 files**. This reconciles exactly
  against Task 2's Fix-Round-1 baseline (157 passed / 46 failed, 203 total):
  218 − 203 = 15 new tests (this task's `coupons-validate.test.ts`), and
  172 − 157 = 15 more passes — i.e. all 15 new tests passed and the failed
  count (46) is byte-for-byte unchanged. The 46 failures are the same
  pre-existing, unrelated ones Task 2 documented (Clerk webhook tests,
  checkout success page, product/parts detail pages, `ReviewForm` missing
  `useAuth` mock). `grep -ic coupon` on the full run's tail output returned
  0 — no coupon-related failure text appears.

## What was implemented

**`lib/coupon-validation.ts`** — `validateCoupon(code, orderTotal, userId)`:
1. Normalizes `code` (trim + uppercase) and looks up
   `prisma.coupon.findUnique({ where: { code } })`.
2. Not found or `!isActive` → `{ valid: false, reason: 'NOT_FOUND' }`.
3. `expiryDate` present and `<= now()` → `reason: 'EXPIRED'`.
4. `minAmount` set and `orderTotal < minAmount` → `reason: 'MIN_AMOUNT_NOT_MET'`.
5. `maxUses` set and `usesCount >= maxUses` → `reason: 'EXHAUSTED'`.
6. `maxUsesPerUser` set → counts `prisma.order.count({ where: { userId,
   couponCode: coupon.code } })`; if `>= maxUsesPerUser` → `reason:
   'USER_LIMIT_REACHED'`.
7. Otherwise calculates discount: `discountPercent` truthy →
   `Math.round(orderTotal * (discountPercent/100) * 100) / 100` (2-decimal
   rounding, verified 999 × 10% = 99.90 not 100); else `discountFixed`;
   clamped to `>= 0`. Returns `{ valid: true, discountAmount }`.

**`app/api/coupons/validate/route.ts`** — `POST`:
- Calls `requireUser()` first (see Concern 1 below) — unauthenticated
  callers get a 401 via `handleApiError`.
- Validates body shape (`code: string`, `orderTotal: non-negative number`,
  `userId: number`) → 400 via `ApiError` on malformed input.
- Delegates to `validateCoupon()` and returns its result directly as JSON
  with **200** status for both `valid: true` and `valid: false` outcomes
  (spec explicitly permits either 400 or 200-with-`valid:false`; chose 200
  since an invalid coupon is a normal business result, not a malformed
  request).

Per-user usage is counted via existing `Order.userId` + `Order.couponCode`
columns (from Task 1's schema change) — no new migration needed, since
`maxUsesPerUser` was already added to the `Coupon` model in Task 2's Fix
Round 1.

## Concerns

1. **No `requireAuth()` exists in this codebase.** The spec names
   `requireAuth()`, but `lib/auth.ts` only exports `requireUser()`,
   `requireAdmin()`, `requireSuperAdmin()`. Used `requireUser()` (the
   generic "any authenticated user" guard) as the closest match — it throws
   `ApiError(401, 'Not authenticated')` on failure, which the route's
   `catch` converts to a 401 response via `handleApiError`.
2. **Client-supplied `userId` is trusted, not derived from the session.**
   The spec's request body explicitly includes `userId: number`, and
   `validateCoupon()`'s signature takes it as a parameter, so the route
   passes the body's `userId` straight through rather than using the
   authenticated user's own id from `requireUser()`. This means an
   authenticated-but-arbitrary user could probe another user's per-coupon
   usage count by passing a different `userId`. Flagging as a trust-boundary
   note; not fixed since it would deviate from the literal spec signature
   (`validateCoupon(code, orderTotal, userId)`) — a tighter version would
   ignore the body's `userId` and use `(await requireUser()).id` instead.
3. **Replaced, not extended, the pre-existing `validate/route.ts`.** The old
   file (unauthenticated, `cartTotal`-based, no per-user limit, no
   `lib/coupon-validation.ts`) had zero callers anywhere in `app/`,
   `components/`, or `lib/` (confirmed via repo-wide grep), so it was safe
   to overwrite rather than version/branch. `app/api/coupons/redeem/route.ts`
   (a separate, still-old-contract file) was left untouched — out of this
   task's scope.
4. **Full `npm test` suite finished after commit, not before.** Per the
   coordinator's directive, the commit was made on the strength of the
   task-scoped test file (15/15) and a clean `npm run build`, without
   waiting for the full ~218-test suite. It has since completed (see Test
   summary) and confirms zero coupon regressions — no follow-up needed.
