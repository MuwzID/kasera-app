/* =========================================================
   KASERA v4.1 — CONTROLLER UTAMA & SERA AI HANDLERS
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.init = function () {
  Kasera.loadState();
  Kasera.setAuthMode('masuk');
};

/* ----- AUTENTIKASI (MASUK / DAFTAR) ----- */
Kasera.setAuthMode = function (mode) {
  Kasera.state.authMode = mode;
  const isRegister = mode === 'daftar';

  document.getElementById('tabLoginMasuk')?.classList.toggle('active', !isRegister);
  document.getElementById('tabLoginDaftar')?.classList.toggle('active', isRegister);
  document.getElementById('registerFields')?.classList.toggle('hidden', !isRegister);
  document.getElementById('forgotPassRow')?.classList.toggle('hidden', isRegister);

  const titleEl = document.getElementById('loginFormTitle');
  const btnEl = document.getElementById('loginSubmitBtn');
  if (titleEl) titleEl.textContent = isRegister ? 'Buat Akun Kasera' : 'Masuk ke Kasera';
  if (btnEl) btnEl.textContent = isRegister ? 'Daftar Sekarang' : 'Masuk';
};

Kasera.login = function (event) {
  event.preventDefault();

  if (Kasera.state.authMode === 'daftar') {
    const owner = document.getElementById('regOwner')?.value.trim();
    const biz = document.getElementById('regBiz')?.value.trim();
    const email = document.getElementById('loginEmail')?.value.trim();

    if (owner) Kasera.state.data.profile.ownerName = owner;
    if (biz) Kasera.state.data.profile.businessName = biz;
    if (email) Kasera.state.data.profile.email = email;
    Kasera.saveState();
    Kasera.showToast('Akun usaha berhasil dibuat. Selamat datang di Kasera!');
  } else {
    Kasera.showToast(`Selamat datang kembali, ${Kasera.state.data.profile.ownerName}!`);
  }

  Kasera.enterMainApp();
};

Kasera.loginGoogle = function () {
  Kasera.showToast('Masuk cepat dengan akun Google demo berhasil.');
  Kasera.enterMainApp();
};

Kasera.enterMainApp = function () {
  Kasera.state.isLoggedIn = true;
  document.getElementById('loginScreen')?.classList.add('hidden');
  document.getElementById('mainApp')?.classList.remove('hidden');
  Kasera.switchTab('beranda');
};

Kasera.logout = function () {
  Kasera.state.isLoggedIn = false;
  document.getElementById('mainApp')?.classList.add('hidden');
  document.getElementById('loginScreen')?.classList.remove('hidden');
  Kasera.showToast('Berhasil keluar dari akun.');
};

/* ----- NAVIGASI & RENDER HALAMAN ----- */
Kasera.switchTab = function (tab) {
  Kasera.state.currentTab = tab;

  const navTab = tab === 'laporan' ? 'lainnya' : tab;
  document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === navTab);
  });

  const fabPlus = document.getElementById('fabPlusBtn');
  if (fabPlus) {
    const showPlus = tab === 'penjualan' || tab === 'pembelian' || tab === 'kasbank';
    fabPlus.classList.toggle('hidden', !showPlus);
  }

  Kasera.renderCurrentPage();

  const container = document.getElementById('pageContainer');
  if (container) {
    container.scrollTop = 0;
    container.classList.remove('animate-page');
    void container.offsetWidth;
    container.classList.add('animate-page');
  }
};

Kasera.renderCurrentPage = function () {
  const container = document.getElementById('pageContainer');
  if (!container) return;

  const map = {
    beranda: Kasera.pages.renderBeranda,
    penjualan: Kasera.pages.renderPenjualan,
    pembelian: Kasera.pages.renderPembelian,
    kasbank: Kasera.pages.renderKasBank,
    laporan: Kasera.pages.renderLaporan,
    lainnya: Kasera.pages.renderLainnya
  };

  const renderFn = map[Kasera.state.currentTab] || Kasera.pages.renderBeranda;
  container.innerHTML = renderFn();
};

Kasera.handleContextualFab = function () {
  const tab = Kasera.state.currentTab;
  if (tab === 'penjualan') {
    Kasera.openInvoiceModal('penjualan');
  } else if (tab === 'pembelian') {
    Kasera.openInvoiceModal('pembelian');
  } else {
    Kasera.openTxModal('masuk');
  }
};

/* ----- MODAL HELPERS ----- */
Kasera.openModal = function (id) {
  document.getElementById(id)?.classList.remove('hidden');
};

Kasera.closeModal = function (id) {
  document.getElementById(id)?.classList.add('hidden');
};

/* ----- TRANSAKSI KAS & BANK ----- */
Kasera.openTxModal = function (type) {
  Kasera.setTxType(type || 'masuk');
  Kasera.selectTxWallet('Tunai');
  const amt = document.getElementById('txAmount');
  const note = document.getElementById('txNote');
  if (amt) amt.value = '';
  if (note) note.value = '';
  Kasera.openModal('txModal');
};

Kasera.setTxType = function (type) {
  Kasera.state.selectedTxType = type;
  document.getElementById('btnTypeMasuk')?.classList.toggle('active-masuk', type === 'masuk');
  document.getElementById('btnTypeKeluar')?.classList.toggle('active-keluar', type === 'keluar');
  Kasera.renderCategoryChips();
};

Kasera.selectTxCategory = function (cat) {
  Kasera.state.selectedTxCategory = cat;
  Kasera.renderCategoryChips();
};

Kasera.selectTxWallet = function (wallet) {
  Kasera.state.selectedTxWallet = wallet;
  document.getElementById('walletTunai')?.classList.toggle('selected', wallet === 'Tunai');
  document.getElementById('walletQRIS')?.classList.toggle('selected', wallet === 'QRIS');
};

Kasera.addQuickAmount = function (val) {
  const input = document.getElementById('txAmount');
  if (!input) return;
  input.value = (Number(input.value) || 0) + val;
};

Kasera.submitTransaction = function (event) {
  event.preventDefault();
  const amount = Number(document.getElementById('txAmount')?.value || 0);
  const note = document.getElementById('txNote')?.value.trim() || '';
  if (amount <= 0) return Kasera.showToast('Masukkan nominal lebih dari Rp 0.');

  const tx = {
    id: 'tx-' + Date.now(),
    type: Kasera.state.selectedTxType,
    amount,
    category: Kasera.state.selectedTxCategory || 'Penjualan Tunai',
    wallet: Kasera.state.selectedTxWallet || 'Tunai',
    date: '2026-12-10',
    note: note || Kasera.state.selectedTxCategory
  };

  Kasera.state.data.transactions.unshift(tx);
  Kasera.addAuditLog(`Mencatat ${tx.type === 'masuk' ? 'pemasukan' : 'pengeluaran'} ${Kasera.formatRp(tx.amount)} (${tx.category})`);
  Kasera.saveState();
  Kasera.closeModal('txModal');
  Kasera.renderCurrentPage();
  Kasera.showToast('Transaksi berhasil disimpan ke Kas & Bank.');
};

Kasera.deleteTransaction = function (id) {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Kasir aktif: penghapusan catatan dikunci.');
  }
  const idx = Kasera.state.data.transactions.findIndex((t) => t.id === id);
  if (idx === -1) return;
  const removed = Kasera.state.data.transactions.splice(idx, 1)[0];
  Kasera.addAuditLog(`Menghapus transaksi ${removed.note} (${Kasera.formatRp(removed.amount)})`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast('Catatan transaksi dihapus.');
};

Kasera.setTxFilter = function (filter) {
  Kasera.state.txFilter = filter;
  Kasera.renderCurrentPage();
};

Kasera.setTxSearch = function (val) {
  Kasera.state.txSearch = val;
  Kasera.renderCurrentPage();
  const el = document.getElementById('txSearchInput');
  if (el) {
    el.focus();
    el.setSelectionRange(val.length, val.length);
  }
};

/* ----- FAKTUR PENJUALAN & TAGIHAN PEMBELIAN ----- */
Kasera.openInvoiceModal = function (kind) {
  const isSales = kind === 'penjualan';
  document.getElementById('invKind').value = kind;
  document.getElementById('invoiceModalTitle').textContent = isSales
    ? 'Buat Faktur Penjualan'
    : 'Catat Tagihan Pembelian';
  document.getElementById('invPartnerLabel').textContent = isSales
    ? 'Nama Pelanggan / Usaha'
    : 'Nama Pemasok / Grosir';
  document.getElementById('invPartner').value = '';
  document.getElementById('invAmount').value = '';
  document.getElementById('invNote').value = '';
  document.getElementById('invStatus').value = 'Dikirim';
  Kasera.openModal('invoiceModal');
};

Kasera.submitInvoice = function (event) {
  event.preventDefault();
  const kind = document.getElementById('invKind').value;
  const partner = document.getElementById('invPartner').value.trim();
  const amount = Number(document.getElementById('invAmount').value || 0);
  const status = document.getElementById('invStatus').value;
  const dueDate = document.getElementById('invDue').value || '2026-12-20';
  const note = document.getElementById('invNote').value.trim();

  if (!partner || amount <= 0) return Kasera.showToast('Lengkapi nama dan nominal faktur.');

  const prefix = kind === 'penjualan' ? 'INV' : 'BIL';
  const num = Math.floor(420 + Math.random() * 500);
  const inv = {
    id: 'inv-' + Date.now(),
    kind,
    code: `${prefix}-2026-0${num}`,
    partner,
    amount,
    status,
    dueDate,
    note: note || (kind === 'penjualan' ? 'Penjualan barang dagang' : 'Pembelian stok usaha')
  };

  Kasera.state.data.invoices.unshift(inv);

  if (status === 'Lunas') {
    Kasera.state.data.transactions.unshift({
      id: 'tx-' + Date.now(),
      type: kind === 'penjualan' ? 'masuk' : 'keluar',
      amount,
      category: kind === 'penjualan' ? 'Pelunasan Faktur' : 'Bayar Tagihan',
      wallet: 'QRIS',
      date: '2026-12-10',
      note: `${inv.code} (${partner})`
    });
  }

  Kasera.addAuditLog(`Membuat ${inv.code} untuk ${partner} (${Kasera.formatRp(amount)})`);
  Kasera.saveState();
  Kasera.closeModal('invoiceModal');
  Kasera.renderCurrentPage();
  Kasera.showToast(`${inv.code} berhasil disimpan.`);
};

Kasera.markInvoicePaid = function (id) {
  const inv = Kasera.state.data.invoices.find((i) => i.id === id);
  if (!inv || inv.status === 'Lunas') return;

  inv.status = 'Lunas';
  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: inv.kind === 'penjualan' ? 'masuk' : 'keluar',
    amount: inv.amount,
    category: inv.kind === 'penjualan' ? 'Pelunasan Faktur' : 'Bayar Tagihan',
    wallet: 'QRIS',
    date: '2026-12-10',
    note: `Lunas ${inv.code} (${inv.partner})`
  });

  Kasera.addAuditLog(`Melunasi ${inv.code} (${inv.partner}) sebesar ${Kasera.formatRp(inv.amount)}`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast(`${inv.code} ditandai Lunas dan otomatis masuk Kas.`);
};

Kasera.remindInvoiceWa = function (id) {
  const inv = Kasera.state.data.invoices.find((i) => i.id === id);
  if (!inv) return;
  if (!Kasera.state.data.isPro) {
    return Kasera.openProModal('Kirim Pengingat Tagihan via WhatsApp');
  }
  const text = encodeURIComponent(
    `Halo ${inv.partner}, izin mengingatkan tagihan ${inv.code} sebesar ${Kasera.formatRp(inv.amount)} jatuh tempo ${Kasera.formatDateShort(inv.dueDate)}. Terima kasih — ${Kasera.state.data.profile.businessName}.`
  );
  window.open(`https://wa.me/?text=${text}`, '_blank');
  Kasera.showToast(`Pesan pengingat WA untuk ${inv.partner} disiapkan.`);
};

Kasera.setInvoiceFilter = function (kind, status) {
  if (kind === 'penjualan') Kasera.state.salesFilter = status;
  else Kasera.state.purchaseFilter = status;
  Kasera.renderCurrentPage();
};

Kasera.setInvoiceSearch = function (kind, val) {
  if (kind === 'penjualan') Kasera.state.salesSearch = val;
  else Kasera.state.purchaseSearch = val;
  Kasera.renderCurrentPage();
  const el = document.getElementById(kind === 'penjualan' ? 'salesSearchInput' : 'purchaseSearchInput');
  if (el) {
    el.focus();
    el.setSelectionRange(val.length, val.length);
  }
};

/* ----- STOK, PERALATAN & MUTASI BANK ----- */
Kasera.openStokModal = function (tab) {
  Kasera.state.stokTab = tab || 'dagang';
  Kasera.renderStokModalBody();
  Kasera.openModal('stokModal');
};

Kasera.adjustStock = function (id, delta) {
  const item = Kasera.state.data.inventory.find((s) => s.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.renderCurrentPage();
};

Kasera.updateDepreciation = function (id, pct) {
  const eq = Kasera.state.data.equipment.find((e) => e.id === id);
  if (!eq) return;
  eq.depreciationPct = pct;
  Kasera.addAuditLog(`Mengubah penyusutan ${eq.name} menjadi ${pct}%/bulan`);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.renderCurrentPage();
  Kasera.showToast(`Penyusutan ${eq.name} diatur ke ${pct}%/bln.`);
};

Kasera.openNotifModal = function () {
  Kasera.renderNotifModalBody();
  Kasera.openModal('notifModal');
};

Kasera.openReviewBankModal = function () {
  Kasera.renderReviewBankBody();
  Kasera.openModal('reviewBankModal');
};

Kasera.recordPendingBank = function (id) {
  const idx = Kasera.state.data.pendingBank.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const item = Kasera.state.data.pendingBank.splice(idx, 1)[0];

  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: item.type,
    amount: item.amount,
    category: item.type === 'masuk' ? 'Penjualan QRIS' : 'Operasional Toko',
    wallet: 'QRIS',
    date: item.date,
    note: item.title
  });

  Kasera.addAuditLog(`Meninjau & mencatat mutasi bank: ${item.title}`);
  Kasera.saveState();
  Kasera.renderReviewBankBody();
  Kasera.renderCurrentPage();
  Kasera.showToast('Mutasi rekening berhasil dicatat ke Kas & Bank.');
};

/* ----- SCAN NOTA AI, EDUKASI & SERA AI ----- */
Kasera.triggerScanNota = function () {
  if (!Kasera.state.data.isPro) {
    return Kasera.openProModal('Scan Nota AI Otomatis');
  }
  Kasera.openTxModal('keluar');
  document.getElementById('txAmount').value = 325000;
  document.getElementById('txNote').value = 'Hasil Scan Nota: Belanja grosir sembako';
  Kasera.selectTxCategory('Belanja Stok');
  Kasera.showToast('Nota berhasil dipindai Sera AI. Silakan cek nominal lalu Simpan.');
};

Kasera.openEduModal = function (id) {
  const art = Kasera.EDU_ARTICLES.find((a) => a.id === id);
  if (!art) return;
  const titleEl = document.getElementById('eduModalTitle');
  if (titleEl) {
    titleEl.innerHTML = `<span class="inline-title-ico">${Kasera.icon(art.icon, 20)} ${Kasera.escapeHtml(art.tag)}</span>`;
  }
  document.getElementById('eduModalBody').innerHTML = `
    <h3 style="font-size:16px; font-weight:800; color:var(--navy-900); margin-bottom:8px;">${art.title}</h3>
    <p style="font-size:13px; color:var(--slate-500); line-height:1.55; margin-bottom:12px;">${art.summary}</p>
    <div class="card" style="font-size:12.5px; line-height:1.7; margin-bottom:14px;">
      ${art.points.map((pt, i) => `<div><strong>${i + 1}.</strong> ${pt}</div>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" onclick="Kasera.closeModal('eduModal')">Paham, Terima Kasih!</button>
  `;
  Kasera.openModal('eduModal');
};

Kasera.openAiModal = function () {
  Kasera.renderAiChatBox();
  Kasera.openModal('aiModal');
};

Kasera.submitAiForm = function (event) {
  event.preventDefault();
  const input = document.getElementById('aiInput');
  const q = input?.value.trim();
  if (!q) return;
  input.value = '';
  Kasera.askAi(q);
};

Kasera.askAi = function (question) {
  const sum = Kasera.getSummary();
  const low = question.toLowerCase();
  let reply = `Ringkasan dari <strong>Sera AI</strong>: Total Kas &amp; Bank saat ini <strong>${Kasera.formatRp(sum.totalKasBank)}</strong> dengan Laba Bersih <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%).`;

  if (low.includes('laba') || low.includes('untung')) {
    reply = `Laba bersih bulan ini sebesar <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%), sudah dipotong biaya usaha &amp; penyusutan alat ${Kasera.formatRp(sum.totalPenyusutan)} dan dipisah dari uang pribadi ${Kasera.formatRp(sum.totalAmbilPribadi)}.`;
  } else if (low.includes('susut') || low.includes('alat')) {
    reply = `Total penyusutan peralatan usahamu bulan ini adalah <strong>${Kasera.formatRp(sum.totalPenyusutan)}</strong> dari ${Kasera.state.data.equipment.length} aset. Kamu bisa ubah persennya di menu Stok &amp; Peralatan.`;
  } else if (low.includes('stok')) {
    reply = sum.lowStockItems.length
      ? `Ada ${sum.lowStockItems.length} barang menipis: <strong>${sum.lowStockItems.map((s) => `${s.name} (${s.qty} ${s.unit})`).join(', ')}</strong>. Sebaiknya segera restok.`
      : 'Semua stok barang dagang dalam kondisi aman hari ini.';
  } else if (low.includes('kur') || low.includes('pinjam')) {
    reply = `Skor kesiapan KUR usahamu saat ini <strong>${sum.kurScore}/100</strong> dengan simulasi plafon aman sekitar <strong>${Kasera.formatRp(sum.plafonAman)}</strong>. Rutin catat kas dan tagih ${sum.overdueSales.length} faktur jatuh tempo agar skor makin tinggi.`;
  }

  Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
  Kasera.state.aiMessages.push({ sender: 'user', text: Kasera.escapeHtml(question) });
  Kasera.state.aiMessages.push({
    sender: 'bot',
    isTyping: true,
    text: '<span class="ai-typing-dots"><span></span><span></span><span></span></span>'
  });
  Kasera.renderAiChatBox();

  clearTimeout(Kasera._aiReplyTimer);
  Kasera._aiReplyTimer = setTimeout(() => {
    Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
    Kasera.state.aiMessages.push({ sender: 'bot', text: reply });
    Kasera.renderAiChatBox();
  }, 450);
};

/* ----- LAPORAN, PRO DEMO & PENGATURAN ----- */
Kasera.setReportTab = function (tab) {
  Kasera.state.reportTab = tab;
  Kasera.renderCurrentPage();
};

Kasera.openProModal = function (featureName) {
  const desc = document.getElementById('proFeatureDesc');
  if (desc) {
    desc.textContent = `Fitur "${featureName}" termasuk paket Kasera Pro. Aktifkan Mode Demo gratis untuk langsung mencobanya sekarang.`;
  }
  Kasera.openModal('proModal');
};

Kasera.activateProDemo = function () {
  Kasera.state.data.isPro = true;
  Kasera.addAuditLog('Mengaktifkan Mode Demo Kasera Pro');
  Kasera.saveState();
  Kasera.closeModal('proModal');
  Kasera.renderCurrentPage();
  Kasera.showToast('Kasera Pro Demo aktif! Semua fitur terbuka.');
};

Kasera.toggleProMode = function (checked) {
  Kasera.state.data.isPro = checked;
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast(checked ? 'Mode Pro Demo diaktifkan.' : 'Kembali ke Paket Gratis.');
};

Kasera.toggleKasirMode = function (checked) {
  Kasera.state.data.isKasirMode = checked;
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast(checked ? 'Mode Kasir Anti-Curang aktif.' : 'Kembali ke Mode Pemilik.');
};

Kasera.openStaffModal = () => Kasera.openModal('staffModal');
Kasera.openGuideModal = () => Kasera.openModal('guideModal');
Kasera.openPrivacyModal = () => Kasera.openModal('privacyModal');

Kasera.submitStaff = function (event) {
  event.preventDefault();
  const name = document.getElementById('stfName').value.trim();
  const role = document.getElementById('stfRole').value.trim();
  const salary = Number(document.getElementById('stfSalary').value || 0);
  if (!name) return;

  Kasera.state.data.staff.push({
    id: 'stf-' + Date.now(),
    name,
    role: role || 'Kasir Harian',
    access: 'Catat Saja (Anti-Hapus)',
    salary
  });
  Kasera.addAuditLog(`Menambahkan pengguna ${name} (${role})`);
  Kasera.saveState();
  Kasera.closeModal('staffModal');
  Kasera.renderCurrentPage();
  Kasera.showToast(`${name} berhasil ditambahkan.`);
};

Kasera.payStaffSalary = function (id) {
  const stf = Kasera.state.data.staff.find((s) => s.id === id);
  if (!stf || stf.salary <= 0) return;

  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: 'keluar',
    amount: stf.salary,
    category: 'Gaji Karyawan',
    wallet: 'Tunai',
    date: '2026-12-10',
    note: `Gaji bulanan ${stf.name}`
  });
  Kasera.addAuditLog(`Mencatat pembayaran gaji ${stf.name} (${Kasera.formatRp(stf.salary)})`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast(`Gaji ${stf.name} berhasil dicatat ke Kas.`);
};

Kasera.handleExportPDF = function () {
  if (!Kasera.state.data.isPro) return Kasera.openProModal('Ekspor Laporan PDF Siap KUR');
  window.print();
};

Kasera.handleExportCSV = function () {
  if (!Kasera.state.data.isPro) return Kasera.openProModal('Ekspor Laporan Excel (CSV)');

  const rows = [['Tanggal', 'Jenis', 'Kategori', 'Dompet', 'Nominal', 'Catatan']];
  Kasera.state.data.transactions.forEach((t) => {
    rows.push([t.date, t.type, t.category, t.wallet, t.amount, t.note || '']);
  });

  const csv = '\uFEFF' + rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Laporan_Kasera_Des2026.csv';
  a.click();
  URL.revokeObjectURL(url);
  Kasera.showToast('File Excel (CSV) berhasil diunduh.');
};

Kasera.handleResetDemo = function () {
  Kasera.resetState();
  Kasera.renderCurrentPage();
  Kasera.showToast('Data demo berhasil dikembalikan ke awal.');
};

Kasera.showToast = function (msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(Kasera._toastTimer);
  Kasera._toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
};

document.addEventListener('DOMContentLoaded', Kasera.init);