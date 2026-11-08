import { ogContentType, ogSize, schipholOgImage } from '@/lib/og-image'

export const alt = 'Taxi naar Schiphol voor een vaste prijs - Taxi Rijnvallei'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return schipholOgImage()
}
