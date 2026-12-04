export interface ImageVariant {
  src: string
  srcSet: string
  sizes: string
  alt: string
  width: number
  height: number
  priority?: boolean
}

export const IMAGE_VARIANTS = {
  thumbnail: {
    sizes: '(max-width: 640px) 50vw, 25vw',
    widths: [128, 256],
  },
  grid: {
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
    widths: [256, 512, 768, 1024],
  },
  hero: {
    sizes: '100vw',
    widths: [640, 1024, 1536, 1920, 2560],
  },
  detail: {
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 800px',
    widths: [400, 800, 1200],
  },
  card: {
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 25vw',
    widths: [300, 600, 900],
  },
}

export function getImageVariant(variant: keyof typeof IMAGE_VARIANTS, src: string): {
  sizes: string
  widths: number[]
} {
  return IMAGE_VARIANTS[variant] || IMAGE_VARIANTS.grid
}

export function generateSrcSet(src: string, widths: number[]): string {
  return widths
    .map((width) => {
      const url = new URL(src, 'https://example.com')
      url.searchParams.set('w', width.toString())
      return `${url.pathname}${url.search} ${width}w`
    })
    .join(', ')
}

export function getOptimalWidth(containerWidth: number, pixelRatio: number = 2): number {
  const target = containerWidth * pixelRatio
  const widths = [128, 256, 384, 512, 768, 1024, 1280, 1536, 1920, 2560]
  return widths.find((w) => w >= target) || widths[widths.length - 1]
}

export function calculateAspectRatio(width: number, height: number): number {
  return (height / width) * 100
}

export function getResponsiveImageProps(
  src: string,
  alt: string,
  variant: keyof typeof IMAGE_VARIANTS = 'grid'
) {
  const { sizes, widths } = IMAGE_VARIANTS[variant]
  const srcSet = generateSrcSet(src, widths)

  return {
    src,
    srcSet,
    sizes,
    alt,
  }
}

export const IMAGE_ASPECT_RATIOS = {
  square: 1,
  portrait: 1.33,
  landscape: 1.5,
  widescreen: 1.78,
  ultrawide: 2.4,
  productCard: 1.1,
}
