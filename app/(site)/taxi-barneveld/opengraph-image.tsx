import { locationOgImage, ogContentType, ogSize } from '@/lib/og-image'

export const alt = 'Taxi Barneveld - Taxi Rijnvallei'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return locationOgImage('taxi-barneveld')
}
