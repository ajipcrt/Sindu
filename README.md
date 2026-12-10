# Sindu Corporation — Digital Marketing, Landing Page & AI Chatbot System

Mitra / Sponsor Rekrutmen Resmi **PT. Jafa Indo Corpora (JIC) Cabang Wonosobo** (P3MI Terbaik 1 Kemnaker RI 2023) untuk penempatan resmi ART luar negeri khusus perempuan usia 22–42 tahun (Malaysia, Singapura, Taiwan, Hong Kong).

## Struktur Proyek

- **`branding/`** — [Brand Bible & Sales Positioning](./branding/BRAND-BIBLE.md) (identitas warna Emerald + Gold, bukti legalitas resmi, brand voice, dan peta penanganan keberatan).
- **`chatbot/`** — Server AI Chatbot **WhatsApp Cloud API (Node.js/TypeScript, tanpa n8n)** lengkap dengan Knowledge Base anti-halusinasi, screening deterministik (usia 22–42, TB ≥ 150 cm, BB ≤ 70 kg, bebas tato), alur Jawa vs Luar Jawa, paket info keluarga + jadwal Video Call Admin, Simulator Chat (`/simulator`), CRM Dashboard (`/dashboard`), dan [Quick-Start Kit WA Business HP](./chatbot/WA-BUSINESS-QUICKSTART.md).
- **`website/`** — Landing Page mobile-first + Cek Kelayakan 10 Detik + Section Khusus Suami & Orang Tua (`#untuk-keluarga`). Otomatis terpublish ke **GitHub Pages** lewat `.github/workflows/deploy-pages.yml`.
- **`ads/`** — [Playbook & SOP Optimasi Meta Ads](./ads/META-ADS-OPTIMIZATION-PLAYBOOK.md) (struktur campaign CTWA + Retargeting Keluarga, 5 angle kreatif khusus wanita, dan aturan Kill/Hold/Scale).

## Cara Jalankan Lokal

### 1. Preview Website Landing Page
Buka langsung `website/index.html` di browser.

### 2. Jalankan AI Chatbot & Simulator
```bash
cd chatbot
npm install
cp .env.example .env
npm run dev
```
Buka:
- Simulator Chat: `http://localhost:3000/simulator`
- CRM Leads Dashboard: `http://localhost:3000/dashboard`
