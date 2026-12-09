/* =========================================================
   KASERA - STATE MANAGEMENT & PERHITUNGAN AKUNTANSI OTOMATIS
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.state = {
  isLoggedIn: false,
  currentTab: 'beranda',
  txFilter: 'semua',
  txSearch: '',
  kasbonTab: 'piutang',
  reportTab: 'laba',
  stokTab: 'dagang',
  data: null,
  aiMessages: [
    {
      sender: 'bot',
      text: 'Halo! Aku Teman AI Kasera. Tanya soal laba bersih, penyusutan alat, stok menipis, atau tips biar cepat tembus KUR ya.'
    }
  ]
};

Kasera.loadState = function () {
  try {
    const saved = localStorage.getItem(Kasera.STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      Kasera.state.data = Object.assign(
        JSON.parse(JSON.stringify(Kasera.DEFAULT_DATA)),
        parsed
      );
      return;
    }
  } catch (e) {
    console.warn('Gagal membaca localStorage, memakai data demo.', e);
  }
  Kasera.state.data = JSON.parse(JSON.stringify(Kasera.DEFAULT_DATA));
};

Kasera.saveState = function () {
  try {
    localStorage.setItem(Kasera.STORAGE_KEY, JSON.stringify(Kasera.state.data));
  } catch (e) {
    console.warn('Gagal menyimpan state.', e);
  }
};

Kasera.resetDemoData = function () {
  Kasera.state.data = JSON.parse(JSON.stringify(Kasera.DEFAULT_DATA));
  Kasera.saveState();
};

Kasera.addAuditLog = function (action) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const actor = Kasera.state.data.isKasirMode ? 'Kasir (Rina)' : 'Pemilik';
  Kasera.state.data.auditLogs.unshift({
    time: `Hari ini, ${hh}:${mm}`,
    actor,
    action
  });
  Kasera.state.data.auditLogs = Kasera.state.data.auditLogs.slice(0, 15);
};

/* Hitung seluruh ringkasan keuangan, penyusutan aset & notifikasi otomatis */
Kasera.getSummary = function () {
  const txs = Kasera.state.data.transactions || [];
  const kasbonList = Kasera.state.data.kasbon || [];
  const inventory = Kasera.state.data.inventory || [];
  const equipment = Kasera.state.data.equipment || [];
  const pendingBank = Kasera.state.data.pendingBankItems || [];

  let totalMasuk = 0;
  let totalKeluarUsaha = 0;
  let totalAmbilPribadi = 0;
  let saldoTunai = 0;
  let saldoQRIS = 0;

  let kulakan = 0;
  let operasional = 0;
  let gaji = 0;

  txs.forEach(t => {
    if (t.type === 'masuk') {
      totalMasuk += t.amount;
      if (t.wallet === 'Tunai') saldoTunai += t.amount;
      else saldoQRIS += t.amount;
    } else {
      if (t.wallet === 'Tunai') saldoTunai -= t.amount;
      else saldoQRIS -= t.amount;

      if (t.category === 'Ambil Uang Pribadi') {
        totalAmbilPribadi += t.amount;
      } else {
        totalKeluarUsaha += t.amount;
        if (t.category === 'Belanja Barang Dagang' || t.category === 'Kulakan / Bahan') {
          kulakan += t.amount;
        } else if (t.category === 'Gaji Karyawan') {
          gaji += t.amount;
        } else {
          operasional += t.amount;
        }
      }
    }
  });

  // Penyusutan Peralatan Usaha Bulanan
  const totalAsetPeralatan = equipment.reduce((s, eq) => s + (eq.price || 0), 0);
  const totalPenyusutan = equipment.reduce((s, eq) => {
    return s + Math.round(((eq.price || 0) * (eq.ratePct || 0)) / 100);
  }, 0);

  const totalKeluarAll = totalKeluarUsaha + totalAmbilPribadi;
  const labaSebelumPenyusutan = totalMasuk - totalKeluarUsaha;
  const untungBersih = labaSebelumPenyusutan - totalPenyusutan;
  const marginPct = totalMasuk > 0 ? Math.round((untungBersih / totalMasuk) * 100) : 0;

  const activePiutang = kasbonList.filter(k => k.kind === 'piutang' && !k.paid);
  const activeUtang = kasbonList.filter(k => k.kind === 'utang' && !k.paid);
  const totalPiutang = activePiutang.reduce((s, k) => s + k.amount, 0);
  const totalUtang = activeUtang.reduce((s, k) => s + k.amount, 0);

  const lowStockItems = inventory.filter(item => item.qty <= item.minQty);
  const totalStokNilai = inventory.reduce((s, item) => s + (item.qty * item.cost), 0);

  const urgentKasbon = kasbonList.filter(k => !k.paid);
  const notifCount = urgentKasbon.length + pendingBank.length + lowStockItems.length;

  let kurScore = 40;
  if (txs.length >= 6) kurScore += 15;
  if (untungBersih > 0) kurScore += 20;
  if (totalPenyusutan > 0) kurScore += 5;
  if (totalAmbilPribadi <= Math.max(untungBersih, 0) * 0.4) kurScore += 10;
  if (totalPiutang < totalMasuk * 0.25) kurScore += 10;
  kurScore = Math.min(98, Math.max(20, kurScore));

  const plafonAman = Math.max(5000000, Math.round((Math.max(untungBersih, 0) * 6) / 1000000) * 1000000);

  return {
    totalMasuk,
    totalKeluarUsaha,
    totalAmbilPribadi,
    totalKeluarAll,
    totalAsetPeralatan,
    totalPenyusutan,
    labaSebelumPenyusutan,
    untungBersih,
    marginPct,
    saldoTunai,
    saldoQRIS,
    kulakan,
    operasional,
    gaji,
    activePiutang,
    activeUtang,
    totalPiutang,
    totalUtang,
    lowStockItems,
    totalStokNilai,
    pendingBank,
    urgentKasbon,
    notifCount,
    kurScore,
    plafonAman
  };
};