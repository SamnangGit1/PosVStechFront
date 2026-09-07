@echo off
title REACT DOCKER AUTO UPDATE

echo ================================
echo AUTO UPDATE STARTED
echo ================================

cd /d %~dp0

:: 1. Stash any local changes
echo [1/7] Stashing local changes...
git stash push -u -m "auto-update-stash"

:: 2. Pull latest code
echo [2/7] Pulling latest code...
git pull origin main
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Git pull failed!
    pause
    exit /b 1
)

:: 3. Install npm dependencies
echo [3/7] Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm install failed!
    pause
    exit /b 1
)

:: 4. Update version.json (or any scripts)
echo [4/7] Updating version.json...
node scripts/updateVersion.js
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Version update script failed!
    pause
    exit /b 1
)

:: 5. Build React app
echo [5/7] Building React app...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)

:: 6. Rebuild Docker image
echo [6/7] Rebuilding Docker image...
docker build -t reactfrontend:dev .
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker build failed!
    pause
    exit /b 1
)

:: 7. Stop & remove previous container if exists
echo [7/7] Restarting Docker container...
docker rm -f reactfrontend >nul 2>&1
docker run -d -p 5173:5173 --name reactfrontend reactfrontend:dev
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker run failed!
    pause
    exit /b 1
)

echo ================================
echo UPDATE COMPLETE
echo ================================
echo React frontend updated, Docker container restarted.
pause
exit /b 0
