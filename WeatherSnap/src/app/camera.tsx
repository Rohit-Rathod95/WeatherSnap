import { useRef } from 'react';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { documentDirectory, copyAsync, getInfoAsync, moveAsync } from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
	ActivityIndicator,
	Alert,
	Pressable,
	StyleSheet,
	Text,
	View,
} from 'react-native';

import { useReportStore } from '../store/reportStore';

const COLORS = {
	background: '#1a1a2e',
	card: '#16213e',
	accent: '#a8b545',
	primaryText: '#ffffff',
	secondaryText: '#888888',
};

export default function CameraScreen() {
	const router = useRouter();
	const cameraRef = useRef<CameraView>(null);
	const [permission, requestPermission] = useCameraPermissions();
	const updateDraftImage = useReportStore((state) => state.updateDraftImage);

	const handleCapture = async () => {
		const camera = cameraRef.current;
		if (!camera) {
			return;
		}

		try {
			const photo = await camera.takePictureAsync({
				quality: 1,
				base64: false,
				exif: false,
			});

			if (!photo?.uri) {
				Alert.alert('Camera error', 'Unable to capture photo. Please try again.');
				return;
			}

			const docDir = documentDirectory;
			if (!docDir) {
				Alert.alert('Camera error', 'Unable to access storage. Please try again.');
				return;
			}

			const timestamp = Date.now();
			const originalPath = `${docDir}original_${timestamp}.jpg`;
			const compressedPath = `${docDir}compressed_${timestamp}.jpg`;

			try {
				await copyAsync({
					from: photo.uri,
					to: originalPath,
				});
			} catch (copyErr) {
				console.error('Copy error:', copyErr);
				Alert.alert('Camera error', 'Unable to save original photo. Please try again.');
				return;
			}

			let originalInfo;
			try {
				originalInfo = await getInfoAsync(originalPath);
			} catch (infoErr) {
				console.error('Get info error:', infoErr);
				Alert.alert('Camera error', 'Unable to read photo information. Please try again.');
				return;
			}

			if (!originalInfo.exists) {
				Alert.alert('Camera error', 'Original photo file not found. Please try again.');
				return;
			}

			let compressed;
			try {
				compressed = await manipulateAsync(
					originalPath,
					[{ resize: { width: 800 } }],
					{
						compress: 0.5,
						format: SaveFormat.JPEG,
					}
				);
			} catch (compressErr) {
				console.error('Compression error:', compressErr);
				Alert.alert('Camera error', 'Unable to compress photo. Please try again.');
				return;
			}

			try {
				await moveAsync({
					from: compressed.uri,
					to: compressedPath,
				});
			} catch (moveErr) {
				console.error('Move error:', moveErr);
				Alert.alert('Camera error', 'Unable to save compressed photo. Please try again.');
				return;
			}

			let compressedInfo;
			try {
				compressedInfo = await getInfoAsync(compressedPath);
			} catch (compressInfoErr) {
				console.error('Compressed info error:', compressInfoErr);
				Alert.alert('Camera error', 'Unable to read compressed photo information. Please try again.');
				return;
			}

			if (!compressedInfo.exists) {
				Alert.alert('Camera error', 'Compressed photo file not found. Please try again.');
				return;
			}

			const originalSize = typeof originalInfo.size === 'number' ? originalInfo.size : 0;
			const compressedSize = typeof compressedInfo.size === 'number' ? compressedInfo.size : 0;

			updateDraftImage(originalPath, compressedPath, originalSize, compressedSize);
			router.back();
		} catch (err) {
			console.error('Camera capture error:', err);
			Alert.alert('Camera error', 'Unable to capture photo. Please try again.');
		}
	};

	if (!permission) {
		return (
			<View style={styles.loadingState}>
				<ActivityIndicator color={COLORS.accent} />
			</View>
		);
	}

	if (!permission.granted) {
		return (
			<SafeAreaView style={styles.permissionState}>
				<Text style={styles.title}>Camera access needed</Text>
				<Text style={styles.subtitle}>Allow WeatherSnap to capture photos for your report.</Text>
				<Pressable onPress={requestPermission} style={styles.permissionButton}>
					<Text style={styles.permissionButtonText}>Grant Permission</Text>
				</Pressable>
			</SafeAreaView>
		);
	}

	return (
		<View style={styles.container}>
			<CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

			<SafeAreaView style={styles.overlay}>
				<View style={styles.topBar}>
					<Text style={styles.screenTitle}>Take Photo</Text>
					<Pressable onPress={() => router.back()} style={styles.closeButton}>
						<Text style={styles.closeButtonText}>Cancel</Text>
					</Pressable>
				</View>

				<View style={styles.bottomBar}>
					<Pressable onPress={handleCapture} style={styles.captureButton}>
						<View style={styles.captureButtonInner} />
					</Pressable>
				</View>
			</SafeAreaView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: COLORS.background,
	},
	overlay: {
		flex: 1,
		justifyContent: 'space-between',
		backgroundColor: 'rgba(26, 26, 46, 0.12)',
	},
	topBar: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 20,
		paddingTop: 8,
	},
	screenTitle: {
		color: COLORS.primaryText,
		fontSize: 18,
		fontWeight: '800',
	},
	closeButton: {
		backgroundColor: COLORS.card,
		borderRadius: 999,
		paddingHorizontal: 14,
		paddingVertical: 8,
	},
	closeButtonText: {
		color: COLORS.primaryText,
		fontWeight: '700',
	},
	bottomBar: {
		alignItems: 'center',
		paddingBottom: 24,
	},
	captureButton: {
		width: 82,
		height: 82,
		borderRadius: 41,
		borderWidth: 4,
		borderColor: COLORS.accent,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(26, 26, 46, 0.2)',
	},
	captureButtonInner: {
		width: 64,
		height: 64,
		borderRadius: 32,
		backgroundColor: COLORS.accent,
	},
	loadingState: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: COLORS.background,
	},
	permissionState: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 24,
		gap: 12,
		backgroundColor: COLORS.background,
	},
	title: {
		color: COLORS.primaryText,
		fontSize: 24,
		fontWeight: '800',
		textAlign: 'center',
	},
	subtitle: {
		color: COLORS.secondaryText,
		fontSize: 14,
		textAlign: 'center',
		lineHeight: 20,
	},
	permissionButton: {
		marginTop: 8,
		backgroundColor: COLORS.accent,
		borderRadius: 16,
		paddingHorizontal: 18,
		paddingVertical: 14,
	},
	permissionButtonText: {
		color: COLORS.background,
		fontWeight: '800',
	},
});
