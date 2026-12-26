# CITY QUEST – Android Capacitor & APK Build Guide

This project is pre-configured with **Capacitor 6** (`capacitor.config.json`) to compile into a native installable Android APK.

## Prerequisites
- **Node.js 18+** & npm
- **Android Studio** (with Android SDK 34+ & Build Tools)
- **Java JDK 17**

## 1. Install dependencies & build the web bundle
```bash
npm install
npm run build
```

## 2. Generate the native Android project
```bash
npx cap add android
```
This creates the complete `android/` Gradle project folder.

## 3. Apply City Quest Permissions & Branding
Copy the pre-prepared templates into the generated Android project:
- `android-templates/AndroidManifest.xml` -> `android/app/src/main/AndroidManifest.xml`
  - Enables `INTERNET` for OpenStreetMap tiles
  - Declares optional `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` (with `android:required="false"` so devices without GPS still install and run Virtual Mode!)
- `android-templates/strings.xml` -> `android/app/src/main/res/values/strings.xml`

### App Icon & Splash Screen Assets
Use `public/images/app-icon.svg` (export as 1024×1024 PNG to `resources/icon.png` and 2732×2732 PNG to `resources/splash.png`), then run:
```bash
npm install --save-dev @capacitor/assets
npx capacitor-assets generate --android
```

## 4. Sync web build into Android
```bash
npx cap sync android
```

## 5. Build an Installable APK

### Option A: Android Studio (Recommended)
```bash
npx cap open android
```
1. Wait for Gradle sync to finish.
2. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. Your APK will be created at:
   `android/app/build/outputs/apk/debug/app-debug.apk`

### Option B: Command Line (Gradle)
```bash
cd android
./gradlew assembleDebug
```
On Windows PowerShell / CMD:
```powershell
cd android
.\gradlew.bat assembleDebug
```

## 6. Offline / Standalone APK Behavior
CITY QUEST includes a smart API client (`src/services/api.js`) that automatically connects to the Express backend when running in web dev mode and seamlessly uses persistent `localStorage` when running as a standalone mobile APK — so every mission, puzzle, treasure, leaderboard, achievement, and admin feature works right out of the box on Android!
