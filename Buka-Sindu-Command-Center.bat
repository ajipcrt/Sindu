@echo off
title Sindu Command Center - Dashboard 1 Pintu
echo ============================================================
echo   SINDU COMMAND CENTER - DASHBOARD 1 PINTU ^& AI CHATBOT
echo ============================================================
echo.
cd /d "d:\Sindu Corporation\chatbot"

REM Cek apakah server sudah berjalan di port 3000
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri http://127.0.0.1:3000/health -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if %errorlevel%==0 (
    echo [INFO] Server sudah aktif di http://localhost:3000
    echo [INFO] Membuka browser sekarang...
    start "" "http://localhost:3000/dashboard"
    timeout /t 3 >nul
    exit /b 0
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js tidak ditemukan di PATH.
    pause
    exit /b 1
)

if not exist ".env" (
    echo [1/3] Membuat file .env dari .env.example...
    copy ".env.example" ".env" >nul
)

if not exist "node_modules" (
    echo [2/3] Menginstall dependensi Node.js...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install gagal.
        pause
        exit /b 1
    )
)

if not exist "dist\index.js" (
    echo [3/3] Compile TypeScript...
    call npm run build
    if errorlevel 1 (
        echo [ERROR] npm run build gagal.
        pause
        exit /b 1
    )
)

echo.
echo ============================================================
echo   MENYALAKAN SERVER SINDU COMMAND CENTER...
echo   - Dashboard : http://localhost:3000/dashboard
echo   - Simulator : http://localhost:3000/simulator
echo   Jangan tutup jendela ini selama memakai dashboard.
echo ============================================================
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000/dashboard"
node dist\index.js
echo.
echo [INFO] Server berhenti.
pause
