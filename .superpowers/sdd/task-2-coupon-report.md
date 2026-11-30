# Task 2: Admin Coupon CRUD Endpoints — Report

**Status:** DONE (after Fix Round 1)

## Commits (since Task 1)

```
3a8aa22 feat: add admin coupon CRUD endpoints
0c797b2 fix: coupon migration—remove unrelated schema tables
35c5f3d feat: add coupon fields to Order model
```

Only `3a8aa22` is this task's commit. It touches exactly:
- `app/api/admin/coupons/route.ts` (GET list, POST create)
- `app/api/admin/coupons/[id]/route.ts` (PUT update, DELETE)
- `lib/validations/coupon.ts` (zod schema + discount XOR refinement)
- `tests/api/admin-coupons.test.ts` (16 unit tests, mocked prisma/auth)

Note: the working tree had unrelated uncommitted changes from a concurrent
task (order pickup/tracking work touching `app/api/orders/*`,
`lib/validations/order.ts`, `components/admin/OrdersTable.tsx`, etc.). Those
were deliberately left untouched/unstaged — only this task's 4 files were
`git add`-ed and committed.

## Test summary

- `npx vitest run tests/api/admin-coupons.test.ts` → **16/16 passed**.
- Full `npm test` → 153 passed / 46 failed (65 files), run twice for
  determinism (identical counts both times). All 46 failures are
  **pre-existing and unrelated** to this change: Clerk webhook tests,
  checkout success page, product/parts detail pages, `ReviewForm` (missing
  `useAuth` mock), and duplicate copies of these same failures under
  `.claude/worktrees/dark-mode/tests/**`. Zero occurrences of "coupon" in the
  full failure output.
- `npm run build` → succeeded, no type errors. Build output confirms both
  routes are registered: `/api/admin/coupons` and `/api/admin/coupons/[id]`.

## What was implemented

- `GET /api/admin/coupons` — `requireAdmin()`, paginated 10/page via
  `?page=`, returns `{ coupons, total, page }`, ordered by `createdAt desc`.
- `POST /api/admin/coupons` — `requireAdmin()`, validates body with
  `couponInputSchema`, normalizes `code` to uppercase/trimmed, rejects
  duplicate codes (400), returns created coupon (201).
- `PUT /api/admin/coupons/[id]` — `requireAdmin()`, same validation as POST,
  404 if not found, 400 on code collision with another coupon, returns
  updated coupon.
- `DELETE /api/admin/coupons/[id]` — `requireAdmin()`, 404 if not found,
  returns `{ success: true }` (200).
- Validation (`lib/validations/coupon.ts`): refines that exactly one of
  `discountPercent` / `discountFixed` is provided (not both, not neither);
  `discountPercent` must be `(0, 100]`; `discountFixed` and `minAmount` /
  `maxUses` must be positive; `isActive` is required per spec's input list.

### Routing decision (deviation from literal step 1 wording)

Spec Task 2 "Implementation steps" says to put GET/POST/PUT/DELETE all in
one `app/api/admin/coupons/route.ts`. But the **spec requirements** section
explicitly states the URLs are `PUT /api/admin/coupons/[id]` and
`DELETE /api/admin/coupons/[id]`. Next.js route handlers can only receive a
dynamic `[id]` segment if the file lives at `app/api/admin/coupons/[id]/route.ts`
— a single flat `route.ts` has no way to receive `id` from the URL path. I
followed the established codebase convention (`offers`, `parts`, `bikes`,
`scooters`, `customers` all split list/create vs. `[id]` update/delete into
two files) and put PUT/DELETE in `app/api/admin/coupons/[id]/route.ts`. This
is the only way to satisfy the literal spec URLs; flagging it since it
differs from the step-by-step instruction text.

## Concerns

1. **`maxUsesPerUser` has no backing DB column.** The `coupons` table
   (`prisma/schema.prisma`, migration `20261115214355_add_coupons`) has no
   `maxUsesPerUser` field — only `maxUses` (a global cap, not per-user). The
   spec's POST input list includes `maxUsesPerUser?`. I added it to the zod
   schema (validated as a positive int) so the API doesn't reject it, but it
   is **not persisted** — there's nowhere to put it. A future task needs a
   migration (e.g. add `max_uses_per_user` column, and likely a
   `CouponRedemption`/per-user-usage join table to actually enforce it)
   before this field does anything. I did not add that migration myself to
   avoid colliding with other coupon-related migrations landing concurrently
   in this repo (I observed a fresh `20261122220255_add_coupon_fields`
   migration appear mid-task from parallel work).
2. **`discountPercent` is `NOT NULL` in the DB** (required `Float`, see
   migration `20261115214355_add_coupons`), even though the spec frames
   percent/fixed as two independent optional inputs. When a coupon uses a
   fixed discount, I store `discountPercent: 0` (meaning "no percent
   discount") rather than `null`. This matches the existing convention
   already used in `app/api/coupons/validate/route.ts`
   (`if (coupon.discountPercent) { ... } else if (coupon.discountFixed)`),
   which treats `0`/falsy as "not using percent". No schema change made.
3. **No live-server curl testing was done.** `DATABASE_URL` in `.env` points
   at a real remote Supabase/Postgres instance, not a disposable test DB. To
   avoid writing/deleting real rows in a shared database from a background
   task, I verified all four endpoints via unit tests with mocked
   `prisma`/`requireAdmin` (covering: 403 for non-admin, pagination math,
   percent-only create, fixed-only create, both-set rejection,
   neither-set rejection, negative `minAmount` rejection, duplicate-code
   rejection, 404 on update/delete of missing id, successful update,
   successful delete) instead of live HTTP calls against the real DB.
4. Pre-existing failing tests elsewhere in the repo (46 failures, see Test
   summary) are unrelated to this task and were not introduced by it, but
   they do mean `npm test`'s overall exit status is non-zero regardless of
   this change.

---

## Fix Round 1 — `maxUsesPerUser` not persisted

**Finding addressed:** `maxUsesPerUser` was accepted/validated by
`couponInputSchema`/`couponUpdateSchema` but silently dropped before
reaching Prisma, since the `Coupon` model had no backing column. Fixed via
**Option A** (add the column), as recommended, so Task 3/6's per-user limit
enforcement has a real value to read.

### What changed

1. **`prisma/schema.prisma`** — added `maxUsesPerUser Int? @default(1)` to
   the `Coupon` model, right after `maxUses`.
2. **Migration** — `npx prisma migrate dev --name add_max_uses_per_user`
   was **not used** to apply this: it tried to diff the entire live
   Supabase dev database against a freshly-replayed shadow DB, hit
   unrelated historical drift across dozens of unrelated tables, and
   prompted to **reset the whole database** ("All data will be lost"). I
   did not confirm that prompt; `prisma migrate status` afterward confirmed
   the real DB was untouched and still matched all 10 prior migrations.
   Instead, applied the change the same way the repo's existing
   non-timestamped migrations (`add_pickup_fields`, `add_returns`) were
   clearly applied: wrote a plain `ALTER TABLE` in
   `prisma/migrations/add_max_uses_per_user/migration.sql`, ran it directly
   with `npx prisma db execute --file ...` (no shadow-DB diffing involved),
   then recorded it in migration history with
   `npx prisma migrate resolve --applied add_max_uses_per_user`.
   `prisma migrate status` now reports 11 migrations, schema up to date.
   Ran `npx prisma generate` afterward so the TypeScript client picks up the
   new field.
3. **`app/api/admin/coupons/route.ts`** (POST) and
   **`app/api/admin/coupons/[id]/route.ts`** (PUT) — now pass
   `maxUsesPerUser: validated.maxUsesPerUser` into
   `prisma.coupon.create`/`update`. Semantics: `undefined` (field omitted
   by caller) is left as `undefined` so Prisma omits it — on create the
   column default (`1`) applies; on update the existing value is left
   unchanged. An explicit `null` means "unlimited uses per user" (mirrors
   the existing `maxUses` null-means-unlimited convention).
4. **`lib/validations/coupon.ts`** — updated the comment on
   `maxUsesPerUser` to reflect that it's now persisted, rather than the
   old "validated but dropped" note.
5. **`tests/api/admin-coupons.test.ts`** — added 4 tests: create persists
   and returns a provided `maxUsesPerUser`; create omits the field (lets
   the DB default apply) when not provided; update persists and returns a
   provided `maxUsesPerUser`; update accepts an explicit `null` for
   "unlimited per user".

### Verification

- `npx vitest run tests/api/admin-coupons.test.ts` → **20/20 passed** (16
  original + 4 new).
- `npm run build` → succeeded, no type errors (Prisma client regenerated
  with the new field first).
- Full `npm test` → 157 passed / 46 failed (203 total, up from 199) — the
  same 46 pre-existing, unrelated failures as before (Clerk webhooks,
  checkout, product/parts detail, ReviewForm); zero occurrences of
  "coupon" in the failure output; passing count rose by exactly 4, matching
  the new tests. No regression.

### Commits

```
0c5468b fix: persist maxUsesPerUser in Coupon model
3a8aa22 feat: add admin coupon CRUD endpoints
```

`0c5468b` touches exactly: `prisma/schema.prisma`,
`prisma/migrations/add_max_uses_per_user/migration.sql`,
`app/api/admin/coupons/route.ts`, `app/api/admin/coupons/[id]/route.ts`,
`lib/validations/coupon.ts`, `tests/api/admin-coupons.test.ts`. As with the
original commit, unrelated concurrent-task changes in the working tree
(order pickup/tracking work) were left unstaged.

### Remaining concerns

- `maxUsesPerUser` is now persisted but **not yet enforced anywhere** —
  there's no per-user redemption count to compare it against (no
  `CouponRedemption`/usage-by-user table exists yet). That enforcement is
  explicitly Task 3/6's responsibility per the coordinator's note; this
  fix only unblocks it by making the configured value readable.
- The two pre-existing concerns from the original report still stand:
  `discountPercent` stored as `0` to mean "no percent discount" (DB
  `NOT NULL` constraint predates this task), and no live curl testing
  against the real Supabase DB (verified via mocked unit tests instead).
