import bmw from '@/public/wagenpark-bmw-3-serie-touring.webp'
import tesla from '@/public/wagenpark-tesla-model-y.webp'
import volvo from '@/public/wagenpark-volvo-v70.webp'
import type { Photo } from '@/components/location-photos'

export interface FleetCar {
  name: string
  description: string
  photo: Photo
}

/** Our cars, on /over-ons. All three take up to 4 passengers with luggage. */
export const FLEET: FleetCar[] = [
  {
    name: 'Tesla Model Y',
    description: 'Volledig elektrisch: stil, comfortabel en met een ruime bagageruimte.',
    photo: {
      src: tesla,
      alt: 'Witte Tesla Model Y van Taxi Rijnvallei met een taxilicht op het dak',
      position: '45% 60%',
    },
  },
  {
    name: 'BMW 3 Serie Touring',
    description: 'Ruime stationwagen met veel plek voor koffers, ideaal voor ritten naar de luchthaven.',
    photo: {
      src: bmw,
      alt: 'Zilvergrijze BMW 3 Serie Touring van Taxi Rijnvallei met een taxilicht op het dak',
      position: '50% 62%',
    },
  },
  {
    name: 'Volvo V70',
    description: 'Comfortabele stationwagen, ook prettig voor langere ritten.',
    photo: {
      src: volvo,
      alt: 'Witte Volvo V70 van Taxi Rijnvallei met een taxilicht op het dak',
      position: '55% 60%',
    },
  },
]
