export function renderSimulatorHtml(): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sindu AI Chatbot Simulator</title>
  <style>
    :root { --emerald:#046C4E; --jade:#0E9F6E; --gold:#D4AF37; --bg:#F3F7F5; --card:#FFFFFF; --text:#111827; --muted:#6B7280; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin:0; background:var(--bg); color:var(--text); }
    header { background:linear-gradient(135deg, #024731, var(--emerald)); color:#fff; padding:14px 22px; display:flex; align-items:center; justify-content:space-between; border-bottom:3px solid var(--gold); }
    header h1 { margin:0; font-size:18px; }
    header small { color:#D1FAE5; display:block; font-size:12px; }
    .nav a { color:#fff; text-decoration:none; margin-left:10px; font-weight:600; font-size:13px; padding:7px 13px; border-radius:8px; background:rgba(255,255,255,0.16); }
    .wrap { max-width:1200px; margin:20px auto; padding:0 16px; display:grid; grid-template-columns:1.35fr 0.95fr; gap:18px; }
    @media (max-width: 900px) { .wrap { grid-template-columns:1fr; } }
    .card { background:var(--card); border-radius:14px; box-shadow:0 4px 18px rgba(0,0,0,0.06); overflow:hidden; border:1px solid #E5E7EB; }
    .card-head { padding:12px 16px; background:#ECFDF5; border-bottom:1px solid #D1FAE5; display:flex; justify-content:space-between; align-items:center; font-weight:700; color:#065F46; }
    .chat-box { height:460px; overflow-y:auto; padding:16px; background:#E5DDD5; display:flex; flex-direction:column; gap:10px; }
    .msg { max-width:82%; padding:10px 13px; border-radius:12px; font-size:14px; line-height:1.45; white-space:pre-wrap; box-shadow:0 1px 2px rgba(0,0,0,0.12); }
    .msg.user { align-self:flex-end; background:#DCF8C6; border-top-right-radius:3px; }
    .msg.assistant { align-self:flex-start; background:#FFFFFF; border-top-left-radius:3px; }
    .msg .meta { font-size:10px; color:#6B7280; margin-top:4px; text-align:right; }
    .input-bar { display:flex; gap:8px; padding:12px; background:#F9FAFB; border-top:1px solid #E5E7EB; }
    .input-bar input { flex:1; padding:11px 13px; border:1px solid #D1D5DB; border-radius:10px; font-size:14px; }
    .btn { border:none; border-radius:10px; padding:10px 16px; font-weight:700; cursor:pointer; font-size:13px; }
    .btn-primary { background:var(--emerald); color:#fff; }
    .btn-gold { background:var(--gold); color:#111827; }
    .btn-ghost { background:#E5E7EB; color:#111827; }
    .quick-pills { padding:10px 12px; display:flex; flex-wrap:wrap; gap:6px; background:#fff; border-top:1px solid #E5E7EB; }
    .pill { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; border-radius:999px; padding:5px 11px; font-size:12px; cursor:pointer; }
    .pill:hover { background:#D1FAE5; }
    .panel-body { padding:16px; font-size:13px; }
    .badge { display:inline-block; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; }
    .st-NEW,.st-DISCOVERY { background:#DBEAFE; color:#1E40AF; }
    .st-SCREENING { background:#FEF3C7; color:#92400E; }
    .st-WAITING_FAMILY { background:#FCE7F3; color:#9D174D; }
    .st-QUALIFIED,.st-READY_MCU,.st-READY_WONOSOBO,.st-CLOSED_LPK { background:#D1FAE5; color:#065F46; }
    .st-DISQUALIFIED { background:#FEE2E2; color:#991B1B; }
    .st-ESCALATED { background:#EDE9FE; color:#5B21B6; }
    .kv { display:grid; grid-template-columns:130px 1fr; gap:6px 10px; margin-top:10px; }
    .kv div:nth-child(odd) { color:var(--muted); font-weight:600; }
    pre.handoff { background:#F9FAFB; border:1px solid #E5E7EB; padding:10px; border-radius:8px; font-size:12px; white-space:pre-wrap; margin-top:12px; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Sindu Corporation — AI Chatbot Simulator</h1>
      <small>Multi-Bubble Manusiawi + Emoji • Prioritas Panggilan Tercepat: Malaysia &amp; Singapura</small>
    </div>
    <div class="nav">
      <a href="/dashboard">⬅️ Command Center (1 Pintu)</a>
      <a href="/simulator">Simulator Chat</a>
    </div>
  </header>

  <div class="wrap">
    <div class="card">
      <div class="card-head">
        <span>Simulasi WhatsApp Calon CPMI</span>
        <div style="display:flex;gap:6px;align-items:center;">
          <input id="phoneInput" value="6281200001111" style="padding:5px 8px;border:1px solid #A7F3D0;border-radius:6px;width:130px;font-size:12px;" />
          <button class="btn btn-ghost" style="padding:5px 10px;font-size:12px;" onclick="resetChat()">Reset Chat</button>
        </div>
      </div>
      <div id="chatBox" class="chat-box"></div>
      <div class="quick-pills">
        <button class="pill" onclick="sendQuick('Halo kak, info loker ART luar negeri dong')">1. Sapaan Awal</button>
        <button class="pill" onclick="sendQuick('Saya minat Malaysia yang panggilan tercepat, saya dari Lampung. Gajinya berapa?')">2. Luar Jawa + Malaysia</button>
        <button class="pill" onclick="sendQuick('Umur 29 tahun, tinggi 158 cm, berat 55 kg, tidak bertato, sudah menikah, pengalaman non')">3. Lolos Screening</button>
        <button class="pill" onclick="sendQuick('Suami saya masih ragu dan belum kasih izin kak, takut penipuan')">4. Kendala Izin Suami</button>
        <button class="pill" onclick="sendQuick('Boleh kak, suami mau Video Call dulu besok jam 7 malam')">5. Mau VC Keluarga</button>
        <button class="pill" onclick="sendQuick('Saya umur 30, tinggi 155, berat 58, tapi ada tato kecil di tangan')">6. Tes Gugur (Tato)</button>
      </div>
      <div class="input-bar">
        <input id="msgInput" placeholder="Ketik pesan calon CPMI di sini..." onkeydown="if(event.key==='Enter') sendMessage()" />
        <button class="btn btn-primary" onclick="sendMessage()">Kirim</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <span>Live Lead Screening &amp; Funnel Stage</span>
        <span id="stageBadge" class="badge st-NEW">NEW</span>
      </div>
      <div class="panel-body">
        <div class="kv" id="profileKv">
          <div>Status AI</div><div>🤖 Aktif (Auto-Reply)</div>
          <div>Negara Minat</div><div>-</div>
          <div>Domisili / Wilayah</div><div>-</div>
          <div>Usia / TB / BB</div><div>-</div>
          <div>Tato</div><div>-</div>
          <div>Nikah / Pengalaman</div><div>-</div>
          <div>Izin Keluarga</div><div>-</div>
        </div>
        <pre class="handoff" id="handoffBox">Kirim pesan pertama untuk melihat ringkasan handoff admin otomatis...</pre>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold" onclick="copyHandoff()">Copy Ringkasan Admin</button>
          <button class="btn btn-ghost" onclick="togglePause()">Pause / Resume AI</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    let currentLead = null;
    function getPhone() { return document.getElementById('phoneInput').value.trim() || '6281200001111'; }

    function renderLead(lead, handoff) {
      currentLead = lead;
      const box = document.getElementById('chatBox');
      box.innerHTML = '';
      (lead.messages || []).forEach(m => {
        const d = document.createElement('div');
        d.className = 'msg ' + (m.role === 'user' ? 'user' : 'assistant');
        d.textContent = m.content;
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = (m.intent ? '[' + m.intent + '] ' : '') + new Date(m.timestamp).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'});
        d.appendChild(meta);
        box.appendChild(d);
      });
      box.scrollTop = box.scrollHeight;

      const badge = document.getElementById('stageBadge');
      badge.className = 'badge st-' + lead.stage;
      badge.textContent = lead.stage;

      const p = lead.profile || {};
      document.getElementById('profileKv').innerHTML =
        '<div>Status AI</div><div>' + (lead.aiPaused ? '⏸️ DIJEDA (Manual Admin)' : '🤖 Aktif (Auto-Reply)') + '</div>' +
        '<div>Negara Minat</div><div>' + (p.targetCountry || '-') + '</div>' +
        '<div>Domisili / Wilayah</div><div>' + (p.domicile || '-') + ' (' + (p.regionType || 'UNKNOWN') + ')</div>' +
        '<div>Usia / TB / BB</div><div>' + (p.age ?? '-') + ' th / ' + (p.heightCm ?? '-') + ' cm / ' + (p.weightKg ?? '-') + ' kg</div>' +
        '<div>Tato</div><div>' + (p.hasTattoo === undefined ? '-' : p.hasTattoo ? '❌ YA' : '✅ Tidak') + '</div>' +
        '<div>Nikah / Pengalaman</div><div>' + (p.maritalStatus || '-') + ' / ' + (p.experience || '-') + '</div>' +
        '<div>Izin Keluarga</div><div>' + (p.familyPermission || 'UNKNOWN') + '</div>';

      if (handoff) document.getElementById('handoffBox').textContent = handoff;
    }

    async function sendQuick(text) {
      document.getElementById('msgInput').value = text;
      await sendMessage();
    }

    async function sendMessage() {
      const inp = document.getElementById('msgInput');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ phone: getPhone(), text })
      });
      const data = await res.json();
      if (data.lead) renderLead(data.lead, data.handoffSummary);
    }

    async function resetChat() {
      await fetch('/api/leads/' + encodeURIComponent(getPhone()) + '/reset', { method: 'POST' });
      document.getElementById('chatBox').innerHTML = '';
      document.getElementById('stageBadge').textContent = 'NEW';
      document.getElementById('handoffBox').textContent = 'Chat direset. Silakan mulai simulasi baru.';
    }

    async function togglePause() {
      if (!currentLead) return;
      const res = await fetch('/api/leads/' + encodeURIComponent(getPhone()) + '/pause', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ aiPaused: !currentLead.aiPaused })
      });
      const data = await res.json();
      if (data.lead) renderLead(data.lead, data.handoffSummary);
    }

    function copyHandoff() {
      navigator.clipboard.writeText(document.getElementById('handoffBox').textContent);
      alert('Ringkasan lead berhasil disalin!');
    }
  </script>
</body>
</html>`;
}

export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sindu Command Center — Dashboard 1 Pintu Perusahaan</title>
  <style>
    :root {
      --emerald-dark: #023E2B;
      --emerald: #046C4E;
      --jade: #0E9F6E;
      --mint: #ECFDF5;
      --gold: #D4AF37;
      --gold-soft: #FEF9E7;
      --bg: #F3F6F5;
      --card: #FFFFFF;
      --text: #111827;
      --muted: #6B7280;
      --border: #E5E7EB;
    }
    * { box-sizing: border-box; margin:0; padding:0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { background:var(--bg); color:var(--text); display:flex; min-height:100vh; }

    /* Sidebar */
    aside {
      width:248px; background:linear-gradient(180deg, var(--emerald-dark) 0%, #03543C 100%);
      color:#fff; display:flex; flex-direction:column; border-right:3px solid var(--gold); flex-shrink:0;
    }
    .side-brand { padding:18px 18px 14px; border-bottom:1px solid rgba(255,255,255,0.12); }
    .side-brand h1 { font-size:17px; letter-spacing:0.02em; color:#FDE68A; }
    .side-brand small { font-size:11px; color:#A7F3D0; display:block; margin-top:3px; }
    .menu { padding:12px 10px; display:flex; flex-direction:column; gap:5px; flex:1; }
    .menu button {
      background:transparent; border:none; color:#E5F5EE; text-align:left;
      padding:10px 12px; border-radius:10px; font-size:13.5px; font-weight:600;
      cursor:pointer; display:flex; align-items:center; justify-content:space-between;
    }
    .menu button:hover { background:rgba(255,255,255,0.1); }
    .menu button.active { background:var(--gold); color:#111827; font-weight:800; }
    .side-foot { padding:12px 14px; border-top:1px solid rgba(255,255,255,0.12); font-size:12px; color:#A7F3D0; }
    .side-foot a { color:#FDE68A; text-decoration:none; display:block; margin-top:6px; font-weight:600; }

    /* Main Content */
    main { flex:1; padding:22px 26px; overflow-x:hidden; max-width:1400px; }
    @media (max-width: 900px) {
      body { flex-direction:column; }
      aside { width:100%; border-right:none; border-bottom:3px solid var(--gold); }
      .menu { flex-direction:row; flex-wrap:wrap; }
      main { padding:14px; }
    }

    .topbar { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; flex-wrap:wrap; }
    .topbar h2 { font-size:22px; color:var(--emerald-dark); }
    .topbar .sub { font-size:13px; color:var(--muted); }
    .actions { display:flex; gap:8px; flex-wrap:wrap; }

    .btn { border:none; border-radius:9px; padding:9px 14px; font-weight:700; font-size:13px; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:6px; }
    .btn-primary { background:var(--emerald); color:#fff; }
    .btn-gold { background:var(--gold); color:#111827; }
    .btn-outline { background:#fff; color:var(--emerald-dark); border:1.5px solid var(--emerald); }
    .btn-danger { background:#DC2626; color:#fff; }
    .btn-sm { padding:6px 10px; font-size:12px; }

    .tab-pane { display:none; }
    .tab-pane.active { display:block; }

    .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:14px; margin-bottom:20px; }
    .kpi { background:var(--card); border-radius:14px; padding:16px 18px; border:1px solid var(--border); box-shadow:0 4px 12px rgba(0,0,0,0.03); }
    .kpi.accent { border-left:4px solid var(--gold); background:linear-gradient(135deg, #fff 60%, var(--gold-soft)); }
    .kpi .lbl { font-size:12px; color:var(--muted); font-weight:600; }
    .kpi .val { font-size:24px; font-weight:800; color:var(--emerald-dark); margin:4px 0; }
    .kpi .hint { font-size:11.5px; color:var(--jade); font-weight:600; }

    .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:18px; }
    @media (max-width: 900px) { .grid-2 { grid-template-columns:1fr; } }

    .card { background:var(--card); border-radius:14px; border:1px solid var(--border); box-shadow:0 4px 14px rgba(0,0,0,0.04); overflow:hidden; margin-bottom:16px; }
    .card-h { padding:13px 16px; background:var(--mint); border-bottom:1px solid #D1FAE5; font-weight:800; color:var(--emerald-dark); display:flex; justify-content:space-between; align-items:center; font-size:14px; }
    .card-b { padding:16px; }

    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:10px 12px; text-align:left; border-bottom:1px solid #F3F4F6; }
    th { background:#F9FAFB; color:var(--muted); font-size:12px; text-transform:uppercase; }

    .badge { display:inline-block; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:700; }
    .st-NEW,.st-DISCOVERY { background:#DBEAFE; color:#1E40AF; }
    .st-SCREENING { background:#FEF3C7; color:#92400E; }
    .st-WAITING_FAMILY { background:#FCE7F3; color:#9D174D; }
    .st-QUALIFIED,.st-READY_MCU,.st-READY_WONOSOBO { background:#D1FAE5; color:#065F46; }
    .st-CLOSED_LPK { background:#046C4E; color:#FDE68A; }
    .st-DISQUALIFIED { background:#FEE2E2; color:#991B1B; }
    .st-ESCALATED { background:#EDE9FE; color:#5B21B6; }

    /* Live Inbox Split View */
    .inbox-grid { display:grid; grid-template-columns:340px 1fr; gap:16px; min-height:560px; }
    @media (max-width: 960px) { .inbox-grid { grid-template-columns:1fr; } }
    .lead-list { max-height:560px; overflow-y:auto; }
    .lead-item { padding:12px 14px; border-bottom:1px solid #F3F4F6; cursor:pointer; }
    .lead-item:hover, .lead-item.selected { background:#ECFDF5; }
    .chat-view { height:330px; overflow-y:auto; padding:14px; background:#E5DDD5; display:flex; flex-direction:column; gap:8px; }
    .bubble { max-width:82%; padding:9px 12px; border-radius:11px; font-size:13px; line-height:1.4; white-space:pre-wrap; }
    .bubble.user { align-self:flex-end; background:#DCF8C6; }
    .bubble.assistant { align-self:flex-start; background:#fff; }
    .bubble small { display:block; font-size:10px; color:#6B7280; margin-top:4px; }

    .form-row { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; margin-bottom:10px; }
    input, select, textarea { width:100%; padding:9px 11px; border:1px solid #D1D5DB; border-radius:8px; font-size:13px; font-family:inherit; }
    label.fl { display:block; font-size:11.5px; font-weight:700; color:var(--muted); margin-bottom:4px; }

    .status-dot { display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:6px; }
    .dot-on { background:#10B981; }
    .dot-off { background:#F59E0B; }

    .link-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; }
    .link-card { display:block; padding:14px; border:1.5px solid #D1FAE5; border-radius:12px; text-decoration:none; color:var(--emerald-dark); background:#FAFCFB; font-weight:700; font-size:13.5px; }
    .link-card:hover { border-color:var(--gold); background:var(--gold-soft); }
    .link-card small { display:block; font-weight:500; color:var(--muted); margin-top:3px; font-size:12px; }
  </style>
</head>
<body>
  <aside>
    <div class="side-brand">
      <h1>SINDU COMMAND CENTER</h1>
      <small>Platform 1 Pintu • PT. Jafa Indo Corpora Wonosobo</small>
    </div>
    <nav class="menu">
      <button class="active" onclick="showTab('overview', this)">📊 Overview Eksekutif</button>
      <button onclick="showTab('inbox', this)">💬 Live Inbox &amp; Control AI <span id="badgeLeads" class="badge st-NEW">0</span></button>
      <button onclick="showTab('family', this)">📞 Izin Keluarga &amp; VC <span id="badgeFamily" class="badge st-WAITING_FAMILY">0</span></button>
      <button onclick="showTab('finance', this)">💰 Keuangan &amp; Fee Closing</button>
      <button onclick="showTab('ads', this)">📈 Meta Ads Tracker</button>
      <button onclick="showTab('control', this)">⚙️ Control AI &amp; Aset Drive</button>
    </nav>
    <div class="side-foot">
      <div id="sysStatusMini">Memeriksa status sistem...</div>
      <a href="/simulator">🧪 Buka Simulator Chat WA</a>
    </div>
  </aside>

  <main>
    <div class="topbar">
      <div>
        <h2 id="pageTitle">Overview Eksekutif — Sindu Corporation</h2>
        <div class="sub">Pantau Leads WhatsApp, Follow-Up Keluarga, Performa Meta Ads, dan Cashflow Internal dalam 1 Pintu</div>
      </div>
      <div class="actions">
        <a href="/api/export/leads.csv" class="btn btn-outline btn-sm">📥 Export Excel (CSV)</a>
        <button class="btn btn-gold btn-sm" onclick="runFollowUps()">🔔 Follow-Up Izin Keluarga</button>
        <button class="btn btn-primary btn-sm" onclick="loadOverview()">🔄 Refresh Data</button>
      </div>
    </div>

    <!-- TAB 1: OVERVIEW -->
    <div id="tab-overview" class="tab-pane active">
      <div class="kpi-grid" id="kpiCards"></div>
      <div class="grid-2">
        <div class="card">
          <div class="card-h"><span>🌏 Minat Negara &amp; Wilayah CPMI</span><span>⚡ Tercepat: 🇲🇾 &amp; 🇸🇬</span></div>
          <div class="card-b" id="countryStats"></div>
        </div>
        <div class="card">
          <div class="card-h"><span>🩺 Status Koneksi &amp; Kesehatan Bisnis</span></div>
          <div class="card-b" id="healthPanel"></div>
        </div>
      </div>
    </div>

    <!-- TAB 2: LIVE INBOX & CONTROL AI -->
    <div id="tab-inbox" class="tab-pane">
      <div class="inbox-grid">
        <div class="card" style="margin:0;">
          <div class="card-h">
            <span>Daftar CPMI Masuk</span>
            <select id="stageFilter" onchange="renderLeadList()" style="width:auto;padding:4px 8px;font-size:12px;">
              <option value="ALL">Semua Stage</option>
              <option value="WAITING_FAMILY">Tunggu Izin Keluarga</option>
              <option value="ESCALATED">Butuh Admin / VC</option>
              <option value="QUALIFIED">Lolos Syarat</option>
              <option value="READY_MCU">Siap MCU</option>
              <option value="READY_WONOSOBO">Siap Wonosobo</option>
              <option value="CLOSED_LPK">Closing Masuk LPK</option>
              <option value="DISQUALIFIED">Tidak Lolos</option>
            </select>
          </div>
          <div style="padding:8px 10px;border-bottom:1px solid #F3F4F6;">
            <input id="leadSearch" placeholder="Cari nomor WA / nama / kota..." oninput="renderLeadList()" />
          </div>
          <div class="lead-list" id="leadList"></div>
        </div>

        <div class="card" style="margin:0;" id="leadDetailCard">
          <div class="card-h">
            <span id="detailTitle">Pilih salah satu CPMI di sebelah kiri</span>
            <div id="detailActions" style="display:flex;gap:6px;"></div>
          </div>
          <div class="card-b" id="detailEmpty" style="color:var(--muted);text-align:center;padding:60px 20px;">
            Klik salah satu calon CPMI untuk melihat riwayat chat, mengubah stage ke <strong>CLOSED_LPK</strong> (otomatis catat fee Rp 5 Jt!), atur jadwal VC keluarga, atau membalas manual ke WhatsApp.
          </div>
          <div id="detailBody" style="display:none;">
            <div style="padding:12px 16px;background:#F9FAFB;border-bottom:1px solid #E5E7EB;">
              <div class="form-row">
                <div><label class="fl">Nama CPMI</label><input id="edName" /></div>
                <div>
                  <label class="fl">Update Stage Funnel</label>
                  <select id="edStage">
                    <option value="DISCOVERY">DISCOVERY</option>
                    <option value="SCREENING">SCREENING</option>
                    <option value="WAITING_FAMILY">WAITING_FAMILY (Izin Keluarga)</option>
                    <option value="ESCALATED">ESCALATED (Jadwal VC / Admin)</option>
                    <option value="QUALIFIED">QUALIFIED (Lolos Syarat)</option>
                    <option value="READY_MCU">READY_MCU (Proses MCU)</option>
                    <option value="READY_WONOSOBO">READY_WONOSOBO (OTW LPK)</option>
                    <option value="CLOSED_LPK">🏆 CLOSED_LPK (Auto Catat Fee 5 Jt!)</option>
                    <option value="DISQUALIFIED">DISQUALIFIED</option>
                  </select>
                </div>
                <div><label class="fl">Jadwal Video Call Keluarga</label><input id="edVc" placeholder="Contoh: Kamis 19:30 WIB" /></div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                <input id="edNotes" placeholder="Catatan admin (misal: KTP & KK oke, kurang Surat Izin Suami)..." />
                <button class="btn btn-primary btn-sm" onclick="saveLeadDetail()">💾 Simpan</button>
              </div>
            </div>
            <div class="chat-view" id="chatHistory"></div>
            <div style="padding:10px 12px;background:#fff;border-top:1px solid #E5E7EB;display:flex;gap:8px;">
              <input id="manualMsg" placeholder="Ketik balasan manual admin langsung ke WA CPMI (otomatis jeda AI)..." onkeydown="if(event.key==='Enter') sendManualReply()" />
              <button class="btn btn-gold btn-sm" onclick="sendManualReply()">Kirim WA</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: FOLLOW-UP IZIN KELUARGA & VC -->
    <div id="tab-family" class="tab-pane">
      <div class="card">
        <div class="card-h">
          <span>Antrean Prioritas: Menunggu Izin Keluarga &amp; Permintaan Video Call Admin</span>
          <button class="btn btn-gold btn-sm" onclick="runFollowUps()">Jalankan Follow-Up Jatuh Tempo</button>
        </div>
        <div class="card-b" style="padding:0;">
          <table>
            <thead><tr><th>CPMI &amp; No WA</th><th>Negara &amp; Wilayah</th><th>Status</th><th>Jadwal VC / Catatan</th><th>Follow-Up</th><th>Aksi</th></tr></thead>
            <tbody id="familyRows"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 4: KEUANGAN & DATA INTERNAL PERUSAHAAN -->
    <div id="tab-finance" class="tab-pane">
      <div class="kpi-grid" id="financeKpis"></div>
      <div class="grid-2">
        <div class="card">
          <div class="card-h"><span>➕ Catat Transaksi Internal (Fee Closing / Operasional / Reimburse)</span></div>
          <div class="card-b">
            <div class="form-row">
              <div><label class="fl">Tanggal</label><input type="date" id="txDate" /></div>
              <div>
                <label class="fl">Jenis Transaksi</label>
                <select id="txType">
                  <option value="INCOME_FEE">💰 Pemasukan Fee Closing LPK</option>
                  <option value="EXPENSE_OPS">🏢 Pengeluaran Operasional (Kontrakan/VPS/Listrik)</option>
                  <option value="EXPENSE_REIMBURSE">✈️ Reimburse MCU / Transport Luar Jawa</option>
                  <option value="EXPENSE_ADS">📢 Spend Iklan (Meta/Google Ads)</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div><label class="fl">Kategori</label><input id="txCat" placeholder="Contoh: Fee Closing / Kontrakan / Reimburse MCU" /></div>
              <div><label class="fl">Nominal (Rupiah)</label><input type="number" id="txAmt" placeholder="Contoh: 5000000" /></div>
            </div>
            <div style="margin-bottom:10px;"><label class="fl">Keterangan</label><input id="txDesc" placeholder="Contoh: Closing Ibu Sari (Malaysia) masuk LPK Wonosobo" /></div>
            <button class="btn btn-primary" onclick="submitTransaction()">💾 Simpan Transaksi</button>
          </div>
        </div>

        <div class="card">
          <div class="card-h"><span>📋 Budget Tetap Bulanan &amp; Target BEP</span></div>
          <div class="card-b" id="fixedBudgetBox"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-h"><span>Buku Kas Internal Sindu Corporation</span></div>
        <div class="card-b" style="padding:0;">
          <table>
            <thead><tr><th>Tanggal</th><th>Tipe</th><th>Kategori</th><th>Keterangan</th><th>Nominal</th><th>Aksi</th></tr></thead>
            <tbody id="txRows"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 5: META ADS TRACKER -->
    <div id="tab-ads" class="tab-pane">
      <div class="card">
        <div class="card-h"><span>➕ Catat Performa Harian Meta Ads / Google Ads (Otomatis Sinkron ke Buku Kas)</span></div>
        <div class="card-b">
          <div class="form-row">
            <div><label class="fl">Tanggal</label><input type="date" id="adsDate" /></div>
            <div><label class="fl">Platform</label><select id="adsPlatform"><option>Meta Ads</option><option>Google Ads</option></select></div>
            <div><label class="fl">Nama Campaign</label><input id="adsCamp" value="Leads ART 7/12" /></div>
            <div><label class="fl">Spend (Rp)</label><input type="number" id="adsSpend" placeholder="100000" /></div>
            <div><label class="fl">Chat Masuk</label><input type="number" id="adsChats" placeholder="55" /></div>
            <div><label class="fl">CTR Link (%)</label><input type="number" step="0.01" id="adsCtr" placeholder="2.5" /></div>
          </div>
          <div style="display:flex;gap:8px;">
            <input id="adsNotes" placeholder="Catatan evaluasi (misal: ganti kreatif foto asli asrama Wonosobo)" />
            <button class="btn btn-primary" onclick="submitAdsLog()">➕ Catat &amp; Analisa</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-h"><span>Riwayat Performa Ads &amp; Rekomendasi Otomatis (Scale / Hold / Kill)</span></div>
        <div class="card-b" style="padding:0;">
          <table>
            <thead><tr><th>Tanggal</th><th>Platform &amp; Campaign</th><th>Spend</th><th>Chat Masuk</th><th>Cost / Chat</th><th>CTR Link</th><th>Saran Marketer</th></tr></thead>
            <tbody id="adsRows"></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 6: CONTROL AI & ASET PERUSAHAAN 1 PINTU -->
    <div id="tab-control" class="tab-pane">
      <div class="card">
        <div class="card-h"><span>🚪 Pintu Akses Cepat Seluruh Aset Digital Sindu Corporation</span></div>
        <div class="card-b">
          <div class="link-grid" id="companyLinks"></div>
        </div>
      </div>

      <div class="card">
        <div class="card-h">
          <span>🤖 Kostumisasi Skill Persona Manusiawi &amp; Emoji AI Chatbot (human-persona-skill.md)</span>
          <button class="btn btn-primary btn-sm" onclick="savePersonaSkill()">💾 Simpan Skill AI</button>
        </div>
        <div class="card-b">
          <p style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">Edit langsung gaya bahasa, sapaan, dan pemakaian emoji admin AI "Sindy" di bawah ini. Perubahan langsung tersimpan ke file skill lokal.</p>
          <textarea id="personaEditor" rows="14" style="font-family:monospace;font-size:12.5px;"></textarea>
        </div>
      </div>
    </div>
  </main>

  <script>
    let state = null;
    let selectedPhone = null;
    let adminKey = localStorage.getItem('sindu_admin_key') || '';

    const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
    const todayIso = () => new Date().toISOString().slice(0, 10);
    document.getElementById('txDate').value = todayIso();
    document.getElementById('adsDate').value = todayIso();

    async function apiFetch(url, opts = {}) {
      opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
      if (adminKey) opts.headers['x-admin-key'] = adminKey;
      const res = await fetch(url, opts);
      if (res.status === 401) {
        const entered = prompt('Masukkan Admin PIN / Key Dashboard Sindu Corporation:');
        if (entered) {
          adminKey = entered;
          localStorage.setItem('sindu_admin_key', entered);
          return apiFetch(url, opts);
        }
      }
      return res;
    }

    function showTab(id, btn) {
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      document.getElementById('tab-' + id).classList.add('active');
      document.querySelectorAll('.menu button').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      const titles = {
        overview: 'Overview Eksekutif — Sindu Corporation',
        inbox: 'Live Inbox WhatsApp & Control AI',
        family: 'Antrean Izin Keluarga & Jadwal Video Call',
        finance: 'Keuangan Internal, Budget & Fee Closing (Rp 5 Jt)',
        ads: 'Tracker & Optimasi Meta Ads (Sindu PMI)',
        control: 'Control Center AI & Pintu Aset Perusahaan'
      };
      document.getElementById('pageTitle').textContent = titles[id] || 'Sindu Command Center';
      if (id === 'control') loadPersonaSkill();
    }

    async function loadOverview() {
      const res = await apiFetch('/api/overview');
      if (!res.ok) return;
      state = await res.json();
      renderOverview();
      renderLeadList();
      renderFamilyTab();
      renderFinanceTab();
      renderAdsTab();
      renderControlLinks();
      if (selectedPhone) selectLead(selectedPhone);
    }

    function renderOverview() {
      const m = state.metrics;
      const sys = state.system;
      document.getElementById('badgeLeads').textContent = m.totalLeads;
      document.getElementById('badgeFamily').textContent = m.waitingFamily + m.escalated;

      document.getElementById('sysStatusMini').innerHTML =
        '<div><span class="status-dot ' + (sys.whatsappConfigured ? 'dot-on' : 'dot-off') + '"></span>WA Cloud API: ' + (sys.whatsappConfigured ? 'Aktif' : 'Belum Diisi') + '</div>' +
        '<div style="margin-top:3px;"><span class="status-dot ' + (sys.llmConfigured ? 'dot-on' : 'dot-off') + '"></span>AI (' + sys.llmProvider + '): ' + (sys.llmConfigured ? 'Aktif' : 'Fallback Mode') + '</div>';

      const convRate = m.totalLeads ? ((m.qualified / m.totalLeads) * 100).toFixed(1) : '0.0';
      document.getElementById('kpiCards').innerHTML =
        '<div class="kpi"><div class="lbl">Total Chat WA Masuk</div><div class="val">' + m.totalLeads + '</div><div class="hint">Lolos Syarat: ' + m.qualified + ' (' + convRate + '%)</div></div>' +
        '<div class="kpi"><div class="lbl">Tunggu Izin / Butuh VC</div><div class="val">' + (m.waitingFamily + m.escalated) + '</div><div class="hint">Izin: ' + m.waitingFamily + ' • VC/Admin: ' + m.escalated + '</div></div>' +
        '<div class="kpi accent"><div class="lbl">Closing Masuk LPK</div><div class="val">' + m.closedLpk + ' CPMI</div><div class="hint">Fee @ ' + rp(state.company.feePerClosingIdr) + '</div></div>' +
        '<div class="kpi"><div class="lbl">Total Spend Iklan</div><div class="val">' + rp(m.totalAdsSpend) + '</div><div class="hint">Ops + Reimburse: ' + rp(m.totalOpsSpend) + '</div></div>' +
        '<div class="kpi accent"><div class="lbl">Omzet Fee Tercatat</div><div class="val">' + rp(m.totalIncome) + '</div><div class="hint">Net Cashflow: ' + rp(m.netCashflowRecorded) + '</div></div>';

      const cb = m.countryBreakdown;
      document.getElementById('countryStats').innerHTML =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13.5px;">' +
          '<div>🇲🇾 <strong>Malaysia (⚡ Tercepat):</strong> ' + (cb.malaysia || 0) + ' lead</div>' +
          '<div>🇸🇬 <strong>Singapura (⚡ Tercepat):</strong> ' + (cb.singapura || 0) + ' lead</div>' +
          '<div>🇭🇰 <strong>Hong Kong (🏆 Gaji Tertinggi):</strong> ' + (cb.hongkong || 0) + ' lead</div>' +
          '<div>🇹🇼 <strong>Taiwan:</strong> ' + (cb.taiwan || 0) + ' lead</div>' +
          '<div>✈️ <strong>Luar Jawa (MCU &amp; Reimburse):</strong> ' + m.luarJawaCount + '</div>' +
          '<div>🚌 <strong>Dalam Jawa:</strong> ' + m.jawaCount + '</div>' +
        '</div>';

      const bepTarget = Math.ceil((m.fixedMonthlyTotal + 3330000) / state.company.feePerClosingIdr);
      document.getElementById('healthPanel').innerHTML =
        '<ul style="list-style:none;display:grid;gap:8px;font-size:13px;">' +
          '<li>✅ <strong>Budget Tetap Bulanan:</strong> ' + rp(m.fixedMonthlyTotal) + ' / bulan</li>' +
          '<li>🎯 <strong>Titik Balik Modal (BEP):</strong> ' + bepTarget + ' closing / bulan (Fee Rp 5 Jt/close)</li>' +
          '<li>🔒 <strong>Keamanan Dashboard:</strong> ' + (sys.adminProtected ? 'Terkunci Admin PIN ✅' : 'Mode Lokal (Set ADMIN_API_KEY di VPS)') + '</li>' +
          '<li>📍 <strong>Alamat Wonosobo:</strong> ' + sys.wonosoboAddress + '</li>' +
        '</ul>';
    }

    function renderLeadList() {
      const f = document.getElementById('stageFilter').value;
      const q = document.getElementById('leadSearch').value.toLowerCase().trim();
      const list = (state?.leads || []).filter(l => {
        if (f !== 'ALL' && l.stage !== f) return false;
        if (!q) return true;
        return (l.phone + ' ' + (l.profile?.fullName || '') + ' ' + (l.profile?.domicile || '') + ' ' + (l.profile?.targetCountry || '')).toLowerCase().includes(q);
      });
      const el = document.getElementById('leadList');
      if (!list.length) {
        el.innerHTML = '<div style="padding:24px;text-align:center;color:#6B7280;font-size:13px;">Belum ada lead pada filter ini. Coba uji di Simulator Chat!</div>';
        return;
      }
      el.innerHTML = list.map(l => {
        const p = l.profile || {};
        return '<div class="lead-item ' + (l.phone === selectedPhone ? 'selected' : '') + '" onclick="selectLead(\\'' + l.phone + '\\')">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + (p.fullName || l.phone) + '</strong><span class="badge st-' + l.stage + '">' + l.stage + '</span></div>' +
          '<div style="font-size:12px;color:#6B7280;margin-top:3px;">' + l.phone + ' • ' + (p.targetCountry || '-') + ' • ' + (p.domicile || '-') + '</div>' +
          '<div style="font-size:11px;margin-top:3px;color:' + (l.aiPaused ? '#B45309' : '#046C4E') + ';">' + (l.aiPaused ? '⏸️ AI Dijeda (Manual Admin)' : '🤖 AI Aktif') + (l.vcSchedule ? ' • 📹 VC: ' + l.vcSchedule : '') + '</div>' +
        '</div>';
      }).join('');
    }

    function selectLead(phone) {
      selectedPhone = phone;
      renderLeadList();
      const lead = (state?.leads || []).find(l => l.phone === phone);
      if (!lead) return;
      document.getElementById('detailEmpty').style.display = 'none';
      document.getElementById('detailBody').style.display = 'block';
      document.getElementById('detailTitle').textContent = (lead.profile?.fullName || lead.phone) + ' (' + lead.phone + ')';
      document.getElementById('detailActions').innerHTML =
        '<button class="btn btn-sm ' + (lead.aiPaused ? 'btn-primary' : 'btn-gold') + '" onclick="togglePauseLead(\\'' + lead.phone + '\\',' + (!lead.aiPaused) + ')">' + (lead.aiPaused ? '▶️ Aktifkan AI' : '⏸️ Takeover Manual') + '</button>';

      document.getElementById('edName').value = lead.profile?.fullName || '';
      document.getElementById('edStage').value = lead.stage;
      document.getElementById('edVc').value = lead.vcSchedule || '';
      document.getElementById('edNotes').value = lead.adminNotes || '';

      const chat = document.getElementById('chatHistory');
      chat.innerHTML = (lead.messages || []).map(m =>
        '<div class="bubble ' + (m.role === 'user' ? 'user' : 'assistant') + '">' +
          escapeHtml(m.content) +
          '<small>' + (m.intent || m.role) + ' • ' + new Date(m.timestamp).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'}) + '</small>' +
        '</div>'
      ).join('');
      chat.scrollTop = chat.scrollHeight;
    }

    function escapeHtml(s) {
      return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    async function togglePauseLead(phone, aiPaused) {
      await apiFetch('/api/leads/' + encodeURIComponent(phone) + '/pause', {
        method: 'POST', body: JSON.stringify({ aiPaused })
      });
      await loadOverview();
    }

    async function saveLeadDetail() {
      if (!selectedPhone) return;
      await apiFetch('/api/leads/' + encodeURIComponent(selectedPhone) + '/update', {
        method: 'POST',
        body: JSON.stringify({
          fullName: document.getElementById('edName').value,
          stage: document.getElementById('edStage').value,
          vcSchedule: document.getElementById('edVc').value,
          adminNotes: document.getElementById('edNotes').value
        })
      });
      alert('Data CPMI tersimpan! (Jika diubah ke CLOSED_LPK, Fee Rp 5 Jt otomatis tercatat di Keuangan.)');
      await loadOverview();
    }

    async function sendManualReply() {
      if (!selectedPhone) return;
      const inp = document.getElementById('manualMsg');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      await apiFetch('/api/leads/' + encodeURIComponent(selectedPhone) + '/send', {
        method: 'POST', body: JSON.stringify({ text })
      });
      await loadOverview();
    }

    function renderFamilyTab() {
      const list = (state?.leads || []).filter(l => l.stage === 'WAITING_FAMILY' || l.stage === 'ESCALATED' || l.vcSchedule);
      const tbody = document.getElementById('familyRows');
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#6B7280;padding:24px;">Belum ada antrean izin keluarga / VC saat ini.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(l => {
        const p = l.profile || {};
        return '<tr>' +
          '<td><strong>' + (p.fullName || l.phone) + '</strong><br><small>' + l.phone + '</small></td>' +
          '<td>' + (p.targetCountry || '-') + '<br><small>' + (p.domicile || '-') + ' (' + p.regionType + ')</small></td>' +
          '<td><span class="badge st-' + l.stage + '">' + l.stage + '</span></td>' +
          '<td>' + (l.vcSchedule ? '📹 ' + escapeHtml(l.vcSchedule) : '-') + '<br><small>' + escapeHtml(l.adminNotes || l.escalatedReason || '') + '</small></td>' +
          '<td>Step #' + (l.followUpStep || 0) + '/3</td>' +
          '<td><button class="btn btn-primary btn-sm" onclick="openInInbox(\\'' + l.phone + '\\')">Buka Chat</button></td>' +
        '</tr>';
      }).join('');
    }

    function openInInbox(phone) {
      const inboxBtn = document.querySelectorAll('.menu button')[1];
      showTab('inbox', inboxBtn);
      selectLead(phone);
    }

    function renderFinanceTab() {
      const m = state.metrics;
      const c = state.company;
      document.getElementById('financeKpis').innerHTML =
        '<div class="kpi accent"><div class="lbl">Pemasukan Fee Closing</div><div class="val">' + rp(m.totalIncome) + '</div><div class="hint">' + m.closedLpk + ' closing @ ' + rp(c.feePerClosingIdr) + '</div></div>' +
        '<div class="kpi"><div class="lbl">Total Spend Ads</div><div class="val">' + rp(m.totalAdsSpend) + '</div><div class="hint">Meta + Google Ads</div></div>' +
        '<div class="kpi"><div class="lbl">Operasional &amp; Reimburse</div><div class="val">' + rp(m.totalOpsSpend) + '</div><div class="hint">Tercatat di buku kas</div></div>' +
        '<div class="kpi accent"><div class="lbl">Cashflow Bersih Tercatat</div><div class="val">' + rp(m.netCashflowRecorded) + '</div><div class="hint">Pemasukan - Pengeluaran</div></div>';

      const b = c.monthlyFixedBudget;
      document.getElementById('fixedBudgetBox').innerHTML =
        '<ul style="list-style:none;display:grid;gap:7px;font-size:13px;">' +
          '<li>🏠 Kontrakan: <strong>' + rp(b.kontrakan) + '</strong></li>' +
          '<li>⚡ Listrik: <strong>' + rp(b.listrik) + '</strong> • 📶 WiFi: <strong>' + rp(b.wifi) + '</strong></li>' +
          '<li>🖥️ VPS: <strong>' + rp(b.vps) + '</strong> • 🤖 AI/WA API: <strong>' + rp(b.aiAndWaApi) + '</strong></li>' +
          '<li>⛽ Cadangan Lapangan: <strong>' + rp(b.cadanganLapangan) + '</strong></li>' +
          '<li style="padding-top:6px;border-top:1px solid #E5E7EB;"><strong>Total Overhead Tetap: ' + rp(m.fixedMonthlyTotal) + ' / bulan</strong></li>' +
        '</ul>';

      const rows = (c.transactions || []);
      document.getElementById('txRows').innerHTML = rows.length
        ? rows.map(t =>
            '<tr><td>' + t.date + '</td><td><span class="badge ' + (t.type === 'INCOME_FEE' ? 'st-CLOSED_LPK' : 'st-SCREENING') + '">' + t.type + '</span></td>' +
            '<td>' + escapeHtml(t.category) + '</td><td>' + escapeHtml(t.description) + '</td>' +
            '<td style="font-weight:700;color:' + (t.type === 'INCOME_FEE' ? '#046C4E' : '#B91C1C') + ';">' + (t.type === 'INCOME_FEE' ? '+' : '-') + rp(t.amountIdr) + '</td>' +
            '<td><button class="btn btn-danger btn-sm" onclick="delTx(\\'' + t.id + '\\')">Hapus</button></td></tr>'
          ).join('')
        : '<tr><td colspan="6" style="text-align:center;padding:20px;color:#6B7280;">Belum ada transaksi.</td></tr>';
    }

    async function submitTransaction() {
      const amountIdr = Number(document.getElementById('txAmt').value);
      const description = document.getElementById('txDesc').value.trim();
      if (!amountIdr || !description) return alert('Isi nominal dan keterangan dulu ya!');
      await apiFetch('/api/company/transactions', {
        method: 'POST',
        body: JSON.stringify({
          date: document.getElementById('txDate').value,
          type: document.getElementById('txType').value,
          category: document.getElementById('txCat').value || 'Umum',
          description,
          amountIdr
        })
      });
      document.getElementById('txAmt').value = '';
      document.getElementById('txDesc').value = '';
      await loadOverview();
    }

    async function delTx(id) {
      if (!confirm('Hapus transaksi ini?')) return;
      await apiFetch('/api/company/transactions/' + encodeURIComponent(id), { method: 'DELETE' });
      await loadOverview();
    }

    function renderAdsTab() {
      const logs = state?.company?.adsLogs || [];
      document.getElementById('adsRows').innerHTML = logs.map(a => {
        const cpc = a.chats > 0 ? Math.round(a.spendIdr / a.chats) : 0;
        let verdict = '<span class="badge st-QUALIFIED">HOLD / PANTAU ✅</span>';
        if (cpc > 0 && cpc <= 4500 && a.ctrLink >= 1.5) verdict = '<span class="badge st-CLOSED_LPK">SCALE +20% 🚀</span>';
        else if (cpc > 12000 && a.ctrLink < 1) verdict = '<span class="badge st-DISQUALIFIED">KILL / GANTI KREATIF 🛑</span>';
        else if (cpc > 0 && cpc <= 3000) verdict = '<span class="badge st-SCREENING">CHAT MURAH — CEK FILTER WA ⚠️</span>';
        return '<tr><td>' + a.date + '</td><td><strong>' + escapeHtml(a.platform) + '</strong><br><small>' + escapeHtml(a.campaign) + '</small></td>' +
          '<td>' + rp(a.spendIdr) + '</td><td>' + a.chats + ' chat</td><td><strong>' + rp(cpc) + '</strong></td><td>' + a.ctrLink + '%</td><td>' + verdict + '<br><small style="color:#6B7280">' + escapeHtml(a.notes || '') + '</small></td></tr>';
      }).join('');
    }

    async function submitAdsLog() {
      const spendIdr = Number(document.getElementById('adsSpend').value);
      const campaign = document.getElementById('adsCamp').value.trim();
      if (!spendIdr || !campaign) return alert('Isi nama campaign & spend iklan dulu!');
      await apiFetch('/api/company/ads-logs', {
        method: 'POST',
        body: JSON.stringify({
          date: document.getElementById('adsDate').value,
          platform: document.getElementById('adsPlatform').value,
          campaign,
          spendIdr,
          chats: Number(document.getElementById('adsChats').value || 0),
          ctrLink: Number(document.getElementById('adsCtr').value || 0),
          notes: document.getElementById('adsNotes').value
        })
      });
      document.getElementById('adsSpend').value = '';
      document.getElementById('adsChats').value = '';
      await loadOverview();
    }

    function renderControlLinks() {
      const l = state?.company?.links || {};
      document.getElementById('companyLinks').innerHTML =
        '<a class="link-card" href="' + l.website + '" target="_blank">🌐 Website Landing Page Live<small>' + l.website + '</small></a>' +
        '<a class="link-card" href="' + l.familyTrustPage + '" target="_blank">👨‍👩‍👧 Halaman Khusus Keluarga<small>Siap forward ke suami / orang tua</small></a>' +
        '<a class="link-card" href="' + l.googleDriveFolder + '" target="_blank">📁 Google Drive Perusahaan<small>Folder 01 - Sindu Corporation (6 Subfolder)</small></a>' +
        '<a class="link-card" href="' + l.googleDocChecklist + '" target="_blank">📝 Google Doc Checklist Kekurangan<small>Isi alamat Wonosobo, foto LPK, &amp; Pixel ID</small></a>' +
        '<a class="link-card" href="' + l.githubRepo + '" target="_blank">🐙 Repository GitHub (ajipcrt/Sindu)<small>Branch dev &amp; main (Auto-Deploy Pages)</small></a>' +
        '<a class="link-card" href="/simulator">🧪 AI Chatbot Simulator<small>Uji coba ngobrol &amp; screening CPMI</small></a>';
    }

    async function loadPersonaSkill() {
      const res = await apiFetch('/api/persona-skill');
      if (!res.ok) return;
      const data = await res.json();
      document.getElementById('personaEditor').value = data.content || '';
    }

    async function savePersonaSkill() {
      const content = document.getElementById('personaEditor').value;
      const res = await apiFetch('/api/persona-skill', {
        method: 'POST', body: JSON.stringify({ content })
      });
      if (res.ok) alert('Skill Persona Manusiawi & Emoji tersimpan! Restart server untuk menerapkan ke prompt aktif.');
    }

    async function runFollowUps() {
      const res = await apiFetch('/api/followups/run', { method: 'POST' });
      const data = await res.json();
      alert('Follow-up Izin Keluarga terkirim: ' + (data.sent ? data.sent.length : 0));
      await loadOverview();
    }

    loadOverview();
  </script>
</body>
</html>`;
}
