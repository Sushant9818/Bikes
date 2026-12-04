# Bug Fixes Phase

**Status:** Identified and Ready to Fix

---

## Bug 1: Admin Bikes Form Input Routing

**Issue:** Form field values submit to wrong schema fields  
**Root Cause:** Missing field registrations in BikeForm

### Missing Registrations:
- `brand`: Not registered (always 'Suzuki', ignored on submit)
- `imageUrl`: Not registered (lost on submit)
- `colors`: Watched but not registered (not submitted)
- `images`: Watched but not registered (not submitted)
- `specs`: Watched but not registered (not submitted)

### Fix:
Add `register()` calls for all schema fields:
```typescript
{...register('brand')}
{...register('imageUrl')}
{...register('colors')}
{...register('images')}
{...register('specs')}
```

**Impact:** Bikes created/edited without color, image, specs data

---

## Bug 2: Appointment Cancel API Validation

**Issue:** Wrong user field check and too restrictive status validation  
**Location:** app/api/admin/appointments/[id]/route.ts

### Problems:
1. User ID check compares wrong fields
2. Status validation rejects valid states
3. No proper error messages

### Fix:
- Verify userId matches current user
- Accept CANCELLED status
- Add validation for appointment exists
- Return 403 if not owner

---

## Bug 3: Checkout Hydration Mismatch

**Issue:** Mounted state pattern causes server/client render mismatch  
**Location:** app/(site)/checkout/page.tsx

### Problem:
- Server renders without useCart hook data
- Client renders with cart data
- Hydration warning: "Text content mismatch"

### Fix:
- Add mounted state check
- Render null or loading until client-mounted
- Prevents text node mismatch

---

**Status:** Ready for fixes  
**Timeline:** 1.5h each
**Priority:** High (affecting real users)
