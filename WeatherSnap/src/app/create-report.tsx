import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import {
	Animated,
	Image,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useReportStore } from '../store/reportStore';
import { useWeatherStore } from '../store/weatherStore';

const COLORS = {
	background: '#1a1a2e',
	card: '#16213e',
	accent: '#a8b545',
	primaryText: '#ffffff',
	secondaryText: '#888888',
};

function formatBytes(bytes: number) {
	if (!bytes || bytes <= 0) {
		return '0 KB';
	}

	const units = ['B', 'KB', 'MB', 'GB'];
	const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
	const value = bytes / 1024 ** index;
	return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export default function CreateReportScreen() {
	const router = useRouter();
	const fadeAnim = useRef(new Animated.Value(0)).current;

	const weather = useWeatherStore((state) => state.weather);
	const draftReport = useReportStore((state) => state.draftReport);
	const isSaving = useReportStore((state) => state.isSaving);
	const error = useReportStore((state) => state.error);
	const startDraft = useReportStore((state) => state.startDraft);
	const updateDraftNotes = useReportStore((state) => state.updateDraftNotes);
	const clearDraft = useReportStore((state) => state.clearDraft);
	const clearError = useReportStore((state) => state.clearError);
	const saveReport = useReportStore((state) => state.saveReport);

	useEffect(() => {
		if (weather) {
			startDraft(weather);
		}
	}, [weather, startDraft]);

	useEffect(() => {
		if (draftReport?.compressedImagePath) {
			fadeAnim.setValue(0);
			Animated.timing(fadeAnim, {
				toValue: 1,
				duration: 280,
				useNativeDriver: true,
			}).start();
			return;
		}

		fadeAnim.setValue(0);
	}, [draftReport?.compressedImagePath, fadeAnim]);

	const activeWeather = draftReport?.weather ?? weather;
	const notes = draftReport?.notes ?? '';
	const capturedImage = draftReport;

	const handleSave = async () => {
		try {
			await saveReport();
			router.replace('/saved-reports');
		} catch {
			// error state is already set in the store
		}
	};

	const handleCapturePhoto = () => {
		clearError();
		router.push('/camera');
	};

	const handleBack = () => {
		clearDraft();
		router.back();
	};

	const isSaveDisabled = !capturedImage?.compressedImagePath || isSaving;

	return (
		<View style={styles.screen}>
			<StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
			<SafeAreaView style={styles.safeArea}>
				<KeyboardAvoidingView
					style={styles.flex}
					behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				>
					<ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
						<View style={styles.headerRow}>
							<View style={styles.headerCopy}>
								<Text style={styles.title}>Create Report</Text>
								<Text style={styles.subtitle}>Capture, compress, annotate</Text>
							</View>

							<Pressable onPress={handleBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
								<Text style={styles.backButtonText}>Back</Text>
							</Pressable>
						</View>

						<View style={styles.card}>
							<View style={styles.summaryRow}>
								<View style={styles.summaryLeft}>
									<Text style={styles.cityName} numberOfLines={1}>
										{activeWeather ? activeWeather.city.name : 'No weather selected'}
									</Text>
									<Text style={styles.cityCountry} numberOfLines={1}>
										{activeWeather ? activeWeather.city.country : 'Pick a city from WeatherSnap'}
									</Text>
								</View>
								<Text style={styles.temperature}>
									{activeWeather ? `${Math.round(activeWeather.temperature)}°C` : '--'}
								</Text>
							</View>

							<Text style={styles.condition}>{activeWeather ? activeWeather.condition : 'Weather summary will appear here'}</Text>

							<View style={styles.chipsRow}>
								<View style={styles.chip}>
									<Text style={styles.chipLabel}>Humidity</Text>
									<Text style={styles.chipValue}>{activeWeather ? `${Math.round(activeWeather.humidity)}%` : '--'}</Text>
								</View>
								<View style={styles.chip}>
									<Text style={styles.chipLabel}>Wind</Text>
									<Text style={styles.chipValue}>{activeWeather ? `${Math.round(activeWeather.windSpeed)} km/h` : '--'}</Text>
								</View>
								<View style={styles.chip}>
									<Text style={styles.chipLabel}>Pressure</Text>
									<Text style={styles.chipValue}>{activeWeather ? `${Math.round(activeWeather.pressure)} hPa` : '--'}</Text>
								</View>
							</View>
						</View>

						<View style={styles.imageSection}>
							<Text style={styles.sectionLabel}>Image Preview</Text>
							{capturedImage?.compressedImagePath ? (
								<>
									<View style={styles.imageFrame}>
										<Animated.Image
											source={{ uri: capturedImage.compressedImagePath }}
											style={[styles.previewImage, { opacity: fadeAnim }]}
											resizeMode="cover"
										/>
									</View>
									<View style={styles.sizeRow}>
										<Text style={styles.sizeText}>Original size: {formatBytes(capturedImage.originalSize ?? 0)}</Text>
										<Text style={styles.sizeText}>Compressed size: {formatBytes(capturedImage.compressedSize ?? 0)}</Text>
									</View>
								</>
							) : (
								<View style={styles.placeholderBox}>
									<Text style={styles.placeholderText}>Photo preview</Text>
								</View>
							)}

							<Pressable onPress={handleCapturePhoto} style={({ pressed }) => [styles.actionButton, pressed && styles.buttonPressed]}>
								<Text style={styles.actionButtonText}>Capture Photo</Text>
							</Pressable>
						</View>

						<View style={styles.notesCard}>
							<Text style={styles.sectionLabel}>Field Notes</Text>
							<TextInput
								value={notes}
								onChangeText={updateDraftNotes}
								placeholder="Notes..."
								placeholderTextColor={COLORS.secondaryText}
								multiline
								textAlignVertical="top"
								style={styles.notesInput}
							/>
						</View>

						{error ? <Text style={styles.errorText}>{error}</Text> : null}

						<Pressable
							onPress={handleSave}
							disabled={isSaveDisabled}
							style={({ pressed }) => [
								styles.saveButton,
								isSaveDisabled && styles.saveButtonDisabled,
								pressed && !isSaveDisabled && styles.buttonPressed,
							]}
						>
							<Text style={[styles.saveButtonText, isSaveDisabled && styles.saveButtonTextDisabled]}>
								{isSaving ? 'Saving...' : 'Save Report'}
							</Text>
						</Pressable>
					</ScrollView>
				</KeyboardAvoidingView>
			</SafeAreaView>
		</View>
	);
}

const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: COLORS.background,
	},
	flex: {
		flex: 1,
	},
	safeArea: {
		flex: 1,
		backgroundColor: COLORS.background,
	},
	content: {
		paddingHorizontal: 20,
		paddingTop: 18,
		paddingBottom: 28,
		gap: 16,
	},
	headerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		gap: 12,
	},
	headerCopy: {
		flex: 1,
		gap: 6,
	},
	title: {
		color: COLORS.primaryText,
		fontSize: 30,
		fontWeight: '800',
	},
	subtitle: {
		color: COLORS.secondaryText,
		fontSize: 14,
		lineHeight: 20,
	},
	backButton: {
		backgroundColor: COLORS.card,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	backButtonText: {
		color: COLORS.accent,
		fontWeight: '800',
	},
	pressed: {
		opacity: 0.8,
		transform: [{ scale: 0.98 }],
	},
	card: {
		backgroundColor: COLORS.card,
		borderRadius: 24,
		padding: 18,
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
		gap: 12,
	},
	summaryRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-start',
		gap: 12,
	},
	summaryLeft: {
		flex: 1,
		gap: 4,
	},
	cityName: {
		color: COLORS.primaryText,
		fontSize: 26,
		fontWeight: '800',
	},
	cityCountry: {
		color: COLORS.secondaryText,
		fontSize: 14,
		fontWeight: '600',
	},
	temperature: {
		color: COLORS.primaryText,
		fontSize: 28,
		fontWeight: '800',
	},
	condition: {
		color: COLORS.secondaryText,
		fontSize: 15,
		fontWeight: '600',
	},
	chipsRow: {
		flexDirection: 'row',
		gap: 10,
	},
	chip: {
		flex: 1,
		backgroundColor: '#10182f',
		borderRadius: 16,
		paddingVertical: 12,
		paddingHorizontal: 10,
		alignItems: 'center',
		gap: 4,
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
	},
	chipLabel: {
		color: COLORS.secondaryText,
		fontSize: 12,
		fontWeight: '600',
	},
	chipValue: {
		color: COLORS.primaryText,
		fontSize: 13,
		fontWeight: '800',
		textAlign: 'center',
	},
	imageSection: {
		gap: 12,
	},
	sectionLabel: {
		color: COLORS.primaryText,
		fontSize: 16,
		fontWeight: '800',
	},
	imageFrame: {
		height: 220,
		borderRadius: 22,
		overflow: 'hidden',
		backgroundColor: '#10182f',
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
	},
	previewImage: {
		width: '100%',
		height: '100%',
	},
	placeholderBox: {
		height: 220,
		borderRadius: 22,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#10182f',
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
	},
	placeholderText: {
		color: COLORS.secondaryText,
		fontSize: 16,
		fontWeight: '600',
	},
	sizeRow: {
		gap: 4,
	},
	sizeText: {
		color: COLORS.secondaryText,
		fontSize: 12,
		fontWeight: '500',
	},
	actionButton: {
		backgroundColor: COLORS.accent,
		borderRadius: 18,
		paddingVertical: 16,
		alignItems: 'center',
	},
	actionButtonText: {
		color: COLORS.background,
		fontSize: 16,
		fontWeight: '800',
	},
	buttonPressed: {
		opacity: 0.9,
		transform: [{ scale: 0.99 }],
	},
	notesCard: {
		backgroundColor: COLORS.card,
		borderRadius: 24,
		padding: 18,
		gap: 12,
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.06)',
	},
	notesInput: {
		minHeight: 140,
		borderRadius: 18,
		paddingHorizontal: 16,
		paddingVertical: 14,
		color: COLORS.primaryText,
		backgroundColor: '#10182f',
		borderWidth: 1,
		borderColor: 'rgba(255,255,255,0.08)',
		fontSize: 15,
		lineHeight: 22,
	},
	errorText: {
		color: '#e05d5d',
		fontSize: 14,
		fontWeight: '600',
	},
	saveButton: {
		backgroundColor: COLORS.accent,
		borderRadius: 18,
		paddingVertical: 16,
		alignItems: 'center',
	},
	saveButtonDisabled: {
		backgroundColor: '#4b4f2b',
	},
	saveButtonText: {
		color: COLORS.background,
		fontSize: 16,
		fontWeight: '800',
	},
	saveButtonTextDisabled: {
		color: '#b8b8b8',
	},
});
