@echo off
title CITY QUEST - Android APK Builder
color 0B
echo.
echo ========================================================
echo    CITY QUEST - Automatic Android APK Builder
echo ========================================================
echo.

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Download it from: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/5] Installing npm dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)

echo.
echo [2/5] Building production web bundle (dist/)...
call npm run build
if errorlevel 1 (
    echo [ERROR] Vite build failed.
    pause
    exit /b 1
)

echo.
echo [3/5] Setting up Capacitor Android project...
if not exist "android" (
    call npx cap add android
    if errorlevel 1 (
        echo [ERROR] npx cap add android failed.
        pause
        exit /b 1
    )
)

if exist "android-templates\AndroidManifest.xml" (
    copy /Y "android-templates\AndroidManifest.xml" "android\app\src\main\AndroidManifest.xml" >nul
)
if exist "android-templates\strings.xml" (
    copy /Y "android-templates\strings.xml" "android\app\src\main\res\values\strings.xml" >nul
)

echo.
echo [4/5] Syncing web build into Android...
call npx cap sync android
if errorlevel 1 (
    echo [ERROR] npx cap sync android failed.
    pause
    exit /b 1
)

echo.
echo [5/5] Compiling Debug APK with Gradle...
where java >nul 2>nul
if errorlevel 1 (
    echo [INFO] Java JDK 17 not found in PATH.
    echo Opening Android Studio instead so you can click Build -> Build APK(s)...
    call npx cap open android
    pause
    exit /b 0
)

cd android
call gradlew.bat assembleDebug
if errorlevel 1 (
    echo.
    echo [INFO] Gradle needs Android SDK configured (ANDROID_HOME).
    echo Opening Android Studio so you can click: Build -> Build APK(s)
    cd ..
    call npx cap open android
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================================
echo    SUCCESS! Your APK is ready at:
echo    android\app\build\outputs\apk\debug\app-debug.apk
echo ========================================================
echo.
if exist "android\app\build\outputs\apk\debug\app-debug.apk" (
    explorer /select,"android\app\build\outputs\apk\debug\app-debug.apk"
)
pause
