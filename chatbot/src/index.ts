import fs from 'fs';
import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import { config, knowledgeBase } from './config';
import { handleIncomingMessage, runDueFamilyFollowUps } from './engine';
import { getLead, listLeads, resetLead, saveLead } from './store';
import { buildAdminHandoffSummary } from './screening';
import {
  markMessageAsRead,
  sendHumanLikeBubbles,
  sendWhatsAppText,
  verifyWebhookSignature,
} from './whatsapp';
import { renderDashboardHtml, renderSimulatorHtml } from './dashboard';
import {
  addAdsLog,
  addTransaction,
  deleteTransaction,
  getCompanyData,
  saveCompanyData,
} from './company-store';
import { LeadStage } from './types';

const app = express();

// Capture rawBody for Meta X-Hub-Signature-256 verification
app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

// Optional admin guard (active when ADMIN_API_KEY is configured in .env for VPS production)
function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!config.adminApiKey || config.adminApiKey === 'ganti-dengan-password-dashboard-anda') {
    next();
    return;
  }
  const provided =
    req.header('x-admin-key') ||
    (typeof req.query.key === 'string' ? req.query.key : '');
  if (provided === config.adminApiKey) {
    next();
    return;
  }
  res.status(401).json({ error: 'Unauthorized: Admin PIN / Key diperlukan' });
}

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'sindu-command-center',
    llmProvider: config.llm.provider,
    llmConfigured: Boolean(config.llm.geminiApiKey || config.llm.openaiApiKey),
    whatsappConfigured: Boolean(config.whatsapp.accessToken && config.whatsapp.phoneNumberId),
  });
});

// UI Routes
app.get('/', (_req, res) => res.redirect('/dashboard'));
app.get('/simulator', (_req, res) => res.type('html').send(renderSimulatorHtml()));
app.get('/dashboard', (_req, res) => res.type('html').send(renderDashboardHtml()));

// ============================================================
// META WHATSAPP CLOUD API WEBHOOK (LANGSUNG TANPA N8N)
// ============================================================

app.get('/webhook', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.whatsapp.verifyToken) {
    console.log('[Webhook] Verified successfully with Meta!');
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post('/webhook', async (req: Request, res: Response) => {
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || Buffer.from('');
  const signature = req.header('x-hub-signature-256');
  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('[Webhook] Invalid Meta signature rejected');
    return res.sendStatus(403);
  }

  res.sendStatus(200);

  try {
    const entries = req.body?.entry || [];
    for (const entry of entries) {
      const changes = entry.changes || [];
      for (const change of changes) {
        const value = change.value;
        const messages = value?.messages || [];
        const contacts = value?.contacts || [];

        for (const msg of messages) {
          const from: string = msg.from;
          const messageId: string = msg.id;
          const profileName: string | undefined = contacts[0]?.profile?.name;

          await markMessageAsRead(messageId);

          let text = '';
          let isMediaAttachment = false;

          if (msg.type === 'text') {
            text = msg.text?.body || '';
          } else if (msg.type === 'button') {
            text = msg.button?.text || '';
          } else if (msg.type === 'interactive') {
            text =
              msg.interactive?.button_reply?.title ||
              msg.interactive?.list_reply?.title ||
              '';
          } else if (['image', 'document', 'video'].includes(msg.type)) {
            isMediaAttachment = true;
            text = msg[msg.type]?.caption || `[Mengirim lampiran ${msg.type}]`;
          } else {
            text = `[Pesan tipe ${msg.type}]`;
          }

          if (!text) continue;

          const result = await handleIncomingMessage(from, text, profileName, {
            isMediaAttachment,
          });
          if (!result) continue;

          const outgoing = [...(result.bubbles || [result.reply]), ...(result.extraMessages || [])];
          await sendHumanLikeBubbles(from, outgoing);
        }
      }
    }
  } catch (err) {
    console.error('[Webhook Processing Error]', err);
  }
});

// ============================================================
// SIMULATOR & COMMAND CENTER APIs (1 PINTU)
// ============================================================

app.post('/api/simulate', async (req: Request, res: Response) => {
  const { phone, text, isMediaAttachment } = req.body || {};
  if (!phone || !text) {
    return res.status(400).json({ error: 'phone dan text wajib diisi' });
  }
  const result = await handleIncomingMessage(String(phone), String(text), 'Simulasi CPMI', {
    isMediaAttachment: Boolean(isMediaAttachment),
  });
  const lead = result?.lead || getLead(String(phone));
  return res.json({
    reply: result?.reply || null,
    bubbles: result?.bubbles || [],
    extraMessages: result?.extraMessages || [],
    lead,
    handoffSummary: lead ? buildAdminHandoffSummary(lead) : '',
  });
});

// Full Command Center Snapshot (Overview + Leads + Finance + Ads + System Status)
app.get('/api/overview', requireAdminAuth, (_req: Request, res: Response) => {
  const leads = listLeads();
  const company = getCompanyData();

  const closedLeads = leads.filter((l) => l.stage === 'CLOSED_LPK').length;
  const totalIncome = company.transactions
    .filter((t) => t.type === 'INCOME_FEE')
    .reduce((s, t) => s + t.amountIdr, 0);
  const totalAdsSpend = company.transactions
    .filter((t) => t.type === 'EXPENSE_ADS')
    .reduce((s, t) => s + t.amountIdr, 0);
  const totalOpsSpend = company.transactions
    .filter((t) => t.type === 'EXPENSE_OPS' || t.type === 'EXPENSE_REIMBURSE')
    .reduce((s, t) => s + t.amountIdr, 0);
  const fixedMonthlyTotal = Object.values(company.monthlyFixedBudget).reduce((s, v) => s + v, 0);

  const countryBreakdown: Record<string, number> = {
    malaysia: 0,
    singapura: 0,
    hongkong: 0,
    taiwan: 0,
    belum: 0,
  };
  let luarJawaCount = 0;
  let jawaCount = 0;
  for (const l of leads) {
    const c = l.profile.targetCountry || 'belum';
    countryBreakdown[c] = (countryBreakdown[c] || 0) + 1;
    if (l.profile.regionType === 'LUAR_JAWA') luarJawaCount++;
    else if (l.profile.regionType === 'JAWA') jawaCount++;
  }

  return res.json({
    leads,
    company,
    system: {
      llmProvider: config.llm.provider,
      llmConfigured: Boolean(config.llm.geminiApiKey || config.llm.openaiApiKey),
      whatsappConfigured: Boolean(config.whatsapp.accessToken && config.whatsapp.phoneNumberId),
      adminProtected: Boolean(
        config.adminApiKey && config.adminApiKey !== 'ganti-dengan-password-dashboard-anda'
      ),
      wonosoboAddress: knowledgeBase.parent_company.wonosobo_branch_address,
    },
    metrics: {
      totalLeads: leads.length,
      qualified: leads.filter((l) =>
        ['QUALIFIED', 'READY_MCU', 'READY_WONOSOBO', 'CLOSED_LPK'].includes(l.stage)
      ).length,
      waitingFamily: leads.filter((l) => l.stage === 'WAITING_FAMILY').length,
      escalated: leads.filter((l) => l.stage === 'ESCALATED').length,
      closedLpk: closedLeads,
      disqualified: leads.filter((l) => l.stage === 'DISQUALIFIED').length,
      luarJawaCount,
      jawaCount,
      countryBreakdown,
      totalIncome,
      totalAdsSpend,
      totalOpsSpend,
      fixedMonthlyTotal,
      netCashflowRecorded: totalIncome - totalAdsSpend - totalOpsSpend,
    },
  });
});

app.get('/api/leads', requireAdminAuth, (_req: Request, res: Response) => {
  res.json({ leads: listLeads() });
});

app.post('/api/leads/:phone/pause', requireAdminAuth, (req: Request, res: Response) => {
  const lead = getLead(String(req.params.phone));
  if (!lead) return res.status(404).json({ error: 'Lead tidak ditemukan' });
  lead.aiPaused = Boolean(req.body?.aiPaused);
  saveLead(lead);
  return res.json({ lead, handoffSummary: buildAdminHandoffSummary(lead) });
});

app.post('/api/leads/:phone/update', requireAdminAuth, (req: Request, res: Response) => {
  const lead = getLead(String(req.params.phone));
  if (!lead) return res.status(404).json({ error: 'Lead tidak ditemukan' });

  const prevStage = lead.stage;
  const { stage, vcSchedule, adminNotes, fullName, autoRecordFee } = req.body || {};
  if (stage) lead.stage = stage as LeadStage;
  if (typeof vcSchedule === 'string') lead.vcSchedule = vcSchedule;
  if (typeof adminNotes === 'string') lead.adminNotes = adminNotes;
  if (typeof fullName === 'string' && fullName.trim()) lead.profile.fullName = fullName.trim();
  saveLead(lead);

  // Automatically record Rp 5,000,000 closing fee when admin marks CPMI as CLOSED_LPK!
  if (lead.stage === 'CLOSED_LPK' && prevStage !== 'CLOSED_LPK' && autoRecordFee !== false) {
    const company = getCompanyData();
    addTransaction({
      date: new Date().toISOString().slice(0, 10),
      type: 'INCOME_FEE',
      category: 'Fee Closing LPK',
      description: `Closing masuk LPK: ${lead.profile.fullName || lead.phone} (${lead.profile.targetCountry || 'ART'})`,
      amountIdr: company.feePerClosingIdr,
      leadPhone: lead.phone,
    });
  }

  return res.json({ lead, handoffSummary: buildAdminHandoffSummary(lead) });
});

// Send manual admin reply directly to CPMI WhatsApp from Dashboard
app.post('/api/leads/:phone/send', requireAdminAuth, async (req: Request, res: Response) => {
  const lead = getLead(String(req.params.phone));
  if (!lead) return res.status(404).json({ error: 'Lead tidak ditemukan' });
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Pesan tidak boleh kosong' });

  const sentToWa = await sendWhatsAppText(lead.phone, text);
  lead.aiPaused = true; // Auto-pause AI when admin takes over manually
  lead.messages.push({
    role: 'assistant',
    content: text,
    timestamp: new Date().toISOString(),
    intent: 'manual_admin_reply',
  });
  saveLead(lead);
  return res.json({ ok: true, sentToWa, lead });
});

app.post('/api/leads/:phone/reset', requireAdminAuth, (req: Request, res: Response) => {
  resetLead(String(req.params.phone));
  return res.json({ ok: true });
});

app.post('/api/followups/run', requireAdminAuth, async (_req: Request, res: Response) => {
  const sent = await runDueFamilyFollowUps();
  return res.json({ sent });
});

// Export Leads to CSV (Excel-ready)
app.get('/api/export/leads.csv', requireAdminAuth, (_req: Request, res: Response) => {
  const leads = listLeads();
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    [
      'Phone',
      'Nama',
      'Stage',
      'Negara',
      'Domisili',
      'Wilayah',
      'Usia',
      'Tinggi_cm',
      'Berat_kg',
      'Tato',
      'Pengalaman',
      'Nikah',
      'Izin_Keluarga',
      'Jadwal_VC',
      'Catatan_Admin',
      'Updated_At',
    ].join(','),
    ...leads.map((l) =>
      [
        l.phone,
        l.profile.fullName || l.waProfileName || '',
        l.stage,
        l.profile.targetCountry || '',
        l.profile.domicile || '',
        l.profile.regionType,
        l.profile.age ?? '',
        l.profile.heightCm ?? '',
        l.profile.weightKg ?? '',
        l.profile.hasTattoo === undefined ? '' : l.profile.hasTattoo ? 'YA' : 'TIDAK',
        l.profile.experience || '',
        l.profile.maritalStatus || '',
        l.profile.familyPermission,
        l.vcSchedule || '',
        l.adminNotes || '',
        l.updatedAt,
      ]
        .map(esc)
        .join(',')
    ),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="sindu-leads.csv"');
  res.send('\uFEFF' + rows.join('\n'));
});

// Internal Company Finance & Ads Tracker APIs
app.post('/api/company/transactions', requireAdminAuth, (req: Request, res: Response) => {
  const { date, type, category, description, amountIdr } = req.body || {};
  if (!type || !description || !Number(amountIdr)) {
    return res.status(400).json({ error: 'type, description, dan amountIdr wajib diisi' });
  }
  const result = addTransaction({
    date: date || new Date().toISOString().slice(0, 10),
    type,
    category: category || 'Umum',
    description: String(description),
    amountIdr: Number(amountIdr),
  });
  return res.json(result);
});

app.delete('/api/company/transactions/:id', requireAdminAuth, (req: Request, res: Response) => {
  const data = deleteTransaction(String(req.params.id));
  return res.json({ data });
});

app.post('/api/company/ads-logs', requireAdminAuth, (req: Request, res: Response) => {
  const { date, platform, campaign, spendIdr, chats, ctrLink, notes } = req.body || {};
  if (!campaign || !Number(spendIdr)) {
    return res.status(400).json({ error: 'campaign dan spendIdr wajib diisi' });
  }
  const result = addAdsLog({
    date: date || new Date().toISOString().slice(0, 10),
    platform: platform === 'Google Ads' ? 'Google Ads' : 'Meta Ads',
    campaign: String(campaign),
    spendIdr: Number(spendIdr),
    chats: Number(chats || 0),
    ctrLink: Number(ctrLink || 0),
    notes: notes ? String(notes) : '',
  });
  return res.json(result);
});

app.post('/api/company/budget', requireAdminAuth, (req: Request, res: Response) => {
  const data = getCompanyData();
  if (Number(req.body?.feePerClosingIdr) > 0) {
    data.feePerClosingIdr = Number(req.body.feePerClosingIdr);
  }
  if (req.body?.monthlyFixedBudget && typeof req.body.monthlyFixedBudget === 'object') {
    data.monthlyFixedBudget = { ...data.monthlyFixedBudget, ...req.body.monthlyFixedBudget };
  }
  saveCompanyData(data);
  return res.json({ data });
});

// View & Customize Human Persona Skill directly from Dashboard
app.get('/api/persona-skill', requireAdminAuth, (_req: Request, res: Response) => {
  const skillPath = path.resolve(__dirname, '../knowledge/human-persona-skill.md');
  const content = fs.existsSync(skillPath) ? fs.readFileSync(skillPath, 'utf-8') : '';
  return res.json({ content });
});

app.post('/api/persona-skill', requireAdminAuth, (req: Request, res: Response) => {
  const content = String(req.body?.content || '');
  if (!content.trim()) return res.status(400).json({ error: 'Konten skill tidak boleh kosong' });
  const skillPath = path.resolve(__dirname, '../knowledge/human-persona-skill.md');
  fs.writeFileSync(skillPath, content, 'utf-8');
  return res.json({ ok: true });
});

// Automatic gentle follow-up checker every 30 minutes
setInterval(() => {
  runDueFamilyFollowUps().catch((err) => console.error('[FollowUp Job Error]', err));
}, 30 * 60 * 1000);

app.listen(config.port, () => {
  console.log(`\n✅ Sindu Command Center & AI Chatbot berjalan di http://localhost:${config.port}`);
  console.log(`   • Command Center (1 Pintu) : http://localhost:${config.port}/dashboard`);
  console.log(`   • Chat Simulator           : http://localhost:${config.port}/simulator`);
  console.log(`   • Meta WA Webhook          : http://localhost:${config.port}/webhook\n`);
});
