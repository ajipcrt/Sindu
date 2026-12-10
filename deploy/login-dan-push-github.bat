@echo off
chcp 65001 >nul
title Sindu Corporation - Login GitHub & Push Pertama

echo ============================================================
echo   SINDU CORPORATION - LOGIN GITHUB ^& PUSH PERTAMA
echo ============================================================
echo.

cd /d "d:\Sindu Corporation"

echo [1/4] Mengaktifkan Windows Git Credential Manager...
git config --global credential.helper manager

echo [2/4] Memastikan remote GitHub terhubung ke ajipcrt/Sindu...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    git remote add origin https://github.com/ajipcrt/Sindu.git
) else (
    git remote set-url origin https://github.com/ajipcrt/Sindu.git
)

echo.
echo [3/4] Push branch 'main' ke GitHub...
echo   -^> Jendela "Sign in to GitHub" akan muncul.
echo   -^> Klik "Sign in with your browser" lalu klik "Authorize".
echo.
git push -u origin main
if errorlevel 1 (
    echo.
    echo [GAGAL] Push branch main gagal. Pastikan sudah login di browser
    echo         dan repo https://github.com/ajipcrt/Sindu dalam keadaan kosong.
    echo.
    pause
    exit /b 1
)

echo.
echo [4/4] Push branch 'dev' ke GitHub...
git push -u origin dev

echo.
echo ============================================================
echo   BERHASIL! KODE SINDU CORPORATION SUDAH MASUK KE GITHUB!
echo ============================================================
echo.
echo   Repo GitHub : https://github.com/ajipcrt/Sindu
echo   Langkah terakhir untuk publish Landing Page:
echo   1. Buka https://github.com/ajipcrt/Sindu/settings/pages
echo   2. Di bagian "Source", ubah ke "GitHub Actions"
echo   3. Tunggu ~30 detik -^> Web live di: https://ajipcrt.github.io/Sindu/
echo.
echo   Login GitHub sudah tersimpan di Windows. Ke depannya cukup
echo   minta AI: "deploy update ke github" - langsung otomatis!
echo ============================================================
echo.
pause
