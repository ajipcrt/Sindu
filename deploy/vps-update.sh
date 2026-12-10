#!/usr/bin/env bash
# =====================================================================
# Sindu Corporation — One-Command VPS Update Script (Ubuntu 22/24 LTS)
# Tarik versi TERVERIFIKASI dari branch main GitHub -> build -> reload PM2
# =====================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/sindu-corporation}"
WEB_ROOT="${WEB_ROOT:-/var/www/sindu-web}"

echo "🔄 [1/4] Menarik versi terbaru dari GitHub (main)..."
cd "$APP_DIR"
git fetch origin main
git checkout main
git pull --ff-only origin main

echo "📦 [2/4] Install & build AI Chatbot..."
cd "$APP_DIR/chatbot"
npm ci --omit=dev || npm install
npm run build

echo "🌐 [3/4] Sinkronisasi Landing Page ke $WEB_ROOT..."
mkdir -p "$WEB_ROOT"
cp -r "$APP_DIR/website/"* "$WEB_ROOT/"

echo "🚀 [4/4] Reload PM2 AI Chatbot tanpa downtime..."
pm2 startOrReload "$APP_DIR/deploy/ecosystem.config.cjs" --update-env
pm2 save

echo "✅ VPS Sindu Corporation berhasil diperbarui!"
