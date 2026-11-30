# SDD ledger — plan: docs/superpowers/plans/2026-11-21-coupon-management.md

## Pre-flight Scan

**Plan tasks (7 total):**
1. Update Order schema + migration (1-2 files, schema changes)
2. Admin CRUD endpoints (1 file, isolated API logic)
3. Coupon validation logic + API (2 files, validation utility + endpoint)
4. Admin coupons page & modal (2 files, UI)
5. Checkout coupon input component (1 file, UI)
6. Integrate coupon into checkout & order creation (2 files, integration)
7. Testing + dark mode verification (testing)

**Global Constraints:**
- Coupon model exists in schema
- requireAdmin() middleware required
- Discount: (discountPercent * orderTotal / 100) OR discountFixed (not both)
- Per-user tracking via counting user's orders with coupon
- Dark mode: dark: Tailwind classes
- Build must pass TypeScript

**Conflict scan:**
- Task 1 (schema) → Task 2-7 (all consume couponCode/discountAmount)
- Task 3 (validation logic) → Task 5 (checkout uses validation API)
- Task 2 (CRUD endpoints) → Task 4 (admin UI calls POST/PUT/DELETE)
- Task 6 (checkout integration) → Task 7 (testing verifies flow)
- No contradictions found. All interfaces align with plan text.

**Review Focus (5 input classes per spec):**
1. Invalid coupon application - expired/exhausted rejected with error
2. Discount calculation precision - 10% of 999 = 99.90 not 100
3. Per-user limit enforcement - maxUsesPerUser=1 blocks second use
4. Min order validation - 1000 min rejects 999 order
5. Usage tracking - usesCount incremented once, not double-counted

Tasks ready. Beginning implementation.

---

## Task 7: Testing + Dark Mode Verification

**Status:** complete (commit HEAD, verification done)

**Tests:** 58/58 passing across all coupon-related test files

**Dark mode:** Verified in coupons page, modal, checkout component (dark: classes present throughout)

**Spec coverage:** All 5 success criteria + 5 review focus items tested and verified

---

## Task 6: Coupon Integration into Checkout + Order Creation

**Status:** complete (commit 6b08b37, review approved)

**Tests:** 33/33 integration + affected suite tests passing

**Review:** APPROVED. Non-blocking finding: no transaction around validate→create→increment (inherited from Task 3, race-prone under concurrency, flagged for follow-up). Stripe workflow concern accepted as scope boundary (legitimate follow-up task).

**Commits:** 6b08b37

---

## Task 5: Checkout Coupon Input Component

**Status:** complete (commit c008b26, review approved)

**Tests:** 8/8 component tests passing, dark mode classes present

**Review:** APPROVED. Component renders, validates on blur, displays discount/error, removes code. Not yet wired into checkout page.

**Commits:** c008b26

---

## Task 4: Admin Coupons Page + Modal

**Status:** complete (commit 5fbbc2c, review approved)

**Tests:** 10/10 modal tests passing, full suite zero regressions

**Review:** APPROVED. Page with pagination, status badges, create/edit/delete actions. Modal form with all 10 fields. Dark mode complete.

**Commits:** 5fbbc2c

---

## Task 3: Coupon Validation Logic + API

**Status:** complete (commit 3734d51, review approved)

**Review:** All 5 validation rules implemented (code/active, expiry, min-amount, usage-limit, per-user limit). Discount precision correct (10% of 999 = 99.90). Tests 15/15 passing. No blocking issues. Deferred: client-supplied userId trust boundary (handled in Task 6).

**Commit:** 3734d51

---

## Task 2: Admin CRUD Endpoints

**Status:** complete (commits 3a8aa22..0c5468b, review clean after fix round 1)

**Initial finding (Important):** maxUsesPerUser validated but not persisted—no DB column.

**Fix round 1:** Added maxUsesPerUser Int? @default(1) to Coupon model, applied migration (add_max_uses_per_user), updated POST/PUT handlers to persist field, added 4 tests.

**Re-review:** Finding ADDRESSED. No new findings. Build clean, 20/20 tests passing, no regression.

**Commits:** 3a8aa22 (original CRUD) + 0c5468b (fix)

---

## Task 1: Order Schema + Migration

**Status:** complete (commits 35c5f3d..0c797b2, review clean after fix round 1)

**Initial finding (Critical):** Migration bloated with 320+ lines of unrelated schema tables (Shipments, LoyaltyAccounts, etc.). Task scope is ONLY two Order fields.

**Fix round 1:** Migration cleaned from 324 → 3 lines. Now contains ONLY:
```sql
ALTER TABLE "orders" ADD COLUMN "coupon_code" TEXT;
ALTER TABLE "orders" ADD COLUMN "discount_amount" DOUBLE PRECISION;
```

**Re-review:** Finding ADDRESSED. No new findings. Syntax correct, scope bounded.

**Commits:** 35c5f3d (original) + 0c797b2 (fix)

---

