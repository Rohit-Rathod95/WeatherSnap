import * as SQLite from 'expo-sqlite';

import type { Report } from '../types';

type ReportRow = Report;

const DATABASE_NAME = 'weathersnap.db';

const database = SQLite.openDatabaseSync(DATABASE_NAME);

function createReportsTable() {
	database.execSync(`
		CREATE TABLE IF NOT EXISTS reports (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			cityName TEXT NOT NULL,
			country TEXT NOT NULL,
			temperature REAL NOT NULL,
			condition TEXT NOT NULL,
			humidity REAL NOT NULL,
			windSpeed REAL NOT NULL,
			pressure REAL NOT NULL,
			imagePath TEXT NOT NULL,
			compressedImagePath TEXT NOT NULL,
			originalSize INTEGER NOT NULL,
			compressedSize INTEGER NOT NULL,
			notes TEXT NOT NULL,
			createdAt TEXT NOT NULL
		);
	`);
}

export function initDatabase(): void {
	createReportsTable();
}

initDatabase();

function mapRowToReport(row: ReportRow): Report {
	return {
		id: Number(row.id),
		cityName: row.cityName,
		country: row.country,
		temperature: Number(row.temperature),
		condition: row.condition,
		humidity: Number(row.humidity),
		windSpeed: Number(row.windSpeed),
		pressure: Number(row.pressure),
		imagePath: row.imagePath,
		compressedImagePath: row.compressedImagePath,
		originalSize: Number(row.originalSize),
		compressedSize: Number(row.compressedSize),
		notes: row.notes,
		createdAt: row.createdAt,
	};
}

export async function saveReport(report: Omit<Report, 'id'>): Promise<number> {
	const result = database.runSync(
		`
			INSERT INTO reports (
				cityName,
				country,
				temperature,
				condition,
				humidity,
				windSpeed,
				pressure,
				imagePath,
				compressedImagePath,
				originalSize,
				compressedSize,
				notes,
				createdAt
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
		`,
		[
			report.cityName,
			report.country,
			report.temperature,
			report.condition,
			report.humidity,
			report.windSpeed,
			report.pressure,
			report.imagePath,
			report.compressedImagePath,
			report.originalSize,
			report.compressedSize,
			report.notes,
			report.createdAt,
		]
	);

	return Number((result as { lastInsertRowId?: number | bigint }).lastInsertRowId ?? 0);
}

export async function getAllReports(): Promise<Report[]> {
	const rows = database.getAllSync<ReportRow>('SELECT * FROM reports ORDER BY createdAt DESC');
	return rows.map(mapRowToReport);
}

export async function deleteReport(id: number): Promise<void> {
	database.runSync('DELETE FROM reports WHERE id = ?;', [id]);
}
