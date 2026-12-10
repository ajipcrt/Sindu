import express, { Request, Response } from 'express';
import { config } from './config';
import { handleIncomingMessage, runDueFamilyFollowUps } from './engine';
import { getLead, listLeads, resetLead, saveLead } from './store';
import { buildAdminHandoffSummary } from './screening';
import { markMessageAsRead, sendWhatsAppText, verifyWebhookSignature } from './whatsapp';
import { renderDashboardHtml, renderSimulatorHtml } from './dashboard';

const app = express();

// Capture rawBody for Meta X-Hub-Signature-256 verification
app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'sindu-ai-chatbot',
    llmProvider: config.llm.provider,
    llmConfigured: Boolean(config.llm.geminiApiKey || config.llm.openaiApiKey),
    whatsappConfigured: Boolean(config.whatsapp.accessToken && config.whatsapp.phoneNumberId),
  });
});

// UI Routes
app.get('/', (_req, res) => res.redirect('/simulator'));
app.get('/simulator', (_req, res) => res.type('html').send(renderSimulatorHtml()));
app.get('/dashboard', (_req, res) => res.type('html').send(renderDashboardHtml()));

// ============================================================
// META WHATSAPP CLOUD API WEBHOOK (LANGSUNG TANPA N8N)
// ============================================================

// 1. Webhook Verification (GET /webhook)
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

// 2. Incoming WhatsApp Messages (POST /webhook)
app.post('/webhook', async (req: Request, res: Response) => {
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || Buffer.from('');
  const signature = req.header('x-hub-signature-256');
  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('[Webhook] Invalid Meta signature rejected');
    return res.sendStatus(403);
  }

  // Always acknowledge 200 immediately so Meta never retries unnecessarily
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

          await sendWhatsAppText(from, result.reply);
          if (result.extraMessages?.length) {
            for (const extra of result.extraMessages) {
              await sendWhatsAppText(from, extra);
            }
          }
        }
      }
    }
  } catch (err) {
    console.error('[Webhook Processing Error]', err);
  }
});

// ============================================================
// SIMULATOR & MINI CRM APIs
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
    extraMessages: result?.extraMessages || [],
    lead,
    handoffSummary: lead ? buildAdminHandoffSummary(lead) : '',
  });
});

app.get('/api/leads', (_req: Request, res: Response) => {
  res.json({ leads: listLeads() });
});

app.post('/api/leads/:phone/pause', (req: Request, res: Response) => {
  const lead = getLead(String(req.params.phone));
  if (!lead) return res.status(404).json({ error: 'Lead tidak ditemukan' });
  lead.aiPaused = Boolean(req.body?.aiPaused);
  saveLead(lead);
  return res.json({ lead, handoffSummary: buildAdminHandoffSummary(lead) });
});

app.post('/api/leads/:phone/reset', (req: Request, res: Response) => {
  resetLead(String(req.params.phone));
  return res.json({ ok: true });
});

app.post('/api/followups/run', async (_req: Request, res: Response) => {
  const sent = await runDueFamilyFollowUps();
  return res.json({ sent });
});

// Automatic gentle follow-up checker every 30 minutes
setInterval(() => {
  runDueFamilyFollowUps().catch((err) => console.error('[FollowUp Job Error]', err));
}, 30 * 60 * 1000);

app.listen(config.port, () => {
  console.log(`\n✅ Sindu Corporation AI Chatbot berjalan di http://localhost:${config.port}`);
  console.log(`   • Chat Simulator : http://localhost:${config.port}/simulator`);
  console.log(`   • CRM Dashboard  : http://localhost:${config.port}/dashboard`);
  console.log(`   • Meta Webhook   : http://localhost:${config.port}/webhook\n`);
});
