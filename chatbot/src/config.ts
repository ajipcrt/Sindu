import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const kbPath = path.resolve(__dirname, '../knowledge/knowledge-base.json');
const rawKb = JSON.parse(fs.readFileSync(kbPath, 'utf-8'));

// Allow runtime overrides from .env
if (process.env.LANDING_PAGE_URL) {
  rawKb.brand.landing_page_url = process.env.LANDING_PAGE_URL;
}
if (process.env.FAMILY_TRUST_URL) {
  rawKb.brand.family_trust_page_url = process.env.FAMILY_TRUST_URL;
}
if (process.env.WONOSOBO_BRANCH_ADDRESS) {
  rawKb.parent_company.wonosobo_branch_address = process.env.WONOSOBO_BRANCH_ADDRESS;
}

export const knowledgeBase = rawKb;

export const config = {
  port: Number(process.env.PORT || 3000),
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:3000',
  adminApiKey: process.env.ADMIN_API_KEY || '',
  whatsapp: {
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'sindu-webhook-verify-2026',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    appSecret: process.env.WHATSAPP_APP_SECRET || '',
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
  },
  llm: {
    provider: (process.env.LLM_PROVIDER || 'gemini').toLowerCase() as 'gemini' | 'openai',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  },
};
