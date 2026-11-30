# Task 4: Admin Coupons Management Page + Modal — Report

**Status:** DONE

## Commits (since Task 3 head `3734d51`)

```
5fbbc2c feat: add admin coupons management page and modal
```

Touches exactly:
- `app/admin/(dashboard)/coupons/page.tsx` (new)
- `components/admin/CouponModal.tsx` (new)
- `components/admin/Sidebar.tsx` (added a "Coupons" nav link/icon so the new
  page is reachable from the admin UI)
- `tests/components/admin/coupon-modal.test.tsx` (new)

Unrelated concurrent-task changes already in the working tree (order
pickup/tracking work touching `app/api/orders/*`, `lib/validations/order.ts`,
`components/admin/OrdersTable.tsx`, `tests/api/orders-post.test.ts`, and
various `.superpowers/sdd/*` report files from parallel tasks) were
deliberately left unstaged/untouched — only the 4 files above were
`git add`-ed.

## Test summary

Task 4 tests passing locally; full suite also verified post-commit (ran
as a direct `vitest run`, not relying on the stale background monitor
output which came back empty):

- `npx vitest run tests/components/admin/coupon-modal.test.tsx` →
  **10/10 passed** (renders create form, pre-fills edit form, closes on
  cancel, validates "neither % nor fixed set", validates "both % and fixed
  set" via radio-switch-without-clearing scenario, rejects non-alphanumeric
  code, POSTs on create with normalized uppercase code, PUTs to
  `/api/admin/coupons/:id` on edit, surfaces API error message on failure).
- `npx vitest run tests/components/admin/coupon-modal.test.tsx tests/api/admin-coupons.test.ts`
  → **30/30 passed** (modal + existing Task 1-3 coupon API tests together).
- `npm run build` → `✓ Compiled successfully`, exit 0. Route table confirms
  `○ /admin/coupons` registered as a static page and the existing
  `ƒ /api/admin/coupons` / `ƒ /api/admin/coupons/[id]` routes untouched.
- Full `npm test` (ran fresh in background after commit) → **182 passed /
  46 failed, 228 tests across 67 files**. This reconciles exactly against
  Task 3's baseline (172 passed / 46 failed, 218 total, 66 files):
  228 − 218 = 10 new tests (this task's `coupon-modal.test.tsx`), and
  182 − 172 = 10 more passes — all 10 new tests passed, failed count (46)
  byte-for-byte unchanged. Confirmed the 46 failures are pre-existing and
  unrelated: they live under `.claude/worktrees/dark-mode/tests/**` — a
  stale nested git worktree checkout from an August dark-mode task
  (`ls -la .claude/worktrees/dark-mode` shows Aug 18 timestamps, untracked
  by git) that `vitest.config.ts`'s `exclude: ['.worktrees/**']` pattern
  doesn't match (it's `.claude/worktrees/**`, not `.worktrees/**`). Sample
  failures: `Error: 'headers' was called outside a request scope` and
  `No "useAuth" export is defined on the "@clerk/nextjs" mock` — both in
  that duplicated `clerk.test.ts` copy, nothing coupon-related. `grep -i
  coupon` on the full run's output returns no failure lines for this task.

## What was implemented

**`app/admin/(dashboard)/coupons/page.tsx`** — client component, plain
`useState`/`useEffect` + `fetch` (no react-query, to match the spec's
literal fetch/refresh data-flow description rather than the `OffersTable`
pattern):
- Fetches `GET /api/admin/coupons?page=N` (server paginates at 10/page per
  the existing route) on mount and on page change.
- Table columns: Code, Discount (`X%` or `₹X` depending on which field is
  set), Min Order, Uses/Max (`usesCount / maxUses` or `/ ∞`), Expiry,
  Status badge, Actions (edit/delete icon buttons).
- Status badge computed client-side per coupon: `Exhausted` (maxUses
  reached) → red, `Expired` (past expiryDate) → red, `Expiring Soon`
  (expiryDate within 7 days) → yellow, `Inactive` (`isActive: false`) →
  red, else `Active` → green. Colors use the spec's exact classes
  (`bg-green-50/text-green-700`, `bg-yellow-50/text-yellow-700`,
  `bg-red-50/text-red-700`) plus `dark:` variants following the codebase's
  existing dark-mode convention (`dark:bg-*-950/40 dark:text-*-400`).
- Optional status filter (`Select` dropdown: All/Active/Expiring
  Soon/Expired/Exhausted) — implemented as a **client-side filter over the
  current page's rows**, since the existing `GET /api/admin/coupons`
  route (Task 1-3, out of scope to change here) only accepts a `page`
  param, not a status filter. Flagged under Concerns below.
- Create button opens `CouponModal` in `create` mode; edit icon opens it in
  `edit` mode pre-filled with that row's data; delete icon opens the
  existing shared `components/ConfirmDeleteDialog` and calls `DELETE
  /api/admin/coupons/[id]` on confirm.
- All three mutations (`onSuccess` from the modal, and the delete handler)
  re-fetch the current page afterward. Loading and error states (with a
  Retry button) mirror the existing `OffersTable` pattern.
- Added a "Coupons" entry (Ticket icon) to `components/admin/Sidebar.tsx`'s
  nav list — the page would otherwise be unreachable from the admin UI.

**`components/admin/CouponModal.tsx`** — shadcn/Radix `Dialog`-based
form, reusing `Input`/`Textarea`/`Label`/`Button` from `components/ui/*`:
- Fields: Code (auto-uppercased as typed), Description, a radio pair
  (Percentage / Fixed Amount) that toggles which single discount-value
  input is visible, Min Order Amount, Expiry Date (`<input type="date">`),
  Max Uses (total), Max Uses Per User, and an Active checkbox.
- Validation (hand-rolled, not zod, so the "both % and fixed set" case is
  independently testable regardless of which radio is currently selected):
  code required + `^[A-Z0-9]+$` after uppercasing; exactly one of
  percent/fixed must be non-empty (neither → "required", both → "not
  both" — the both-set case is reachable because switching the radio
  doesn't clear the previously-typed value in the now-hidden field, which
  is also how the test exercises it); percent must be `0 < x <= 100`;
  fixed/minAmount/maxUses/maxUsesPerUser must be positive (maxUses and
  maxUsesPerUser additionally must be integers).
- On submit: builds a payload matching `lib/validations/coupon.ts`'s
  shape (`discountPercent`/`discountFixed` as `undefined` when not the
  active type, `minAmount`/`maxUses`/`maxUsesPerUser` as `null` when
  blank, `expiryDate` as `null` or an ISO datetime string), then `POST
  /api/admin/coupons` (create) or `PUT /api/admin/coupons/:id` (edit).
- Shows an inline green success banner ("Coupon created/updated
  successfully"), calls the parent's `onSuccess()` immediately so the list
  refreshes, then auto-closes the dialog ~900ms later. API failures show
  an inline red banner using the response's `message` field (matches
  `lib/api-error.ts`'s `handleApiError` shape) with a fallback to `error`.
- Submit button label is `Create` / `Update` per mode; Cancel just calls
  `onOpenChange(false)`.
- Dark-mode classes present throughout (`dark:` on all labels, inputs via
  the shared `Input`/`Textarea` components, banners, and the Dialog's own
  `dark:bg-zinc-900`/`dark:border-zinc-800`).

## Concerns

1. **Status filter is client-side, scoped to the current page only.** The
   `GET /api/admin/coupons` route (built in Tasks 1-3) doesn't accept a
   status query param, so filtering "Expired" on page 2 only filters
   page 2's 10 rows, not the full dataset. The spec marked this filter
   "optional," and extending the API route was out of this task's stated
   file list — flagging in case a global filter is wanted later (would
   need a backend change).
2. **Discount "both set" validation lives in the component, not reused
   from `lib/validations/coupon.ts`.** The existing zod schema already
   encodes the same percent-xor-fixed rule via `.refine()`, but I wrote an
   independent hand-rolled check in the modal so the error surfaces
   per-field inline (zod's `flatten().fieldErrors` from the API would work
   too, but only after a round-trip). This duplicates the business rule in
   two places; low risk since both sides agree on "exactly one of the two,"
   but worth noting for future maintainers.
3. **Full `npm test` suite's 46 pre-existing failures are unrelated and
   already present before this task** (confirmed: they're all under the
   stale `.claude/worktrees/dark-mode/` nested checkout, not the real
   `tests/` tree). Not fixed here — out of scope for this task, and Task 3's
   report already documented the same pre-existing baseline.
