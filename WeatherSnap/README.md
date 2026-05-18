# WeatherSnap

A React Native Expo application for capturing weather snapshots and creating detailed weather reports with photos, notes, and local persistence.

## Project Overview

**WeatherSnap** is a mobile app that enables users to:
- Search for cities and view current weather conditions
- Create weather reports by capturing photos with a custom camera
- Add notes and observations to weather snapshots
- Save reports locally with persistent storage
- Browse previously saved weather reports

This app is intentionally built with **React Native + Expo** to prioritize **MVP delivery and rapid development**, allowing for quick iteration and testing on both Android and iOS platforms with a unified codebase. While native Kotlin/Android development would provide more low-level control, React Native Expo enables faster prototyping and cross-platform compatibility during the MVP phase.

## Tech Stack

- **React Native + Expo** (v55.0.24) - Cross-platform mobile framework
- **Expo Router** - File-based routing and navigation
- **Zustand** (v5.0.13) - Lightweight state management with persistence middleware
- **Axios** - HTTP client for API requests
- **expo-sqlite** - Local relational database for report persistence
- **expo-camera** - Custom camera implementation with permissions handling
- **expo-image-manipulator** - Image compression and resizing
- **expo-file-system** - File storage and management
- **AsyncStorage** - Persistent key-value storage for draft recovery
- **Open-Meteo API** - Free weather data (no API key required)
- **TypeScript** - Type-safe development

## Setup & Run Steps

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo Go** app (for testing on physical device)
  - iOS: Available on App Store
  - Android: Available on Google Play
- Or a **development build** for full camera and native features

### Installation & Running

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd WeatherSnap
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the Expo development server**
   ```bash
   npx expo start
   ```
   - Scan the QR code with Expo Go to run on your device
   - Or press `a` for Android simulator / `i` for iOS simulator

4. **For full camera support, build for Android** (recommended for production testing)
   ```bash
   npx expo run:android
   ```
   This builds a native Android APK with all permissions pre-configured.

## App Screens

### 1. Weather Screen (`/index`)
- **City Autocomplete Search**: Type city names with >2 characters to see matching results
- **Weather Display**: Shows current temperature, conditions, humidity, and wind speed
- **Action Buttons**: Start creating a new report or view saved reports
- **Dark Theme**: Professional dark UI for reduced eye strain

### 2. Create Report Screen (`/create-report`)
- **Weather Snapshot**: Displays the current weather at the time report creation started
- **Photo Capture**: Button to launch custom camera
- **Image Preview**: Shows captured photo with fade-in animation
- **Notes Entry**: Multi-line text input for observations and details
- **Save/Discard**: Buttons to save report to database or discard draft
- **Draft Persistence**: Automatically recovers unsaved work on app restart

### 3. Custom Camera Screen (`/camera`)
- **Full-Screen Camera View**: Preview from device camera
- **Capture Button**: Takes photo with automatic compression
- **Compression Pipeline**: 
  - Original image stored at full quality
  - Compressed version (800px width, 50% compression) for preview
  - File sizes displayed for transparency
- **Auto-Return**: Returns to report screen after successful capture

### 4. Saved Reports Screen (`/saved-reports`)
- **Reports List**: FlatList of all saved reports with timestamps
- **Report Cards**: Display weather conditions, photo thumbnail, and notes preview
- **File Size Info**: Shows original and compressed image sizes
- **Empty State**: Friendly message when no reports exist yet
- **Refresh on Visit**: Auto-reloads when returning to screen

## Developer Judgment Challenge

### Problem Statement
In-progress report data (weather snapshot, captured photo, notes) could be lost if the user rotates their device or backgrounds the app before saving. This is a critical UX issue that breaks the creation workflow.

### Solution Approach
Implemented **Zustand persist middleware with AsyncStorage** to maintain a draft report state that survives all app lifecycle events (backgrounding, rotation, app termination).

### Architecture Details

**Draft Report Interface:**
```typescript
interface DraftReport {
  weather: Weather | null;
  imagePath?: string;
  compressedImagePath?: string;
  originalSize?: number;
  compressedSize?: number;
  notes: string;
}
```

**Zustand Persistence Configuration:**
```typescript
persist(
  (set, get) => ({ /* actions */ }),
  {
    name: 'report-draft',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ draftReport: state.draftReport }),
  }
)
```

### Key Decisions

1. **Idempotent Draft Initialization**
   - `startDraft()` checks if a draft already exists before creating a new one
   - Prevents data overwrite when component re-mounts during device rotation
   - Ensures users never lose work due to lifecycle re-mounts

2. **Frozen Weather Snapshot**
   - Weather data is captured at report creation time, not re-fetched
   - Provides accurate temporal context for the report
   - Prevents confusion from changing weather during report creation

3. **Automatic File Cleanup**
   - Temporary image files are deleted after successful database save
   - Uses `deleteAsync(path, { idempotent: true })` to handle missing files gracefully
   - Prevents file system bloat from failed/discarded reports

4. **Clear Draft Only After Save**
   - Draft is only cleared after successful database persistence
   - If save fails, draft remains intact for retry
   - Users can safely discard reports without data loss risk

### Tradeoffs

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| **Async Restoration** | AsyncStorage is async, brief moment on cold start where draft may not be restored | Accepted for simplicity; async load completes before user interaction |
| **Complexity vs Simplicity** | Single draft store vs. dedicated draft database table | Chose simplicity; single draft per user is sufficient for MVP |
| **Storage Layer** | AsyncStorage vs. separate SQLite draft table | AsyncStorage is sufficient and avoids schema complexity |
| **File Naming** | Timestamp-based temp files vs. UUID | Timestamp is human-readable for debugging |

### Testing Scenarios Covered

✅ App backgrounding - Draft survives via AsyncStorage  
✅ Device rotation - `startDraft()` guard prevents overwrites  
✅ App termination - AsyncStorage persists to disk  
✅ Successful save - Files cleaned up, draft cleared  
✅ Failed save - Draft remains intact for retry  
✅ Screen re-mount - Existing draft not overwritten  

## Screen Recording

The app demonstrates the complete workflow:

1. **City Autocomplete** - Type "New" to see matching cities dropdown
2. **Weather Search** - Select city to fetch and display current conditions
3. **Create Report Button** - Navigate to report creation screen
4. **Custom Camera** - Launch camera, capture photo, auto-compress
5. **Compression Verification** - See original vs. compressed file sizes (typically 60-70% reduction)
6. **Notes Entry** - Add observations about the weather
7. **Save Report** - Persist to SQLite database
8. **Saved Reports Screen** - View all previously saved reports with previews
9. **Draft Recovery** - Force close app, reopen, and see in-progress report still there

## Known Limitations

### Design Decision: React Native Instead of Native Kotlin

This app was intentionally built with **React Native + Expo** rather than native Kotlin/Android, as specified in the assignment requirements. This decision prioritizes:

- ✅ **MVP Delivery**: Single codebase runs on both Android and iOS
- ✅ **Development Speed**: Faster iteration and testing cycles
- ✅ **Cross-Platform**: Code reuse and consistent feature set
- ✅ **Ease of Integration**: Simpler team onboarding

### Platform Feature Mappings

| Android Native | WeatherSnap Equivalent | Notes |
|---|---|---|
| **CameraX** | `expo-camera` | Full permission handling, video/photo support |
| **Room Database** | `expo-sqlite` | Local relational persistence with CRUD ops |
| **Hilt DI** | `Zustand + Context` | Lightweight state management without boilerplate |
| **Jetpack Compose** | `React Native` | Cross-platform UI framework |
| **WorkManager** | Zustand + AsyncStorage | Background data sync (not currently implemented) |

### Current Limitations

- **Camera**: Limited to Expo Camera API (no CameraX-specific optimizations)
- **Database**: SQLite via expo-sqlite (no Room migration tools)
- **Performance**: Slight overhead vs. native Kotlin for image processing
- **Offline Maps**: Weather API requires internet (Open-Meteo is cloud-only)
- **Background Sync**: Not implemented; reports only saved on explicit user action

## Future Enhancements

- [ ] Background location tracking for automatic city detection
- [ ] Weather alerts and notifications
- [ ] Report sharing and cloud backup
- [ ] Advanced image editing within the app
- [ ] Offline map support
- [ ] Dark/light theme toggle
- [ ] Report filtering and search

## Development Notes

### Project Structure
```
src/
├── app/                 # Expo Router routes
│   ├── _layout.tsx     # Navigation stack
│   ├── index.tsx       # Weather screen
│   ├── create-report.tsx
│   ├── camera.tsx
│   └── saved-reports.tsx
├── components/          # Reusable UI components
├── hooks/              # Custom React hooks
├── services/           # API and database calls
├── store/              # Zustand state stores
└── types/              # TypeScript definitions
```

### Environment Setup
- **TypeScript**: Strict mode enabled for type safety
- **Dark Theme**: Consistent color palette across screens
- **File System**: Using legacy FileSystem API for broader compatibility

## License

MIT

## Support

For issues or feature requests, please open a GitHub issue or contact the development team.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
