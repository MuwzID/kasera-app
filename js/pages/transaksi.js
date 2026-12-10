/* =========================================================
   HALAMAN: KAS & BANK (SALDO DOMPET & RIWAYAT TRANSAKSI)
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
      <button class="v4-circle-btn" title="Notifikasi" onclick="Kasera.openNotifModal()">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        ${sum.notifCount > 0 ? `<span class="v4-bell-dot">${sum.notifCount}</span>` : ''}
      </button>
    </div>

    <!-- Posisi 2 Akun Kas -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 12px;">
      <div class="v4-stat-card">
        <div class="v4-stat-label">💵 Uang Laci (Tunai)</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(sum.saldoTunai)}</div>
        <div class="v4-stat-sub">Kas fisik harian</div>
      </div>

      <div class="v4-stat-card">
        <div class="v4-stat-label">📱 Rekening &amp; QRIS</div>
        <div class="v4-stat-val" style="color:var(--blue-600);">${Kasera.formatCompactRp(sum.saldoQRIS)}</div>
        <div class="v4-stat-sub">Saldo non-tunai</div>
      </div>
    </div>

    <!-- Mutasi Rekening Perlu Ditinjau -->
    ${sum.pendingBank.length > 0 ? `
      <button class="review-banner" onclick="Kasera.openReviewBankModal()">
        <div>
          <strong>🔎 ${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</strong>
          <span>Klik untuk mencocokkan transfer masuk &amp; biaya bank</span>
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
      <svg fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.35-4.35"></path>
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
        const iconClass = t.category === 'Ambil Uang Pribadi' ? 'pribadi' : t.type;
        const sign = t.type === 'masuk' ? '+' : '-';
        return `
          <div class="tx-item">
            <div class="tx-left">
              <div class="tx-icon ${iconClass}">${Kasera.getCategoryIcon(t.category)}</div>
              <div class="tx-info">
                <div class="tx-title">${Kasera.escapeHtml(t.note || t.category)}</div>
                <div class="tx-sub">${Kasera.escapeHtml(t.category)} • ${t.wallet} • ${Kasera.formatDateShort(t.date)}</div>
              </div>
            </div>
            <div class="tx-right">
              <div class="tx-amount ${t.type}">${sign} ${Kasera.formatRp(t.amount)}</div>
              <button class="tx-del" onclick="Kasera.deleteTransaction('${t.id}')">
                ${isKasirMode ? '🔒 Terkunci' : 'Hapus'}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};