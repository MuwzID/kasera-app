/* =========================================================
   HALAMAN: TRANSAKSI (PENJUALAN & PEMBELIAN TERPISAH JELAS)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderTransaksi = function () {
  const { txFilter, txSearch } = Kasera.state;
  const { transactions, isKasirMode } = Kasera.state.data;

  const filtered = transactions.filter(t => {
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

  const sumIn = filtered.filter(t => t.type === 'masuk').reduce((s, t) => s + t.amount, 0);
  const sumOut = filtered.filter(t => t.type === 'keluar').reduce((s, t) => s + t.amount, 0);

  return `
    <div class="pill-row">
      <button class="pill ${txFilter === 'semua' ? 'active' : ''}" onclick="Kasera.setTxFilter('semua')">Semua</button>
      <button class="pill ${txFilter === 'masuk' ? 'active' : ''}" onclick="Kasera.setTxFilter('masuk')">Penjualan</button>
      <button class="pill ${txFilter === 'keluar' ? 'active' : ''}" onclick="Kasera.setTxFilter('keluar')">Pembelian</button>
      <button class="pill ${txFilter === 'pribadi' ? 'active' : ''}" onclick="Kasera.setTxFilter('pribadi')">Ambil Pribadi</button>
    </div>

    <div class="grid-2" style="margin-top: 12px;">
      <div class="card" style="padding: 13px;">
        <div class="stat-label">Total Penjualan</div>
        <div class="stat-value" style="font-size:16.5px; color: var(--green-600);">${Kasera.formatCompactRp(sumIn)}</div>
      </div>
      <div class="card" style="padding: 13px;">
        <div class="stat-label">Total Pembelian</div>
        <div class="stat-value" style="font-size:16.5px; color: var(--red-600);">${Kasera.formatCompactRp(sumOut)}</div>
      </div>
    </div>

    <div class="grid-2" style="margin-top: 10px;">
      <button class="btn btn-primary btn-sm" onclick="Kasera.openTxModal('masuk')">+ Catat Penjualan</button>
      <button class="btn btn-outline btn-sm" onclick="Kasera.openTxModal('keluar')">- Catat Pembelian</button>
    </div>

    <div class="search-box">
      <svg fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <input
        id="txSearchInput"
        type="text"
        class="input-field"
        placeholder="Cari penjualan, pembelian, atau QRIS..."
        value="${txSearch.replace(/"/g, '&quot;')}"
        oninput="Kasera.setTxSearch(this.value)"
      />
    </div>

    <div class="list-stack">
      ${filtered.length === 0 ? `
        <div class="card" style="text-align:center; padding: 28px 16px; color: var(--slate-500);">
          Belum ada catatan yang cocok.
        </div>
      ` : filtered.map(t => {
        const iconClass = t.category === 'Ambil Uang Pribadi' ? 'pribadi' : t.type;
        const sign = t.type === 'masuk' ? '+' : '-';
        return `
          <div class="tx-item">
            <div class="tx-left">
              <div class="tx-icon ${iconClass}">${Kasera.getCategoryIcon(t.category)}</div>
              <div class="tx-info">
                <div class="tx-title">${t.note || t.category}</div>
                <div class="tx-sub">${t.category} • ${t.wallet} • ${Kasera.formatDateShort(t.date)}</div>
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