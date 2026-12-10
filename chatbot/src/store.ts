import fs from 'fs';
import path from 'path';
import { LeadRecord } from './types';

const DATA_DIR = path.resolve(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'leads.json');

function ensureStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2), 'utf-8');
  }
}

function readAll(): Record<string, LeadRecord> {
  ensureStore();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as Record<string, LeadRecord>;
  } catch {
    return {};
  }
}

function writeAll(data: Record<string, LeadRecord>): void {
  ensureStore();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export function getOrCreateLead(phone: string, waProfileName?: string): LeadRecord {
  const cleanPhone = phone.replace(/[^\d]/g, '') || phone;
  const all = readAll();
  if (all[cleanPhone]) {
    if (waProfileName && !all[cleanPhone].waProfileName) {
      all[cleanPhone].waProfileName = waProfileName;
      writeAll(all);
    }
    return all[cleanPhone];
  }

  const now = new Date().toISOString();
  const lead: LeadRecord = {
    phone: cleanPhone,
    waProfileName,
    stage: 'NEW',
    aiPaused: false,
    profile: {
      regionType: 'UNKNOWN',
      familyPermission: 'UNKNOWN',
      disqualifyReasons: [],
    },
    messages: [],
    followUpStep: 0,
    createdAt: now,
    updatedAt: now,
  };

  all[cleanPhone] = lead;
  writeAll(all);
  return lead;
}

export function saveLead(lead: LeadRecord): LeadRecord {
  const all = readAll();
  lead.updatedAt = new Date().toISOString();
  // Keep last 40 messages per lead so file stays lean and fast
  if (lead.messages.length > 40) {
    lead.messages = lead.messages.slice(-40);
  }
  all[lead.phone] = lead;
  writeAll(all);
  return lead;
}

export function listLeads(): LeadRecord[] {
  const all = readAll();
  return Object.values(all).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getLead(phone: string): LeadRecord | undefined {
  const cleanPhone = phone.replace(/[^\d]/g, '') || phone;
  return readAll()[cleanPhone];
}

export function resetLead(phone: string): boolean {
  const cleanPhone = phone.replace(/[^\d]/g, '') || phone;
  const all = readAll();
  if (!all[cleanPhone]) return false;
  delete all[cleanPhone];
  writeAll(all);
  return true;
}
