import assert from 'assert';
import { handleIncomingMessage } from './engine';
import { resetLead } from './store';
import { buildAdminHandoffSummary } from './screening';

async function runTests() {
  console.log('🧪 Menjalankan pengujian alur AI Chatbot Sindu Corporation...\n');

  // Test 1: Luar Jawa + Hongkong + Screening Lolos + Kendala Izin Keluarga + VC Admin
  const phone1 = '6289900001001';
  resetLead(phone1);

  const r1 = await handleIncomingMessage(phone1, 'Halo kak, info loker ART luar negeri dong');
  assert(r1 && r1.lead.stage === 'DISCOVERY', 'Stage awal harus DISCOVERY');
  assert(r1.reply.includes('PT. Jafa Indo Corpora'), 'Greeting harus menyebut PT. Jafa Indo Corpora');

  const r2 = await handleIncomingMessage(phone1, 'Saya minat Hongkong, saya dari Lampung. Gajinya berapa?');
  assert(r2 && r2.lead.profile.targetCountry === 'hongkong', 'Negara harus terdeteksi hongkong');
  assert(r2.lead.profile.regionType === 'LUAR_JAWA', 'Lampung harus terdeteksi LUAR_JAWA');
  assert(r2.reply.includes('5.100') || r2.reply.includes('5100'), 'Harus menampilkan gaji HKD 5100');

  const r3 = await handleIncomingMessage(
    phone1,
    'Umur 29 tahun, tinggi 158 cm, berat 55 kg, tidak bertato, sudah menikah, pengalaman non'
  );
  assert(r3 && r3.lead.stage === 'QUALIFIED', `Harus QUALIFIED, dapat: ${r3?.lead.stage}`);
  assert(r3.lead.profile.experience === 'NON', `Pengalaman harus NON, dapat: ${r3?.lead.profile.experience}`);
  assert(r3.reply.includes('MCU') && r3.reply.includes('DIGANTI'), 'Luar Jawa harus menyebut MCU & reimburse');

  const r4 = await handleIncomingMessage(phone1, 'Suami saya masih ragu dan belum kasih izin kak, takut penipuan');
  assert(r4 && r4.lead.stage === 'WAITING_FAMILY', 'Harus masuk WAITING_FAMILY');
  assert(r4.reply.includes('Video Call'), 'Harus menawarkan Video Call dengan Admin');
  assert((r4.extraMessages?.length || 0) === 1, 'Harus melampirkan Paket Info Resmi untuk Keluarga');

  console.log('✅ Test 1 PASSED: Alur Luar Jawa -> Hongkong -> Lolos Screening -> Izin Keluarga + VC Admin');
  console.log(buildAdminHandoffSummary(r4.lead));
  console.log('');

  // Test 2: Disqualified (Tato)
  const phone2 = '6289900001002';
  resetLead(phone2);
  const d1 = await handleIncomingMessage(phone2, 'Umur 28, tinggi 155 cm, berat 55 kg, tapi saya ada tato di lengan');
  assert(d1 && d1.lead.stage === 'DISQUALIFIED', 'Bertato wajib otomatis DISQUALIFIED');
  console.log('✅ Test 2 PASSED: Screening otomatis menolak dengan sopan jika bertato');

  // Test 3: Disqualified (Tinggi < 150 atau BB > 70 atau Usia > 42)
  const phone3 = '6289900001003';
  resetLead(phone3);
  const d2 = await handleIncomingMessage(phone3, 'Umur 45 tahun, tinggi 146 cm, berat 76 kg, tidak bertato');
  assert(d2 && d2.lead.stage === 'DISQUALIFIED', 'Usia 45/TB 146/BB 76 wajib DISQUALIFIED');
  assert(d2.lead.profile.disqualifyReasons.length === 3, 'Harus mencatat 3 alasan tidak lolos');
  console.log('✅ Test 3 PASSED: Screening deterministik menangkap usia >42, TB <150, dan BB >70');

  // Test 4: Lampiran foto berkas/MCU -> Eskalasi otomatis ke admin
  const phone4 = '6289900001004';
  resetLead(phone4);
  const m1 = await handleIncomingMessage(phone4, 'Ini foto hasil MCU saya kak', 'Siti', {
    isMediaAttachment: true,
  });
  assert(m1 && m1.lead.stage === 'ESCALATED', 'Lampiran dokumen/MCU harus otomatis ESCALATED');
  console.log('✅ Test 4 PASSED: Kirim foto berkas/MCU otomatis eskalasi ke admin manusia');

  // Clean test records so store stays clean
  [phone1, phone2, phone3, phone4].forEach(resetLead);
  console.log('\n🎉 SEMUA 4 SKENARIO PENGUJIAN AI CHATBOT BERHASIL 100%!');
}

runTests().catch((err) => {
  console.error('❌ Test gagal:', err);
  process.exit(1);
});
