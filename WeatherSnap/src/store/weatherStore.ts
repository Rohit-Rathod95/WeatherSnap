import { create } from 'zustand';
import { City, Weather } from '../types';
import { searchCities as apiSearchCities, fetchWeather as apiFetchWeather } from '../services/weatherApi';

interface WeatherState {
	cities: City[];
	selectedCity: City | null;
	weather: Weather | null;
	isLoadingCities: boolean;
	isLoadingWeather: boolean;
	error: string | null;
	searchCities: (query: string) => Promise<void>;
	fetchWeather: (city: City) => Promise<void>;
	clearError: () => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
	cities: [],
	selectedCity: null,
	weather: null,
	isLoadingCities: false,
	isLoadingWeather: false,
	error: null,

	searchCities: async (query: string) => {
		set({ isLoadingCities: true, error: null, cities: [] });
		try {
			const results = await apiSearchCities(query);
			set({ cities: results, isLoadingCities: false });
		} catch (err: any) {
			set({ error: err?.message ?? 'Failed to search', isLoadingCities: false });
		}
	},

	fetchWeather: async (city: City) => {
		set({ isLoadingWeather: true, error: null, selectedCity: city });
		try {
			const w = await apiFetchWeather(city);
			set({ weather: w, isLoadingWeather: false });
		} catch (err: any) {
			set({ error: err?.message ?? 'Failed to fetch weather', isLoadingWeather: false });
		}
	},

	clearError: () => set({ error: null }),
}));
