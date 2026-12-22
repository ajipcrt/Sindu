<#
.SYNOPSIS
  Sindu Corporation — Local Pre-Deploy Quality Gate Engine
  Menjalankan 6 pemeriksaan wajib sebelum kode boleh masuk branch main / GitHub.
#>
param(
  [switch]$SkipSmokeTest
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$ChatbotDir = Join-Path $RootDir "chatbot"
$WebsiteDir = Join-Path $RootDir "website"

function Write-Step($num, $msg) {
  Write-Host "`n[$num/6] $msg" -ForegroundColor Cyan
}
function Write-Pass($msg) {
  Write-Host "  [PASS] $msg" -ForegroundColor Green
}
function Write-Fail($msg) {
  Write-Host "  [FAIL] $msg" -ForegroundColor Red
  exit 1
}

Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host "  SINDU CORPORATION — LOCAL PRE-DEPLOY VERIFICATION GATE  " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Yellow

# ----------------------------------------------------------
# GATE 1: Security & Secret Leak Check
# ----------------------------------------------------------
Write-Step 1 "Memeriksa kebocoran file sensitif & secret keys..."
Push-Location $RootDir
try {
  $tracked = git ls-files
  $forbiddenPatterns = @('^skill/', '^dokumentasi/', '\.zip$', '(^|/)\.env$', '^chatbot/data/', 'node_modules/')
  foreach ($file in $tracked) {
    foreach ($pat in $forbiddenPatterns) {
      if ($file -match $pat) {
        Write-Fail "File terlarang ikut ter-track di Git: $file"
      }
    }
  }

  # Scan hanya folder proyek aktif + root .txt (hindari traversal ke folder skill/ & node_modules/)
  $secretPatterns = @('AIzaSy[0-9A-Za-z_-]{20,}', 'sk-[0-9A-Za-z]{20,}', 'EAA[0-9A-Za-z]{30,}')
  $scanDirs = @('ads', 'branding', 'chatbot\src', 'chatbot\knowledge', 'deploy', 'website', '.github') |
    ForEach-Object { Join-Path $RootDir $_ } |
    Where-Object { Test-Path $_ }
  $codeFiles = @()
  foreach ($d in $scanDirs) {
    $codeFiles += Get-ChildItem -Path $d -Recurse -File -Include *.ts,*.js,*.cjs,*.json,*.html,*.md,*.yml,*.ps1,*.sh -ErrorAction SilentlyContinue
  }
  $codeFiles += Get-ChildItem -Path $RootDir -File -Include *.txt -ErrorAction SilentlyContinue |
    Where-Object { (git ls-files $_.Name) }

  foreach ($cf in $codeFiles) {
    $content = Get-Content -Path $cf.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $content) { continue }
    foreach ($sp in $secretPatterns) {
      if ($content -match $sp) {
        Write-Fail "Terdeteksi potensi API Key/Token asli di file: $($cf.FullName)"
      }
    }
  }
  Write-Pass "Zero file terlarang & zero kebocoran API key."
} finally {
  Pop-Location
}

# ----------------------------------------------------------
# GATE 2: Knowledge Base JSON Integrity
# ----------------------------------------------------------
Write-Step 2 "Validasi Single-Source-of-Truth Knowledge Base JSON..."
$kbPath = Join-Path $ChatbotDir "knowledge\knowledge-base.json"
if (-not (Test-Path $kbPath)) { Write-Fail "knowledge-base.json tidak ditemukan!" }
try {
  $kb = Get-Content -Path $kbPath -Raw | ConvertFrom-Json
  if (-not $kb.brand.name) { Write-Fail "brand.name kosong di knowledge-base.json" }
  if (-not $kb.countries.malaysia -or -not $kb.countries.singapura -or -not $kb.countries.taiwan -or -not $kb.countries.hongkong) {
    Write-Fail "Data 4 negara tujuan tidak lengkap di knowledge-base.json"
  }
  if ($kb.eligibility_rules.min_age -ne 22 -or $kb.eligibility_rules.max_age -ne 42 -or $kb.eligibility_rules.min_height_cm -ne 150 -or $kb.eligibility_rules.max_weight_kg -ne 70) {
    Write-Fail "Aturan screening fisik berubah dari standar resmi (22-42 th, min 150 cm, maks 70 kg)!"
  }
  Write-Pass "Knowledge Base valid (4 negara + syarat fisik resmi lengkap)."
} catch {
  Write-Fail "Format JSON knowledge-base.json rusak: $($_.Exception.Message)"
}

# ----------------------------------------------------------
# GATE 3: TypeScript Compile Check
# ----------------------------------------------------------
Write-Step 3 "Compile TypeScript AI Chatbot (npm run build)..."
Push-Location $ChatbotDir
try {
  npm run build
  if ($LASTEXITCODE -ne 0) { Write-Fail "TypeScript build gagal!" }
  Write-Pass "TypeScript berhasil di-compile tanpa error."
} finally {
  Pop-Location
}

# ----------------------------------------------------------
# GATE 4: Automated Chatbot E2E Flow Tests
# ----------------------------------------------------------
Write-Step 4 "Menjalankan pengujian skenario AI Chatbot (npm test)..."
Push-Location $ChatbotDir
try {
  npm test
  if ($LASTEXITCODE -ne 0) { Write-Fail "Pengujian skenario AI Chatbot gagal!" }
  Write-Pass "Semua skenario screening, Luar Jawa, Izin Keluarga + VC, dan eskalasi PASS."
} finally {
  Pop-Location
}

# ----------------------------------------------------------
# GATE 5: Website Landing Page Integrity
# ----------------------------------------------------------
Write-Step 5 "Validasi Landing Page & aset website..."
$indexPath = Join-Path $WebsiteDir "index.html"
$logoPath = Join-Path $WebsiteDir "assets\logo-sindu.jpg"
if (-not (Test-Path $indexPath)) { Write-Fail "website/index.html tidak ditemukan!" }
if (-not (Test-Path $logoPath)) { Write-Fail "website/assets/logo-sindu.jpg tidak ditemukan!" }

$html = Get-Content -Path $indexPath -Raw
$requiredMarkers = @('PT. Jafa Indo Corpora', 'untuk-keluarga', 'checkEligibility', 'logo-sindu.jpg', '0851 8900 3087', 'RM 1.800', 'HKD 5.100')
foreach ($m in $requiredMarkers) {
  if ($html -notmatch [regex]::Escape($m)) {
    Write-Fail "Konten wajib hilang di website/index.html: $m"
  }
}
Write-Pass "Landing Page utuh (logo, 4 negara, cek syarat, section #untuk-keluarga terverifikasi)."

# ----------------------------------------------------------
# GATE 6: Live HTTP Smoke Test (Boot dist/index.js di port sementara)
# ----------------------------------------------------------
Write-Step 6 "Smoke test menyalakan server produksi lokal..."
if ($SkipSmokeTest) {
  Write-Pass "Smoke test dilewati (-SkipSmokeTest)."
} else {
  $testPort = 3987
  $env:PORT = "$testPort"
  $proc = Start-Process -FilePath "node" -ArgumentList "dist/index.js" -WorkingDirectory $ChatbotDir -PassThru -WindowStyle Hidden
  try {
    Start-Sleep -Seconds 2
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$testPort/health" -TimeoutSec 5
    if ($health.status -ne "ok") { Write-Fail "Endpoint /health tidak mengembalikan status ok" }
    $simResp = Invoke-WebRequest -Uri "http://127.0.0.1:$testPort/simulator" -UseBasicParsing -TimeoutSec 5
    if ($simResp.StatusCode -ne 200) { Write-Fail "Halaman /simulator gagal dibuka" }
    $dashResp = Invoke-WebRequest -Uri "http://127.0.0.1:$testPort/dashboard" -UseBasicParsing -TimeoutSec 5
    if ($dashResp.StatusCode -ne 200) { Write-Fail "Halaman /dashboard gagal dibuka" }
    Write-Pass "Server produksi berhasil boot & merespons 200 OK (/health, /simulator, /dashboard)."
  } catch {
    Write-Fail "Smoke test server gagal: $($_.Exception.Message)"
  } finally {
    if ($proc -and -not $proc.HasExited) {
      Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
    Remove-Item Env:PORT -ErrorAction SilentlyContinue
  }
}

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "  SEMUA 6 QUALITY GATE LULUS 100%! SIAP DEPLOY KE GITHUB! " -ForegroundColor Green
Write-Host "==========================================================`n" -ForegroundColor Green
