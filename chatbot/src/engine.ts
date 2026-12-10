import { BotReplyResult, ExtractedUpdates, LeadRecord } from './types';
import { getOrCreateLead, listLeads, saveLead } from './store';
import { detectRegionType, evaluateEligibility } from './screening';
import { generateAIReply } from './llm';
import { buildFamilyFollowUpMessage, buildFamilyTrustPackage } from './prompts';
import { sendWhatsAppText } from './whatsapp';

function applyUpdates(lead: LeadRecord, updates: ExtractedUpdates): void {
  const p = lead.profile;

  if (updates.fullName) p.fullName = updates.fullName;
  if (updates.domicile) {
    p.domicile = updates.domicile;
    p.regionType = detectRegionType(updates.domicile);
  }
  if (typeof updates.age === 'number') p.age = updates.age;
  if (typeof updates.heightCm === 'number') p.heightCm = updates.heightCm;
  if (typeof updates.weightKg === 'number') p.weightKg = updates.weightKg;
  if (typeof updates.hasTattoo === 'boolean') p.hasTattoo = updates.hasTattoo;
  if (updates.maritalStatus) p.maritalStatus = updates.maritalStatus;
  if (updates.experience) p.experience = updates.experience;
  if (updates.targetCountry) p.targetCountry = updates.targetCountry;
  if (updates.familyPermission) p.familyPermission = updates.familyPermission;

  lead.lastIntent = updates.intent || lead.lastIntent;

  // Deterministic stage transitions
  const evaluation = evaluateEligibility(p);
  p.disqualifyReasons = evaluation.disqualifyReasons;

  if (updates.wantsHumanAdmin || updates.sentDocumentOrMcu) {
    lead.stage = 'ESCALATED';
    lead.escalatedReason = updates.sentDocumentOrMcu
      ? 'CPMI mengirim berkas / hasil MCU untuk verifikasi admin'
      : 'CPMI meminta admin manusia atau butuh penanganan khusus';
    return;
  }

  if (evaluation.isDisqualified) {
    lead.stage = 'DISQUALIFIED';
    return;
  }

  if (p.familyPermission === 'WAITING' || p.familyPermission === 'REJECTED') {
    lead.stage = 'WAITING_FAMILY';
    if (!lead.nextFollowUpAt) {
      // Schedule H+1 gentle follow-up (24 hours from now)
      lead.nextFollowUpAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    }
    return;
  }

  if (evaluation.isScreeningComplete) {
    if (updates.readyForMcuOrDeparture) {
      lead.stage = p.regionType === 'LUAR_JAWA' ? 'READY_MCU' : 'READY_WONOSOBO';
    } else {
      lead.stage = 'QUALIFIED';
    }
    return;
  }

  if (
    p.age !== undefined ||
    p.heightCm !== undefined ||
    p.weightKg !== undefined ||
    p.hasTattoo !== undefined
  ) {
    lead.stage = 'SCREENING';
  } else {
    lead.stage = 'DISCOVERY';
  }
}

export async function handleIncomingMessage(
  phone: string,
  text: string,
  waProfileName?: string,
  options?: { isMediaAttachment?: boolean }
): Promise<BotReplyResult | null> {
  const lead = getOrCreateLead(phone, waProfileName);

  // If admin paused AI for manual takeover, store user message but do not auto-reply
  lead.messages.push({
    role: 'user',
    content: text,
    timestamp: new Date().toISOString(),
  });

  if (lead.aiPaused) {
    saveLead(lead);
    return null;
  }

  // If user sent photo/document (e.g. KTP / KK / MCU result), escalate cleanly to human admin
  if (options?.isMediaAttachment) {
    lead.stage = 'ESCALATED';
    lead.escalatedReason = 'CPMI mengirim foto dokumen / hasil MCU via WhatsApp';
    const reply =
      'Terima kasih banyak Kak, berkas/fotonya sudah kami terima ✅ Biar langsung dicek dan diverifikasi oleh tim admin resmi Sindu Corporation ya Kak. Mohon ditunggu sebentar, tim kami akan segera membalas 🙏';
    lead.messages.push({
      role: 'assistant',
      content: reply,
      timestamp: new Date().toISOString(),
      intent: 'document_received',
    });
    saveLead(lead);
    return { reply, bubbles: [reply], lead };
  }

  const prevFamilyStatus = lead.profile.familyPermission;
  const aiResult = await generateAIReply(lead, text);

  applyUpdates(lead, aiResult.updates);

  const extraMessages: string[] = [];
  // Auto-attach the official Family Trust Package the first time a lead hits family objection!
  if (
    lead.stage === 'WAITING_FAMILY' &&
    prevFamilyStatus !== 'WAITING' &&
    aiResult.updates.intent === 'family_objection'
  ) {
    extraMessages.push(buildFamilyTrustPackage());
  }

  const bubbles = aiResult.bubbles?.length ? aiResult.bubbles : [aiResult.reply];
  for (const b of bubbles) {
    lead.messages.push({
      role: 'assistant',
      content: b,
      timestamp: new Date().toISOString(),
      intent: aiResult.updates.intent,
    });
  }

  for (const extra of extraMessages) {
    lead.messages.push({
      role: 'assistant',
      content: extra,
      timestamp: new Date().toISOString(),
      intent: 'family_trust_package',
    });
  }

  saveLead(lead);
  return { reply: aiResult.reply, bubbles, lead, extraMessages };
}

/**
 * Gentle follow-up processor for leads waiting for family permission (H+1, H+3, H+7)
 * Can be called via cron/interval or manually from Dashboard.
 */
export async function runDueFamilyFollowUps(): Promise<Array<{ phone: string; step: number }>> {
  const now = Date.now();
  const sent: Array<{ phone: string; step: number }> = [];
  const leads = listLeads();

  for (const lead of leads) {
    if (lead.aiPaused) continue;
    if (lead.stage !== 'WAITING_FAMILY') continue;
    if (!lead.nextFollowUpAt) continue;
    if (lead.followUpStep >= 3) continue;
    if (new Date(lead.nextFollowUpAt).getTime() > now) continue;

    const nextStep = (lead.followUpStep + 1) as 1 | 2 | 3;
    const msg = buildFamilyFollowUpMessage(nextStep, lead);
    await sendWhatsAppText(lead.phone, msg);

    lead.followUpStep = nextStep;
    lead.messages.push({
      role: 'assistant',
      content: msg,
      timestamp: new Date().toISOString(),
      intent: `family_followup_step_${nextStep}`,
    });

    if (nextStep === 1) {
      // H+3 (2 days after H+1)
      lead.nextFollowUpAt = new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString();
    } else if (nextStep === 2) {
      // H+7 (4 days after H+3)
      lead.nextFollowUpAt = new Date(now + 4 * 24 * 60 * 60 * 1000).toISOString();
    } else {
      lead.nextFollowUpAt = undefined;
    }

    saveLead(lead);
    sent.push({ phone: lead.phone, step: nextStep });
  }

  return sent;
}
