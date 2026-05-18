import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { deleteAsync } from 'expo-file-system/legacy';

import { initDatabase, saveReport as saveReportToDb } from '../services/database';
import type { Weather } from '../types';
import type { Report } from '../types';

export interface DraftReport {
	weather: Weather | null;
	imagePath: string | null;
	compressedImagePath: string | null;
	originalSize: number | null;
	compressedSize: number | null;
	notes: string | null;
}

interface ReportState {
	draftReport: DraftReport | null;
	isSaving: boolean;
	error: string | null;
	startDraft: (weather: Weather) => void;
	updateDraftImage: (
		imagePath: string,
		compressedImagePath: string,
		originalSize: number,
		compressedSize: number
	) => void;
	updateDraftNotes: (notes: string) => void;
	clearDraft: () => void;
	clearError: () => void;
	saveReport: () => Promise<void>;
}

async function deleteDraftFile(fileUri: string | null) {
	if (!fileUri) {
		return;
	}

	try {
		await deleteAsync(fileUri, { idempotent: true });
	} catch (err) {
		console.warn('Failed to delete draft file:', fileUri, err);
	}
}

export const useReportStore = create<ReportState>()(
	persist(
		(set, get) => ({
			draftReport: null,
			isSaving: false,
			error: null,

			startDraft: (weather) => {
				const { draftReport } = get();
				if (draftReport || !weather) {
					return;
				}

				set({
					draftReport: {
						weather,
						imagePath: null,
						compressedImagePath: null,
						originalSize: null,
						compressedSize: null,
						notes: null,
					},
				});
			},

			updateDraftImage: (imagePath, compressedImagePath, originalSize, compressedSize) => {
				const { draftReport } = get();
				if (!draftReport) {
					return;
				}

				set({
					draftReport: {
						...draftReport,
						imagePath,
						compressedImagePath,
						originalSize,
						compressedSize,
					},
				});
			},

			updateDraftNotes: (notes) => {
				const { draftReport } = get();
				if (!draftReport) {
					return;
				}

				set({
					draftReport: {
						...draftReport,
						notes,
					},
				});
			},

			clearDraft: () => set({ draftReport: null, error: null }),

			clearError: () => set({ error: null }),

			saveReport: async () => {
				const { draftReport } = get();

				if (
					!draftReport ||
					!draftReport.weather ||
					!draftReport.imagePath ||
					!draftReport.compressedImagePath ||
					draftReport.originalSize == null ||
					draftReport.compressedSize == null
				) {
					set({ error: 'Capture a photo before saving', isSaving: false });
					throw new Error('Capture a photo before saving');
				}

				set({ isSaving: true, error: null });

				try {
					initDatabase();

					const reportPayload: Omit<Report, 'id'> = {
						cityName: draftReport.weather.city.name,
						country: draftReport.weather.city.country,
						temperature: draftReport.weather.temperature,
						condition: draftReport.weather.condition,
						humidity: draftReport.weather.humidity,
						windSpeed: draftReport.weather.windSpeed,
						pressure: draftReport.weather.pressure,
						imagePath: draftReport.imagePath,
						compressedImagePath: draftReport.compressedImagePath,
						originalSize: draftReport.originalSize,
						compressedSize: draftReport.compressedSize,
						notes: draftReport.notes ?? '',
						createdAt: new Date().toISOString(),
					};

					await saveReportToDb(reportPayload);

					await deleteDraftFile(draftReport.imagePath);
					await deleteDraftFile(draftReport.compressedImagePath);

					set({ isSaving: false });
					get().clearDraft();
				} catch (err: any) {
					set({ error: err?.message ?? 'Failed to save report', isSaving: false });
					throw err;
				}
			},
		}),
		{
			name: 'report-draft',
			storage: createJSONStorage(() => AsyncStorage),
			partialize: (state) => ({
				draftReport: state.draftReport,
			}),
		}
	)
);
