/* =========================================================
   KASERA - DATA DEMO UMKM (SERVICE & EDUCATE) & HELPER
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.STORAGE_KEY = 'kasera_umkm_v3_service_educate';

Kasera.CATEGORIES = {
  masuk: [
    { id: 'Penjualan Harian', icon: '🛍️' },
    { id: 'Bayar Kasbon', icon: '🤝' },
    { id: 'Tambah Modal', icon: '💰' },
    { id: 'Pemasukan Lain', icon: '✨' }
  ],
  keluar: [
    { id: 'Belanja Barang Dagang', icon: '📦' },
    { id: 'Listrik & Air', icon: '⚡' },
    { id: 'Sewa & Operasional', icon: '🏪' },
    { id: 'Gaji Karyawan', icon: '👥' },
    { id: 'Ambil Uang Pribadi', icon: '🏠' }
  ]
};

Kasera.EDU_ARTICLES = [
  {
    id: 'edu-1',
    icon: '🔧',
    tag: 'Akuntansi Praktis',
    readTime: '2 mnt baca',
    title: 'Kenapa Peralatan Usaha Harus Dihitung Penyusutan?',
    summary: 'Biar untung tidak semu dan siap dana cadangan saat alat rusak.',
    body: [
      'Banyak pemilik usaha merasa untung besar setiap bulan, tapi tiba-tiba kelimpungan saat kulkas, timbangan, atau alat kerja rusak. Penyebabnya sederhana: keuntungan yang dihitung belum menyisihkan biaya penyusutan alat.',
      'Contohnya, jika kamu beli peralatan kerja seharga Rp700.000 dengan perkiraan pakai 2 tahun, nilainya berkurang tiap bulan. Dengan menyisihkan penyusutan otomatis (misalnya 3%–5% per bulan) di Kasera, kamu punya tabungan pengganti alat tanpa mengganggu uang belanja harian.'
    ]
  },
  {
    id: 'edu-2',
    icon: '🏠',
    tag: 'Atur Kas Harian',
    readTime: '2 mnt baca',
    title: 'Cara Pisahkan Uang Warung & Uang Dapur Tanpa Ribet',
    summary: 'Gunakan pos Ambil Uang Pribadi (Prive) biar laba tetap jujur.',
    body: [
      'Kesalahan paling sering pada UMKM mikro adalah mengambil uang langsung dari laci kasir untuk belanja rumah tangga tanpa dicatat terpisah. Akibatnya, usaha terlihat rugi padahal sebenarnya laku keras.',
      'Biasakan mencatat setiap pengambilan pribadi di kategori "Ambil Uang Pribadi". Kasera otomatis memisahkannya dari biaya operasional sehingga angka Laba Perusahaan tetap akurat.'
    ]
  },
  {
    id: 'edu-3',
    icon: '📦',
    tag: 'Manajemen Stok',
    readTime: '3 mnt baca',
    title: 'Bedanya Barang Dagang vs Peralatan Operasional',
    summary: 'Jangan campur stok yang dijual dengan aset alat di toko.',
    body: [
      'Barang Dagang adalah barang yang dibeli untuk dijual kembali atau bahan baku produksi (seperti beras, minyak, telur, gula). Nilainya langsung berputar jadi omzet harian.',
      'Sementara Peralatan Usaha (seperti kulkas showcase, rak besi, timbangan, atau blender) dipakai berulang kali untuk mendukung operasional. Peralatan masuk ke daftar aset dan dihitung penyusutannya tiap bulan.'
    ]
  },
  {
    id: 'edu-4',
    icon: '🏦',
    tag: 'Siap Modal KUR',
    readTime: '3 mnt baca',
    title: '3 Syarat Pembukuan Biar Pengajuan KUR Lebih Mudah ACC',
    summary: 'Bank melihat konsistensi arus kas, laba sehat, dan rasio utang.',
    body: [
      'Pihak bank menilai kelayakan pinjaman KUR dari konsistensi pencatatan usaha minimal 3–6 bulan terakhir, bukan sekadar omzet besar sesaat.',
      'Pastikan kamu rutin mencatat penjualan & pembelian setiap hari, menjaga porsi pengambilan pribadi di bawah 40% laba bersih, dan menagih kasbon pelanggan sebelum menumpuk.'
    ]
  }
];

Kasera.DEFAULT_DATA = {
  profile: {
    ownerName: 'Habib',
    businessName: 'Warung Sembako Barokah',
    businessType: 'Toko Kelontong & Sembako',
    email: 'demo@kasera.id'
  },
  isPro: false,
  isKasirMode: false,
  monthlyHistory: [
    { month: 'Jul', net: 3850000 },
    { month: 'Agu', net: 4650000 },
    { month: 'Sep', net: -650000 },
    { month: 'Okt', net: 5400000 },
    { month: 'Nov', net: 5150000 }
  ],
  inventory: [
    { id: 'stk-1', name: 'Beras Premium 5kg', qty: 18, minQty: 10, unit: 'sak', cost: 68000 },
    { id: 'stk-2', name: 'Minyak Goreng 1L', qty: 6, minQty: 12, unit: 'pouch', cost: 16500 },
    { id: 'stk-3', name: 'Telur Ayam Negeri', qty: 24, minQty: 15, unit: 'kg', cost: 27000 },
    { id: 'stk-4', name: 'Gula Pasir 1kg', qty: 5, minQty: 10, unit: 'bks', cost: 16000 },
    { id: 'stk-5', name: 'Gas LPG 3kg', qty: 14, minQty: 8, unit: 'tbg', cost: 18500 }
  ],
  equipment: [
    { id: 'eq-1', name: 'Kulkas Showcase Minuman', price: 3200000, ratePct: 2 },
    { id: 'eq-2', name: 'Timbangan Digital & Rak Besi', price: 1500000, ratePct: 2 },
    { id: 'eq-3', name: 'Mesin Sealer & Peralatan Kasir', price: 700000, ratePct: 5 }
  ],
  pendingBankItems: [
    { id: 'bnk-1', type: 'masuk', note: 'Transfer QRIS Pelanggan (Belum Dicatat)', amount: 185000, date: '2026-12-09' },
    { id: 'bnk-2', type: 'keluar', note: 'Potongan Biaya Admin Bank Bulanan', amount: 12500, date: '2026-12-09' }
  ],
  staff: [
    { id: 'stf-1', name: 'Habib', role: 'Pemilik Usaha', salary: 0, access: 'Akses Penuh' },
    { id: 'stf-2', name: 'Rina', role: 'Kasir Harian', salary: 600000, access: 'Mode Kasir Terbatas' }
  ],
  transactions: [
    {
      id: 'tx-101',
      type: 'masuk',
      category: 'Penjualan Harian',
      note: 'Penjualan warung pagi - sore',
      amount: 1850000,
      wallet: 'Tunai',
      date: '2026-12-09',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-102',
      type: 'masuk',
      category: 'Penjualan Harian',
      note: 'Pembayaran QRIS pelanggan',
      amount: 940000,
      wallet: 'QRIS',
      date: '2026-12-09',
      createdBy: 'Kasir (Rina)'
    },
    {
      id: 'tx-103',
      type: 'keluar',
      category: 'Belanja Barang Dagang',
      note: 'Kulakan beras 2 karung & minyak goreng',
      amount: 1420000,
      wallet: 'Tunai',
      date: '2026-12-08',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-104',
      type: 'keluar',
      category: 'Ambil Uang Pribadi',
      note: 'Uang belanja dapur rumah',
      amount: 250000,
      wallet: 'Tunai',
      date: '2026-12-08',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-105',
      type: 'masuk',
      category: 'Penjualan Harian',
      note: 'Penjualan sembako & gas LPG',
      amount: 2650000,
      wallet: 'Tunai',
      date: '2026-12-07',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-106',
      type: 'masuk',
      category: 'Penjualan Harian',
      note: 'Transfer pesanan katering Bu Rini',
      amount: 3200000,
      wallet: 'QRIS',
      date: '2026-12-06',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-107',
      type: 'keluar',
      category: 'Belanja Barang Dagang',
      note: 'Stok mie instan, gula, telur 3 peti',
      amount: 1950000,
      wallet: 'QRIS',
      date: '2026-12-05',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-108',
      type: 'keluar',
      category: 'Listrik & Air',
      note: 'Token listrik warung Desember',
      amount: 320000,
      wallet: 'QRIS',
      date: '2026-12-03',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-109',
      type: 'masuk',
      category: 'Penjualan Harian',
      note: 'Rekap jualan awal bulan (1-4 Des)',
      amount: 4950000,
      wallet: 'Tunai',
      date: '2026-12-04',
      createdBy: 'Pemilik'
    },
    {
      id: 'tx-110',
      type: 'keluar',
      category: 'Gaji Karyawan',
      note: 'Uang mingguan kasir (Rina)',
      amount: 600000,
      wallet: 'Tunai',
      date: '2026-12-02',
      createdBy: 'Pemilik'
    }
  ],
  kasbon: [
    {
      id: 'kb-1',
      kind: 'piutang',
      name: 'Bu Siti (Warung Sebelah)',
      phone: '6281234567890',
      note: 'Ambil minyak 1 dus & telur 5kg',
      amount: 485000,
      dueDate: '2026-12-07',
      paid: false
    },
    {
      id: 'kb-2',
      kind: 'piutang',
      name: 'Pak RT Supriyanto',
      phone: '6281398765432',
      note: 'Beras 25kg + gula pasir untuk arisan',
      amount: 390000,
      dueDate: '2026-12-12',
      paid: false
    },
    {
      id: 'kb-3',
      kind: 'utang',
      name: 'Agen Beras Makmur',
      phone: '6285711223344',
      note: 'Tempo beras premium 4 karung',
      amount: 1200000,
      dueDate: '2026-12-14',
      paid: false
    }
  ],
  auditLogs: [
    { time: '09 Des, 14:20', actor: 'Kasir (Rina)', action: 'Mencatat Penjualan Harian Rp 940.000 (QRIS)' },
    { time: '08 Des, 19:05', actor: 'Pemilik', action: 'Mencatat Ambil Uang Pribadi Rp 250.000' }
  ]
};

/* Helper Format Rupiah */
Kasera.formatRp = function (num) {
  const n = Math.round(num || 0);
  const prefix = n < 0 ? '-Rp ' : 'Rp ';
  return prefix + Math.abs(n).toLocaleString('id-ID');
};

Kasera.formatCompactRp = function (num) {
  const n = num || 0;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1000000) {
    const val = (abs / 1000000).toFixed(1).replace('.', ',').replace(/,0$/, '');
    return sign + 'Rp ' + val + ' jt';
  }
  if (abs >= 1000) {
    const val = Math.round(abs / 1000);
    return sign + 'Rp ' + val + ' rb';
  }
  return sign + 'Rp ' + abs;
};

Kasera.formatShortChart = function (num) {
  const n = num || 0;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1000000) {
    const val = (abs / 1000000).toFixed(1).replace('.', ',').replace(/,0$/, '');
    return sign + val + 'jt';
  }
  if (abs >= 1000) {
    return sign + Math.round(abs / 1000) + 'rb';
  }
  return sign + abs;
};

Kasera.getInitials = function (name) {
  return (name || 'UM')
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
};

Kasera.getCategoryIcon = function (category) {
  const all = [...Kasera.CATEGORIES.masuk, ...Kasera.CATEGORIES.keluar];
  const found = all.find(c => c.id === category);
  return found ? found.icon : '💸';
};

Kasera.formatDateShort = function (isoDate) {
  if (!isoDate) return '-';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]}`;
};

Kasera.getDueStatus = function (dueDate) {
  const today = new Date('2026-12-09');
  const due = new Date(dueDate);
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { text: `Terlambat ${Math.abs(diffDays)} hari`, cls: 'badge-red', isOverdue: true };
  }
  if (diffDays === 0) {
    return { text: 'Jatuh tempo hari ini', cls: 'badge-amber', isOverdue: false };
  }
  return { text: `${diffDays} hari lagi`, cls: 'badge-blue', isOverdue: false };
};