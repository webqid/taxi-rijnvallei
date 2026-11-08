import { ImageResponse } from 'next/og'
import { SteeringWheelIcon } from '@/components/steering-wheel'

/**
 * /logo.png: the steering-wheel logo as a square PNG, for the structured data
 * (Google wants a raster logo of at least 112 × 112 px) and for sharing.
 * Generated once at build time.
 */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fbbf24',
        }}
      >
        <SteeringWheelIcon width="360" height="360" stroke="#171717" strokeWidth={1.8} />
      </div>
    ),
    { width: 512, height: 512 },
  )
}
