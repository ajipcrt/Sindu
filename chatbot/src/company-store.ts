import fs from 'fs';
import path from 'path';

export interface FinanceTransaction {
  id: string;
  date: string;
  type: 'INCOME_FEE' | 'EXPENSE_ADS' | 'EXPENSE_OPS' | 'EXPENSE_REIMBURSE';
  category: string;
  description: string;
  amountIdr: number;
  leadPhone?: string;
}

export interface AdsDailyLog {
  id: string;
  date: string;
  platform: 'Meta Ads' | 'Google Ads';
  campaign: string;
  spendIdr: number;
  chats: number;
  ctrLink: number;
  notes?: string;
}

export interface CompanyInternalData {
  companyName: string;
  feePerClosingIdr: number;
  monthlyFixedBudget: {
    kontrakan: number;
    listrik: number;
    wifi: number;
    vps: number;
    aiAndWaApi: number;
    cadanganLapangan: number;
  };
  links: {
    website: string;
    familyTrustPage: string;
    githubRepo: string;
    googleDriveFolder: string;
    googleDocChecklist: string;
    parentWebsite: string;
  };
  transactions: FinanceTransaction[];
  adsLogs: AdsDailyLog[];
  updatedAt: string;
}

const DATA_DIR = path.resolve(__dirname, '../data');
const COMPANY_FILE = path.join(DATA_DIR, 'company.json');

function defaultCompanyData(): CompanyInternalData {
  return {
    companyName: 'Sindu Corporation — Mitra Resmi PT. Jafa Indo Corpora Cabang Wonosobo',
    feePerClosingIdr: 5000000,
    monthlyFixedBudget: {
      kontrakan: 1500000,
      listrik: 200000,
      wifi: 150000,
      vps: 250000,
      aiAndWaApi: 150000,
      cadanganLapangan: 500000,
    },
    links: {
      website: 'https://ajipcrt.github.io/Sindu/',
      familyTrustPage: 'https://ajipcrt.github.io/Sindu/#untuk-keluarga',
      githubRepo: 'https://github.com/ajipcrt/Sindu',
      googleDriveFolder: 'https://drive.google.com/drive/folders/1KKiInvwpDAYW5CXw2d7BpaDbUgoM38CL',
      googleDocChecklist:
        'https://docs.google.com/document/d/1x7rR1LWV_Ce4X08a1Y_aTDxzm44_gtmvh8mG1_0uFfk/edit',
      parentWebsite: 'https://jafaindocorpora.com/',
    },
    transactions: [
      {
        id: 'tx-seed-ads-1',
        date: '2026-12-09',
        type: 'EXPENSE_ADS',
        category: 'Meta Ads',
        description: 'Spend awal campaign Leads ART 7/12 (8-9 Des, 46 chat)',
        amountIdr: 71260,
      },
    ],
    adsLogs: [
      {
        id: 'ads-seed-1',
        date: '2026-12-09',
        platform: 'Meta Ads',
        campaign: 'Leads ART 7/12',
        spendIdr: 71260,
        chats: 46,
        ctrLink: 2.98,
        notes: 'Cost/Chat Rp 1.549 — CTR tinggi (2,98%), perlu follow-up izin keluarga & VC Admin',
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(COMPANY_FILE)) {
    fs.writeFileSync(COMPANY_FILE, JSON.stringify(defaultCompanyData(), null, 2), 'utf-8');
  }
}

export function getCompanyData(): CompanyInternalData {
  ensureFile();
  try {
    return JSON.parse(fs.readFileSync(COMPANY_FILE, 'utf-8')) as CompanyInternalData;
  } catch {
    const def = defaultCompanyData();
    saveCompanyData(def);
    return def;
  }
}

export function saveCompanyData(data: CompanyInternalData): CompanyInternalData {
  ensureFile();
  data.updatedAt = new Date().toISOString();
  const tmp = `${COMPANY_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, COMPANY_FILE);
  return data;
}

export function addTransaction(
  tx: Omit<FinanceTransaction, 'id'>
): { data: CompanyInternalData; transaction: FinanceTransaction } {
  const data = getCompanyData();
  const created: FinanceTransaction = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...tx,
  };
  data.transactions.unshift(created);
  saveCompanyData(data);
  return { data, transaction: created };
}

export function deleteTransaction(id: string): CompanyInternalData {
  const data = getCompanyData();
  data.transactions = data.transactions.filter((t) => t.id !== id);
  return saveCompanyData(data);
}

export function addAdsLog(
  log: Omit<AdsDailyLog, 'id'>
): { data: CompanyInternalData; log: AdsDailyLog } {
  const data = getCompanyData();
  const created: AdsDailyLog = {
    id: `ads-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...log,
  };
  data.adsLogs.unshift(created);
  // Also auto-record as EXPENSE_ADS so P&L stays synchronized!
  data.transactions.unshift({
    id: `tx-ads-${Date.now()}`,
    date: log.date,
    type: 'EXPENSE_ADS',
    category: log.platform,
    description: `Spend ${log.campaign} (${log.chats} chat)`,
    amountIdr: log.spendIdr,
  });
  saveCompanyData(data);
  return { data, log: created };
}
