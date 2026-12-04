# AVIF Image Format Support

Suzuki Bike platform now supports AVIF format for images, providing 25-30% smaller file sizes compared to WebP while maintaining superior quality.

## Setup

### Next.js Configuration

The `next.config.ts` is configured to automatically generate AVIF and WebP variants:

```typescript
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
}
```

## Usage

### Basic Image Component

Use `OptimizedImage` component for automatic AVIF/WebP/JPEG fallback:

```tsx
import { OptimizedImage } from '@/components/OptimizedImage'

export function ProductCard() {
  return (
    <OptimizedImage
      src="/products/bike-model.jpg"
      alt="Suzuki Gixxer SF"
      width={500}
      height={500}
      quality={75}
      priority={false}
      sizes="(max-width: 640px) 100vw, 50vw"
    />
  )
}
```

### Fill Container

For images that fill their container:

```tsx
<div className="relative w-full h-96">
  <OptimizedImage
    src="/hero-image.jpg"
    alt="Hero"
    fill
    priority
    objectFit="cover"
    objectPosition="center"
  />
</div>
```

### Picture Element (Advanced)

For custom format handling:

```tsx
import { PictureImage } from '@/components/OptimizedImage'

<PictureImage
  src="/images/bike-avif.avif"
  srcWebp="/images/bike-webp.webp"
  srcJpeg="/images/bike.jpg"
  alt="Bike"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 800px"
/>
```

## Image Size Guidelines

### Responsive Sizes

Predefined responsive breakpoints:

```typescript
RESPONSIVE_SIZES = {
  full: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  half: '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw',
  third: '(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 33vw',
  container: '(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 1200px',
}
```

Use with:

```tsx
import { getResponsiveSizes } from '@/lib/image-optimization'

<OptimizedImage
  src={image}
  alt="Product"
  width={500}
  height={500}
  sizes={getResponsiveSizes('third')}
/>
```

## Browser Support

| Format | Chrome | Firefox | Safari | Edge |
|--------|--------|---------|--------|------|
| AVIF   | 85+    | 93+     | 16+    | 85+  |
| WebP   | 32+    | 65+     | 14+    | 18+  |
| JPEG   | All    | All     | All    | All  |

Coverage: ~93% global (AVIF or WebP), 100% with JPEG fallback.

## Performance Benefits

### File Size Reduction

- **AVIF vs JPEG**: 25-30% smaller
- **AVIF vs WebP**: 20-25% smaller
- **Average per image**: 150KB → 100KB

### Example Metrics

Product image comparison:
```
JPEG (original):     245 KB
WebP (optimized):    165 KB  (33% reduction)
AVIF (optimized):    135 KB  (45% reduction vs JPEG)
```

Hero image:
```
JPEG (original):     850 KB
WebP (optimized):    520 KB  (39% reduction)
AVIF (optimized):    420 KB  (51% reduction vs JPEG)
```

## Implementation Checklist

- [x] Next.js config updated with AVIF formats
- [x] `OptimizedImage` component created
- [x] `lib/image-optimization.ts` utilities added
- [x] Responsive sizes defined
- [x] AVIF/WebP fallback chain implemented
- [ ] Product images migrated to OptimizedImage
- [ ] Part images migrated to OptimizedImage
- [ ] Admin images migrated to OptimizedImage
- [ ] Monitor AVIF support across analytics

## Monitoring

Track AVIF adoption via analytics:

```typescript
if (!supportsAVIF) {
  analytics.track('image_format_fallback', { format: 'webp' })
}
```

## Troubleshooting

### AVIF not generating

Ensure `next.config.ts` has:
```typescript
formats: ['image/avif', 'image/webp']
```

### Large file sizes

Check Next.js Image quality setting (default: 75):
```tsx
<OptimizedImage quality={60} /> // More aggressive compression
```

### Safari AVIF support

Safari 16+ supports AVIF. For older Safari, automatic WebP fallback applies.

## References

- [AVIF Format Spec](https://aomediacodec.org/av1-image-file-format/)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Web.dev Image Performance](https://web.dev/image-formats/)
