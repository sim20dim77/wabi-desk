import type { City } from '@/types/city'

export const DEFAULT_CITY: City = {
  id: 524901,
  name: 'Москва',
  country: 'Россия',
  latitude: 55.7558,
  longitude: 37.6173,
  timezone: 'Europe/Moscow',
}

export const POPULAR_CITIES: City[] = [
  {
    id: 536203,
    name: 'Санкт-Петербург',
    country: 'Россия',
    countryCode: 'RU',
    latitude: 59.9343,
    longitude: 30.3351,
    timezone: 'Europe/Moscow',
  },
  {
    id: 2643743,
    name: 'Лондон',
    country: 'Великобритания',
    countryCode: 'GB',
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: 'Europe/London',
  },
  {
    id: 1850147,
    name: 'Токио',
    country: 'Япония',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 5128581,
    name: 'Нью-Йорк',
    country: 'США',
    countryCode: 'US',
    latitude: 40.7143,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: 2988507,
    name: 'Париж',
    country: 'Франция',
    countryCode: 'FR',
    latitude: 48.8534,
    longitude: 2.3488,
    timezone: 'Europe/Paris',
  },
  {
    id: 745044,
    name: 'Стамбул',
    country: 'Турция',
    countryCode: 'TR',
    latitude: 41.0082,
    longitude: 28.9784,
    timezone: 'Europe/Istanbul',
  },
]
