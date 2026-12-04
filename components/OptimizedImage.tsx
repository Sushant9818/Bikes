import Image from 'next/image'
import { OptimizedImageProps, getResponsiveSizes } from '@/lib/image-optimization'

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  priority = false,
  fill = false,
  className,
  objectFit,
  objectPosition,
  sizes,
  quality = 75,
}: OptimizedImageProps) {
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        className={className}
        style={{ objectFit, objectPosition }}
        sizes={sizes || getResponsiveSizes('full')}
        quality={quality}
        loading={priority ? 'eager' : 'lazy'}
      />
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={className}
      style={{ objectFit, objectPosition }}
      sizes={sizes}
      quality={quality}
      loading={priority ? 'eager' : 'lazy'}
    />
  )
}

interface PictureImageProps extends OptimizedImageProps {
  srcWebp?: string
  srcJpeg?: string
}

export function PictureImage({
  src,
  srcWebp,
  srcJpeg,
  alt,
  width,
  height,
  priority = false,
  className,
  sizes,
  quality = 75,
}: PictureImageProps) {
  const imageSizes = sizes || getResponsiveSizes('full')

  return (
    <picture>
      <source srcSet={src} type="image/avif" sizes={imageSizes} />
      {srcWebp && <source srcSet={srcWebp} type="image/webp" sizes={imageSizes} />}
      <img
        src={srcJpeg || src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
      />
    </picture>
  )
}
