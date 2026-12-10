/* =========================================================
   HALAMAN: KAS & BANK (SALDO DOMPET & RIWAYAT v4.1)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderKasBank = function () {
  const { txFilter, txSearch } = Kasera.state;
  const { transactions, isKasirMode } = Kasera.state.data;
  const sum = Kasera.getSummary();

  const filtered = transactions.filter((t) => {
    const matchFilter =
      txFilter === 'semua' ||
      (txFilter === 'masuk' && t.type === 'masuk') ||
      (txFilter === 'keluar' && t.type === 'keluar') ||
      (txFilter === 'pribadi' && t.category === 'Ambil Uang Pribadi');

    const q = txSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      t.category.toLowerCase().includes(q) ||
      (t.note || '').toLowerCase().includes(q) ||
      t.wallet.toLowerCase().includes(q);

    return matchFilter && matchSearch;
  });

  return `
    <!-- Header -->
    <div class="v4-top-bar">
      <h1 class="v4-page-title">Kas &amp; Bank</h1>
      <div class="v4-header-actions">
        <button class="v4-circle-btn" title="Notifikasi & Pengingat" onclick="Kasera.openNotifModal()">
          ${Kasera.icon('bel', 20)}
          ${sum.notifCount > 0 ? `<span class="v4-bell-dot">${sum.notifCount}</span>` : ''}
        </button>
        <button class="v4-circle-btn" title="Pengaturan" onclick="Kasera.switchTab('pengaturan')">
          ${Kasera.icon('pengaturan', 20)}
        </button>
      </div>
    </div>

    <!-- Posisi 2 Akun Kas -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 12px;">
      <div class="v4-stat-card">
        <div class="v4-stat-label">${Kasera.icon('tunai', 16)} Uang Laci (Tunai)</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(sum.saldoTunai)}</div>
        <div class="v4-stat-sub">Kas fisik harian</div>
      </div>

      <div class="v4-stat-card">
        <div class="v4-stat-label">${Kasera.icon('qris', 16)} Rekening &amp; QRIS</div>
        <div class="v4-stat-val" style="color:var(--blue-600);">${Kasera.formatCompactRp(sum.saldoQRIS)}</div>
        <div class="v4-stat-sub">Saldo non-tunai</div>
      </div>
    </div>

    <!-- Mutasi Rekening Perlu Ditinjau -->
    ${sum.pendingBank.length > 0 ? `
      <button class="review-banner" onclick="Kasera.openReviewBankModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('cari', 19, 'sm')}
          <div>
            <strong>${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</strong>
            <span>Klik untuk mencocokkan transfer masuk &amp; biaya bank</span>
          </div>
        </div>
        <span class="badge badge-amber">Tinjau</span>
      </button>
    ` : ''}

    <!-- Tombol Aksi Cepat -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 12px;">
      <button class="btn btn-primary btn-sm" onclick="Kasera.openTxModal('masuk')">+ Uang Masuk</button>
      <button class="btn btn-outline btn-sm" onclick="Kasera.openTxModal('keluar')">- Uang Keluar</button>
    </div>

    <!-- Filter Kategori -->
    <div class="pill-row" style="margin-bottom: 10px;">
      <button class="pill ${txFilter === 'semua' ? 'active' : ''}" onclick="Kasera.setTxFilter('semua')">Semua</button>
      <button class="pill ${txFilter === 'masuk' ? 'active' : ''}" onclick="Kasera.setTxFilter('masuk')">Pemasukan</button>
      <button class="pill ${txFilter === 'keluar' ? 'active' : ''}" onclick="Kasera.setTxFilter('keluar')">Pengeluaran</button>
      <button class="pill ${txFilter === 'pribadi' ? 'active' : ''}" onclick="Kasera.setTxFilter('pribadi')">Ambil Pribadi</button>
    </div>

    <!-- Pencarian -->
    <div class="search-box" style="margin-bottom: 12px;">
      <svg fill="none" stroke="#1261C9" stroke-width="2.1" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7"></circle>
        <path d="m20 20-3.8-3.8"></path>
      </svg>
      <input
        id="txSearchInput"
        type="text"
        class="input-field"
        placeholder="Cari catatan kas, kategori, atau QRIS..."
        value="${Kasera.escapeHtml(txSearch)}"
        oninput="Kasera.setTxSearch(this.value)"
      />
    </div>

    <!-- Daftar Transaksi -->
    <div class="list-stack" style="gap: 9px;">
      ${filtered.length === 0 ? `
        <div class="card" style="text-align:center; padding: 26px 16px; color: var(--slate-500);">
          Belum ada transaksi yang cocok.
        </div>
      ` : filtered.map((t) => {
        const sign = t.type === 'masuk' ? '+' : '-';
        return `
          <div class="tx-item">
            <div class="tx-left">
              <div class="tx-icon">${Kasera.getCategoryIcon(t.category, 21)}</div>
              <div class="tx-info">
                <div class="tx-title">${Kasera.escapeHtml(t.note || t.category)}</div>
                <div class="tx-sub">${Kasera.escapeHtml(t.category)} • ${t.wallet} • ${Kasera.formatDateShort(t.date)}</div>
              </div>
            </div>
            <div class="tx-right">
              <div class="tx-amount ${t.type}">${sign} ${Kasera.formatRp(t.amount)}</div>
              <button class="tx-del inline-title-ico" onclick="Kasera.deleteTransaction('${t.id}')">
                ${isKasirMode ? `${Kasera.icon('gembok', 12)} Terkunci` : 'Hapus'}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};