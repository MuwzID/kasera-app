/* =========================================================
   HALAMAN: BERANDA (v4.3 — FOTO PP, NOTIF & PENGATURAN)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderBeranda = function () {
  const { profile, isKasirMode, monthlyHistory, inventory } = Kasera.state.data;
  const sum = Kasera.getSummary();
  const proActive = typeof Kasera.isProActive === 'function' ? Kasera.isProActive() : !!Kasera.state.data.isPro;
  const daysLeft = typeof Kasera.getTrialDaysLeft === 'function' ? Kasera.getTrialDaysLeft() : 7;

  const ownerLabel = isKasirMode ? 'Kasir Rina' : profile.ownerName;
  const chartData = [
    ...monthlyHistory,
    { month: 'Des', net: sum.untungBersih, highlight: true }
  ];
  const maxAbs = Math.max(...chartData.map((d) => Math.abs(d.net)), 1000000);

  const avatarHtml = typeof Kasera.renderAvatarContent === 'function'
    ? Kasera.renderAvatarContent(isKasirMode ? '' : profile.avatar, ownerLabel)
    : Kasera.escapeHtml(Kasera.getInitials(ownerLabel));

  return `
    <!-- Top Header: Avatar PP + Salam + Notifikasi & Pengaturan -->
    <div class="v4-top-bar">
      <div class="v4-profile-left">
        <button type="button" class="v4-avatar" title="Edit Profil & Foto" onclick="Kasera.openProfileModal()">
          ${avatarHtml}
        </button>
        <div style="min-width:0;">
          <div class="v4-greet-title">${Kasera.getGreeting()}, ${Kasera.escapeHtml(ownerLabel)}</div>
          <div class="v4-greet-sub">
            <span>${Kasera.escapeHtml(profile.businessName)} • @${Kasera.escapeHtml(profile.username || 'kasera')}</span>
            ${proActive ? `<span class="badge-pro">PRO ${daysLeft}H</span>` : ''}
          </div>
        </div>
      </div>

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

    ${isKasirMode ? `
      <div class="info-banner" style="margin-bottom:12px; display:flex; align-items:center; gap:8px;">
        ${Kasera.icon('gembok', 18)}
        <span><strong>Mode Kasir Aktif:</strong> Laba bersih &amp; tombol hapus catatan dikunci otomatis.</span>
      </div>
    ` : ''}

    <!-- Kartu Utama: Total Kas & Bank -->
    <div class="hero-kas-card" onclick="Kasera.switchTab('kasbank')">
      <div class="hero-kas-top">
        <span class="hero-kas-label">Total Kas &amp; Bank</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.92;">
          <path d="M3.5 19.5h17M4.5 9.5h15L12 4.5 4.5 9.5zM7.2 10v9.5M12 10v9.5M16.8 10v9.5"></path>
          <circle cx="12" cy="7.5" r="1.2" fill="#FFD13B" stroke="none"></circle>
        </svg>
      </div>

      <div class="hero-kas-amount">
        ${isKasirMode ? 'Rp ••••••' : Kasera.formatCompactRp(sum.totalKasBank)}
      </div>

      <div class="hero-kas-pill">
        <span class="inline-title-ico">${Kasera.icon('tunai', 15)} Tunai ${Kasera.formatCompactRp(sum.saldoTunai)}</span>
        <span style="opacity:0.3;">|</span>
        <span class="inline-title-ico">${Kasera.icon('qris', 15)} Bank ${Kasera.formatCompactRp(sum.saldoQRIS)}</span>
      </div>
    </div>

    <!-- Grid 2x2: Pemasukan, Pengeluaran, Piutang, Utang -->
    <div class="grid-2" style="gap: 10px; margin-bottom: 10px;">
      <div class="v4-stat-card" onclick="Kasera.switchTab('kasbank')">
        <div class="v4-stat-label">Pemasukan</div>
        <div class="v4-stat-val green">${Kasera.formatCompactRp(sum.totalMasuk)}</div>
        <div class="v4-stat-sub green">${(Kasera.state.data.transactions || []).filter((t) => t.type === 'masuk').length} transaksi masuk</div>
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
        <span class="qa-tile">${Kasera.icon('nota', 24)}</span>
        <span class="qa-label">Faktur</span>
      </button>

      <button class="qa-item" onclick="Kasera.openInvoiceModal('pembelian')">
        <span class="qa-tile">${Kasera.icon('jam', 24)}</span>
        <span class="qa-label">Tagihan</span>
      </button>

      <button class="qa-item" onclick="Kasera.triggerScanNota()">
        <span class="qa-tile">${Kasera.icon('scan', 24)}</span>
        <span class="qa-label">Scan</span>
      </button>

      <button class="qa-item" onclick="Kasera.openTxModal('masuk')">
        <span class="qa-tile">${Kasera.icon('plus', 24)}</span>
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
        <span class="due-alert-ico">${Kasera.icon('bel', 20)}</span>
        <div>
          <div class="due-alert-title">${sum.totalDueCount} tagihan jatuh tempo minggu ini</div>
          <div class="due-alert-sub">Total ${Kasera.formatCompactRp(sum.totalDueAmount)} • Ingatkan pelanggan</div>
        </div>
      </button>
    ` : ''}

    <!-- Mutasi Rekening Perlu Ditinjau -->
    ${sum.pendingBank.length > 0 ? `
      <button class="review-banner" onclick="Kasera.openReviewBankModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('cari', 19, 'sm')}
          <div>
            <strong>${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</strong>
            <span>Transfer QRIS / potongan admin bank belum masuk kas</span>
          </div>
        </div>
        <span class="badge badge-amber">Tinjau</span>
      </button>
    ` : ''}

    <!-- Ringkasan Stok Barang Dagang & Peralatan -->
    <div class="stok-banner">
      <div class="stok-top">
        <div>
          <div class="inline-title-ico" style="font-size:14px; font-weight:800;">
            ${Kasera.icon('kardus', 19)} Stok Barang Dagang
          </div>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">Terpisah dari peralatan usaha &amp; penyusutan</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="Kasera.openStokModal('dagang')">Kelola</button>
      </div>

      <div class="stok-chip-row">
        ${inventory.map((item) => {
          const isLow = item.qty <= item.minQty;
          return `
            <div class="stok-mini-card ${isLow ? 'low' : ''}">
              <div class="stok-mini-name">${Kasera.escapeHtml(item.name)}</div>
              <div class="stok-mini-qty">
                <span>${item.qty} ${item.unit}</span>
                ${isLow ? Kasera.icon('peringatan', 14) : ''}
              </div>
              <div style="font-size:10px; color:var(--slate-500); margin-top:1px;">${isLow ? 'Stok menipis' : 'Aman'}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="stok-foot">
        <span>Nilai stok: <strong>${Kasera.formatCompactRp(sum.totalStokNilai)}</strong></span>
        <button class="section-link inline-title-ico" onclick="Kasera.openStokModal('peralatan')">
          ${Kasera.icon('perkakas', 14)} Peralatan &amp; Susut ${Kasera.icon('panah-kanan', 13)}
        </button>
      </div>
    </div>

    <!-- Edukasi Keuangan UMKM (Educate) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <div>
          <span class="section-title inline-title-ico">${Kasera.icon('buku', 19)} Edukasi Keuangan UMKM</span>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">Belajar atur kas &amp; akuntansi santai</div>
        </div>
        <span class="badge badge-blue">Educate</span>
      </div>

      <div class="edu-scroll">
        ${Kasera.EDU_ARTICLES.map((art) => `
          <button class="edu-item" onclick="Kasera.openEduModal('${art.id}')">
            ${Kasera.icon(art.icon, 20, true)}
            <div style="min-width:0; flex:1;">
              <div class="edu-title">${art.title}</div>
              <div class="edu-meta">${art.tag} • ${art.readTime}</div>
            </div>
            ${Kasera.icon('panah-kanan', 16)}
          </button>
        `).join('')}
      </div>
    </div>

    <div class="card" style="background: linear-gradient(135deg, #EFF6FF 0%, #FFFBEB 100%); border-color: #BFDBFE;">
      <div class="section-head">
        <div>
          <span class="section-title inline-title-ico">${Kasera.icon('tim', 19)} Kasera Community</span>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">Pendampingan &amp; jejaring sesama pelaku UMKM</div>
        </div>
        <span class="badge-pro">PRO + COMMUNITY</span>
      </div>

      <div class="list-stack" style="gap:7px; font-size:12px; color:var(--navy-700); margin-bottom:12px;">
        <div class="inline-title-ico">${Kasera.icon('centang', 15)} Semua fitur penuh <strong>Kasera Pro</strong> (Scan Nota, PDF/Excel, Sera AI).</div>
        <div class="inline-title-ico">${Kasera.icon('centang', 15)} Akses grup diskusi &amp; sharing sesama pemilik usaha mikro.</div>
        <div class="inline-title-ico">${Kasera.icon('centang', 15)} Sesi <strong>Klinik Pembukuan Santai</strong> &amp; tanya jawab rutin bareng tim.</div>
      </div>

      ${proActive && typeof Kasera.getProCycle === 'function' && Kasera.getProCycle() === 'community' ? `
        <a
          class="btn btn-primary btn-sm btn-block inline-title-ico"
          style="justify-content:center; text-decoration:none;"
          href="https://wa.me/6285727282287?text=Halo%20Tim%20Kasera,%20saya%20anggota%20Paket%20Pro%20%2B%20Community%20ingin%20gabung%20grup%20komunitas"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${Kasera.icon('chat', 15)} Masuk Grup Komunitas UMKM
        </a>
      ` : `
        <button type="button" class="btn btn-primary btn-sm btn-block" onclick="Kasera.openCommunityPlan()">
          Aktifkan Bundel Pro + Community • Rp 40.000/bln
        </button>
      `}
    </div>
  `;
};