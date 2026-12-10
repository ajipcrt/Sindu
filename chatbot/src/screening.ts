import { LeadProfile, LeadRecord, RegionType } from './types';

const JAVA_KEYWORDS = [
  'jawa',
  'jateng',
  'jatim',
  'jabar',
  'jakarta',
  'dki',
  'banten',
  'tangerang',
  'bekasi',
  'depok',
  'bogor',
  'bandung',
  'cirebon',
  'garut',
  'tasik',
  'subang',
  'karawang',
  'indramayu',
  'majalengka',
  'kuningan',
  'sukabumi',
  'cianjur',
  'semarang',
  'wonosobo',
  'kebumen',
  'purworejo',
  'cilacap',
  'brebes',
  'tegal',
  'pekalongan',
  'pemalang',
  'banyumas',
  'purwokerto',
  'banjarnegara',
  'temanggung',
  'magelang',
  'solo',
  'surakarta',
  'sragen',
  'boyolali',
  'klaten',
  'wonogiri',
  'karanganyar',
  'sukoharjo',
  'kudus',
  'pati',
  'jepara',
  'demak',
  'grobogan',
  'blora',
  'rembang',
  'kendal',
  'batang',
  'salatiga',
  'jogja',
  'yogya',
  'sleman',
  'bantul',
  'kulon progo',
  'gunungkidul',
  'surabaya',
  'malang',
  'sidoarjo',
  'gresik',
  'kediri',
  'blitar',
  'tulungagung',
  'trenggalek',
  'madiun',
  'ponorogo',
  'ngawi',
  'magetan',
  'pacitan',
  'jember',
  'banyuwangi',
  'lumajang',
  'probolinggo',
  'pasuruan',
  'mojokerto',
  'jombang',
  'nganjuk',
  'bojonegoro',
  'tuban',
  'lamongan',
  'madura',
  'bangkalan',
  'sampang',
  'pamekasan',
  'sumenep',
  'serang',
  'cilegon',
  'lebak',
  'pandeglang',
];

const OUTSIDE_JAVA_KEYWORDS = [
  'sumatra',
  'sumatera',
  'aceh',
  'medan',
  'binjai',
  'padang',
  'pekanbaru',
  'riau',
  'batam',
  'kepri',
  'jambi',
  'palembang',
  'bengkulu',
  'lampung',
  'bangka',
  'belitung',
  'kalimantan',
  'pontianak',
  'banjarmasin',
  'banjarbaru',
  'balikpapan',
  'samarinda',
  'palangkaraya',
  'tarakan',
  'sulawesi',
  'makassar',
  'manado',
  'palu',
  'kendari',
  'gorontalo',
  'mamuju',
  'bali',
  'denpasar',
  'lombok',
  'mataram',
  'ntb',
  'sumbawa',
  'bima',
  'ntt',
  'kupang',
  'flores',
  'sumba',
  'maluku',
  'ambon',
  'ternate',
  'papua',
  'jayapura',
  'sorong',
  'merauke',
  'manokwari',
  'luar jawa',
];

export function detectRegionType(domicile?: string): RegionType {
  if (!domicile) return 'UNKNOWN';
  const text = domicile.toLowerCase();
  if (OUTSIDE_JAVA_KEYWORDS.some((kw) => text.includes(kw))) {
    return 'LUAR_JAWA';
  }
  if (JAVA_KEYWORDS.some((kw) => text.includes(kw))) {
    return 'JAWA';
  }
  return 'UNKNOWN';
}

export interface ScreeningEvaluation {
  isDisqualified: boolean;
  disqualifyReasons: string[];
  missingFields: string[];
  isScreeningComplete: boolean;
}

/**
 * Deterministic rules — NEVER let the LLM guess or override eligibility thresholds!
 * Verified rules from Sindu Corporation:
 * - Age: 22 - 42 years
 * - Height: >= 150 cm
 * - Weight: <= 70 kg
 * - Tattoo: NOT allowed
 */
export function evaluateEligibility(profile: LeadProfile): ScreeningEvaluation {
  const reasons: string[] = [];

  if (typeof profile.age === 'number') {
    if (profile.age < 22) {
      reasons.push(`Usia ${profile.age} tahun (minimal 22 tahun)`);
    } else if (profile.age > 42) {
      reasons.push(`Usia ${profile.age} tahun (maksimal 42 tahun)`);
    }
  }

  if (typeof profile.heightCm === 'number' && profile.heightCm < 150) {
    reasons.push(`Tinggi badan ${profile.heightCm} cm (minimal 150 cm)`);
  }

  if (typeof profile.weightKg === 'number' && profile.weightKg > 70) {
    reasons.push(`Berat badan ${profile.weightKg} kg (maksimal 70 kg)`);
  }

  if (profile.hasTattoo === true) {
    reasons.push('Memiliki tato (persyaratan resmi wajib bebas tato)');
  }

  const missingFields: string[] = [];
  if (!profile.targetCountry) missingFields.push('negara tujuan');
  if (!profile.domicile) missingFields.push('domisili / kota asal');
  if (typeof profile.age !== 'number') missingFields.push('usia');
  if (typeof profile.heightCm !== 'number') missingFields.push('tinggi badan');
  if (typeof profile.weightKg !== 'number') missingFields.push('berat badan');
  if (typeof profile.hasTattoo !== 'boolean') missingFields.push('status tato (ada/tidak)');
  if (!profile.experience) missingFields.push('pengalaman (Non/Ex)');
  if (!profile.maritalStatus) missingFields.push('status pernikahan');

  return {
    isDisqualified: reasons.length > 0,
    disqualifyReasons: reasons,
    missingFields,
    isScreeningComplete: missingFields.length === 0 && reasons.length === 0,
  };
}

export function buildAdminHandoffSummary(lead: LeadRecord): string {
  const p = lead.profile;
  const regionLabel =
    p.regionType === 'LUAR_JAWA'
      ? 'Luar Jawa (MCU daerah + Reimburse di Wonosobo)'
      : p.regionType === 'JAWA'
        ? 'Dalam Jawa (Langsung LPK Wonosobo + Jemput Gratis)'
        : 'Belum teridentifikasi';

  return [
    `📋 RINGKASAN LEAD CPMI — SINDU CORPORATION`,
    `• No WA: ${lead.phone}${lead.waProfileName ? ` (${lead.waProfileName})` : ''}`,
    `• Nama: ${p.fullName || '-'}`,
    `• Stage: ${lead.stage}`,
    `• Negara Minat: ${p.targetCountry ? p.targetCountry.toUpperCase() : '-'}`,
    `• Domisili: ${p.domicile || '-'} (${regionLabel})`,
    `• Usia / TB / BB: ${p.age ?? '-'} th / ${p.heightCm ?? '-'} cm / ${p.weightKg ?? '-'} kg`,
    `• Tato: ${p.hasTattoo === undefined ? '-' : p.hasTattoo ? 'YA (Tidak Lolos)' : 'Tidak'}`,
    `• Status Nikah / Pengalaman: ${p.maritalStatus || '-'} / ${p.experience || '-'}`,
    `• Izin Keluarga: ${p.familyPermission}`,
    lead.escalatedReason ? `• Catatan Eskalasi: ${lead.escalatedReason}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
