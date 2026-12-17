/* =========================================================
   KASERA v4.4 — STATE MANAGEMENT & MESIN PERHITUNGAN (START 0)
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.ZERO_MIGRATION_KEY = 'kasera_zero_start_v1';

// Bungkus getInitialData dari data.js agar semua nominal & riwayat mulai dari 0
(function () {
  const origGetInitialData = Kasera.getInitialData;
  Kasera.getInitialData = function () {
    const base = typeof origGetInitialData === 'function' ? origGetInitialData() : {};
    const ownerName = base.profile?.ownerName || 'Sera';
    const ownerStaff = Array.isArray(base.staff) && base.staff.length > 0
      ? [{ ...base.staff[0], salary: 0 }]
      : [{ id: 'stf-owner', name: ownerName, role: 'Pemilik', access: 'Akses Penuh', salary: 0 }];

    const cleaned = {
      ...base,
      openingBalance: { Tunai: 0, QRIS: 0 },
      transactions: [],
      invoices: [],
      inventory: [],
      equipment: [],
      pendingBank: [],
      auditLogs: [],
      staff: ownerStaff,
      ownerPin: '1234'
    };

    // Nolkan juga data grafik bulanan jika tersimpan di data.js
    ['monthlyProfit', 'monthlyHistory', 'profitHistory', 'chartData'].forEach((key) => {
      if (Array.isArray(cleaned[key])) {
        cleaned[key] = cleaned[key].map((item) =>
          typeof item === 'object' && item !== null
            ? { ...item, value: 0, profit: 0, amount: 0, income: 0, expense: 0 }
            : 0
        );
      }
    });

    return cleaned;
  };
})();

Kasera.state = {
  isLoggedIn: false,
  authMode: 'masuk',
  currentTab: 'beranda',
  prevTab: 'beranda',
  txFilter: 'semua',
  txSearch: '',
  salesFilter: 'Semua',
  salesSearch: '',
  purchaseFilter: 'Semua',
  purchaseSearch: '',
  reportTab: 'laba',
  stokTab: 'dagang',
  selectedTxType: 'masuk',
  selectedTxCategory: '',
  selectedTxWallet: 'Tunai',
  aiMessages: [
    {
      sender: 'bot',
      text: 'Halo! Aku <strong>Sera AI</strong>, asisten keuangan Kasera. Tanya apa saja soal laba bersih, penyusutan alat, stok menipis, atau kerapian administrasi usahamu.'
    }
  ],
  data: null
};

Kasera.loadState = function () {
  try {
    const raw = localStorage.getItem(Kasera.STORAGE_KEY);
    Kasera.state.data = raw ? JSON.parse(raw) : Kasera.getInitialData();
  } catch (err) {
    Kasera.state.data = Kasera.getInitialData();
  }

  // Reset otomatis 1 kali agar data dummy lama di browser langsung bersih jadi Rp 0
  if (localStorage.getItem(Kasera.ZERO_MIGRATION_KEY) !== '1') {
    const oldData = Kasera.state.data || {};
    const fresh = Kasera.getInitialData();
    if (oldData.profile) {
      fresh.profile = { ...fresh.profile, ...oldData.profile };
      if (fresh.staff[0] && fresh.profile.ownerName) {
        fresh.staff[0].name = fresh.profile.ownerName;
      }
    }
    if (typeof oldData.isPro === 'boolean') fresh.isPro = oldData.isPro;
    if (oldData.proTrialEndsAt) fresh.proTrialEndsAt = oldData.proTrialEndsAt;
    if (typeof oldData.soundEnabled === 'boolean') fresh.soundEnabled = oldData.soundEnabled;
    if (oldData.ownerPin && /^\d{4}$/.test(String(oldData.ownerPin))) fresh.ownerPin = oldData.ownerPin;

    Kasera.state.data = fresh;
    Kasera.saveState();
    try {
      localStorage.setItem(Kasera.ZERO_MIGRATION_KEY, '1');
    } catch (err) {
      // Abaikan jika browser membatasi localStorage
    }
  }

  // Migrasi aman agar data lama di HP tidak error
  const d = Kasera.state.data;
  d.pendingBank = [];
  d.profile = d.profile || {};
  if (!d.profile.username) {
    d.profile.username = (d.profile.ownerName || 'pengguna').toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_umkm';
  }
  if (typeof d.profile.avatar !== 'string') d.profile.avatar = '';
  if (typeof d.soundEnabled !== 'boolean') d.soundEnabled = true;
  if (!d.ownerPin || !/^\d{4}$/.test(String(d.ownerPin))) d.ownerPin = '1234';

  if (Array.isArray(d.staff)) {
    d.staff.forEach((s) => {
      if (s.access && s.access.includes('Anti-Hapus')) {
        s.access = 'Akses Terbatas (Catat Saja)';
      }
    });
  }

  if (d.isPro && !d.proTrialEndsAt) {
    d.proTrialEndsAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  }
  if (d.proTrialEndsAt && Date.now() > d.proTrialEndsAt) {
    d.isPro = false;
  }
};

Kasera.getTrialDaysLeft = function () {
  const ends = Kasera.state.data?.proTrialEndsAt;
  if (!ends) return 0;
  const diff = ends - Date.now();
  return diff > 0 ? Math.ceil(diff / (24 * 60 * 60 * 1000)) : 0;
};

Kasera.isProActive = function () {
  const d = Kasera.state.data;
  if (!d || !d.isPro) return false;
  if (d.proTrialEndsAt && Date.now() > d.proTrialEndsAt) {
    d.isPro = false;
    Kasera.saveState();
    return false;
  }
  return true;
};

Kasera.saveState = function () {
  try {
    localStorage.setItem(Kasera.STORAGE_KEY, JSON.stringify(Kasera.state.data));
  } catch (err) {
    // Abaikan jika browser membatasi localStorage
  }
};

Kasera.resetState = function () {
  Kasera.state.data = Kasera.getInitialData();
  Kasera.saveState();
};

Kasera.addAuditLog = function (action) {
  const actor = Kasera.state.data.isKasirMode ? 'Kasir' : 'Pemilik';
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  Kasera.state.data.auditLogs.unshift({
    id: 'log-' + Date.now(),
    actor,
    action,
    time: `Hari ini, ${hh}:${mm}`
  });

  if (Kasera.state.data.auditLogs.length > 25) {
    Kasera.state.data.auditLogs.length = 25;
  }
};

Kasera.getSummary = function () {
  const {
    openingBalance = { Tunai: 0, QRIS: 0 },
    transactions = [],
    invoices = [],
    inventory = [],
    equipment = [],
    pendingBank = []
  } = Kasera.state.data;

  let totalMasuk = 0;
  let totalKeluarAll = 0;
  let totalAmbilPribadi = 0;
  let kulakan = 0;
  let operasional = 0;
  let gaji = 0;
  let saldoTunai = Number(openingBalance.Tunai) || 0;
  let saldoQRIS = Number(openingBalance.QRIS) || 0;

  transactions.forEach((tx) => {
    if (tx.type === 'masuk') {
      totalMasuk += tx.amount;
      if (tx.wallet === 'Tunai') saldoTunai += tx.amount;
      else saldoQRIS += tx.amount;
    } else {
      totalKeluarAll += tx.amount;
      if (tx.wallet === 'Tunai') saldoTunai -= tx.amount;
      else saldoQRIS -= tx.amount;

      if (tx.category === 'Ambil Uang Pribadi') {
        totalAmbilPribadi += tx.amount;
      } else if (tx.category === 'Belanja Stok' || tx.category === 'Bayar Tagihan') {
        kulakan += tx.amount;
      } else if (tx.category === 'Gaji Karyawan') {
        gaji += tx.amount;
      } else {
        operasional += tx.amount;
      }
    }
  });

  const totalPenyusutan = equipment.reduce(
    (sum, item) => sum + Math.round((item.value * item.depreciationPct) / 100),
    0
  );

  const biayaUsaha = kulakan + operasional + gaji + totalPenyusutan;
  const untungBersih = totalMasuk - biayaUsaha;
  const marginPct = totalMasuk > 0 ? Math.round((untungBersih / totalMasuk) * 100) : 0;

  const salesList = invoices.filter((i) => i.kind === 'penjualan');
  const purchaseList = invoices.filter((i) => i.kind === 'pembelian');

  const unpaidSales = salesList.filter((i) => i.status !== 'Lunas');
  const overdueSales = salesList.filter((i) => i.status === 'Jatuh Tempo');
  const totalPiutang = unpaidSales.reduce((s, i) => s + i.amount, 0);
  const totalOverdueSales = overdueSales.reduce((s, i) => s + i.amount, 0);

  const unpaidPurchases = purchaseList.filter((i) => i.status !== 'Lunas');
  const overduePurchases = purchaseList.filter((i) => i.status === 'Jatuh Tempo');
  const totalUtang = unpaidPurchases.reduce((s, i) => s + i.amount, 0);
  const totalOverduePurchases = overduePurchases.reduce((s, i) => s + i.amount, 0);

  const lowStockItems = inventory.filter((item) => item.qty <= item.minQty);
  const totalStokNilai = inventory.reduce((s, item) => s + item.qty * item.buyPrice, 0);
  const totalDueCount = overdueSales.length + overduePurchases.length;
  const totalDueAmount = totalOverdueSales + totalOverduePurchases;
  const notifCount = totalDueCount + lowStockItems.length + pendingBank.length;

  let kurScore = 0;
  let plafonAman = 0;
  if (transactions.length > 0) {
    kurScore = 52;
    if (transactions.length >= 5) kurScore += 12;
    if (untungBersih > 0) kurScore += 14;
    if (totalAmbilPribadi > 0) kurScore += 8;
    if (totalPenyusutan > 0) kurScore += 6;
    if (overdueSales.length <= 1) kurScore += 6;
    kurScore = Math.min(96, Math.max(35, kurScore));

    plafonAman = Math.max(
      5000000,
      Math.round((Math.max(untungBersih, 1500000) * 0.3 * 24) / 500000) * 500000
    );
  }

  return {
    totalMasuk,
    totalKeluarAll,
    totalAmbilPribadi,
    kulakan,
    operasional,
    gaji,
    totalPenyusutan,
    untungBersih,
    marginPct,
    saldoTunai,
    saldoQRIS,
    totalKasBank: saldoTunai + saldoQRIS,
    unpaidSales,
    overdueSales,
    totalPiutang,
    totalOverdueSales,
    unpaidPurchases,
    overduePurchases,
    totalUtang,
    totalOverduePurchases,
    totalDueCount,
    totalDueAmount,
    lowStockItems,
    totalStokNilai,
    pendingBank,
    notifCount,
    kurScore,
    plafonAman
  };
};