import crypto from 'crypto';
import { config } from './config';

export function verifyWebhookSignature(rawBody: Buffer, signatureHeader?: string): boolean {
  if (!config.whatsapp.appSecret) {
    // Allow local dev/testing if appSecret is not set yet
    return true;
  }
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected =
    'sha256=' +
    crypto.createHmac('sha256', config.whatsapp.appSecret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

export async function sendWhatsAppText(to: string, body: string): Promise<boolean> {
  const { accessToken, phoneNumberId, apiVersion } = config.whatsapp;
  if (!accessToken || !phoneNumberId) {
    console.log(`[WA DRY-RUN -> ${to}]\n${body}\n---`);
    return false;
  }

  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        preview_url: true,
        body,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('[WA Cloud API Send Error]', res.status, errText);
    return false;
  }
  return true;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengirim multi-bubble layaknya manusia mengetik di WhatsApp (dengan jeda alami 1.2 - 2.4 detik)
 */
export async function sendHumanLikeBubbles(to: string, messages: string[]): Promise<void> {
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i].trim();
    if (!msg) continue;
    // Natural human reading/typing delay (1.2s - 2.4s proportional to message length)
    const delayMs = Math.min(2400, Math.max(1100, Math.round(msg.length * 14)));
    await sleep(delayMs);
    await sendWhatsAppText(to, msg);
  }
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  const { accessToken, phoneNumberId, apiVersion } = config.whatsapp;
  if (!accessToken || !phoneNumberId || !messageId) return;

  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId,
    }),
  }).catch(() => {});
}
