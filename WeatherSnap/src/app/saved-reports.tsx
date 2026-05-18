import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
	ActivityIndicator,
	FlatList,
	Image,
	Pressable,
	StyleSheet,
	Text,
	View,
} from 'react-native';

import { getAllReports } from '../services/database';
import type { Report } from '../types';

const COLORS = {
	background: '#1a1a2e',
	card: '#16213e',
	accent: '#a8b545',
	primaryText: '#ffffff',
	secondaryText: '#888888',
};

function formatFileSize(bytes: number): string {
	if (bytes === 0) return '0 KB';
	const kb = bytes / 1024;
	return kb < 1 ? '< 1 KB' : `${Math.round(kb)} KB`;
}

function formatDate(isoString: string): string {
	try {
		const date = new Date(isoString);
		const day = date.getDate();
		const month = date.toLocaleString('en-US', { month: 'short' });
		const year = date.getFullYear();
		const hours = String(date.getHours()).padStart(2, '0');
		const minutes = String(date.getMinutes()).padStart(2, '0');
		const ampm = date.getHours() >= 12 ? 'pm' : 'am';
		return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
	} catch {
		return 'Unknown date';
	}
}

function ReportCard({ report }: { report: Report }) {
	return (
		<View style={styles.card}>
			<Image source={{ uri: report.compressedImagePath }} style={styles.cardImage} />

			<View style={styles.cardContent}>
				{/* City and Temperature Row */}
				<View style={styles.headerRow}>
					<View style={styles.locationColumn}>
						<Text style={styles.cityName}>{report.cityName}</Text>
						<Text style={styles.country}>{report.country}</Text>
					</View>
					<Text style={styles.temperature}>{Math.round(report.temperature)}°C</Text>
				</View>

				{/* Condition */}
				<Text style={styles.condition}>{report.condition}</Text>

				{/* Timestamp */}
				<Text style={styles.timestamp}>{formatDate(report.createdAt)}</Text>

				{/* File Size Chips */}
				<View style={styles.chipsRow}>
					<View style={styles.chip}>
						<Text style={styles.chipLabel}>Original</Text>
						<Text style={styles.chipValue}>{formatFileSize(report.originalSize)}</Text>
					</View>
					<View style={styles.chip}>
						<Text style={styles.chipLabel}>Compressed</Text>
						<Text style={styles.chipValue}>{formatFileSize(report.compressedSize)}</Text>
					</View>
				</View>

				{/* Notes */}
				{report.notes && <Text style={styles.notes}>{report.notes}</Text>}
			</View>
		</View>
	);
}

function EmptyState() {
	return (
		<View style={styles.emptyContainer}>
			<Text style={styles.emptyIcon}>☁️</Text>
			<Text style={styles.emptyTitle}>No reports yet</Text>
			<Text style={styles.emptySubtitle}>Create a report from the weather screen</Text>
		</View>
	);
}

export default function SavedReportsScreen() {
	const router = useRouter();
	const [reports, setReports] = useState<Report[]>([]);
	const [loading, setLoading] = useState(true);

	const loadReports = useCallback(async () => {
		try {
			setLoading(true);
			const data = await getAllReports();
			setReports(data);
		} catch (err) {
			console.error('Failed to load reports:', err);
		} finally {
			setLoading(false);
		}
	}, []);

	useFocusEffect(
		useCallback(() => {
			loadReports();
		}, [loadReports])
	);

	if (loading) {
		return (
			<SafeAreaView style={styles.container}>
				<View style={styles.loadingContainer}>
					<ActivityIndicator size="large" color={COLORS.accent} />
				</View>
			</SafeAreaView>
		);
	}

	return (
		<SafeAreaView style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<View style={styles.headerLeft}>
					<Text style={styles.headerTitle}>Saved Reports</Text>
					<Text style={styles.headerSubtitle}>
						{reports.length} report{reports.length !== 1 ? 's' : ''} saved
					</Text>
				</View>
				<Pressable onPress={() => router.back()} style={styles.backButton}>
					<Text style={styles.backButtonText}>Back</Text>
				</Pressable>
			</View>

			{/* Reports List or Empty State */}
			{reports.length === 0 ? (
				<EmptyState />
			) : (
				<FlatList
					data={reports}
					keyExtractor={(item) => item.id.toString()}
					renderItem={({ item }) => <ReportCard report={item} />}
					contentContainerStyle={styles.listContent}
					scrollEnabled={true}
				/>
			)}
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: COLORS.background,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
	},
	header: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 20,
		paddingVertical: 16,
		borderBottomWidth: 1,
		borderBottomColor: COLORS.card,
	},
	headerLeft: {
		flex: 1,
	},
	headerTitle: {
		color: COLORS.primaryText,
		fontSize: 28,
		fontWeight: '800',
		marginBottom: 4,
	},
	headerSubtitle: {
		color: COLORS.secondaryText,
		fontSize: 14,
	},
	backButton: {
		backgroundColor: COLORS.card,
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 10,
	},
	backButtonText: {
		color: COLORS.primaryText,
		fontWeight: '700',
		fontSize: 14,
	},
	listContent: {
		padding: 16,
		paddingBottom: 24,
	},
	card: {
		backgroundColor: COLORS.card,
		borderRadius: 16,
		overflow: 'hidden',
		marginBottom: 16,
	},
	cardImage: {
		width: '100%',
		height: 200,
		backgroundColor: COLORS.background,
	},
	cardContent: {
		padding: 16,
		gap: 12,
	},
	headerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	locationColumn: {
		flex: 1,
	},
	cityName: {
		color: COLORS.primaryText,
		fontSize: 18,
		fontWeight: '800',
		marginBottom: 2,
	},
	country: {
		color: COLORS.secondaryText,
		fontSize: 13,
	},
	temperature: {
		color: COLORS.accent,
		fontSize: 20,
		fontWeight: '800',
	},
	condition: {
		color: COLORS.primaryText,
		fontSize: 14,
		marginTop: 4,
	},
	timestamp: {
		color: COLORS.secondaryText,
		fontSize: 12,
		marginTop: 4,
	},
	chipsRow: {
		flexDirection: 'row',
		gap: 12,
		marginTop: 8,
	},
	chip: {
		flex: 1,
		backgroundColor: COLORS.background,
		borderRadius: 12,
		paddingHorizontal: 12,
		paddingVertical: 10,
		alignItems: 'center',
	},
	chipLabel: {
		color: COLORS.secondaryText,
		fontSize: 11,
		fontWeight: '600',
		marginBottom: 2,
	},
	chipValue: {
		color: COLORS.accent,
		fontSize: 13,
		fontWeight: '700',
	},
	notes: {
		color: COLORS.primaryText,
		fontSize: 13,
		lineHeight: 18,
		marginTop: 8,
	},
	emptyContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 24,
	},
	emptyIcon: {
		fontSize: 64,
		marginBottom: 16,
	},
	emptyTitle: {
		color: COLORS.primaryText,
		fontSize: 22,
		fontWeight: '800',
		marginBottom: 8,
		textAlign: 'center',
	},
	emptySubtitle: {
		color: COLORS.secondaryText,
		fontSize: 14,
		textAlign: 'center',
		lineHeight: 20,
	},
});
