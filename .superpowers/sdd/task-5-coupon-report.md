# Task 5: Checkout Coupon Input Component — Report

**Status:** DONE

## Commits (since 5fbbc2c)
- `c008b26` feat: add coupon input component to checkout
  - `components/checkout/CouponInput.tsx` (new)
  - `tests/components/checkout/coupon-input.test.tsx` (new)

## What was built
`CouponInput` (`'use client'`) with props `orderTotal: number`, `userId: number`,
`onDiscountChange: (discountAmount: number | null) => void`.

- Labeled input ("Promo Code (optional)") + Apply button, built on existing
  `components/ui/{input,label,button}` primitives for visual consistency with
  the rest of the app.
- Validates on blur and on Apply click via
  `POST /api/coupons/validate` with `{ code, orderTotal, userId }`.
- States managed: `couponCode`, `discountAmount`, `error`, `loading`, `applied`.
- On `valid: true` → shows green success message + "Discount: -Rs X.XX" and
  calls `onDiscountChange(discountAmount)`.
- On `valid: false` → maps the API's `reason` enum (`NOT_FOUND`, `EXPIRED`,
  `MIN_AMOUNT_NOT_MET`, `EXHAUSTED`, `USER_LIMIT_REACHED`) to a human-readable
  red error message (`text-red-600 dark:text-red-400`) and calls
  `onDiscountChange(null)`.
- Network/non-OK responses are caught and shown as a friendly error instead of
  throwing.
- "Remove code" link clears the code, error, and discount, and calls
  `onDiscountChange(null)`.
- Dark mode classes applied throughout (input/button come from shared `ui/`
  components which are already dark-mode aware; success/error text and the
  success banner background have explicit `dark:` variants).

Note: the validate endpoint (`lib/coupon-validation.ts`) returns a `reason`
code, not a free-text message, and does not echo back `minAmount` — so the
"Minimum order Rs 1000 required"-style message from the spec is generalized to
"Minimum order amount not met for this coupon" rather than interpolating a
specific rupee figure, since that figure isn't in the API response.

## Test
`npx vitest run tests/components/checkout/coupon-input.test.tsx` → **8 passed, 0 failed** (876ms). Covers: renders input+button, validate called on blur with `{code, orderTotal, userId}`, discount display + `onDiscountChange` on valid, error reason display on invalid (incl. `MIN_AMOUNT_NOT_MET`), network-error handling, remove-code clears state, dark-mode class presence.

Full suite (`npm test`): 190 passed / 46 failed across 68 files — all 46 failures are pre-existing and unrelated (Clerk `useAuth` mock gap in `components/ReviewForm.tsx` tests, and a `headers()`/request-store issue in `app/api/webhooks/clerk/route.ts` tests). Neither touched by this task; confirmed via `git status` that only `components/checkout/CouponInput.tsx` and the new test file were staged/committed.

`npm run build` → completed cleanly, `/checkout` route present in the build output.

## Concerns
- None blocking. Minor note: the component isn't yet wired into the actual
  `app/(site)/checkout` page — the task scope was limited to creating the
  component + tests, not integration, so that wiring is left for whichever
  task owns the checkout page composition.
