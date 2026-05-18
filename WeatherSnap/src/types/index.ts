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
  id: string;
  weather: Weather;
  imagePath: string;
  compressedImagePath: string;
  notes: string;
  originalSize: number;
  compressedSize: number;
  createdAt: Date;
}
