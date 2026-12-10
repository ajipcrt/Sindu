# Sindu Corporation — Local-First Deployment Engine

Alur kerja anti-error: semua pengembangan dilakukan di branch **`dev`** secara lokal. Kode **TIDAK PERNAH** naik ke branch **`main`** / **GitHub** sebelum lulus **6 Quality Gate** otomatis.

```
[Edit Lokal di branch dev]
        │
        ▼
[deploy/verify.ps1 — 6 Quality Gate Otomatis]
  1. Scan kebocoran .env / API key / folder rahasia
  2. Validasi JSON knowledge-base.json + syarat resmi
  3. Compile TypeScript (npm run build)
  4. Uji skenario AI Chatbot (npm test — 4/4 skenario)
  5. Cek integritas Landing Page & logo
  6. Live HTTP Smoke Test (/health, /simulator, /dashboard)
        │
        ├── Gagal? ──▶ STOP! GitHub tetap bersih tanpa error.
        │
        └── Lulus 100%!
                │
                ▼
[Merge dev -> main + Push ke GitHub]
        │
        ├──▶ GitHub Pages otomatis update Landing Page (~30 detik)
        └──▶ VPS tinggal jalankan: bash deploy/vps-update.sh
```

---

## Perintah Penting

### 1. Hubungkan ke GitHub (Cukup Sekali)
```powershell
.\deploy\setup-github.ps1 -RepoUrl "https://github.com/USERNAME_KAMU/sindu-corporation.git"
```

### 2. Tes Lokal Saja (Tanpa Push ke GitHub)
```powershell
.\deploy\verify.ps1
```

### 3. Deploy Update ke GitHub (Otomatis Verifikasi + Merge ke `main` + Push)
```powershell
.\deploy\publish.ps1 -Message "Update copy hero dan alamat cabang Wonosobo"
```

> Atau cukup bilang ke AI di chat ini: **"deploy update ini ke github"** — saya akan langsung menjalankan engine `publish.ps1` ini untuk kamu!
