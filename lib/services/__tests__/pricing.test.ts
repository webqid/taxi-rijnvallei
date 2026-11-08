import { describe, it, expect } from 'vitest'
import {
  isNightTime,
  isWeekendNight,
  calculateLegPrice,
  calculateQuote,
  estimateMeterFareCents,
  findAirport,
  findFixedAirportFare,
  formatPrice,
  formatEuro,
  formatDuration,
  formatDistance,
} from '@/lib/services/pricing'
import { PRICING_CONFIG } from '@/lib/config/pricing'
import type { QuoteRequest, RouteResult } from '@/lib/types/booking'

// ISO string for a given hour in Dutch time on Wednesday 14 January 2026
// (CET, UTC+1), independent of the time zone of the machine running the tests.
function createLocalTimeISO(hour: number, minute: number = 0, day: number = 14): string {
  return new Date(Date.UTC(2026, 0, day, hour - 1, minute)).toISOString()
}

describe('isNightTime', () => {
  it('should return true for 22:00 local time', () => {
    expect(isNightTime(createLocalTimeISO(22, 0))).toBe(true)
  })

  it('should return true for 23:30 local time', () => {
    expect(isNightTime(createLocalTimeISO(23, 30))).toBe(true)
  })

  it('should return true for 05:00 local time', () => {
    expect(isNightTime(createLocalTimeISO(5, 0))).toBe(true)
  })

  it('should return false for 06:00 local time', () => {
    expect(isNightTime(createLocalTimeISO(6, 0))).toBe(false)
  })

  it('should return false for 12:00 local time', () => {
    expect(isNightTime(createLocalTimeISO(12, 0))).toBe(false)
  })

  it('should return false for 21:59 local time', () => {
    expect(isNightTime(createLocalTimeISO(21, 59))).toBe(false)
  })
})

describe('calculateLegPrice', () => {
  const baseRoute: RouteResult = {
    distanceMeters: 10000, // 10 km
    durationSeconds: 900, // 15 min
  }

  it('should calculate base price without extras for standard taxi', () => {
    const pickupAt = createLocalTimeISO(14, 0) // Day time
    const result = calculateLegPrice(baseRoute, pickupAt, false, 2)

    // Should use standard taxi rates for 2 passengers
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Instaptarief'),
        amountCents: PRICING_CONFIG.standaard.baseFeeCents,
      })
    )

    // Distance: 10km * 305 cents = 3050 cents
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Afstand'),
        amountCents: 3050,
      })
    )

    // Duration: 15min * 50 cents = 750 cents
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Rijtijd'),
        amountCents: 750,
      })
    )

    // No luggage surcharge
    const luggageItem = result.breakdown.find((b) => b.label.includes('Bagage'))
    expect(luggageItem).toBeUndefined()

    // No night surcharge
    const nightItem = result.breakdown.find((b) => b.label.includes('Nacht'))
    expect(nightItem).toBeUndefined()
  })

  it('should add luggage surcharge when luggage is true', () => {
    const pickupAt = createLocalTimeISO(14, 0)
    const result = calculateLegPrice(baseRoute, pickupAt, true, 2)

    expect(result.breakdown).toContainEqual({
      label: 'Bagagetoeslag',
      amountCents: PRICING_CONFIG.luggageSurchargeCents,
    })
  })

  it('should use large taxi rates for more than 4 passengers', () => {
    const pickupAt = createLocalTimeISO(14, 0)
    const passengers = 5

    const result = calculateLegPrice(baseRoute, pickupAt, false, passengers)

    // Should use large taxi rates
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Grote taxi'),
        amountCents: PRICING_CONFIG.groot.baseFeeCents,
      })
    )

    // Distance: 10km * 385 cents = 3850 cents
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Afstand'),
        amountCents: 3850,
      })
    )
  })

  it('should use standard taxi rates for 4 passengers', () => {
    const pickupAt = createLocalTimeISO(14, 0)
    const result = calculateLegPrice(baseRoute, pickupAt, false, 4)

    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: expect.stringContaining('Standaard taxi'),
        amountCents: PRICING_CONFIG.standaard.baseFeeCents,
      })
    )
  })

  it('should add night surcharge during night hours', () => {
    const pickupAt = createLocalTimeISO(23, 0) // 23:00 local time
    const result = calculateLegPrice(baseRoute, pickupAt, false, 2)

    const nightItem = result.breakdown.find((b) => b.label.includes('Nacht'))
    expect(nightItem).toBeDefined()
    expect(nightItem!.amountCents).toBeGreaterThan(0)
  })

  it('should calculate correct subtotal', () => {
    const pickupAt = createLocalTimeISO(14, 0)
    const result = calculateLegPrice(baseRoute, pickupAt, false, 2)

    const expectedSubtotal = result.breakdown.reduce((sum, item) => sum + item.amountCents, 0)
    expect(result.subtotalCents).toBe(expectedSubtotal)
  })
})

describe('calculateQuote', () => {
  const baseRoute: RouteResult = {
    distanceMeters: 5000, // 5 km
    durationSeconds: 600, // 10 min
  }

  const baseRequest: QuoteRequest = {
    origin: { label: 'A', lat: 52.0, lon: 5.0 },
    destination: { label: 'B', lat: 52.1, lon: 5.1 },
    stopovers: [],
    pickupAt: createLocalTimeISO(14, 0),
    returnAt: null,
    luggage: false,
    passengers: 2,
  }

  it('should apply minimum fare when calculated price is too low', () => {
    const shortRoute: RouteResult = {
      distanceMeters: 500, // 0.5 km
      durationSeconds: 120, // 2 min
    }

    const result = calculateQuote(shortRoute, null, baseRequest)

    expect(result.totalCents).toBe(PRICING_CONFIG.minimumFareCents)
    expect(result.breakdown).toContainEqual(
      expect.objectContaining({
        label: 'Opslag minimumtarief',
      })
    )
  })

  it('should not apply minimum fare when price exceeds it', () => {
    const result = calculateQuote(baseRoute, null, baseRequest)

    const minimumItem = result.breakdown.find((b) => b.label.includes('minimum'))
    expect(minimumItem).toBeUndefined()
    expect(result.totalCents).toBeGreaterThanOrEqual(PRICING_CONFIG.minimumFareCents)
  })

  it('should calculate return trip correctly', () => {
    const requestWithReturn: QuoteRequest = {
      ...baseRequest,
      returnAt: createLocalTimeISO(18, 0),
    }

    const result = calculateQuote(baseRoute, baseRoute, requestWithReturn)

    // Should have items for both legs
    const heenItems = result.breakdown.filter((b) => b.label.includes('Heenreis'))
    const terugItems = result.breakdown.filter((b) => b.label.includes('Terugreis'))

    expect(heenItems.length).toBeGreaterThan(0)
    expect(terugItems.length).toBeGreaterThan(0)

    // Total distance should be doubled
    expect(result.distanceMeters).toBe(baseRoute.distanceMeters * 2)
    expect(result.durationSeconds).toBe(baseRoute.durationSeconds * 2)
  })

  it('should handle all extras combined', () => {
    const nightRequest: QuoteRequest = {
      ...baseRequest,
      pickupAt: createLocalTimeISO(23, 0),
      luggage: true,
      passengers: 6,
    }

    const result = calculateQuote(baseRoute, null, nightRequest)

    // Should have luggage
    expect(result.breakdown.some((b) => b.label.includes('Bagage'))).toBe(true)

    // Should use large taxi rates for 6 passengers
    expect(result.breakdown.some((b) => b.label.includes('Grote taxi'))).toBe(true)

    // Should have night surcharge
    expect(result.breakdown.some((b) => b.label.includes('Nacht'))).toBe(true)
  })
})

describe('formatPrice', () => {
  it('should format cents to EUR', () => {
    expect(formatPrice(1500)).toMatch(/15[,.]00/)
  })

  it('should handle zero', () => {
    expect(formatPrice(0)).toMatch(/0[,.]00/)
  })

  it('should handle large amounts', () => {
    expect(formatPrice(123456)).toMatch(/1[.,]?234[,.]56/)
  })

  it('writes the euro sign without a space, like formatEuro', () => {
    expect(formatPrice(1656)).toBe('€16,56')
    expect(formatPrice(123456)).toBe('€1.234,56')
  })
})

describe('formatDuration', () => {
  it('should format minutes only', () => {
    expect(formatDuration(900)).toBe('15 min')
  })

  it('should format hours and minutes', () => {
    expect(formatDuration(3900)).toBe('1 uur 5 min')
  })

  it('should handle zero', () => {
    expect(formatDuration(0)).toBe('0 min')
  })
})

describe('formatDistance', () => {
  it('should format meters to km with a Dutch decimal comma', () => {
    expect(formatDistance(10000)).toBe('10,0 km')
  })

  it('should handle decimals', () => {
    expect(formatDistance(15500)).toBe('15,5 km')
  })
})

describe('isWeekendNight', () => {
  it('should be true on Saturday 03:00', () => {
    expect(isWeekendNight(createLocalTimeISO(3, 0, 17))).toBe(true)
  })

  it('should be true on Sunday 01:30', () => {
    expect(isWeekendNight(createLocalTimeISO(1, 30, 18))).toBe(true)
  })

  it('should be false on Saturday 05:00', () => {
    expect(isWeekendNight(createLocalTimeISO(5, 0, 17))).toBe(false)
  })

  it('should be false on a weekday night', () => {
    expect(isWeekendNight(createLocalTimeISO(3, 0, 14))).toBe(false)
  })
})

describe('estimateMeterFareCents', () => {
  it('should use the standard taximeter rates', () => {
    // 415 + 3.6 km * 305 + 7 min * 50 = 415 + 1098 + 350
    expect(estimateMeterFareCents(3.6, 7)).toBe(1863)
  })

  it('should apply the minimum fare', () => {
    expect(estimateMeterFareCents(0.5, 1)).toBe(PRICING_CONFIG.minimumFareCents)
  })
})

describe('fixed airport fares', () => {
  const schiphol = { label: 'Schiphol (Amsterdam Airport)', lat: 52.3096, lon: 4.7622 }
  const bennekom = { label: 'Dorpsstraat 1, 6721 JK, Bennekom', lat: 51.9987, lon: 5.6757, city: 'Bennekom' }
  const lunteren = { label: 'Dorpsstraat 10, 6741 AM, Lunteren', lat: 52.0853, lon: 5.6202 }
  const utrecht = { label: 'Stationsplein, 3511 ED, Utrecht', lat: 52.0894, lon: 5.1098, city: 'Utrecht' }
  const airportRoute: RouteResult = { distanceMeters: 90600, durationSeconds: 4380 }

  const airportRequest: QuoteRequest = {
    origin: bennekom,
    destination: schiphol,
    stopovers: [],
    pickupAt: createLocalTimeISO(14, 0),
    returnAt: null,
    luggage: true,
    passengers: 2,
  }

  it('should recognise an airport by its coordinates', () => {
    expect(findAirport(schiphol)?.id).toBe('schiphol')
    expect(findAirport(bennekom)).toBeUndefined()
  })

  it('should find the drop-off fare from a fare region', () => {
    const fare = findFixedAirportFare(bennekom, schiphol, 2)
    expect(fare?.direction).toBe('dropOff')
    expect(fare?.fare.dropOff).toBe(150)
  })

  it('should read the place from the label when the city is missing', () => {
    const fare = findFixedAirportFare(schiphol, lunteren, 4)
    expect(fare?.direction).toBe('pickUp')
    expect(fare?.fare.pickUp).toBe(170)
  })

  it('should not use a fixed fare outside the fare regions or for a large taxi', () => {
    expect(findFixedAirportFare(utrecht, schiphol, 2)).toBeNull()
    expect(findFixedAirportFare(bennekom, schiphol, 5)).toBeNull()
  })

  it('should quote the fixed fare instead of the taximeter', () => {
    const result = calculateQuote(airportRoute, null, airportRequest)
    expect(result.pricing).toBe('fixed')
    expect(result.totalCents).toBe(15000)
    expect(result.breakdown).toHaveLength(1)
  })

  it('should quote the round-trip fare and mention the free waiting time', () => {
    const result = calculateQuote(airportRoute, airportRoute, {
      ...airportRequest,
      returnAt: createLocalTimeISO(18, 0, 21),
    })
    expect(result.totalCents).toBe(30000)
    expect(result.notes.some((note) => note.includes('45 minuten gratis wachttijd'))).toBe(true)
  })

  it('should warn about higher fares on weekend nights', () => {
    const result = calculateQuote(airportRoute, null, {
      ...airportRequest,
      pickupAt: createLocalTimeISO(3, 0, 17),
    })
    expect(result.notes.some((note) => note.includes('zaterdag- en zondagochtend'))).toBe(true)
  })

  it('should fall back to the taximeter when there is a stopover', () => {
    const result = calculateQuote(airportRoute, null, { ...airportRequest, stopovers: [lunteren] })
    expect(result.pricing).toBe('meter')
  })
})

describe('formatEuro', () => {
  it('should format whole euros like the tariff tables', () => {
    expect(formatEuro(150)).toBe('€150')
    expect(formatEuro(17.4)).toBe('€17')
  })
})
