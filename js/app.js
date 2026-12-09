/* =========================================================
   KASERA - ENTRY POINT, ROUTER & SEMUA INTERAKSI (v3)
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.txFormState = {
  type: 'masuk',
  category: 'Penjualan Harian',
  wallet: 'Tunai'
};

Kasera.TAB_TITLES = {
  beranda: 'Beranda',
  transaksi: 'Transaksi',
  kasbon: 'Buku Kasbon',
  laporan: 'Laporan',
  pengaturan: 'Pengaturan'
};

/* Render Seluruh Layar Aktif */
Kasera.render = function () {
  const loginView = document.getElementById('loginScreen');
  const mainApp = document.getElementById('mainApp');

  if (!Kasera.state.isLoggedIn) {
    loginView.classList.remove('hidden');
    mainApp.classList.add('hidden');
    return;
  }

  loginView.classList.add('hidden');
  mainApp.classList.remove('hidden');

  const tab = Kasera.state.currentTab;
  document.getElementById('headerTitle').textContent = Kasera.TAB_TITLES[tab] || 'Kasera';

  const sum = Kasera.getSummary();
  const notifBadge = document.getElementById('notifBadge');
  if (notifBadge) {
    if (sum.notifCount > 0) {
      notifBadge.textContent = sum.notifCount > 9 ? '9+' : sum.notifCount;
      notifBadge.classList.remove('hidden');
    } else {
      notifBadge.classList.add('hidden');
    }
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const container = document.getElementById('pageContainer');
  if (tab === 'beranda') container.innerHTML = Kasera.pages.renderBeranda();
  else if (tab === 'transaksi') container.innerHTML = Kasera.pages.renderTransaksi();
  else if (tab === 'kasbon') container.innerHTML = Kasera.pages.renderKasbon();
  else if (tab === 'laporan') container.innerHTML = Kasera.pages.renderLaporan();
  else if (tab === 'pengaturan') container.innerHTML = Kasera.pages.renderPengaturan();
};

/* Navigasi & Login */
Kasera.login = function (e) {
  if (e) e.preventDefault();
  Kasera.state.isLoggedIn = true;
  Kasera.state.currentTab = 'beranda';
  Kasera.render();
  Kasera.showToast('Selamat datang di Kasera! 👋');
};

Kasera.logout = function () {
  Kasera.state.isLoggedIn = false;
  Kasera.render();
  Kasera.showToast('Berhasil keluar dari akun.');
};

/* Scroll balik ke atas di dalam #pageContainer */
Kasera.switchTab = function (tabName) {
  Kasera.state.currentTab = tabName;
  Kasera.render();
  const container = document.getElementById('pageContainer');
  if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
};

Kasera.openQuickSearch = function () {
  Kasera.state.currentTab = 'transaksi';
  Kasera.render();
  setTimeout(() => {
    const inp = document.getElementById('txSearchInput');
    if (inp) inp.focus();
  }, 120);
};

/* Filter & Pencarian */
Kasera.setTxFilter = function (filter) {
  Kasera.state.txFilter = filter;
  Kasera.render();
};

Kasera.setTxSearch = function (val) {
  Kasera.state.txSearch = val;
  Kasera.render();
  const input = document.getElementById('txSearchInput');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
};

Kasera.setKasbonTab = function (tab) {
  Kasera.state.kasbonTab = tab;
  Kasera.render();
};

Kasera.setReportTab = function (tab) {
  Kasera.state.reportTab = tab;
  Kasera.render();
};

/* =========================================================
   MODAL CATAT CEPAT (+) & FOTO NOTA AI
   ========================================================= */
Kasera.openTxModal = function (type = 'masuk') {
  Kasera.txFormState.type = type;
  Kasera.txFormState.category = Kasera.CATEGORIES[type][0].id;
  Kasera.txFormState.wallet = 'Tunai';

  document.getElementById('txAmount').value = '';
  document.getElementById('txNote').value = '';
  Kasera.updateTxFormUI();
  document.getElementById('txModal').classList.remove('hidden');
};

Kasera.setTxType = function (type) {
  Kasera.txFormState.type = type;
  Kasera.txFormState.category = Kasera.CATEGORIES[type][0].id;
  Kasera.updateTxFormUI();
};

Kasera.selectTxCategory = function (catId) {
  Kasera.txFormState.category = catId;
  Kasera.updateTxFormUI();
};

Kasera.selectTxWallet = function (wallet) {
  Kasera.txFormState.wallet = wallet;
  Kasera.updateTxFormUI();
};

Kasera.addQuickAmount = function (val) {
  const input = document.getElementById('txAmount');
  const curr = parseInt(input.value || '0', 10);
  input.value = curr + val;
};

Kasera.updateTxFormUI = function () {
  const { type, category, wallet } = Kasera.txFormState;

  const btnIn = document.getElementById('btnTypeMasuk');
  const btnOut = document.getElementById('btnTypeKeluar');
  btnIn.className = 'type-btn ' + (type === 'masuk' ? 'active-masuk' : '');
  btnOut.className = 'type-btn ' + (type === 'keluar' ? 'active-keluar' : '');

  const catWrap = document.getElementById('txCategoryChips');
  catWrap.innerHTML = Kasera.CATEGORIES[type]
    .map(c => `
      <button type="button" class="chip ${c.id === category ? 'selected' : ''}" onclick="Kasera.selectTxCategory('${c.id}')">
        ${c.icon} ${c.id}
      </button>
    `)
    .join('');

  const priveHint = document.getElementById('priveHint');
  priveHint.classList.toggle('hidden', category !== 'Ambil Uang Pribadi');

  document.getElementById('walletTunai').classList.toggle('selected', wallet === 'Tunai');
  document.getElementById('walletQRIS').classList.toggle('selected', wallet === 'QRIS');
};

Kasera.submitTransaction = function (e) {
  e.preventDefault();
  const amount = parseInt(document.getElementById('txAmount').value, 10);
  const note = document.getElementById('txNote').value.trim();

  if (!amount || amount <= 0) {
    Kasera.showToast('Masukkan nominal uang terlebih dahulu.');
    return;
  }

  const { type, category, wallet } = Kasera.txFormState;
  const newTx = {
    id: 'tx-' + Date.now(),
    type,
    category,
    note: note || category,
    amount,
    wallet,
    date: '2026-12-09',
    createdBy: Kasera.state.data.isKasirMode ? 'Kasir (Rina)' : 'Pemilik'
  };

  Kasera.state.data.transactions.unshift(newTx);
  Kasera.addAuditLog(`Mencatat ${type === 'masuk' ? 'Pemasukan' : 'Pengeluaran'} ${Kasera.formatRp(amount)} (${category})`);
  Kasera.saveState();
  Kasera.closeModal('txModal');
  Kasera.render();
  Kasera.showToast('Catatan berhasil disimpan ke buku kas! ✓');
};

Kasera.deleteTransaction = function (id) {
  if (Kasera.state.data.isKasirMode) {
    Kasera.addAuditLog('Percobaan hapus catatan ditolak (Mode Kasir)');
    Kasera.saveState();
    Kasera.showToast('🔒 Mode Kasir: Hanya pemilik yang boleh menghapus catatan!');
    return;
  }

  const target = Kasera.state.data.transactions.find(t => t.id === id);
  Kasera.state.data.transactions = Kasera.state.data.transactions.filter(t => t.id !== id);
  if (target) {
    Kasera.addAuditLog(`Menghapus catatan ${target.note} (${Kasera.formatRp(target.amount)})`);
  }
  Kasera.saveState();
  Kasera.render();
  Kasera.showToast('Catatan berhasil dihapus.');
};

Kasera.triggerScanNota = function () {
  Kasera.requirePro('Foto Nota Otomatis (AI)', () => {
    Kasera.openTxModal('keluar');
    Kasera.showToast('📸 Memindai struk belanja grosir dengan AI...');
    setTimeout(() => {
      Kasera.selectTxCategory('Belanja Barang Dagang');
      Kasera.selectTxWallet('Tunai');
      document.getElementById('txAmount').value = 385000;
      document.getElementById('txNote').value = 'Nota Grosir: Minyak Goreng 1 Dus + Gula 5kg (Scan AI)';
      Kasera.showToast('✨ Nota terbaca otomatis! Tinggal cek & simpan.');
    }, 750);
  });
};

/* =========================================================
   STOK BARANG DAGANG & PERALATAN (PENYUSUTAN)
   ========================================================= */
Kasera.openStokModal = function (tab = 'dagang') {
  Kasera.state.stokTab = tab;
  Kasera.renderStokModalBody();
  document.getElementById('stokModal').classList.remove('hidden');
};

Kasera.renderStokModalBody = function () {
  const tab = Kasera.state.stokTab;
  const { inventory, equipment } = Kasera.state.data;
  const sum = Kasera.getSummary();
  const body = document.getElementById('stokModalBody');

  if (tab === 'dagang') {
    body.innerHTML = `
      <div class="pill-row" style="margin-bottom:12px;">
        <button class="pill active" onclick="Kasera.openStokModal('dagang')">📦 Barang Dagang</button>
        <button class="pill" onclick="Kasera.openStokModal('peralatan')">🔧 Peralatan & Penyusutan</button>
      </div>
      <div class="info-banner">
        <strong>Barang Dagang:</strong> Khusus barang untuk dijual / bahan baku harian. Klik +/- untuk ubah stok dengan cepat.
      </div>
      <div class="list-stack" style="margin-bottom: 12px;">
        ${inventory.map(item => {
          const isLow = item.qty <= item.minQty;
          return `
            <div class="tx-item">
              <div class="tx-info">
                <div class="tx-title">${item.name}</div>
                <div class="tx-sub">Modal ${Kasera.formatRp(item.cost)}/${item.unit} • ${isLow ? '<strong style="color:var(--red-600);">Menipis!</strong>' : 'Aman'}</div>
              </div>
              <div style="display:flex; align-items:center; gap:7px;">
                <button class="btn btn-outline btn-sm" style="padding:5px 10px;" onclick="Kasera.adjustStock('${item.id}', -1)">-</button>
                <strong style="min-width:34px; text-align:center; font-size:13.5px;">${item.qty}</strong>
                <button class="btn btn-primary btn-sm" style="padding:5px 10px;" onclick="Kasera.adjustStock('${item.id}', 1)">+</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <form onsubmit="Kasera.addInventoryItem(event)" class="card" style="padding:13px;">
        <div style="font-size:13px; font-weight:800; margin-bottom:8px;">+ Tambah Barang Dagang Baru</div>
        <div class="grid-2">
          <input id="newStokName" class="input-field" placeholder="Nama barang" required />
          <input id="newStokQty" type="number" class="input-field" placeholder="Jumlah awal" required />
        </div>
        <div class="grid-2" style="margin-top:8px;">
          <input id="newStokUnit" class="input-field" placeholder="Satuan (kg/dus)" value="pcs" required />
          <input id="newStokCost" type="number" class="input-field" placeholder="Harga modal (Rp)" required />
        </div>
        <button type="submit" class="btn btn-primary btn-sm btn-block" style="margin-top:9px;">Simpan Barang</button>
      </form>
    `;
  } else {
    body.innerHTML = `
      <div class="pill-row" style="margin-bottom:12px;">
        <button class="pill" onclick="Kasera.openStokModal('dagang')">📦 Barang Dagang</button>
        <button class="pill active" onclick="Kasera.openStokModal('peralatan')">🔧 Peralatan & Penyusutan</button>
      </div>
      <div class="info-banner">
        <strong>Penyusutan Peralatan:</strong> Nilai alat berkurang tiap bulan. Total penyusutan <strong>${Kasera.formatRp(sum.totalPenyusutan)}/bln</strong> otomatis masuk Laporan Laba Rugi sebagai dana cadangan ganti alat.
      </div>
      <div class="list-stack" style="margin-bottom: 12px;">
        ${equipment.map(eq => {
          const monthly = Math.round((eq.price * eq.ratePct) / 100);
          return `
            <div class="tx-item" style="flex-direction:column; align-items:stretch; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div class="tx-title">${eq.name}</div>
                  <div class="tx-sub">Harga beli: ${Kasera.formatRp(eq.price)}</div>
                </div>
                <strong style="color:var(--blue-600); font-size:13px;">-${Kasera.formatRp(monthly)}/bln</strong>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11.5px;">
                <span>Persentase susut bulanan:</span>
                <div style="display:flex; align-items:center; gap:6px;">
                  <button class="btn btn-outline btn-sm" style="padding:3px 9px;" onclick="Kasera.adjustEqRate('${eq.id}', -1)">-</button>
                  <strong>${eq.ratePct}%</strong>
                  <button class="btn btn-primary btn-sm" style="padding:3px 9px;" onclick="Kasera.adjustEqRate('${eq.id}', 1)">+</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <form onsubmit="Kasera.addEquipmentItem(event)" class="card" style="padding:13px;">
        <div style="font-size:13px; font-weight:800; margin-bottom:8px;">+ Tambah Peralatan Usaha</div>
        <input id="newEqName" class="input-field" placeholder="Contoh: Blender / Hair Dryer / Rak" required style="margin-bottom:8px;" />
        <div class="grid-2">
          <input id="newEqPrice" type="number" class="input-field" placeholder="Harga beli (Rp)" required />
          <input id="newEqRate" type="number" min="1" max="20" class="input-field" placeholder="Susut %/bln" value="3" required />
        </div>
        <button type="submit" class="btn btn-primary btn-sm btn-block" style="margin-top:9px;">Simpan Peralatan</button>
      </form>
    `;
  }
};

Kasera.adjustStock = function (id, delta) {
  const item = Kasera.state.data.inventory.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.render();
};

Kasera.addInventoryItem = function (e) {
  e.preventDefault();
  const name = document.getElementById('newStokName').value.trim();
  const qty = parseInt(document.getElementById('newStokQty').value, 10) || 0;
  const unit = document.getElementById('newStokUnit').value.trim() || 'pcs';
  const cost = parseInt(document.getElementById('newStokCost').value, 10) || 0;
  if (!name) return;
  Kasera.state.data.inventory.unshift({
    id: 'stk-' + Date.now(),
    name,
    qty,
    minQty: Math.max(3, Math.round(qty * 0.3)),
    unit,
    cost
  });
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.render();
  Kasera.showToast(`Stok ${name} ditambahkan! ✓`);
};

Kasera.adjustEqRate = function (id, delta) {
  const eq = Kasera.state.data.equipment.find(i => i.id === id);
  if (!eq) return;
  eq.ratePct = Math.min(25, Math.max(1, eq.ratePct + delta));
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.render();
};

Kasera.addEquipmentItem = function (e) {
  e.preventDefault();
  const name = document.getElementById('newEqName').value.trim();
  const price = parseInt(document.getElementById('newEqPrice').value, 10) || 0;
  const ratePct = parseInt(document.getElementById('newEqRate').value, 10) || 3;
  if (!name || price <= 0) return;
  Kasera.state.data.equipment.unshift({ id: 'eq-' + Date.now(), name, price, ratePct });
  Kasera.addAuditLog(`Menambah peralatan ${name} (${Kasera.formatRp(price)}, susut ${ratePct}%/bln)`);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.render();
  Kasera.showToast('Peralatan tersimpan & penyusutan otomatis terhitung! ✓');
};

/* =========================================================
   NOTIFIKASI PENGINGAT & MUTASI PERLU DITINJAU
   ========================================================= */
Kasera.openNotifModal = function () {
  const sum = Kasera.getSummary();
  const body = document.getElementById('notifModalBody');
  const items = [];

  sum.urgentKasbon.forEach(k => {
    const st = Kasera.getDueStatus(k.dueDate);
    items.push(`
      <div class="tx-item">
        <div class="tx-info">
          <div class="tx-title">⏰ ${k.name} (${Kasera.formatRp(k.amount)})</div>
          <div class="tx-sub">${k.kind === 'piutang' ? 'Piutang pelanggan' : 'Utang grosir'} • ${st.text}</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="Kasera.closeModal('notifModal'); Kasera.switchTab('kasbon');">Cek</button>
      </div>
    `);
  });

  sum.pendingBank.forEach(b => {
    items.push(`
      <div class="tx-item">
        <div class="tx-info">
          <div class="tx-title">🔎 ${b.note}</div>
          <div class="tx-sub">${Kasera.formatRp(b.amount)} • Perlu ditinjau</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="Kasera.approvePendingBank('${b.id}')">Catat</button>
      </div>
    `);
  });

  sum.lowStockItems.forEach(s => {
    items.push(`
      <div class="tx-item">
        <div class="tx-info">
          <div class="tx-title">📦 Stok Menipis: ${s.name}</div>
          <div class="tx-sub">Tersisa ${s.qty} ${s.unit} (batas aman ${s.minQty})</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="Kasera.closeModal('notifModal'); Kasera.openStokModal('dagang');">Isi</button>
      </div>
    `);
  });

  body.innerHTML = items.length > 0
    ? `<div class="list-stack">${items.join('')}</div>`
    : `<div class="card" style="text-align:center; color:var(--slate-500); padding:24px;">Tidak ada pengingat yang tertunda. Semua beres! 🎉</div>`;

  document.getElementById('notifModal').classList.remove('hidden');
};

Kasera.openReviewBankModal = function () {
  const list = Kasera.state.data.pendingBankItems || [];
  const body = document.getElementById('reviewBankBody');
  body.innerHTML = list.length === 0
    ? `<div class="card" style="text-align:center; padding:22px; color:var(--slate-500);">Semua mutasi rekening & QRIS sudah dicatat rapi! ✓</div>`
    : `
      <div class="info-banner">
        💡 Ini adalah transfer masuk atau potongan admin bank yang belum tercatat di buku kas. Klik <strong>Catat</strong> agar saldo selalu cocok.
      </div>
      <div class="list-stack">
        ${list.map(b => `
          <div class="tx-item">
            <div class="tx-info">
              <div class="tx-title">${b.note}</div>
              <div class="tx-sub">${b.type === 'masuk' ? 'Uang Masuk' : 'Biaya Bank'} • ${Kasera.formatRp(b.amount)}</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="Kasera.approvePendingBank('${b.id}')">Catat</button>
          </div>
        `).join('')}
      </div>
    `;
  document.getElementById('reviewBankModal').classList.remove('hidden');
};

Kasera.approvePendingBank = function (id) {
  const idx = Kasera.state.data.pendingBankItems.findIndex(b => b.id === id);
  if (idx === -1) return;
  const item = Kasera.state.data.pendingBankItems.splice(idx, 1)[0];
  Kasera.state.data.transactions.unshift({
    id: 'tx-bnk-' + Date.now(),
    type: item.type,
    category: item.type === 'masuk' ? 'Penjualan Harian' : 'Sewa & Operasional',
    note: item.note.replace(' (Belum Dicatat)', ''),
    amount: item.amount,
    wallet: 'QRIS',
    date: item.date,
    createdBy: 'Pemilik (Tinjau Mutasi)'
  });
  Kasera.addAuditLog(`Menyetujui mutasi rekening: ${item.note} (${Kasera.formatRp(item.amount)})`);
  Kasera.saveState();
  Kasera.render();
  if (!document.getElementById('reviewBankModal').classList.contains('hidden')) Kasera.openReviewBankModal();
  if (!document.getElementById('notifModal').classList.contains('hidden')) Kasera.openNotifModal();
  Kasera.showToast('Mutasi berhasil dicatat ke buku kas! ✓');
};

/* =========================================================
   EDUKASI KEUANGAN, PANDUAN, PRIVASI & STAFF
   ========================================================= */
Kasera.openEduModal = function (id) {
  const art = Kasera.EDU_ARTICLES.find(a => a.id === id);
  if (!art) return;
  document.getElementById('eduModalTitle').textContent = `${art.icon} ${art.tag}`;
  document.getElementById('eduModalBody').innerHTML = `
    <h3 style="font-size:17px; font-weight:800; line-height:1.35; margin-bottom:6px;">${art.title}</h3>
    <div style="font-size:11.5px; color:var(--slate-500); margin-bottom:12px;">Estimasi baca: ${art.readTime} • Program Edukasi Kasera</div>
    <div class="card" style="font-size:13px; line-height:1.65; color:var(--navy-900); margin-bottom:14px;">
      ${art.body.map(p => `<p style="margin-bottom:10px;">${p}</p>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" onclick="Kasera.closeModal('eduModal')">Paham, Lanjut Kelola Usaha</button>
  `;
  document.getElementById('eduModal').classList.remove('hidden');
};

Kasera.openGuideModal = function () {
  document.getElementById('guideModal').classList.remove('hidden');
};

Kasera.openPrivacyModal = function () {
  document.getElementById('privacyModal').classList.remove('hidden');
};

Kasera.openStaffModal = function () {
  document.getElementById('stfName').value = '';
  document.getElementById('stfRole').value = 'Kasir Harian';
  document.getElementById('stfSalary').value = '';
  document.getElementById('staffModal').classList.remove('hidden');
};

Kasera.submitStaff = function (e) {
  e.preventDefault();
  const name = document.getElementById('stfName').value.trim();
  const role = document.getElementById('stfRole').value.trim() || 'Kasir';
  const salary = parseInt(document.getElementById('stfSalary').value, 10) || 0;
  if (!name) return;
  Kasera.state.data.staff.push({
    id: 'stf-' + Date.now(),
    name,
    role,
    salary,
    access: 'Mode Kasir Terbatas'
  });
  Kasera.addAuditLog(`Menambah pengguna baru: ${name} (${role})`);
  Kasera.saveState();
  Kasera.closeModal('staffModal');
  Kasera.render();
  Kasera.showToast(`Akun ${name} berhasil ditambahkan! ✓`);
};

Kasera.payStaffSalary = function (id) {
  const s = Kasera.state.data.staff.find(x => x.id === id);
  if (!s || s.salary <= 0) return;
  Kasera.state.data.transactions.unshift({
    id: 'tx-gaji-' + Date.now(),
    type: 'keluar',
    category: 'Gaji Karyawan',
    note: `Gaji ${s.role} (${s.name})`,
    amount: s.salary,
    wallet: 'Tunai',
    date: '2026-12-09',
    createdBy: 'Pemilik'
  });
  Kasera.addAuditLog(`Mencatat pembayaran gaji ${s.name} (${Kasera.formatRp(s.salary)})`);
  Kasera.saveState();
  Kasera.render();
  Kasera.showToast(`Gaji ${s.name} berhasil dicatat ke pengeluaran! ✓`);
};

/* =========================================================
   TEMAN AI (ASISTEN KEUANGAN UMKM INTERAKTIF)
   ========================================================= */
Kasera.openAiModal = function () {
  Kasera.renderAiMessages();
  document.getElementById('aiModal').classList.remove('hidden');
};

Kasera.renderAiMessages = function () {
  const box = document.getElementById('aiChatBox');
  if (!box) return;
  box.innerHTML = Kasera.state.aiMessages
    .map(m => `<div class="ai-bubble ${m.sender}">${m.text}</div>`)
    .join('');
  box.scrollTop = box.scrollHeight;
};

Kasera.askAi = function (promptText) {
  const q = (promptText || '').trim();
  if (!q) return;
  Kasera.state.aiMessages.push({ sender: 'user', text: q });

  const sum = Kasera.getSummary();
  const lower = q.toLowerCase();
  let reply = '';

  if (lower.includes('laba') || lower.includes('untung') || lower.includes('rugi')) {
    reply = `Bulan ini total pemasukanmu <strong>${Kasera.formatRp(sum.totalMasuk)}</strong>, biaya usaha ${Kasera.formatRp(sum.totalKeluarUsaha)}, dan penyusutan peralatan ${Kasera.formatRp(sum.totalPenyusutan)}. Jadi <strong>laba bersihnya ${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%).`;
  } else if (lower.includes('susut') || lower.includes('alat') || lower.includes('peralatan')) {
    reply = `Total nilai peralatanmu ${Kasera.formatRp(sum.totalAsetPeralatan)} dengan penyusutan <strong>${Kasera.formatRp(sum.totalPenyusutan)}/bulan</strong>. Sisihkan nominal ini tiap bulan biar kalau kulkas/alat rusak, kamu sudah siap dana pengganti.`;
  } else if (lower.includes('stok') || lower.includes('habis') || lower.includes('dagang')) {
    if (sum.lowStockItems.length > 0) {
      const names = sum.lowStockItems.map(i => `${i.name} (sisa ${i.qty} ${i.unit})`).join(', ');
      reply = `Ada <strong>${sum.lowStockItems.length} barang dagang menipis</strong>: ${names}. Sebaiknya segera kulakan sebelum jam ramai!`;
    } else {
      reply = 'Semua stok barang dagangmu saat ini masih di atas batas aman. Mantap!';
    }
  } else if (lower.includes('kur') || lower.includes('pinjam') || lower.includes('bank')) {
    reply = `Skor kesiapan KUR usahamu saat ini <strong>${sum.kurScore}/100</strong> dengan estimasi plafon aman sekitar <strong>${Kasera.formatRp(sum.plafonAman)}</strong>. Tips cepat: tagih kasbon terlambat (${Kasera.formatRp(sum.totalPiutang)}) supaya kas tunai makin sehat.`;
  } else {
    reply = `Ringkasan cepat usahamu: saldo Tunai ${Kasera.formatRp(sum.saldoTunai)}, Rekening/QRIS ${Kasera.formatRp(sum.saldoQRIS)}, laba bersih ${Kasera.formatRp(sum.untungBersih)}, dan skor KUR ${sum.kurScore}/100. Mau aku bantu cek stok menipis atau penyusutan alat?`;
  }

  Kasera.state.aiMessages.push({ sender: 'bot', text: reply });
  Kasera.renderAiMessages();
};

Kasera.submitAiForm = function (e) {
  e.preventDefault();
  const inp = document.getElementById('aiInput');
  if (!inp || !inp.value.trim()) return;
  const text = inp.value.trim();
  inp.value = '';
  Kasera.askAi(text);
};

/* =========================================================
   KASBON, LAPORAN & PENGATURAN HANDLERS
   ========================================================= */
Kasera.openKasbonModal = function () {
  document.getElementById('kbName').value = '';
  document.getElementById('kbAmount').value = '';
  document.getElementById('kbNote').value = '';
  document.getElementById('kbKind').value = Kasera.state.kasbonTab;
  document.getElementById('kasbonModal').classList.remove('hidden');
};

Kasera.submitKasbon = function (e) {
  e.preventDefault();
  const kind = document.getElementById('kbKind').value;
  const name = document.getElementById('kbName').value.trim();
  const amount = parseInt(document.getElementById('kbAmount').value, 10);
  const note = document.getElementById('kbNote').value.trim();
  const dueDate = document.getElementById('kbDue').value || '2026-12-16';

  if (!name || !amount || amount <= 0) {
    Kasera.showToast('Lengkapi nama dan nominal kasbon.');
    return;
  }

  Kasera.state.data.kasbon.unshift({
    id: 'kb-' + Date.now(),
    kind,
    name,
    phone: '6281234567890',
    note: note || 'Catatan kasbon',
    amount,
    dueDate,
    paid: false
  });

  Kasera.addAuditLog(`Menambah kasbon ${name} sebesar ${Kasera.formatRp(amount)}`);
  Kasera.saveState();
  Kasera.closeModal('kasbonModal');
  Kasera.state.kasbonTab = kind;
  Kasera.render();
  Kasera.showToast('Catatan kasbon tersimpan! ✓');
};

Kasera.markKasbonPaid = function (id) {
  const item = Kasera.state.data.kasbon.find(k => k.id === id);
  if (!item || item.paid) return;

  item.paid = true;
  const isPiutang = item.kind === 'piutang';
  Kasera.state.data.transactions.unshift({
    id: 'tx-kb-' + Date.now(),
    type: isPiutang ? 'masuk' : 'keluar',
    category: isPiutang ? 'Bayar Kasbon' : 'Belanja Barang Dagang',
    note: `Pelunasan kasbon: ${item.name}`,
    amount: item.amount,
    wallet: 'Tunai',
    date: '2026-12-09',
    createdBy: Kasera.state.data.isKasirMode ? 'Kasir (Rina)' : 'Pemilik'
  });

  Kasera.addAuditLog(`Melunasi kasbon ${item.name} (${Kasera.formatRp(item.amount)})`);
  Kasera.saveState();
  Kasera.render();
  Kasera.showToast('Kasbon lunas & otomatis masuk ke buku kas! 🎉');
};

Kasera.handleTagihWA = function (id) {
  const item = Kasera.state.data.kasbon.find(k => k.id === id);
  if (!item) return;
  Kasera.requirePro('Pengingat Kasbon via WhatsApp', () => {
    Kasera.sendKasbonWA(item);
  });
};

Kasera.handleExportPDF = function () {
  Kasera.requirePro('Ekspor Laporan PDF Siap KUR', () => {
    Kasera.showToast('Menyiapkan tampilan cetak PDF...');
    setTimeout(() => window.print(), 400);
  });
};

Kasera.handleExportCSV = function () {
  Kasera.requirePro('Ekspor Excel / CSV', () => {
    Kasera.exportTransactionsCSV();
  });
};

Kasera.activateProDemo = function () {
  Kasera.state.data.isPro = true;
  Kasera.saveState();
  Kasera.closeModal('proModal');
  Kasera.render();
  Kasera.showToast('🎉 Mode Demo Kasera Pro aktif! Semua fitur terbuka.');
};

Kasera.toggleProMode = function (val) {
  Kasera.state.data.isPro = val;
  Kasera.saveState();
  Kasera.render();
  Kasera.showToast(val ? 'Mode Demo Kasera Pro aktif!' : 'Kembali ke paket Gratis.');
};

Kasera.toggleKasirMode = function (val) {
  Kasera.state.data.isKasirMode = val;
  Kasera.saveState();
  Kasera.render();
  Kasera.showToast(val ? '🔒 Mode Kasir Anti-Curang aktif!' : 'Kembali ke mode Pemilik.');
};

Kasera.handleResetDemo = function () {
  Kasera.resetDemoData();
  Kasera.render();
  Kasera.showToast('Data demo berhasil dikembalikan ke awal.');
};

document.addEventListener('DOMContentLoaded', () => {
  Kasera.loadState();
  Kasera.render();
});