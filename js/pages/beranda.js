/* =========================================================
   HALAMAN: BERANDA (DASHBOARD UMKM — SERVICE & EDUCATE)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderBeranda = function () {
  const { profile, isPro, isKasirMode, monthlyHistory, kasbon, inventory } = Kasera.state.data;
  const sum = Kasera.getSummary();

  // Gabungkan 5 bulan lalu + Laba Bersih Desember berjalan
  const chartData = [
    ...monthlyHistory,
    { month: 'Des', net: sum.untungBersih, highlight: true }
  ];
  const maxPos = Math.max(...chartData.map(d => Math.max(0, d.net)), 1000000);
  const maxNeg = Math.max(...chartData.map(d => Math.max(0, -d.net)), 500000);

  const overdueList = kasbon.filter(k => !k.paid).slice(0, 3);
  const isLossNow = sum.untungBersih < 0;

  return `
    ${isKasirMode ? `
      <div class="info-banner">
        🔒 <strong>Mode Kasir Aktif (Rina):</strong> Akses dibatasi hanya untuk mencatat transaksi. Laba perusahaan & tombol hapus disembunyikan.
      </div>
    ` : ''}

    <div class="greeting-block">
      <div class="greeting-title">Halo, ${isKasirMode ? 'Kasir Rina' : profile.ownerName} 👋</div>
      <div class="greeting-sub">
        <span>${profile.businessName} • Des 2026</span>
        ${isPro ? '<span class="badge-pro">PRO AKTIF</span>' : '<span class="badge badge-blue">Gratis</span>'}
      </div>
    </div>

    <!-- Pemasukan & Pengeluaran Dijadikan Satu Tempat di Dashboard + Pintasan Laporan Keuangan -->
    <div class="card-blue" style="margin-bottom: 12px;">
      <div class="card-eyes">
        <div class="card-eye"></div>
        <div class="card-eye"></div>
      </div>
      <div class="stat-label">Pemasukan &amp; Pengeluaran (Des 2026)</div>

      <div class="cashflow-hero-grid">
        <div class="cashflow-box">
          <span>↗ Pemasukan</span>
          <strong>${Kasera.formatCompactRp(sum.totalMasuk)}</strong>
          <small>▲ 12,4% dr bulan lalu</small>
        </div>
        <div class="cashflow-box">
          <span>↘ Pengeluaran</span>
          <strong>${Kasera.formatCompactRp(sum.totalKeluarAll)}</strong>
          <small>Pribadi: ${Kasera.formatCompactRp(sum.totalAmbilPribadi)}</small>
        </div>
      </div>

      <div class="hero-quick-row">
        <button class="hero-btn hero-btn-yellow" onclick="Kasera.openTxModal('masuk')">
          + Masuk
        </button>
        <button class="hero-btn hero-btn-glass" onclick="Kasera.openTxModal('keluar')">
          - Keluar
        </button>
        <button class="hero-btn hero-btn-glass" onclick="Kasera.switchTab('laporan')">
          📊 Laporan
        </button>
      </div>
    </div>

    <!-- Laba Rugi + Utang & Piutang Langsung di Dashboard -->
    <div class="grid-2" style="margin-bottom: 12px;">
      <div class="card" style="cursor:pointer;" onclick="Kasera.switchTab('laporan')">
        <div class="stat-label">${isLossNow && !isKasirMode ? 'Rugi Bersih' : 'Laba Rugi (Bersih)'}</div>
        <div class="stat-value" style="color: ${isKasirMode ? 'var(--slate-400)' : (isLossNow ? 'var(--red-600)' : 'var(--green-600)')}">
          ${isKasirMode ? 'Rp ••••••' : Kasera.formatCompactRp(sum.untungBersih)}
        </div>
        <div class="stat-meta">
          ${isKasirMode ? 'Khusus Pemilik' : `Margin ${sum.marginPct}% • Susut ${Kasera.formatCompactRp(sum.totalPenyusutan)}`}
        </div>
      </div>

      <div class="card" style="cursor:pointer;" onclick="Kasera.switchTab('kasbon')">
        <div class="stat-label">Utang &amp; Piutang</div>
        <div class="stat-value" style="color: var(--blue-600);">${Kasera.formatCompactRp(sum.totalPiutang)}</div>
        <div class="stat-meta" style="margin-top:2px;">Piutang (${sum.activePiutang.length} org)</div>
        <div class="mini-stat-line">
          <span style="color:var(--slate-500);">Utang grosir</span>
          <strong style="color:var(--amber-700);">${Kasera.formatCompactRp(sum.totalUtang)}</strong>
        </div>
      </div>
    </div>

    <!-- Stok Barang Dagang di Dashboard -->
    <div class="stok-banner">
      <div class="stok-top">
        <div>
          <div style="font-size: 14.5px; font-weight: 800;">📦 Stok Barang Dagang</div>
          <div style="font-size: 11px; color: var(--slate-500);">Khusus barang jualan (terpisah dari peralatan toko)</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="Kasera.openStokModal('dagang')">Kelola</button>
      </div>

      <div class="stok-chip-row">
        ${inventory.map(item => {
          const isLow = item.qty <= item.minQty;
          return `
            <div class="stok-mini-card ${isLow ? 'low' : ''}">
              <div class="stok-mini-name">${item.name}</div>
              <div class="stok-mini-qty">${item.qty} ${item.unit} ${isLow ? '⚠️' : ''}</div>
              <div style="font-size: 10px; color: var(--slate-500); margin-top: 1px;">
                ${isLow ? 'Stok menipis' : 'Stok aman'}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="stok-foot">
        <span>Nilai stok: <strong>${Kasera.formatCompactRp(sum.totalStokNilai)}</strong></span>
        <button class="section-link" onclick="Kasera.openStokModal('peralatan')">
          🔧 Peralatan &amp; Penyusutan →
        </button>
      </div>
    </div>

    <!-- Posisi Dompet Tunai vs Rekening/QRIS -->
    <div class="wallet-strip">
      <div class="wallet-pill">
        <span>💵 Uang Laci (Tunai)</span>
        <strong>${Kasera.formatRp(sum.saldoTunai)}</strong>
      </div>
      <div class="wallet-pill">
        <span>📱 Rekening &amp; QRIS</span>
        <strong>${Kasera.formatRp(sum.saldoQRIS)}</strong>
      </div>
    </div>

    <!-- Pengganti istilah Rekonsiliasi: Perlu Ditinjau / Belum Dicatat -->
    ${sum.pendingBank.length > 0 ? `
      <button class="review-banner" onclick="Kasera.openReviewBankModal()">
        <div>
          <strong>🔎 ${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</strong>
          <span>Ada transfer masuk / potongan admin bank yang belum dicatat</span>
        </div>
        <span class="badge badge-amber">Tinjau</span>
      </button>
    ` : ''}

    <!-- Grafik Laba Perusahaan (Kode Warna Untung vs Rugi) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <span class="section-title">Laba Perusahaan (6 Bulan)</span>
        <button class="section-link" onclick="Kasera.switchTab('laporan')">Detail</button>
      </div>
      <div class="chart-legend">
        <span><i class="legend-dot" style="background: var(--blue-600);"></i>Untung</span>
        <span><i class="legend-dot" style="background: var(--yellow-500);"></i>Bulan Ini</span>
        <span><i class="legend-dot" style="background: var(--red-600);"></i>Rugi (-)</span>
      </div>
      <div class="profit-chart">
        ${chartData.map(item => {
          const isLoss = item.net < 0;
          const posPct = !isLoss ? Math.max(18, Math.round((item.net / maxPos) * 100)) : 0;
          const negPct = isLoss ? Math.max(38, Math.round((Math.abs(item.net) / maxNeg) * 100)) : 0;
          const valLabel = isKasirMode && item.highlight ? '•••' : Kasera.formatShortChart(item.net);
          return `
            <div class="pbar-col">
              <div class="pbar-val ${isLoss ? 'loss' : ''}">${valLabel}</div>
              <div class="pbar-pos-zone">
                ${!isLoss ? `<div class="bar-fill ${item.highlight ? 'highlight' : ''}" style="height: ${posPct}%;"></div>` : ''}
              </div>
              <div class="pbar-neg-zone">
                ${isLoss ? `<div class="bar-fill loss" style="height: ${negPct}%;"></div>` : ''}
              </div>
              <span class="bar-label">${item.month}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Pengingat Pembayaran & Jatuh Tempo -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <span class="section-title">⏰ Pengingat Pembayaran</span>
        <button class="section-link" onclick="Kasera.switchTab('kasbon')">Semua</button>
      </div>
      ${overdueList.length === 0 ? `
        <p style="font-size: 13px; color: var(--slate-500); text-align: center; padding: 10px 0;">
          Semua catatan jatuh tempo sudah beres! 🎉
        </p>
      ` : `
        <div class="list-stack">
          ${overdueList.map(k => {
            const st = Kasera.getDueStatus(k.dueDate);
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #EEF5FF;">
                <div>
                  <div style="font-size:13px; font-weight:700;">${k.name}</div>
                  <div style="font-size:11px; color:var(--slate-500);">${k.kind === 'piutang' ? 'Piutang pelanggan' : 'Tagihan grosir'}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:13px; font-weight:800;">${Kasera.formatRp(k.amount)}</div>
                  <span class="badge ${st.cls}" style="margin-top:3px;">${st.text}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    <!-- Area Edukasi Keuangan UMKM (Service & Educate) -->
    <div class="card">
      <div class="section-head">
        <div>
          <span class="section-title">📚 Edukasi Keuangan UMKM</span>
          <div style="font-size: 11px; color: var(--slate-500); margin-top: 2px;">Belajar atur kas &amp; akuntansi santai tiap hari</div>
        </div>
        <span class="badge badge-blue">Service &amp; Educate</span>
      </div>

      <div class="edu-scroll">
        ${Kasera.EDU_ARTICLES.map(art => `
          <button class="edu-item" onclick="Kasera.openEduModal('${art.id}')">
            <div class="edu-icon">${art.icon}</div>
            <div style="min-width: 0; flex: 1;">
              <div class="edu-title">${art.title}</div>
              <div class="edu-meta">${art.tag} • ${art.readTime}</div>
            </div>
            <span style="color: var(--blue-600); font-weight: 800;">›</span>
          </button>
        `).join('')}
      </div>

      <div class="partner-slot">
        <div>
          <strong>✨ Ruang Mitra &amp; Artikel UMKM</strong><br/>
          <span>Punya tips bisnis? Kirim tulisan atau pasang promo brand di sini.</span>
        </div>
        <button class="btn btn-outline btn-sm" style="flex-shrink:0;" onclick="Kasera.showToast('Info kerja sama & open submission artikel tersedia di kasera.id')">Info</button>
      </div>
    </div>
  `;
};