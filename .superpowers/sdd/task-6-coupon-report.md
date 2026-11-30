# Task 6: Integrate coupon into checkout flow and order creation

## Status: Complete

## Commits
- `6b08b37` — "feat: integrate coupon into checkout and order creation"
  - `app/(site)/checkout/page.tsx`
  - `app/api/orders/route.ts`
  - `components/checkout/CouponInput.tsx`
  - `tests/integration/checkout-with-coupon.test.ts` (new)

(Deliberately did **not** run `git add app tests` as the literal instruction
suggested — the working tree already had unrelated uncommitted changes from
other in-flight work, see "Concerns" below. Staged only the four files above.)

## What changed

### `app/api/orders/route.ts`
- POST now accepts `couponCode` in the body.
- If `couponCode` is present, re-validates it server-side via
  `validateCoupon(couponCode, totalAmount, user.id)` (the same function from
  Task 3) instead of trusting any client-sent `discountAmount` — this is the
  security re-validation the spec calls for, and it naturally re-enforces the
  per-user limit by counting `Order.userId` + `Order.couponCode`.
- Requires a signed-in user to redeem a coupon (returns 400 if `couponCode`
  is sent without an authenticated user) since per-user limits are meaningless
  for guest checkout.
- On success: persists `couponCode` (normalized) and the **server-computed**
  `discountAmount` to the new `Order`, then increments `Coupon.usesCount`.
- On failed re-validation: returns 400 with `{ error, reason }` and does not
  create the order or touch `usesCount`.
- Response body now includes `couponCode` and `discountAmount`.
- Existing behavior (missing-fields 400, guest checkout, pickup time slots)
  is unchanged when no `couponCode` is sent — verified against the existing
  `tests/api/orders-post.test.ts`.

### `app/(site)/checkout/page.tsx`
- Fetches the current user's numeric id from `/api/users/me` on mount (same
  pattern as `app/(site)/profile/page.tsx`) and only renders `CouponInput`
  once that id is known (coupons require a signed-in user, matching the API
  change above).
- Renders `CouponInput` in the shipping form, before the "Continue to
  Payment" button, passing `orderTotal={totalPrice}`, `userId`,
  `onDiscountChange`, and the new `onCodeChange` (see component change below).
- Tracks `couponCode` and `discountAmount` state; computes
  `finalTotal = max(0, totalPrice - (discountAmount ?? 0))`.
- Order summary sidebar now shows a "Discount (CODE)" line and the final
  (discounted) total; the Stripe `PaymentForm` is charged `finalTotal`
  instead of the pre-discount `totalPrice`.
- Pre-submit validation: if `couponCode` is set but `discountAmount` is
  `null` (an inconsistent state), blocks submission with "Please re-apply
  your coupon code before continuing."
- Forwards `couponCode`/`discountAmount` in the body sent to
  `/api/payments/create-intent`.

### `components/checkout/CouponInput.tsx`
- Added one new **optional** prop, `onCodeChange?: (code: string | null) => void`,
  fired alongside the existing `onDiscountChange` whenever a coupon is
  applied, removed, or fails validation. This was necessary because the
  Task 5 component only reported the discount amount, not the code itself —
  the checkout page needs the actual code to submit with the order and to
  re-validate server-side. The existing `onDiscountChange` call signature is
  untouched, so this is backward-compatible (verified: all of Task 5's
  `tests/components/checkout/coupon-input.test.tsx` still pass unmodified).

### `tests/integration/checkout-with-coupon.test.ts` (new)
Exercises `POST /api/coupons/validate` → `POST /api/orders` end-to-end
against mocked Prisma/Clerk/auth, covering:
1. Validate shows discount → order created with `couponCode`/`discountAmount`
   persisted → `Coupon.usesCount` incremented exactly once.
2. A tampered/forged client `discountAmount` is ignored; the server always
   recomputes from the coupon record.
3. Coupon that fails re-validation at order-creation time (e.g. expired
   between client check and submit) → 400, no order created, no usesCount
   bump.
4. Coupon redemption without a signed-in user → 400, no DB calls made.
5. Per-user limit: first order with a `maxUsesPerUser: 1` coupon succeeds;
   second order by the same user with the same coupon is rejected with
   `reason: 'USER_LIMIT_REACHED'`, and `order.create`/`coupon.update` are
   still only called once total.

## Test line
```
npx vitest run tests/integration/checkout-with-coupon.test.ts tests/api/orders-post.test.ts \
  tests/api/coupons-validate.test.ts tests/components/checkout/coupon-input.test.tsx tests/app/checkout.test.tsx \
  --exclude '**/.claude/**'
```
Result: **5 test files passed, 33/33 tests passed.**

Full-suite run (`npx vitest run --exclude '**/.claude/**' --exclude '**/node_modules/**' --exclude 'e2e/**' --exclude '.worktrees/**'`):
146/156 passed. The 10 failing tests (9 files: `tests/lib/auth.test.ts`,
`tests/api/parts.test.ts`, `tests/api/webhooks/clerk.test.ts`,
`tests/api/payments.test.ts`, `tests/api/offers.test.ts`,
`tests/api/admin-users.test.ts`, `tests/api/orders.test.ts`,
`tests/api/appointments.test.ts`, `tests/app/parts-detail.test.tsx`) are
**pre-existing and unrelated** to this change — confirmed by `git stash`-ing
all my edits and re-running (same failures present, in fact *more* of them,
19/156, because stashing also reverted other already-uncommitted,
unrelated in-flight work in the tree). None of them touch coupons, orders
POST, or the checkout page; e.g. `tests/api/orders.test.ts`'s failure is a
`GET /api/orders` admin-guard mismatch (test expects `requireAdmin` enforcement
that the current `GET` handler — untouched by me — doesn't implement) and a
real `@clerk/nextjs` module-load error inside that test, nothing to do with
Task 6.

`npm run build`: **succeeds** (`✓ Compiled successfully`), `/checkout` and
`/api/orders` both appear in the route manifest with no new type/build errors.

## Concerns

1. **Architecture mismatch with the task's assumed flow.** The checkout page
   does **not** actually create orders via `POST /api/orders` — it creates a
   Stripe PaymentIntent via `POST /api/payments/create-intent`, which calls
   `createOrderDraft()` (`lib/orders.ts`) to make the `Order` row, and a
   webhook/`finalizeOrder()` later marks it `PAID`. `POST /api/orders` is a
   separate, currently UI-unused endpoint (only exercised by
   `tests/api/orders-post.test.ts`). I implemented exactly what Task 6 asked
   for on both listed files — the API endpoint correctly validates/persists/
   increments, and the checkout page UI correctly displays and gates on the
   discount — and forwarded `couponCode`/`discountAmount` into the
   `create-intent` request body for forward-compatibility, but
   `createOrderDraft`/`create-intent`/the Stripe webhook do **not** currently
   read or persist those fields (that would require touching
   `lib/orders.ts` and `app/api/payments/create-intent/route.ts`, which are
   outside Task 6's listed files). **Net effect: a real Stripe-paying
   customer today will see the discounted total and have it enforced in the
   UI, but the coupon fields won't currently land on the `Order` row created
   by that path** — only orders created directly via `POST /api/orders`
   (as exercised by the test suite) get `couponCode`/`discountAmount`
   persisted end-to-end. Recommend a follow-up task to either (a) route
   checkout through `POST /api/orders`, or (b) teach
   `createOrderDraft`/`create-intent` about coupons.
2. Pre-discount vs. post-discount `totalAmount`: `Order.totalAmount` is kept
   as the **pre-discount** subtotal (unchanged semantics from before this
   task); the actual amount owed is `totalAmount - discountAmount`, computed
   on the fly (this is what the checkout page's `finalTotal` and the Stripe
   charge amount reflect). There's no separate "amount actually charged"
   column — flagging in case a future task wants one.
3. The working tree had substantial **unrelated uncommitted changes** already
   present before I started (`app/api/orders/[id]/route.ts`,
   `components/admin/OrdersTable.tsx`, `lib/validations/order.ts`,
   `app/(site)/orders/[id]/`, `components/order/`, plus several Task 1–5
   `.superpowers/sdd/*coupon-report.md` / `*.diff` files, and an untracked
   `tests/api/orders-post.test.ts` I didn't create). I intentionally did
   **not** run `git add app tests` as literally instructed, since that would
   have swept all of this unrelated work into my Task 6 commit. I staged only
   the four files that are actually part of this task. Those other files
   remain uncommitted/untracked exactly as I found them — worth a look before
   anything gets merged, since right now there's real work sitting unsaved.
4. `CouponInput`'s new `onCodeChange` prop is optional/additive, but it is a
   change to a file Task 6's instructions didn't list as "Files to modify."
   It was unavoidable: the Task 5 component never exposed the applied code
   to its parent, and without it the checkout page has no way to know which
   code to submit with the order. Confirmed it doesn't break any Task 5
   test.
5. Coupons currently require a signed-in user (`/api/users/me` must resolve)
   both client-side (CouponInput only rendered when `userId` is known) and
   server-side (`POST /api/orders` 400s if `couponCode` is sent without a
   resolvable user) — guest checkout simply never sees the promo box. This
   seemed like the correct, secure default given `validateCoupon`'s
   per-user-limit logic requires a numeric user id, but flagging in case
   guest-checkout coupon support is actually wanted later.
