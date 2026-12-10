<#
.SYNOPSIS
  Menghubungkan repository lokal Sindu Corporation ke GitHub Anda (cukup dijalankan sekali).
.EXAMPLE
  .\deploy\setup-github.ps1 -RepoUrl "https://github.com/username/sindu-corporation.git"
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$RepoUrl,

  [string]$GitUserName,
  [string]$GitUserEmail
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot

Push-Location $RootDir
try {
  if ($GitUserName) { git config user.name $GitUserName }
  if ($GitUserEmail) { git config user.email $GitUserEmail }

  $hasOrigin = (git remote) -contains "origin"
  if ($hasOrigin) {
    Write-Host "🔄 Memperbarui URL remote 'origin' ke $RepoUrl ..." -ForegroundColor Yellow
    git remote set-url origin $RepoUrl
  } else {
    Write-Host "🔗 Menambahkan remote 'origin' -> $RepoUrl ..." -ForegroundColor Cyan
    git remote add origin $RepoUrl
  }

  # Pastikan semua gate lolos sebelum push pertama
  & (Join-Path $PSScriptRoot "verify.ps1")
  if ($LASTEXITCODE -ne 0) { throw "Verifikasi lokal gagal — push dibatalkan." }

  Write-Host "☁️ Melakukan push pertama ke GitHub (branch main & dev)..." -ForegroundColor Cyan
  git push -u origin main
  if ((git branch --list "dev")) {
    git push -u origin dev
  }

  Write-Host "`n✅ BERHASIL TERHUBUNG KE GITHUB: $RepoUrl" -ForegroundColor Green
  Write-Host "   Ke depannya, setiap kali ada update cukup jalankan:" -ForegroundColor White
  Write-Host "   .\deploy\publish.ps1 -Message 'Ringkasan update'" -ForegroundColor Yellow
} finally {
  Pop-Location
}
