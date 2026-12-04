export function getBlurDataURL(width: number = 10, height: number = 10, color: string = 'e4e4e7'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect fill="#${color}" width="${width}" height="${height}"/></svg>`
  const base64 = Buffer.from(svg).toString('base64')
  return `data:image/svg+xml;base64,${base64}`
}

export const PLACEHOLDER_BLUR_DATA_URL = getBlurDataURL(10, 10, 'e4e4e7')
export const PRODUCT_BLUR_DATA_URL = getBlurDataURL(10, 8, 'f4f4f5')
export const HERO_BLUR_DATA_URL = getBlurDataURL(10, 6, 'd4d4d8')
