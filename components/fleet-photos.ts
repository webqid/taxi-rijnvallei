import bmw from '@/public/wagenpark-bmw-3-serie-touring.webp'
import tesla from '@/public/wagenpark-tesla-model-y.webp'
import volvo from '@/public/wagenpark-volvo-v70.webp'
import type { Photo } from '@/components/location-photos'

export interface FleetCar {
  id: string
  description: string
  photo: Photo
}

/** Our cars, on /over-ons, shown without model names. All three take up to 4 passengers with luggage. */
export const FLEET: FleetCar[] = [
  {
    id: 'tesla',
    description: 'Volledig elektrisch: stil, comfortabel en met een ruime bagageruimte.',
    photo: {
      src: tesla,
      alt: 'Witte elektrische SUV van Taxi Rijnvallei met een taxilicht op het dak',
      position: '45% 60%',
    },
  },
  {
    id: 'bmw',
    description: 'Ruime stationwagen met veel plek voor koffers, ideaal voor ritten naar de luchthaven.',
    photo: {
      src: bmw,
      alt: 'Zilvergrijze stationwagen van Taxi Rijnvallei met een taxilicht op het dak',
      position: '50% 62%',
    },
  },
  {
    id: 'volvo',
    description: 'Comfortabele stationwagen, ook prettig voor langere ritten.',
    photo: {
      src: volvo,
      alt: 'Witte stationwagen van Taxi Rijnvallei met een taxilicht op het dak',
      position: '55% 60%',
    },
  },
]
