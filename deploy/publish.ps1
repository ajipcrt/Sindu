<#
.SYNOPSIS
  Sindu Corporation — Safe Publish Engine (dev -> verify -> main -> GitHub)
  Hanya mem-publish kode yang 100% sudah lulus uji lokal ke branch main & GitHub.
.EXAMPLE
  .\deploy\publish.ps1 -Message "Update harga dan copy hero landing page"
  .\deploy\publish.ps1 -Message "Tes lokal saja" -LocalOnly
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$Message,

  [switch]$LocalOnly
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot

Push-Location $RootDir
try {
  $currentBranch = (git rev-parse --abbrev-ref HEAD).Trim()
  Write-Host "`n🚀 Memulai Sindu Deployment Engine (branch aktif: $currentBranch)..." -ForegroundColor Cyan

  # 1. Jalankan 6 Quality Gate lokal terlebih dahulu
  & (Join-Path $PSScriptRoot "verify.ps1")
  if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ DEPLOY DIBATALKAN! Perbaiki error lokal terlebih dahulu sebelum masuk GitHub." -ForegroundColor Red
    exit 1
  }

  # 2. Commit perubahan di branch aktif (dev atau main)
  $status = git status --porcelain
  if ($status) {
    Write-Host "📦 Menyimpan commit lokal di branch '$currentBranch'..." -ForegroundColor Yellow
    git add -A
    git commit -m $Message
    if ($LASTEXITCODE -ne 0) { throw "Git commit gagal." }
  } else {
    Write-Host "ℹ️ Tidak ada file baru untuk di-commit di '$currentBranch'." -ForegroundColor Gray
  }

  # 3. Jika sedang di branch 'dev', merge bersih ke 'main' (release branch)
  if ($currentBranch -eq "dev") {
    Write-Host "🔀 Menggabungkan (merge) versi terverifikasi dari 'dev' ke 'main'..." -ForegroundColor Yellow
    git checkout main
    git merge --no-ff dev -m "Release to main: $Message"
    if ($LASTEXITCODE -ne 0) { throw "Merge ke main gagal." }
  } elseif ($currentBranch -ne "main") {
    Write-Host "⚠️ Branch aktif adalah '$currentBranch'. Merge ke 'main'..." -ForegroundColor Yellow
    git checkout main
    git merge --no-ff $currentBranch -m "Release to main: $Message"
  }

  # 4. Push ke GitHub (jika tidak -LocalOnly dan remote origin sudah terpasang)
  $hasOrigin = (git remote) -contains "origin"
  if ($LocalOnly) {
    Write-Host "✅ Commit & merge ke 'main' selesai secara LOKAL (-LocalOnly aktif, belum push ke GitHub)." -ForegroundColor Green
  } elseif (-not $hasOrigin) {
    Write-Host "⚠️ Remote GitHub ('origin') belum dihubungkan!" -ForegroundColor Yellow
    Write-Host "   Jalankan sekali: .\deploy\setup-github.ps1 -RepoUrl 'https://github.com/USERNAME/REPO.git'" -ForegroundColor White
  } else {
    Write-Host "☁️ Mengunggah branch 'main' & 'dev' yang sudah lolos uji ke GitHub..." -ForegroundColor Cyan
    git push -u origin main
    if ($LASTEXITCODE -ne 0) { throw "Git push ke origin main gagal." }
    if ((git branch --list "dev")) {
      git push -u origin dev
    }
    Write-Host "`n🎉 DEPLOY KE GITHUB BERHASIL! GitHub Pages akan otomatis update dalam ~30 detik." -ForegroundColor Green
  }

  # 5. Kembalikan otomatis ke branch 'dev' agar kerja harian selalu aman di dev
  if ((git branch --list "dev")) {
    git checkout dev | Out-Null
    Write-Host "🔄 Branch aktif dikembalikan ke 'dev' untuk pengembangan berikutnya." -ForegroundColor Cyan
  }
} finally {
  Pop-Location
}
