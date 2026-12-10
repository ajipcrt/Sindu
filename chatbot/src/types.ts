export type CountryCode = 'malaysia' | 'singapura' | 'taiwan' | 'hongkong';

export type LeadStage =
  | 'NEW'
  | 'DISCOVERY'
  | 'SCREENING'
  | 'WAITING_FAMILY'
  | 'QUALIFIED'
  | 'READY_MCU'
  | 'READY_WONOSOBO'
  | 'CLOSED_LPK'
  | 'DISQUALIFIED'
  | 'ESCALATED';

export type RegionType = 'JAWA' | 'LUAR_JAWA' | 'UNKNOWN';

export type FamilyPermissionStatus = 'UNKNOWN' | 'APPROVED' | 'WAITING' | 'REJECTED';

export interface LeadProfile {
  fullName?: string;
  domicile?: string;
  regionType: RegionType;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  hasTattoo?: boolean;
  maritalStatus?: 'MENIKAH' | 'BELUM_MENIKAH' | 'CERAI';
  experience?: 'NON' | 'EX';
  targetCountry?: CountryCode;
  familyPermission: FamilyPermissionStatus;
  docsReady?: string[];
  docsMissing?: string[];
  disqualifyReasons: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  intent?: string;
}

export interface LeadRecord {
  phone: string;
  waProfileName?: string;
  stage: LeadStage;
  aiPaused: boolean;
  escalatedReason?: string;
  vcSchedule?: string;
  adminNotes?: string;
  profile: LeadProfile;
  messages: ChatMessage[];
  lastIntent?: string;
  followUpStep: number; // 0 = none, 1 = H+1 sent, 2 = H+3 sent, 3 = H+7 sent
  nextFollowUpAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedUpdates {
  intent: string;
  fullName?: string | null;
  domicile?: string | null;
  age?: number | null;
  heightCm?: number | null;
  weightKg?: number | null;
  hasTattoo?: boolean | null;
  maritalStatus?: 'MENIKAH' | 'BELUM_MENIKAH' | 'CERAI' | null;
  experience?: 'NON' | 'EX' | null;
  targetCountry?: CountryCode | null;
  familyPermission?: FamilyPermissionStatus | null;
  wantsHumanAdmin?: boolean;
  sentDocumentOrMcu?: boolean;
  readyForMcuOrDeparture?: boolean;
}

export interface BotReplyResult {
  reply: string;
  bubbles: string[];
  lead: LeadRecord;
  extraMessages?: string[];
}
