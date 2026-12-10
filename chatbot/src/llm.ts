import { config, knowledgeBase } from './config';
import { ExtractedUpdates, LeadRecord } from './types';
import { buildSystemPrompt } from './prompts';
import { detectRegionType, evaluateEligibility } from './screening';

export interface LLMResult {
  reply: string;
  updates: ExtractedUpdates;
  mode: 'gemini' | 'openai' | 'offline-fallback';
}

function safeParseJson(raw: string): { reply: string; updates: ExtractedUpdates } | null {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned);
    if (typeof parsed.reply === 'string' && parsed.updates && typeof parsed.updates === 'object') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function callGemini(systemPrompt: string, lead: LeadRecord): Promise<LLMResult | null> {
  if (!config.llm.geminiApiKey) return null;

  const contents = lead.messages.slice(-14).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.llm.geminiModel}:generateContent?key=${encodeURIComponent(config.llm.geminiApiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('[Gemini API error]', res.status, errText);
    return null;
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = safeParseJson(text);
  if (!parsed) {
    console.error('[Gemini JSON parse failed]', text.slice(0, 300));
    return null;
  }

  return { ...parsed, mode: 'gemini' };
}

async function callOpenAI(systemPrompt: string, lead: LeadRecord): Promise<LLMResult | null> {
  if (!config.llm.openaiApiKey) return null;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...lead.messages.slice(-14).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    })),
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.llm.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: config.llm.openaiModel,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('[OpenAI API error]', res.status, errText);
    return null;
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) return null;

  const parsed = safeParseJson(text);
  if (!parsed) return null;

  return { ...parsed, mode: 'openai' };
}

/**
 * Smart deterministic offline fallback so the simulator and automated tests work
 * immediately even before GEMINI_API_KEY / OPENAI_API_KEY is added!
 */
function runOfflineFallback(lead: LeadRecord, latestUserText: string): LLMResult {
  const lower = latestUserText.toLowerCase();
  const updates: ExtractedUpdates = { intent: 'other' };

  // Extract country
  if (lower.includes('malaysia') || lower.includes('mly')) updates.targetCountry = 'malaysia';
  else if (lower.includes('singapur') || lower.includes('sgp')) updates.targetCountry = 'singapura';
  else if (lower.includes('taiwan')) updates.targetCountry = 'taiwan';
  else if (lower.includes('hongkong') || lower.includes('hong kong') || lower.includes('hk'))
    updates.targetCountry = 'hongkong';

  // Extract age
  const ageMatch = lower.match(/(?:umur|usia)\s*[:=]?\s*(\d{2})\b/) || lower.match(/\b(\d{2})\s*(?:th|tahun)\b/);
  if (ageMatch) updates.age = Number(ageMatch[1]);

  // Extract height
  const heightMatch =
    lower.match(/(?:tinggi|tb)\s*[:=]?\s*(\d{3})\b/) || lower.match(/\b(1[3-9]\d)\s*cm\b/);
  if (heightMatch) updates.heightCm = Number(heightMatch[1]);

  // Extract weight
  const weightMatch =
    lower.match(/(?:berat|bb)\s*[:=]?\s*(\d{2,3})\b/) || lower.match(/\b(\d{2,3})\s*kg\b/);
  if (weightMatch) updates.weightKg = Number(weightMatch[1]);

  // Extract tattoo
  if (
    lower.includes('tidak bertato') ||
    lower.includes('gak bertato') ||
    lower.includes('ga bertato') ||
    lower.includes('tanpa tato') ||
    lower.includes('tidak ada tato') ||
    lower.includes('gak ada tato') ||
    lower.includes('tato tidak')
  ) {
    updates.hasTattoo = false;
  } else if (lower.includes('bertato') || lower.includes('ada tato') || lower.includes('punya tato') || lower.includes('tato ya')) {
    updates.hasTattoo = true;
  }

  // Extract experience (check NON first so "pengalaman non" never matches EX)
  if (/\bnon\b|\bbelum pernah\b|\bpemula\b/.test(lower)) updates.experience = 'NON';
  else if (/\bex\b|\bsudah pernah\b|\bpernah kerja\b|\beks\b/.test(lower)) updates.experience = 'EX';

  // Extract marital status
  if (lower.includes('belum menikah') || lower.includes('lajang') || lower.includes('single')) {
    updates.maritalStatus = 'BELUM_MENIKAH';
  } else if (lower.includes('cerai') || lower.includes('janda')) {
    updates.maritalStatus = 'CERAI';
  } else if (lower.includes('menikah') || lower.includes('suami')) {
    updates.maritalStatus = 'MENIKAH';
  }

  // Extract domicile if mentioned
  const domicileMatch = lower.match(/(?:dari|asal|tinggal di|domisili)\s+([a-z\s]{3,25})/i);
  if (domicileMatch) {
    updates.domicile = domicileMatch[1].trim().replace(/[.,!?].*$/, '');
  } else if (detectRegionType(lower) !== 'UNKNOWN') {
    updates.domicile = latestUserText.trim().slice(0, 35);
  }

  // Family objection detection
  if (
    lower.includes('izin') ||
    lower.includes('ijin') ||
    lower.includes('suami') ||
    lower.includes('orang tua') ||
    lower.includes('ortu') ||
    lower.includes('keluarga')
  ) {
    if (lower.includes('sudah izin') || lower.includes('sudah diizinkan') || lower.includes('boleh')) {
      updates.familyPermission = 'APPROVED';
    } else if (lower.includes('belum') || lower.includes('ragu') || lower.includes('susah') || lower.includes('takut') || lower.includes('lama') || lower.includes('tidak boleh')) {
      updates.familyPermission = 'WAITING';
      updates.intent = 'family_objection';
    }
  }

  if (lower.includes('admin') || lower.includes('telepon') || lower.includes('komplain')) {
    updates.wantsHumanAdmin = true;
    updates.intent = 'talk_to_human';
  }
  if (lower.includes('siap mcu') || lower.includes('berkas lengkap') || lower.includes('kapan berangkat')) {
    updates.readyForMcuOrDeparture = true;
    updates.intent = 'ready_to_proceed';
  }

  // Merge temporary profile to generate accurate response
  const mergedProfile = {
    ...lead.profile,
    ...(updates.targetCountry ? { targetCountry: updates.targetCountry } : {}),
    ...(updates.domicile
      ? { domicile: updates.domicile, regionType: detectRegionType(updates.domicile) }
      : {}),
    ...(typeof updates.age === 'number' ? { age: updates.age } : {}),
    ...(typeof updates.heightCm === 'number' ? { heightCm: updates.heightCm } : {}),
    ...(typeof updates.weightKg === 'number' ? { weightKg: updates.weightKg } : {}),
    ...(typeof updates.hasTattoo === 'boolean' ? { hasTattoo: updates.hasTattoo } : {}),
    ...(updates.experience ? { experience: updates.experience } : {}),
    ...(updates.maritalStatus ? { maritalStatus: updates.maritalStatus } : {}),
    ...(updates.familyPermission ? { familyPermission: updates.familyPermission } : {}),
  };

  const evalRes = evaluateEligibility(mergedProfile);

  if (evalRes.isDisqualified) {
    updates.intent = 'share_biodata';
    return {
      mode: 'offline-fallback',
      updates,
      reply: [
        `Terima kasih banyak sudah jujur berbagi datanya ya Kak 🙏`,
        `Mohon maaf sekali, untuk persyaratan resmi penempatan ART luar negeri di PT. Jafa Indo Corpora saat ini belum bisa kami proses karena:\n• ${evalRes.disqualifyReasons.join('\n• ')}`,
        `Ketentuan ini aturan langsung dari agensi & negara tujuan ya Kak, jadi saya sampaikan jujur dari awal supaya tidak buang waktu Kakak. Semoga dilancarkan rezekinya di jalan terbaik lainnya ya Kak 😊`,
      ].join('\n\n'),
    };
  }

  if (updates.intent === 'family_objection') {
    return {
      mode: 'offline-fallback',
      updates,
      reply: [
        `Wajar banget kok Kak kalau suami atau orang tua masih khawatir — justru itu tandanya keluarga sayang dan ingin Kakak benar-benar aman 😊`,
        `Makanya saya sampaikan di awal: kita di bawah naungan resmi *PT. Jafa Indo Corpora* (aktif di SISKOP2MI/BP2MI, berdiri sejak 1998, peraih *Juara 1 P3MI Terbaik 2023 dari Menteri Ketenagakerjaan RI*, sudah berangkatkan 88.498+ PMI) dan proses di awal *100% GRATIS* tanpa biaya pendaftaran.`,
        `Selain saya kirimkan *Paket Info Resmi untuk Keluarga* di bawah ini, *Admin resmi Sindu juga siap Video Call (VC) langsung dengan suami atau orang tua Kakak* supaya keluarga bisa ngobrol & tanya langsung sampai benar-benar tenang 🙏 Kira-kira keluarga lebih nyaman baca infonya dulu atau mau sekalian atur jadwal VC santai Kak?`,
      ].join('\n\n'),
    };
  }

  if (lead.messages.length <= 1) {
    updates.intent = 'greeting';
    return {
      mode: 'offline-fallback',
      updates,
      reply: [
        `Halo Kak, salam kenal! 😊 Saya Sindy dari *Sindu Corporation*, mitra resmi *PT. Jafa Indo Corpora Cabang Wonosobo* (peraih P3MI Terbaik 1 Kemnaker RI 2023).`,
        `Betul Kak, pendaftaran kerja ART luar negeri khusus perempuan ini *100% GRATIS tanpa biaya di awal* — termasuk asrama & makan di LPK juga gratis.`,
        `Boleh tahu dulu Kak, rencananya minat ke negara mana ya (*Malaysia, Singapura, Taiwan, atau Hong Kong*) dan sekarang domisili di kota mana? 🙏`,
      ].join('\n\n'),
    };
  }

  if (lower.includes('gaji') || lower.includes('potong') || lower.includes('pinjaman') || updates.targetCountry) {
    updates.intent = 'ask_salary';
    const c = mergedProfile.targetCountry
      ? knowledgeBase.countries[mergedProfile.targetCountry]
      : null;

    if (c) {
      const regionNote =
        mergedProfile.regionType === 'LUAR_JAWA'
          ? `\n\nKhusus dari Luar Jawa, nanti cukup MCU di daerah asal + bawa 7 berkas ke Wonosobo — *biaya MCU & transport ke Wonosobo DIGANTI saat sampai LPK* dan dijemput gratis di Wonosobo ya Kak ✅`
          : '';
      return {
        mode: 'offline-fallback',
        updates,
        reply: [
          `Pilihan bagus Kak! Ini info resmi & transparan untuk *${c.flag} ${c.name}*:\n• Gaji: *${c.salary}*\n• Potongan: *${c.deduction}*\n• Uang Saku / Pinjaman: ${c.loan_options}${regionNote}`,
          `Biar saya bantu cek kelayakan syaratnya dulu ya Kak (cepat kok), boleh info *usia, tinggi badan, berat badan, dan apakah ada tato*? 🙏`,
        ].join('\n\n'),
      };
    }

    return {
      mode: 'offline-fallback',
      updates,
      reply: [
        `Ini rincian gaji resmi 4 negara tujuan kita ya Kak (semua *GRATIS tanpa biaya pendaftaran di awal*):\n• 🇲🇾 *Malaysia*: RM 1.800/bln (*TANPA POTONGAN*)\n• 🇸🇬 *Singapura*: SGD 550 + bonus majikan SGD 84 (potong 6×550)\n• 🇹🇼 *Taiwan*: NT$ 20.000/bln (tersedia pinjaman 3 jt / 5 jt, potong 5 bln)\n• 🇭🇰 *Hong Kong*: HKD 5.100/bln (potong 4 bln, bisa tanpa pinjaman atau pinjaman 3 jt / 5 jt)\n\nCatatan: Pinjaman Rp 3–5 jt cair setelah dokumen lengkap, medical fit, dan sudah stay di LPK ya Kak.`,
        `Dari 4 negara itu, Kakak paling tertarik yang mana dan domisili sekarang di mana? 😊`,
      ].join('\n\n'),
    };
  }

  if (evalRes.isScreeningComplete) {
    updates.intent = 'ready_to_proceed';
    const regionStep =
      mergedProfile.regionType === 'LUAR_JAWA'
        ? `Karena Kakak dari *Luar Jawa*, langkah berikutnya:\n1️⃣ Lakukan *MCU* di daerah asal\n2️⃣ Siapkan 7 berkas wajib (KTP, KK, Akta Lahir, BPJS Kesehatan, Ijazah, Buku Nikah jika menikah, Surat Izin Keluarga)\n3️⃣ Berangkat ke Wonosobo (kami *jemput GRATIS* di Wonosobo, dan *biaya MCU + ongkos transport DIGANTI* saat sampai di LPK!)`
        : `Langkah berikutnya:\n1️⃣ Siapkan 7 berkas wajib (KTP, KK, Akta Lahir, BPJS Kesehatan, Ijazah, Buku Nikah jika menikah, Surat Izin Keluarga)\n2️⃣ Jadwalkan kedatangan ke LPK PT. Jafa Indo Corpora Wonosobo (ada *penjemputan GRATIS* saat tiba di Wonosobo, asrama & makan gratis 2–3 bulan)`;

    return {
      mode: 'offline-fallback',
      updates,
      reply: [
        `Alhamdulillah Kak, data fisiknya *LOLOS SYARAT RESMI* semua! ✅`,
        regionStep,
        `Dari 7 berkas tersebut, apakah sudah lengkap semua atau ada yang masih proses (misalnya Surat Izin Keluarga)? 🙏`,
      ].join('\n\n'),
    };
  }

  return {
    mode: 'offline-fallback',
    updates,
    reply: `Terima kasih infonya Kak 😊 Biar saya bantu cek kelayakan syarat resminya sampai tuntas, boleh dibantu info yang belum lengkap ini ya: *${evalRes.missingFields.slice(0, 3).join(', ')}*? 🙏`,
  };
}

export async function generateAIReply(lead: LeadRecord, latestUserText: string): Promise<LLMResult> {
  const systemPrompt = buildSystemPrompt(lead);

  if (config.llm.provider === 'openai' && config.llm.openaiApiKey) {
    const res = await callOpenAI(systemPrompt, lead);
    if (res) return res;
  } else if (config.llm.geminiApiKey) {
    const res = await callGemini(systemPrompt, lead);
    if (res) return res;
  } else if (config.llm.openaiApiKey) {
    const res = await callOpenAI(systemPrompt, lead);
    if (res) return res;
  }

  return runOfflineFallback(lead, latestUserText);
}
