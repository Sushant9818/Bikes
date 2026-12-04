# Design System

## Product Card Component

**Purpose:** Unified component for displaying products (bikes, scooters, parts) across customer and admin interfaces.

**Location:** `/components/ProductCard.tsx`

### Usage

```tsx
import ProductCard from '@/components/ProductCard'
import type { Vehicle, Part } from '@prisma/client'

// Customer view - single button
<ProductCard 
  item={vehicle}
  type="vehicle"
  serialNumber={1}
/>

// Customer view - add to cart
<ProductCard 
  item={part}
  type="part"
  serialNumber={1}
  onAddToCart={(item) => addToCart(item)}
/>

// Admin view
<ProductCard
  item={vehicle}
  type="vehicle"
  serialNumber={1}
  onEdit={(item) => openEdit(item)}
  onDelete={(item) => setDeleteTarget(item)}
/>
```

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `item` | `Vehicle \| Part` | Yes | Product data |
| `type` | `'vehicle' \| 'part'` | Yes | Determines styling and behavior |
| `serialNumber` | `number` | No | Serial badge in top-right (admin only) |
| `onEdit` | `(item) => void` | No | Opens edit modal (triggers admin view) |
| `onDelete` | `(item) => void` | No | Opens delete dialog (triggers admin view) |
| `onAddToCart` | `(item) => void` | No | Adds item to cart (customer view only) |

### Styling

**Container:**
- Frame: `flex flex-col h-full bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-md`
- Hover: `hover:shadow-xl hover:border-[#E60012]/30 hover:-translate-y-1`
- Dark: `dark:bg-zinc-900 dark:border-zinc-800`

**Image:**
- Aspect ratio: `4:3`
- Gradient bg: `from-zinc-100 to-zinc-200` (light) / `from-zinc-800 to-zinc-700` (dark)
- Hover zoom: `group-hover:scale-110`

**Badge (Type):**
- Vehicle: `bg-[#E60012]/10 text-[#E60012]`
- Part: `bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300`

**Price:**
- Color: `text-[#E60012]` (Suzuki brand red)
- Size: `text-xl font-bold`

**Buttons:**
- Primary (View/Add): `bg-[#E60012] hover:bg-[#C5000F] rounded-xl`
- Secondary (Edit/Add to Cart): `border-[#E60012] text-[#E60012] hover:bg-[#E60012] hover:text-white rounded-xl`
- Ghost (View Details): `text-zinc-600 dark:text-zinc-400`

### Variants

**Admin Card** (when `onEdit` or `onDelete` provided):
- Hides "Add to Cart" button
- Shows admin action buttons (Edit, Delete)
- Shows "View details" ghost button

**Customer Card (Single Button)**:
- Shows single "View Details" button
- Used for vehicles or parts without cart

**Customer Card (Dual Button)**:
- Shows "View" button with Eye icon
- Shows "Add" button with ShoppingCart icon
- Used for parts with `onAddToCart` callback

### Accessibility

- **Image alt text:** Dynamic using `getName()`
- **Icons:** ShoppingCart, Eye, Pencil, Trash2 from lucide-react
- **Button labels:** Clear action text ("View", "Add", "Edit", "Delete")
- **Semantic HTML:** `<article>` wrapper for card structure
- **Color contrast:** Badge text meets WCAG AA for text on colored backgrounds
- **Responsive touch targets:** Buttons min 44px height

### Dark Mode

All components support light/dark mode via Tailwind `dark:` prefix:
- Background: `dark:bg-zinc-900`
- Border: `dark:border-zinc-800`
- Text: `dark:text-zinc-100 / dark:text-zinc-400`
- Badge: `dark:bg-zinc-800 dark:text-zinc-300`

### Related Components

- **PartCard** (`/components/PartCard.tsx`): Lightweight wrapper around ProductCard with type="part" preset. For backward compatibility with existing part catalog pages.
- **AdminCardActions** (`/components/AdminCardActions.tsx`): Reusable Edit/Delete button pair used by ProductCard admin view.
- **VehicleCatalogPage** (`/components/VehicleCatalogPage.tsx`): Catalog page using ProductCard with vehicles.
- **parts/page.tsx** (`/app/(site)/parts/page.tsx`): Catalog page using PartCard (ProductCard wrapper).

### Design Decisions

1. **Unified component:** Single ProductCard handles both vehicles and parts by accepting a `type` prop, eliminating duplicate code and styling inconsistencies.

2. **Badge styling by type:** Vehicles use Suzuki brand red (#E60012), parts use neutral zinc. Clear visual distinction without extra UI.

3. **Dynamic button layout:** Supports both single-button (view only) and dual-button (view + add to cart) via `onAddToCart` prop presence, keeping component flexible.

4. **Tailwind-first:** No CSS modules or styled-components. All styling via utility classes for consistency with project design system.

5. **Admin vs. Customer separation:** Admin features (edit/delete) auto-hide when callbacks not provided, keeping customer view clean.
