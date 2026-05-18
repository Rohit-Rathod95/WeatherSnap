import axios from 'axios';
import { City, Weather } from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const searchCache = new Map<string, City[]>();

export async function searchCities(query: string): Promise<City[]> {
	const key = (query || '').trim().toLowerCase();
	if (!key) return [];
	if (searchCache.has(key)) return searchCache.get(key)!;

	try {
		const res = await axios.get(GEOCODING_URL, {
			params: { name: query, count: 5, language: 'en', format: 'json' },
		});

		const results = res.data?.results ?? [];
		const cities: City[] = results.map((r: any) => ({
			id: r.id ? String(r.id) : `${r.latitude},${r.longitude}`,
			name: r.name ?? '',
			country: r.country ?? r.country_code ?? '',
			latitude: Number(r.latitude),
			longitude: Number(r.longitude),
		}));

		searchCache.set(key, cities);
		return cities;
	} catch (err) {
		throw new Error('Failed to search cities');
	}
}

function mapWeatherCode(code: number | string): string {
	const c = Number(code);
	if (c === 0) return 'Clear Sky';
	if (c === 1 || c === 2 || c === 3) return 'Partly Cloudy';
	if (c === 45 || c === 48) return 'Foggy';
	if (c === 51 || c === 53 || c === 55) return 'Drizzle';
	if (c === 61 || c === 63 || c === 65) return 'Rain';
	if (c === 71 || c === 73 || c === 75) return 'Snow';
	if (c === 95) return 'Thunderstorm';
	return 'Unknown';
}

export async function fetchWeather(city: City): Promise<Weather> {
	try {
		const params: any = {
			latitude: city.latitude,
			longitude: city.longitude,
			current_weather: true,
			hourly: 'relativehumidity_2m,surface_pressure',
			timezone: 'auto',
		};

		const res = await axios.get(FORECAST_URL, { params });
		const data = res.data || {};

		const current = data.current_weather ?? {};
		const temperature = Number(current.temperature ?? 0);
		const windSpeed = Number(current.windspeed ?? current.wind_speed ?? 0);
		const weatherCode = current.weathercode ?? current.weather_code ?? current.weather;

		let humidity = 0;
		let pressure = 0;

		if (data.hourly && Array.isArray(data.hourly.time)) {
			const times: string[] = data.hourly.time;
			const idx = current.time ? times.indexOf(current.time) : -1;
			const useIdx = idx >= 0 ? idx : times.length - 1;

			const rh = data.hourly.relativehumidity_2m ?? [];
			const sp = data.hourly.surface_pressure ?? [];

			humidity = Number(rh[useIdx] ?? 0);
			pressure = Number(sp[useIdx] ?? 0);
		}

		const condition = mapWeatherCode(weatherCode);

		const weather: Weather = {
			city,
			temperature,
			condition,
			humidity,
			windSpeed,
			pressure,
		};

		return weather;
	} catch (err) {
		throw new Error('Failed to fetch weather');
	}
}
