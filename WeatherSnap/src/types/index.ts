/**
 * City interface for location data
 */
export interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

/**
 * Weather interface for current weather conditions
 */
export interface Weather {
  city: City;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
}

/**
 * Report interface for weather report entries
 */
export interface Report {
  id: number;
  cityName: string;
  country: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  imagePath: string;
  compressedImagePath: string;
  originalSize: number;
  compressedSize: number;
  notes: string;
  createdAt: string;
}
