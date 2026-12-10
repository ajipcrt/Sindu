# Sindu Corporation — AI Chatbot Closing WhatsApp Cloud API (Tanpa n8n)

Backend AI Chatbot mandiri (Node.js + TypeScript) yang langsung terhubung ke **Meta WhatsApp Cloud API** + **Gemini / OpenAI**, lengkap dengan:
- **Anti-Halusinasi** berbasis `knowledge/knowledge-base.json` (Single Source of Truth)
- **Screening Deterministik** (wanita 22–42 th, TB ≥ 150 cm, BB ≤ 70 kg, bebas tato)
- **Cabang Otomatis Jawa vs Luar Jawa** (Luar Jawa: MCU daerah asal + 7 berkas + reimburse MCU & transport di LPK Wonosobo + jemput gratis)
- **Penanganan Kendala Izin Keluarga**: otomatis kirim *Paket Info Resmi untuk Keluarga* + tawarkan **Video Call (VC) langsung dengan Admin Sindu** + jadwal *Follow-Up* halus H+1, H+3, H+7
- **Interactive Chat Simulator (`/simulator`)** & **CRM Leads Dashboard (`/dashboard`)** lengkap dengan tombol **Takeover Manual (Pause AI)**

---

## 1. Jalankan & Uji Coba di Komputer (2 Menit)

```powershell
cd "d:\Sindu Corporation\chatbot"
npm install
copy .env.example .env
npm run dev
```

Lalu buka di browser:
- **Simulator Chat WA**: `http://localhost:3000/simulator`
- **Dashboard CRM Leads**: `http://localhost:3000/dashboard`

> Tanpa mengisi API key pun, Simulator sudah bisa langsung dicoba (memakai mode *offline fallback*). Untuk AI percakapan natural penuh, cukup isi `GEMINI_API_KEY` (gratis tier tersedia di Google AI Studio) atau `OPENAI_API_KEY` di file `.env`.

---

## 2. Cara Menyambungkan ke Meta WhatsApp Cloud API (Tanpa n8n)

1. **Deploy server ini ke cloud** (Railway / Render / VPS — butuh URL HTTPS publik, contoh: `https://bot.sinducorporation.com`).
2. Buka **Meta for Developers** (`developers.facebook.com`) → buat App baru tipe **Business** → tambahkan produk **WhatsApp**.
3. Di menu **WhatsApp → API Setup**:
   - Salin **Phone Number ID** → masukkan ke `WHATSAPP_PHONE_NUMBER_ID` di `.env`
   - Buat **Permanent System User Access Token** di Meta Business Settings (izin: `whatsapp_business_messaging` & `whatsapp_business_management`) → masukkan ke `WHATSAPP_ACCESS_TOKEN`
   - Salin **App Secret** dari App Settings → Basic → masukkan ke `WHATSAPP_APP_SECRET`
4. Di menu **WhatsApp → Configuration → Webhook**:
   - **Callback URL**: `https://domain-deploy-anda.com/webhook`
   - **Verify Token**: samakan dengan `WHATSAPP_VERIFY_TOKEN` di `.env` (default: `sindu-webhook-verify-2026`)
   - Klik **Verify and Save**, lalu aktifkan subscribe pada field **`messages`**.
5. **Catatan Nomor WA Business HP**:
   - **Paling Praktis**: Gunakan 1 nomor SIM baru khusus untuk WhatsApp Cloud API ini agar langsung 24/7 otomatis membalas iklan CTWA tanpa bentrok dengan WA HP pribadi.
   - Jika ingin memakai nomor yang sama dengan WA Business HP, gunakan fitur resmi *WhatsApp Business App Coexistence* saat onboarding nomor.
   - Sambil menunggu setup Cloud API selesai, pakai dulu script siap tempel di [`WA-BUSINESS-QUICKSTART.md`](./WA-BUSINESS-QUICKSTART.md) di WA Business HP Anda hari ini juga!

---

## 3. Update Info Bisnis (Tanpa Sentuh Kode)
Cukup edit file [`knowledge/knowledge-base.json`](./knowledge/knowledge-base.json) jika ada perubahan:
- Alamat detail cabang Wonosobo (`parent_company.wonosobo_branch_address`)
- Skema gaji / potongan 4 negara
- Link Landing Page (`brand.landing_page_url` & `brand.family_trust_page_url`)
