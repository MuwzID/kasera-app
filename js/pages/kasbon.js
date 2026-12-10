/* =========================================================
   HALAMAN: PENJUALAN & PEMBELIAN (FAKTUR & TAGIHAN v4.1)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages._renderInvoicePage = function (kind) {
  const isSales = kind === 'penjualan';
  const activeFilter = isSales ? Kasera.state.salesFilter : Kasera.state.purchaseFilter;
  const searchVal = isSales ? Kasera.state.salesSearch : Kasera.state.purchaseSearch;
  const searchId = isSales ? 'salesSearchInput' : 'purchaseSearchInput';

  const allItems = Kasera.state.data.invoices.filter((i) => i.kind === kind);
  const unpaidItems = allItems.filter((i) => i.status !== 'Lunas');
  const overdueItems = allItems.filter((i) => i.status === 'Jatuh Tempo');

  const totalUnpaid = unpaidItems.reduce((s, i) => s + i.amount, 0);
  const totalOverdue = overdueItems.reduce((s, i) => s + i.amount, 0);

  const filtered = allItems.filter((item) => {
    let matchStatus = true;
    if (activeFilter === 'Draft') matchStatus = item.status === 'Draft';
    else if (activeFilter === 'Belum Dibayar') matchStatus = item.status === 'Dikirim' || item.status === 'Jatuh Tempo';
    else if (activeFilter === 'Jatuh Tempo') matchStatus = item.status === 'Jatuh Tempo';
    else if (activeFilter === 'Lunas') matchStatus = item.status === 'Lunas';

    const q = searchVal.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.code.toLowerCase().includes(q) ||
      item.partner.toLowerCase().includes(q) ||
      (item.note || '').toLowerCase().includes(q);

    return matchStatus && matchSearch;
  });

  const filters = ['Semua', 'Draft', 'Belum Dibayar', 'Jatuh Tempo', 'Lunas'];
  const unitLabel = isSales ? 'faktur' : 'tagihan';

  return `
    <!-- Header Halaman -->
    <div class="v4-top-bar">
      <h1 class="v4-page-title">${isSales ? 'Penjualan' : 'Pembelian'}</h1>
      <button class="v4-circle-btn" title="Cari ${unitLabel}" onclick="document.getElementById('${searchId}')?.focus()">
        ${Kasera.icon('cari', 19)}
      </button>
    </div>

    <!-- Filter Status -->
    <div class="pill-row" style="margin-bottom: 12px;">
      ${filters.map((st) => `
        <button class="pill ${activeFilter === st ? 'active' : ''}" onclick="Kasera.setInvoiceFilter('${kind}', '${st}')">
          ${st}
        </button>
      `).join('')}
    </div>

    <!-- Ringkasan 2 Kartu -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 12px;">
      <div class="v4-stat-card">
        <div class="v4-stat-label">Belum dibayar</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(totalUnpaid)}</div>
        <div class="v4-stat-sub">${unpaidItems.length} ${unitLabel}</div>
      </div>

      <div class="v4-stat-card">
        <div class="v4-stat-label">Jatuh tempo</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(totalOverdue)}</div>
        <div class="v4-stat-sub red">${overdueItems.length} ${unitLabel}</div>
      </div>
    </div>

    <!-- Kotak Pencarian -->
    <div class="search-box" style="margin-bottom: 12px;">
      <svg fill="none" stroke="#1261C9" stroke-width="2.1" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7"></circle>
        <path d="m20 20-3.8-3.8"></path>
      </svg>
      <input
        id="${searchId}"
        type="text"
        class="input-field"
        placeholder="${isSales ? 'Cari faktur atau pelanggan' : 'Cari tagihan atau pemasok'}"
        value="${Kasera.escapeHtml(searchVal)}"
        oninput="Kasera.setInvoiceSearch('${kind}', this.value)"
      />
    </div>

    <!-- Daftar Faktur / Tagihan -->
    <div class="list-stack" style="gap: 10px;">
      ${filtered.length === 0 ? `
        <div class="card" style="text-align:center; padding: 28px 16px; color: var(--slate-500);">
          Belum ada data ${unitLabel} untuk filter ini.
        </div>
      ` : filtered.map((item) => {
        const badgeCls = Kasera.getStatusBadgeClass(item.status);
        const overdueStyle = item.status === 'Jatuh Tempo' ? 'background:#FEE2E2; color:#DC2626;' : '';
        return `
          <div class="invoice-card">
            <div class="inv-row-top">
              <span class="inv-code">${Kasera.escapeHtml(item.code)}</span>
              <span class="badge ${badgeCls}" style="${overdueStyle}">${Kasera.escapeHtml(item.status)}</span>
            </div>

            <div class="inv-row-mid">
              <span class="inv-partner">${Kasera.escapeHtml(item.partner)}</span>
              <span class="inv-amount">${Kasera.formatRp(item.amount)}</span>
            </div>

            <div class="inv-row-foot">
              <span class="inv-due">Jatuh tempo ${Kasera.formatDateShort(item.dueDate)}</span>
              <div class="inv-actions">
                ${item.status !== 'Lunas' ? `
                  ${isSales ? `<button class="mini-act-btn" onclick="Kasera.remindInvoiceWa('${item.id}')">${Kasera.icon('chat', 13)} Ingatkan</button>` : ''}
                  <button class="mini-act-btn green" onclick="Kasera.markInvoicePaid('${item.id}')">${Kasera.icon('tick', 13)} Lunas</button>
                ` : `<span class="inline-title-ico" style="font-size:11px; color:#138A57; font-weight:700;">${Kasera.icon('centang', 14)} Masuk kas</span>`}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};

Kasera.pages.renderPenjualan = function () {
  return Kasera.pages._renderInvoicePage('penjualan');
};

Kasera.pages.renderPembelian = function () {
  return Kasera.pages._renderInvoicePage('pembelian');
};