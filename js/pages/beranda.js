/* =========================================================
   HALAMAN: BERANDA (LAYOUT v4 + TEMA KASERA)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderBeranda = function () {
  const { profile, isPro, isKasirMode, monthlyHistory, inventory } = Kasera.state.data;
  const sum = Kasera.getSummary();

  const ownerLabel = isKasirMode ? 'Kasir Rina' : profile.ownerName;
  const chartData = [
    ...monthlyHistory,
    { month: 'Des', net: sum.untungBersih, highlight: true }
  ];
  const maxAbs = Math.max(...chartData.map((d) => Math.abs(d.net)), 1000000);

  return `
    <!-- Top Header: Avatar + Salam + Lonceng Notifikasi -->
    <div class="v4-top-bar">
      <div class="v4-profile-left">
        <div class="v4-avatar">${Kasera.getInitials(ownerLabel)}</div>
        <div style="min-width:0;">
          <div class="v4-greet-title">${Kasera.getGreeting()}, ${Kasera.escapeHtml(ownerLabel)}</div>
          <div class="v4-greet-sub">
            <span>${Kasera.escapeHtml(profile.businessName)} • Des 2026</span>
            ${isPro ? '<span class="badge-pro">PRO</span>' : ''}
          </div>
        </div>
      </div>

      <button class="v4-circle-btn" title="Notifikasi & Pengingat" onclick="Kasera.openNotifModal()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        ${sum.notifCount > 0 ? `<span class="v4-bell-dot">${sum.notifCount}</span>` : ''}
      </button>
    </div>

    ${isKasirMode ? `
      <div class="info-banner" style="margin-bottom:12px;">
        🔒 <strong>Mode Kasir Aktif:</strong> Laba bersih &amp; tombol hapus catatan dikunci otomatis.
      </div>
    ` : ''}

    <!-- Kartu Utama: Total Kas & Bank -->
    <div class="hero-kas-card" onclick="Kasera.switchTab('kasbank')">
      <div class="hero-kas-top">
        <span class="hero-kas-label">Total Kas &amp; Bank</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.9;">
          <path d="M3 21h18"></path>
          <path d="M3 10h18"></path>
          <path d="M5 6l7-3 7 3"></path>
          <path d="M6 10v11M10 10v11M14 10v11M18 10v11"></path>
        </svg>
      </div>

      <div class="hero-kas-amount">
        ${isKasirMode ? 'Rp ••••••' : Kasera.formatCompactRp(sum.totalKasBank)}
      </div>

      <div class="hero-kas-pill">
        <span>💵 Tunai ${Kasera.formatCompactRp(sum.saldoTunai)}</span>
        <span style="opacity:0.35;">|</span>
        <span>📱 Bank ${Kasera.formatCompactRp(sum.saldoQRIS)}</span>
      </div>
    </div>

    <!-- Grid 2x2: Pemasukan, Pengeluaran, Piutang, Utang -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 10px;">
      <div class="v4-stat-card" onclick="Kasera.switchTab('kasbank')">
        <div class="v4-stat-label">Pemasukan</div>
        <div class="v4-stat-val green">${Kasera.formatCompactRp(sum.totalMasuk)}</div>
        <div class="v4-stat-sub green">▲ 12,4% bulan ini</div>
      </div>

      <div class="v4-stat-card" onclick="Kasera.switchTab('kasbank')">
        <div class="v4-stat-label">Pengeluaran</div>
        <div class="v4-stat-val red">${Kasera.formatCompactRp(sum.totalKeluarAll)}</div>
        <div class="v4-stat-sub">Pribadi ${Kasera.formatCompactRp(sum.totalAmbilPribadi)}</div>
      </div>
    </div>

    <div class="grid-2" style="gap: 10px;">
      <div class="v4-stat-card" onclick="Kasera.switchTab('penjualan')">
        <div class="v4-stat-label">Piutang</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(sum.totalPiutang)}</div>
        <div class="v4-stat-sub">${sum.unpaidSales.length} faktur aktif</div>
      </div>

      <div class="v4-stat-card" onclick="Kasera.switchTab('pembelian')">
        <div class="v4-stat-label">Utang</div>
        <div class="v4-stat-val">${Kasera.formatCompactRp(sum.totalUtang)}</div>
        <div class="v4-stat-sub">${sum.unpaidPurchases.length} tagihan aktif</div>
      </div>
    </div>

    <!-- 4 Pintasan Cepat: Faktur, Tagihan, Scan, Catat -->
    <div class="quick-action-grid">
      <button class="qa-item" onclick="Kasera.openInvoiceModal('penjualan')">
        <span class="qa-tile blue">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
        </span>
        <span class="qa-label">Faktur</span>
      </button>

      <button class="qa-item" onclick="Kasera.openInvoiceModal('pembelian')">
        <span class="qa-tile amber">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <polyline points="12 7 12 12 15 14"></polyline>
          </svg>
        </span>
        <span class="qa-label">Tagihan</span>
      </button>

      <button class="qa-item" onclick="Kasera.triggerScanNota()">
        <span class="qa-tile indigo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 7V5a1 1 0 0 1 1-1h2"></path>
            <path d="M20 7V5a1 1 0 0 0-1-1h-2"></path>
            <path d="M4 17v2a1 1 0 0 0 1 1h2"></path>
            <path d="M20 17v2a1 1 0 0 1-1 1h-2"></path>
            <line x1="4" y1="12" x2="20" y2="12"></line>
          </svg>
        </span>
        <span class="qa-label">Scan</span>
      </button>

      <button class="qa-item" onclick="Kasera.openTxModal('masuk')">
        <span class="qa-tile green">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <path d="M12 5v14M5 12h14"></path>
          </svg>
        </span>
        <span class="qa-label">Catat</span>
      </button>
    </div>

    <!-- Grafik Laba Usaha (6 Bulan) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <div>
          <span class="section-title">Laba usaha</span>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">
            ${isKasirMode ? 'Detail khusus pemilik' : `Bersih Des: ${Kasera.formatCompactRp(sum.untungBersih)} (Susut ${Kasera.formatCompactRp(sum.totalPenyusutan)})`}
          </div>
        </div>
        <button class="section-link" onclick="Kasera.switchTab('laporan')">Detail</button>
      </div>

      <div class="profit-chart">
        ${chartData.map((item) => {
          const isLoss = item.net < 0;
          const pct = Math.max(22, Math.round((Math.abs(item.net) / maxAbs) * 100));
          const barClass = isLoss ? 'loss' : (item.highlight ? 'highlight' : '');
          const labelVal = isKasirMode && item.highlight ? '•••' : Kasera.formatShortChart(item.net);

          return `
            <div class="pbar-col">
              <div class="pbar-val ${isLoss ? 'loss' : ''}">${labelVal}</div>
              <div class="pbar-track">
                <div class="bar-fill ${barClass}" style="height: ${pct}%;"></div>
              </div>
              <span class="bar-label">${item.month}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Banner Pengingat Jatuh Tempo -->
    ${sum.totalDueCount > 0 ? `
      <button class="due-alert-banner" onclick="Kasera.switchTab('penjualan')">
        <span class="due-alert-ico">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
        </span>
        <div>
          <div class="due-alert-title">${sum.totalDueCount} tagihan jatuh tempo minggu ini</div>
          <div class="due-alert-sub">Total ${Kasera.formatCompactRp(sum.totalDueAmount)} • Ingatkan pelanggan</div>
        </div>
      </button>
    ` : ''}

    <!-- Mutasi Rekening Perlu Ditinjau -->
    ${sum.pendingBank.length > 0 ? `
      <button class="review-banner" onclick="Kasera.openReviewBankModal()">
        <div>
          <strong>🔎 ${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</strong>
          <span>Transfer QRIS / potongan admin bank belum masuk kas</span>
        </div>
        <span class="badge badge-amber">Tinjau</span>
      </button>
    ` : ''}

    <!-- Ringkasan Stok Barang Dagang & Peralatan -->
    <div class="stok-banner">
      <div class="stok-top">
        <div>
          <div style="font-size:14px; font-weight:800;">📦 Stok Barang Dagang</div>
          <div style="font-size:11px; color:var(--slate-500);">Terpisah dari peralatan usaha &amp; penyusutan</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="Kasera.openStokModal('dagang')">Kelola</button>
      </div>

      <div class="stok-chip-row">
        ${inventory.map((item) => {
          const isLow = item.qty <= item.minQty;
          return `
            <div class="stok-mini-card ${isLow ? 'low' : ''}">
              <div class="stok-mini-name">${Kasera.escapeHtml(item.name)}</div>
              <div class="stok-mini-qty">${item.qty} ${item.unit} ${isLow ? '⚠️' : ''}</div>
              <div style="font-size:10px; color:var(--slate-500);">${isLow ? 'Stok menipis' : 'Aman'}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="stok-foot">
        <span>Nilai stok: <strong>${Kasera.formatCompactRp(sum.totalStokNilai)}</strong></span>
        <button class="section-link" onclick="Kasera.openStokModal('peralatan')">🔧 Peralatan &amp; Susut →</button>
      </div>
    </div>

    <!-- Edukasi Keuangan UMKM (Service & Educate) -->
    <div class="card">
      <div class="section-head">
        <div>
          <span class="section-title">📚 Edukasi Keuangan UMKM</span>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">Belajar atur kas &amp; akuntansi santai</div>
        </div>
        <span class="badge badge-blue">Service &amp; Educate</span>
      </div>

      <div class="edu-scroll">
        ${Kasera.EDU_ARTICLES.map((art) => `
          <button class="edu-item" onclick="Kasera.openEduModal('${art.id}')">
            <div class="edu-icon">${art.icon}</div>
            <div style="min-width:0; flex:1;">
              <div class="edu-title">${art.title}</div>
              <div class="edu-meta">${art.tag} • ${art.readTime}</div>
            </div>
            <span style="color:var(--blue-600); font-weight:800;">›</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
};