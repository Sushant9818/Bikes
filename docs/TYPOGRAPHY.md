# Typography Hierarchy

Standardized typography system for Suzuki Bike e-commerce platform. All headings and text scales follow this guide to maintain visual consistency across light and dark modes.

## Heading Scales

### H1 - Page Title
Primary page heading for main sections (home, products, admin pages).

**Light Mode:**
```tsx
<h1 className="text-4xl font-bold text-zinc-900">Page Title</h1>
```

**Dark Mode:**
```tsx
<h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">Page Title</h1>
```

**Responsive:**
```tsx
<h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-900 dark:text-zinc-100">
  Page Title
</h1>
```

**Specifications:**
- Base size: 36px (text-4xl)
- Font weight: 700 (bold)
- Line height: 1.33 (default)
- Margin bottom: mb-4 or mb-6
- Used for: Page titles, main sections

---

### H2 - Section Heading
Major subsections within a page.

**Light Mode:**
```tsx
<h2 className="text-2xl font-bold text-zinc-900">Section Heading</h2>
```

**Dark Mode:**
```tsx
<h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Section Heading</h2>
```

**Responsive:**
```tsx
<h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
  Section Heading
</h2>
```

**Specifications:**
- Base size: 28px (text-2xl)
- Font weight: 700 (bold)
- Margin bottom: mb-3 or mb-4
- Used for: Section headers, subsection titles, table headings

---

### H3 - Subsection Heading
Tertiary headings for smaller sections.

**Light Mode:**
```tsx
<h3 className="text-lg font-bold text-zinc-900">Subsection Heading</h3>
```

**Dark Mode:**
```tsx
<h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Subsection Heading</h3>
```

**Specifications:**
- Base size: 20px (text-lg)
- Font weight: 700 (bold)
- Margin bottom: mb-2 or mb-3
- Used for: Card titles, form group labels, sub-headings

---

## Body Text Scales

### Body - Default
Main paragraph and content text.

**Light Mode:**
```tsx
<p className="text-base text-zinc-700">Body text content</p>
```

**Dark Mode:**
```tsx
<p className="text-base text-zinc-700 dark:text-zinc-300">Body text content</p>
```

**Specifications:**
- Size: 16px (text-base)
- Color: zinc-700 (light) / zinc-300 (dark)
- Line height: 1.5 (default for readability)
- Used for: Paragraphs, descriptions, standard content

---

### Body - Small
Secondary text, captions, helper text.

**Light Mode:**
```tsx
<p className="text-sm text-zinc-600">Small text or caption</p>
```

**Dark Mode:**
```tsx
<p className="text-sm text-zinc-600 dark:text-zinc-400">Small text or caption</p>
```

**Specifications:**
- Size: 14px (text-sm)
- Color: zinc-600 (light) / zinc-400 (dark)
- Used for: Captions, timestamps, helper text, metadata

---

### Body - Tiny
Minimal labels, badges, footnotes.

**Light Mode:**
```tsx
<span className="text-xs text-zinc-500">Tiny text</span>
```

**Dark Mode:**
```tsx
<span className="text-xs text-zinc-500 dark:text-zinc-500">Tiny text</span>
```

**Specifications:**
- Size: 12px (text-xs)
- Color: zinc-500
- Used for: Badges, labels, footnotes

---

## Color Specifications

All text must meet WCAG 2.1 AA contrast requirements (4.5:1 minimum for normal text, 3:1 for large text).

### Primary Text
- Light: `text-zinc-900` (100% black)
- Dark: `text-zinc-100` (nearly white)

### Secondary Text
- Light: `text-zinc-700` (77% contrast)
- Dark: `text-zinc-300` (Increased from zinc-400 for 5.3:1 contrast)

### Tertiary Text
- Light: `text-zinc-600` (66% contrast)
- Dark: `text-zinc-400` (60% contrast)

### Minimal Text
- Light: `text-zinc-500` (54% contrast)
- Dark: `text-zinc-500` (54% contrast)

---

## Accent Colors

### Brand Red (Suzuki)
```tsx
<h1 className="text-4xl font-bold text-[#C70010]">Red heading</h1>
```

**Specifications:**
- Color: `#C70010`
- Usage: Prices, action headlines, brand emphasis
- Contrast: 7.5:1 (excellent)

---

## Common Patterns

### Page Header
```tsx
<div className="mb-8">
  <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
    Page Title
  </h1>
  <p className="text-zinc-600 dark:text-zinc-400">Optional subtitle or description</p>
</div>
```

### Card Title
```tsx
<div>
  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
    Card Title
  </h3>
  <p className="text-sm text-zinc-600 dark:text-zinc-400">Card description</p>
</div>
```

### Price Display
```tsx
<p className="text-3xl font-bold text-[#C70010] mb-4">
  ₹{formatNPR(price)}
</p>
```

### Admin Dashboard Header
```tsx
<div className="flex items-center justify-between mb-8">
  <div>
    <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Section</h1>
    <p className="text-zinc-600 dark:text-zinc-400 mt-2">{itemCount} items</p>
  </div>
</div>
```

---

## Implementation Guidelines

1. **Always pair heading with dark mode**: Use `dark:text-zinc-100` on all headings
2. **Maintain hierarchy**: Never skip heading levels (h1 → h2 → h3)
3. **Consistent spacing**: Use standardized margin scales (mb-2, mb-3, mb-4, mb-6)
4. **Contrast compliance**: All text must pass WCAG 2.1 AA (verify with aXe or similar)
5. **Responsive scaling**: Use responsive text sizes for mobile-first approach
6. **Test in both modes**: Always verify appearance in light and dark modes

---

## Migration Guide

### Old Pattern
```tsx
<h1 className="text-3xl font-bold">Title</h1>
<p className="text-zinc-500">Description</p>
```

### New Pattern
```tsx
<h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">Title</h1>
<p className="text-zinc-600 dark:text-zinc-400">Description</p>
```

---

## Examples by Page Type

### Product Detail Page
```tsx
<h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
  {vehicle.modelName}
</h1>
<p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4">
  Suzuki · {vehicle.year}
</p>
<p className="text-3xl font-bold text-[#C70010] mb-6">
  {formatNPR(vehicle.price)}
</p>
```

### Admin Dashboard
```tsx
<h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-8">
  Orders
</h1>
<h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">
  Recent Activity
</h2>
```

### Form Section
```tsx
<div className="mb-6">
  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
    Billing Address
  </h3>
  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
    Enter your shipping details
  </p>
  {/* Form fields */}
</div>
```

---

## Accessibility Checklist

- [ ] All headings have appropriate semantic HTML (`<h1>` through `<h3>`)
- [ ] Heading hierarchy is never skipped
- [ ] All text meets WCAG 2.1 AA contrast (4.5:1 minimum)
- [ ] Font sizes are not smaller than 12px for body text
- [ ] Line height is at least 1.5 for paragraph text
- [ ] Color is not the only way to convey information
- [ ] Text is tested in both light and dark modes
- [ ] Responsive text scales appropriately on mobile

---

## Tools & References

- **Contrast Checker**: https://www.tpgi.com/color-contrast-checker/
- **Tailwind Documentation**: https://tailwindcss.com/docs/font-size
- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **WebAIM**: https://webaim.org/resources/contrastchecker/
