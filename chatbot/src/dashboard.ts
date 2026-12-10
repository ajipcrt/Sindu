export function renderSimulatorHtml(): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sindu AI Chatbot Simulator & Lead CRM</title>
  <style>
    :root { --emerald:#046C4E; --jade:#0E9F6E; --gold:#D4AF37; --bg:#F3F7F5; --card:#FFFFFF; --text:#111827; --muted:#6B7280; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin:0; background:var(--bg); color:var(--text); }
    header { background:linear-gradient(135deg, #034E39, var(--emerald)); color:#fff; padding:14px 22px; display:flex; align-items:center; justify-content:space-between; border-bottom:3px solid var(--gold); }
    header h1 { margin:0; font-size:18px; }
    header small { color:#D1FAE5; display:block; font-size:12px; }
    .nav a { color:#fff; text-decoration:none; margin-left:14px; font-weight:600; font-size:13px; padding:6px 12px; border-radius:8px; background:rgba(255,255,255,0.14); }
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
    .btn-danger { background:#DC2626; color:#fff; }
    .btn-ghost { background:#E5E7EB; color:#111827; }
    .quick-pills { padding:10px 12px; display:flex; flex-wrap:wrap; gap:6px; background:#fff; border-top:1px solid #E5E7EB; }
    .pill { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; border-radius:999px; padding:5px 11px; font-size:12px; cursor:pointer; }
    .pill:hover { background:#D1FAE5; }
    .panel-body { padding:16px; font-size:13px; }
    .badge { display:inline-block; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700; }
    .st-NEW,.st-DISCOVERY { background:#DBEAFE; color:#1E40AF; }
    .st-SCREENING { background:#FEF3C7; color:#92400E; }
    .st-WAITING_FAMILY { background:#FCE7F3; color:#9D174D; }
    .st-QUALIFIED,.st-READY_MCU,.st-READY_WONOSOBO { background:#D1FAE5; color:#065F46; }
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
      <small>Mitra Resmi PT. Jafa Indo Corpora Cabang Wonosobo • WhatsApp Cloud API (Tanpa n8n)</small>
    </div>
    <div class="nav">
      <a href="/simulator">Simulator Chat</a>
      <a href="/dashboard">CRM Leads Dashboard</a>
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
        <button class="pill" onclick="sendQuick('Saya minat Hongkong, domisili Lampung. Gajinya berapa dan potongannya gimana?')">2. Luar Jawa + Hongkong</button>
        <button class="pill" onclick="sendQuick('Umur 29 tahun, tinggi 158 cm, berat 55 kg, tidak bertato, status menikah, pengalaman non')">3. Lolos Screening</button>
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
        <span>Live Lead Screening & Funnel Stage</span>
        <span id="stageBadge" class="badge st-NEW">NEW</span>
      </div>
      <div class="panel-body">
        <div class="kv" id="profileKv">
          <div>Status AI</div><div>Aktif (Auto-Reply)</div>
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
  <title>Sindu Corporation — CRM Leads Dashboard</title>
  <style>
    :root { --emerald:#046C4E; --gold:#D4AF37; --bg:#F3F7F5; --text:#111827; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin:0; background:var(--bg); color:var(--text); }
    header { background:linear-gradient(135deg, #034E39, var(--emerald)); color:#fff; padding:14px 22px; display:flex; align-items:center; justify-content:space-between; border-bottom:3px solid var(--gold); }
    header h1 { margin:0; font-size:18px; }
    .nav a { color:#fff; text-decoration:none; margin-left:14px; font-weight:600; font-size:13px; padding:6px 12px; border-radius:8px; background:rgba(255,255,255,0.14); }
    .wrap { max-width:1200px; margin:20px auto; padding:0 16px; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:12px; margin-bottom:18px; }
    .stat { background:#fff; padding:14px 16px; border-radius:12px; border:1px solid #E5E7EB; }
    .stat .num { font-size:26px; font-weight:800; color:var(--emerald); }
    .stat .lbl { font-size:12px; color:#6B7280; margin-top:2px; }
    table { width:100%; border-collapse:collapse; background:#fff; border-radius:12px; overflow:hidden; border:1px solid #E5E7EB; font-size:13px; }
    th, td { padding:11px 12px; text-align:left; border-bottom:1px solid #F3F4F6; }
    th { background:#ECFDF5; color:#065F46; font-weight:700; }
    .btn { border:none; border-radius:8px; padding:6px 10px; font-weight:600; cursor:pointer; font-size:12px; }
    .btn-emerald { background:var(--emerald); color:#fff; }
    .btn-gold { background:var(--gold); color:#111827; }
    .btn-gray { background:#E5E7EB; color:#111827; }
  </style>
</head>
<body>
  <header>
    <h1>Sindu Corporation — Lead CRM & Follow-Up Control</h1>
    <div class="nav">
      <a href="/simulator">Simulator Chat</a>
      <a href="/dashboard">CRM Leads Dashboard</a>
    </div>
  </header>
  <div class="wrap">
    <div class="stats" id="stats"></div>
    <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
      <strong>Daftar Calon CPMI Masuk</strong>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-gold" onclick="runFollowUps()">Jalankan Follow-Up Izin Keluarga Jatuh Tempo</button>
        <button class="btn btn-emerald" onclick="loadLeads()">Refresh</button>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>WhatsApp</th>
          <th>Stage</th>
          <th>Negara & Wilayah</th>
          <th>Screening (Usia/TB/BB/Tato)</th>
          <th>Izin Keluarga</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody id="leadRows"></tbody>
    </table>
  </div>
  <script>
    async function loadLeads() {
      const res = await fetch('/api/leads');
      const data = await res.json();
      const leads = data.leads || [];
      const count = (st) => leads.filter(l => st.includes(l.stage)).length;
      document.getElementById('stats').innerHTML =
        '<div class="stat"><div class="num">' + leads.length + '</div><div class="lbl">Total Chat Masuk</div></div>' +
        '<div class="stat"><div class="num">' + count(['QUALIFIED','READY_MCU','READY_WONOSOBO']) + '</div><div class="lbl">Lolos Syarat / Siap MCU</div></div>' +
        '<div class="stat"><div class="num">' + count(['WAITING_FAMILY']) + '</div><div class="lbl">Menunggu Izin Keluarga</div></div>' +
        '<div class="stat"><div class="num">' + count(['ESCALATED']) + '</div><div class="lbl">Butuh Admin / Jadwal VC</div></div>' +
        '<div class="stat"><div class="num">' + count(['DISQUALIFIED']) + '</div><div class="lbl">Tidak Lolos Syarat</div></div>';

      const tbody = document.getElementById('leadRows');
      if (!leads.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#6B7280;padding:24px;">Belum ada lead. Coba tes dulu di tab Simulator Chat!</td></tr>';
        return;
      }
      tbody.innerHTML = leads.map(l => {
        const p = l.profile || {};
        return '<tr>' +
          '<td><strong>' + l.phone + '</strong><br><small style="color:#6B7280">' + (p.fullName || l.waProfileName || '-') + '</small></td>' +
          '<td><strong>' + l.stage + '</strong><br><small>' + (l.aiPaused ? '⏸️ Manual' : '🤖 AI Aktif') + '</small></td>' +
          '<td>' + (p.targetCountry || '-') + '<br><small>' + (p.domicile || '-') + ' (' + (p.regionType || '-') + ')</small></td>' +
          '<td>' + (p.age ?? '-') + 'th / ' + (p.heightCm ?? '-') + 'cm / ' + (p.weightKg ?? '-') + 'kg / Tato: ' + (p.hasTattoo === undefined ? '-' : p.hasTattoo ? 'YA' : 'Tidak') + '</td>' +
          '<td>' + (p.familyPermission || '-') + ' (FU #' + (l.followUpStep || 0) + ')</td>' +
          '<td><button class="btn btn-gray" onclick="togglePause(\\'' + l.phone + '\\',' + (!l.aiPaused) + ')">' + (l.aiPaused ? 'Aktifkan AI' : 'Takeover Manual') + '</button></td>' +
        '</tr>';
      }).join('');
    }
    async function togglePause(phone, aiPaused) {
      await fetch('/api/leads/' + encodeURIComponent(phone) + '/pause', {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ aiPaused })
      });
      loadLeads();
    }
    async function runFollowUps() {
      const res = await fetch('/api/followups/run', { method: 'POST' });
      const data = await res.json();
      alert('Follow-up terkirim: ' + (data.sent ? data.sent.length : 0));
      loadLeads();
    }
    loadLeads();
  </script>
</body>
</html>`;
}
