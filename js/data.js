/* =========================================================
   KASERA v4.1 — DATA AWAL & KONFIGURASI MASTER
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.STORAGE_KEY = 'kasera_v4_state';

Kasera.CATEGORIES = {
  masuk: [
    'Penjualan Tunai',
    'Penjualan QRIS',
    'Pelunasan Faktur',
    'Modal Tambahan',
    'Pemasukan Lain'
  ],
  keluar: [
    'Belanja Stok',
    'Listrik & Air',
    'Gaji Karyawan',
    'Operasional Toko',
    'Bayar Tagihan',
    'Ambil Uang Pribadi'
  ]
};

Kasera.EDU_ARTICLES = [
  {
    id: 'edu-1',
    icon: 'rumah',
    tag: 'Dasar Kas',
    readTime: '2 mnt baca',
    title: 'Kenapa Uang Pribadi Wajib Dipisah dari Kas Usaha?',
    summary: 'Mengambil uang warung untuk kebutuhan dapur tanpa dicatat membuat laba terlihat kecil atau malah rugi.',
    points: [
      'Catat setiap pengambilan pribadi lewat kategori "Ambil Uang Pribadi" agar tidak tercampur dengan biaya usaha.',
      'Tetapkan jatah gaji pemilik per minggu atau bulan supaya arus kas tetap stabil.',
      'Di Kasera, kategori Ambil Uang Pribadi otomatis dipisah dari perhitungan Laba Rugi.'
    ]
  },
  {
    id: 'edu-2',
    icon: 'perkakas',
    tag: 'Akuntansi Santai',
    readTime: '2 mnt baca',
    title: 'Apa Itu Penyusutan Alat dan Kenapa Penting?',
    summary: 'Peralatan seperti kulkas, etalase, dan timbangan makin lama makin aus dan suatu saat perlu diganti.',
    points: [
      'Menyisihkan 2%–5% nilai alat per bulan membantu menyiapkan dana ganti alat tanpa kaget.',
      'Laba bersih jadi lebih jujur (tidak semu) karena sudah menghitung biaya pemakaian alat.',
      'Atur daftar peralatan & persen penyusutannya kapan saja di menu Stok & Peralatan.'
    ]
  },
  {
    id: 'edu-3',
    icon: 'bank',
    tag: 'Naik Kelas',
    readTime: '3 mnt baca',
    title: '3 Syarat Pembukuan Biar Usaha Makin Siap KUR',
    summary: 'Bank melihat kerapian arus kas harian, konsistensi laba bersih, dan catatan utang-piutang yang jelas.',
    points: [
      'Catat pemasukan dan pengeluaran rutin setiap hari, sekecil apa pun nominalnya.',
      'Pantau piutang jatuh tempo dan rajin ingatkan pelanggan agar kas tunai tetap lancar.',
      'Gunakan tab Laporan untuk mengecek Skor KUR dan mengunduh rekap PDF/Excel.'
    ]
  }
];

Kasera.getInitialData = function () {
  return {
    profile: {
      ownerName: 'Habib',
      username: 'habib_barokah',
      businessName: 'Warung Sembako Barokah',
      businessType: 'UMKM Perdagangan',
      email: 'usaha@kasera.id',
      avatar: ''
    },
    isPro: false,
    proTrialEndsAt: null,
    soundEnabled: true,
    isKasirMode: false,
    openingBalance: {
      Tunai: 4250000,
      QRIS: 6950000
    },
    transactions: [
      {
        id: 'tx-1',
        type: 'masuk',
        amount: 2450000,
        category: 'Penjualan Tunai',
        wallet: 'Tunai',
        date: '2026-12-10',
        note: 'Penjualan harian sembako'
      },
      {
        id: 'tx-2',
        type: 'masuk',
        amount: 1850000,
        category: 'Penjualan QRIS',
        wallet: 'QRIS',
        date: '2026-12-09',
        note: 'Transaksi QRIS pelanggan'
      },
      {
        id: 'tx-3',
        type: 'keluar',
        amount: 1650000,
        category: 'Belanja Stok',
        wallet: 'QRIS',
        date: '2026-12-09',
        note: 'Kulakan beras & minyak goreng'
      },
      {
        id: 'tx-4',
        type: 'masuk',
        amount: 3120000,
        category: 'Pelunasan Faktur',
        wallet: 'QRIS',
        date: '2026-12-08',
        note: 'Pelunasan INV-2026-0412 (UD Logam Jaya)'
      },
      {
        id: 'tx-5',
        type: 'keluar',
        amount: 350000,
        category: 'Listrik & Air',
        wallet: 'QRIS',
        date: '2026-12-07',
        note: 'Token listrik & PDAM toko'
      },
      {
        id: 'tx-6',
        type: 'keluar',
        amount: 450000,
        category: 'Ambil Uang Pribadi',
        wallet: 'Tunai',
        date: '2026-12-06',
        note: 'Kebutuhan belanja rumah tangga'
      },
      {
        id: 'tx-7',
        type: 'keluar',
        amount: 1200000,
        category: 'Gaji Karyawan',
        wallet: 'Tunai',
        date: '2026-12-05',
        note: 'Gaji bulanan Kasir Rina'
      }
    ],
    invoices: [
      {
        id: 'inv-1',
        kind: 'penjualan',
        code: 'INV-2026-0414',
        partner: 'CV Cahaya Baru',
        amount: 1560000,
        status: 'Dikirim',
        dueDate: '2026-12-27',
        note: 'Paket sembako katering 12 dus'
      },
      {
        id: 'inv-2',
        kind: 'penjualan',
        code: 'INV-2026-0413',
        partner: 'Warung Makan Sari Rasa',
        amount: 2450000,
        status: 'Jatuh Tempo',
        dueDate: '2026-12-08',
        note: 'Beras 10 karung & minyak 5 dus'
      },
      {
        id: 'inv-3',
        kind: 'penjualan',
        code: 'INV-2026-0412',
        partner: 'UD Logam Jaya',
        amount: 3120000,
        status: 'Lunas',
        dueDate: '2026-12-08',
        note: 'Bingkisan sembako karyawan'
      },
      {
        id: 'inv-4',
        kind: 'penjualan',
        code: 'INV-2026-0398',
        partner: 'Kantin Kampus Berkah',
        amount: 1275000,
        status: 'Draft',
        dueDate: '2026-12-18',
        note: 'Pesanan gula & telur mingguan'
      },
      {
        id: 'bil-1',
        kind: 'pembelian',
        code: 'BIL-2026-0109',
        partner: 'Agen Beras Sumber Makmur',
        amount: 1850000,
        status: 'Jatuh Tempo',
        dueDate: '2026-12-09',
        note: 'Restok beras premium 20 karung'
      },
      {
        id: 'bil-2',
        kind: 'pembelian',
        code: 'BIL-2026-0108',
        partner: 'Distributor Minyak Jaya',
        amount: 1120000,
        status: 'Dikirim',
        dueDate: '2026-12-19',
        note: 'Minyak goreng 1L (8 karton)'
      },
      {
        id: 'bil-3',
        kind: 'pembelian',
        code: 'BIL-2026-0105',
        partner: 'Pemasok Telur Banyumas',
        amount: 640000,
        status: 'Lunas',
        dueDate: '2026-12-06',
        note: 'Telur ayam negeri 25 kg'
      }
    ],
    inventory: [
      { id: 'stk-1', name: 'Beras Premium 5kg', qty: 18, minQty: 10, unit: 'sak', buyPrice: 68000 },
      { id: 'stk-2', name: 'Minyak Goreng 1L', qty: 6, minQty: 12, unit: 'btl', buyPrice: 16500 },
      { id: 'stk-3', name: 'Gula Pasir 1kg', qty: 24, minQty: 10, unit: 'bks', buyPrice: 15500 },
      { id: 'stk-4', name: 'Telur Ayam Negeri', qty: 4, minQty: 8, unit: 'kg', buyPrice: 27000 }
    ],
    equipment: [
      { id: 'eq-1', name: 'Kulkas Display Minuman', value: 3600000, depreciationPct: 3 },
      { id: 'eq-2', name: 'Etalase Kaca Toko', value: 2400000, depreciationPct: 2 },
      { id: 'eq-3', name: 'Timbangan Digital', value: 650000, depreciationPct: 4 }
    ],
    pendingBank: [
      {
        id: 'pb-1',
        type: 'masuk',
        amount: 215000,
        date: '2026-12-10',
        title: 'Settlement QRIS Pagi',
        desc: 'Dana masuk ke rekening BCA belum masuk buku kas'
      },
      {
        id: 'pb-2',
        type: 'keluar',
        amount: 15000,
        date: '2026-12-10',
        title: 'Biaya Admin Bulanan Bank',
        desc: 'Potongan otomatis rekening usaha'
      }
    ],
    monthlyHistory: [
      { month: 'Jul', net: 1850000 },
      { month: 'Agu', net: 2650000 },
      { month: 'Sep', net: 2200000 },
      { month: 'Okt', net: 3450000 },
      { month: 'Nov', net: 2980000 }
    ],
    staff: [
      { id: 'stf-1', name: 'Habib', role: 'Pemilik Usaha', access: 'Akses Penuh', salary: 0 },
      { id: 'stf-2', name: 'Rina', role: 'Kasir Harian', access: 'Catat Saja (Anti-Hapus)', salary: 1200000 }
    ],
    auditLogs: [
      { id: 'log-1', actor: 'Pemilik', action: 'Mencatat penjualan tunai Rp 2.450.000', time: 'Hari ini, 16:40' },
      { id: 'log-2', actor: 'Kasir Rina', action: 'Mencatat penjualan QRIS Rp 1.850.000', time: 'Kemarin, 18:15' },
      { id: 'log-3', actor: 'Sistem', action: 'Menghitung penyusutan 3 peralatan usaha otomatis', time: '09 Des, 08:00' }
    ]
  };
};