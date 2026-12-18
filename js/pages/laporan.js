/* =========================================================
   HALAMAN: LAPORAN LABA RUGI, ARUS KAS & SKOR KUR (v4.1)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderLaporan = function () {
  const { reportTab } = Kasera.state;
  const { isKasirMode, isPro, profile, equipment } = Kasera.state.data;
  const sum = Kasera.getSummary();
  const isLoss = sum.untungBersih < 0;

  const headerHtml = `
    <div class="v4-top-bar">
      <div style="display:flex; align-items:center; gap:10px;">
        <button class="v4-circle-btn" style="width:36px; height:36px;" onclick="Kasera.goBackFromSettings()" title="Kembali">
          ${Kasera.icon('kembali', 18)}
        </button>
        <h1 class="v4-page-title" style="font-size:21px;">Laporan Keuangan</h1>
      </div>
      <span class="badge-pro">PRO REPORT</span>
    </div>
  `;

  if (isKasirMode) {
    return `
      ${headerHtml}
      <div class="card" style="text-align:center; padding: 34px 20px;">
        <div style="display:flex; justify-content:center; margin-bottom:12px;">
          ${Kasera.icon('gembok', 30, 'lg')}
        </div>
        <h3 style="margin-bottom: 6px;">Laporan Khusus Pemilik</h3>
        <p style="font-size: 13px; color: var(--slate-500); line-height: 1.5; margin-bottom: 16px;">
          Saat Mode Privasi PIN aktif, total laba bersih, rincian penyusutan alat, dan ekspor laporan disembunyikan untuk pemilik.
        </p>
        <button class="btn btn-outline btn-sm" onclick="Kasera.switchTab('pengaturan')">
          Kembali ke Lainnya
        </button>
      </div>
    `;
  }

  let bodyHtml = '';

  if (reportTab === 'laba') {
    bodyHtml = `
      <div class="card" style="margin-bottom: 14px;">
        <div style="margin-bottom:10px;">
          <div style="font-size: 16px; font-weight: 800;">Laporan Laba Rugi UMKM</div>
          <div style="font-size: 12px; color: var(--slate-500);">${Kasera.escapeHtml(profile.businessName)} • ${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</div>
        </div>

        <div style="font-size:11px; font-weight:700; color:var(--slate-400); letter-spacing:0.6px; margin-top:6px;">PEMASUKAN</div>
        <div class="report-row">
          <span>Total Penjualan &amp; Pemasukan</span>
          <strong style="color:#138A57;">${Kasera.formatRp(sum.totalMasuk)}</strong>
        </div>

        <div style="font-size:11px; font-weight:700; color:var(--slate-400); letter-spacing:0.6px; margin-top:11px;">BIAYA USAHA &amp; PENYUSUTAN</div>
        <div class="report-row">
          <span>Belanja Barang Dagang</span>
          <span>(${Kasera.formatRp(sum.kulakan)})</span>
        </div>
        <div class="report-row">
          <span>Listrik, Air &amp; Operasional</span>
          <span>(${Kasera.formatRp(sum.operasional)})</span>
        </div>
        <div class="report-row">
          <span>Upah Bantuan Usaha</span>
          <span>(${Kasera.formatRp(sum.gaji)})</span>
        </div>
        <div class="report-row" style="background:#EFF6FF; padding:8px 10px; border-radius:10px; margin:4px 0;">
          <div>
            <span style="font-weight:700; color:var(--blue-600);">Penyusutan Peralatan (${equipment.length} aset)</span>
            <div style="font-size:10.5px; color:var(--slate-500);">Cadangan ganti alat rusak tiap bulan</div>
          </div>
          <div style="text-align:right;">
            <strong style="color:var(--blue-600);">(${Kasera.formatRp(sum.totalPenyusutan)})</strong>
            <div><button class="section-link" style="font-size:10.5px;" onclick="Kasera.openStokModal('peralatan')">Atur %</button></div>
          </div>
        </div>

        <div class="report-row total ${isLoss ? 'loss' : ''}">
          <span>${isLoss ? 'Rugi Bersih Usaha' : 'Laba Bersih Usaha'}</span>
          <span>${Kasera.formatRp(sum.untungBersih)}</span>
        </div>

        <div class="info-banner" style="margin-top: 12px; margin-bottom: 0; display:flex; align-items:flex-start; gap:8px;">
          ${Kasera.icon('rumah', 18)}
          <span><strong>Uang Pribadi Terpisah:</strong> Pengambilan pribadi sebesar <strong>${Kasera.formatRp(sum.totalAmbilPribadi)}</strong> tidak mencampuri perhitungan laba usaha.</span>
        </div>
      </div>

      ${!isPro ? `
        <div class="card" style="margin-bottom: 14px; background: #FFF8DC; border-color: #F5DC87;">
          <div class="inline-title-ico" style="font-size: 13px; font-weight: 800; margin-bottom: 5px;">
            ${Kasera.icon('kilau', 16)} Paket Gratis vs Kasera Pro
          </div>
          <p style="font-size: 12px; color: var(--navy-700); line-height: 1.45; margin-bottom: 10px;">
            Aktifkan <strong>Kasera Pro</strong> untuk mengunduh rekap Laba Rugi &amp; Arus Kas (PDF &amp; Excel) sebagai arsip administrasi usaha.
          </p>
          <button class="btn btn-yellow btn-sm btn-block" onclick="Kasera.openProModal('Ekspor Laporan Laba Rugi PDF/Excel')">
            Mulai Trial 7 Hari Gratis
          </button>
        </div>
      ` : ''}

      <div class="grid-2 no-print" style="gap:10px;">
        <button class="btn btn-outline inline-title-ico" style="justify-content:center;" onclick="Kasera.handleExportPDF()">
          ${Kasera.icon('dokumen', 16)} PDF <span class="badge-pro">PRO</span>
        </button>
        <button class="btn btn-primary inline-title-ico" style="justify-content:center;" onclick="Kasera.handleExportCSV()">
          Excel <span class="badge-pro">PRO</span>
        </button>
      </div>
    `;
  } else if (reportTab === 'arus') {
    bodyHtml = `
      <div class="card" style="margin-bottom: 14px;">
        <div style="font-size: 16px; font-weight: 800; margin-bottom: 10px;">Ringkasan Arus Kas &amp; Bank</div>
        <div class="report-row">
          <span>Total Uang Masuk</span>
          <strong style="color:#138A57;">+ ${Kasera.formatRp(sum.totalMasuk)}</strong>
        </div>
        <div class="report-row">
          <span>Total Uang Keluar (Termasuk Pribadi)</span>
          <strong style="color:#DC3545;">- ${Kasera.formatRp(sum.totalKeluarAll)}</strong>
        </div>
        <div class="report-row total">
          <span>Total Saldo Kas &amp; Bank</span>
          <span>${Kasera.formatRp(sum.totalKasBank)}</span>
        </div>
      </div>

      <div class="card">
        <div style="font-size: 15px; font-weight: 800; margin-bottom: 8px;">Posisi Saldo Saat Ini</div>
        <div class="report-row">
          <span class="inline-title-ico">${Kasera.icon('tunai', 16)} Uang Laci (Tunai)</span>
          <strong>${Kasera.formatRp(sum.saldoTunai)}</strong>
        </div>
        <div class="report-row">
          <span class="inline-title-ico">${Kasera.icon('qris', 16)} Rekening &amp; QRIS</span>
          <strong>${Kasera.formatRp(sum.saldoQRIS)}</strong>
        </div>
        <div class="report-row" style="border-bottom:none;">
          <span class="inline-title-ico">${Kasera.icon('cari', 16)} Mutasi Belum Dicatat</span>
          <button class="section-link" onclick="Kasera.openReviewBankModal()">
            ${sum.pendingBank.length > 0 ? `${sum.pendingBank.length} perlu ditinjau` : 'Semua cocok'}
          </button>
        </div>
      </div>
    `;
  } else {
    const statusText = sum.adminScore >= 75 ? 'Administrasi Rapi' : 'Perlu Perapihan Kas';
    bodyHtml = `
      <div class="hero-kas-card" style="cursor:default;">
        <div style="font-size: 12.5px; opacity: 0.9; font-weight: 600;">Indikator Internal Kesiapan Administrasi</div>
        <div style="display:flex; align-items:baseline; gap:8px; margin-top:4px;">
          <span style="font-size: 38px; font-weight: 800;">${sum.adminScore}</span>
          <span style="font-size: 14px; opacity: 0.9; font-weight: 700;">/ 100 • ${statusText}</span>
        </div>
        <div class="kur-meter">
          <div class="kur-meter-fill" style="width: ${sum.adminScore}%;"></div>
        </div>
        <div style="font-size: 11.5px; opacity: 0.92;">
          Dihitung dari konsistensi catatan harian, laba bersih setelah penyusutan, pemisahan uang pribadi, dan status piutang.
        </div>
      </div>

      <div class="card">
        <div class="section-head">
          <span class="section-title">Cek Kelengkapan Pembukuan</span>
          <span class="badge-pro">PRO</span>
        </div>
        ${isPro ? `
          <div style="background:#EFF6FF; border-radius:14px; padding:14px; margin-bottom:12px;">
            <div style="font-size:12px; font-weight:700; color:var(--blue-600);">Status Kerapian Catatan Usaha</div>
            <div style="font-size:12.5px; color:var(--navy-700); margin-top:4px; line-height:1.45;">
              Indikator ini adalah penilaian internal untuk membantu memantau kerapian pencatatan dan arsip laporan bulanan usaha Anda.
            </div>
          </div>
          <div class="list-stack" style="gap:7px; font-size:12.5px; color:var(--navy-700);">
            <div class="inline-title-ico">${Kasera.icon('centang', 16)} Pencatatan kas rutin &amp; terstruktur.</div>
            <div class="inline-title-ico">${Kasera.icon('centang', 16)} Penyusutan alat diperhitungkan (${Kasera.formatRp(sum.totalPenyusutan)}/bln).</div>
            <div class="inline-title-ico">${Kasera.icon('centang', 16)} Uang pribadi terpisah dari kas usaha.</div>
          </div>
        ` : `
          <p style="font-size: 13px; color: var(--slate-500); line-height: 1.5; margin-bottom: 12px;">
            Buka ringkasan kerapian pembukuan dan ekspor rekap laporan PDF/Excel untuk arsip administrasi usahamu.
          </p>
          <button class="btn btn-yellow btn-block" onclick="Kasera.openProModal('Analisis & Ekspor Laporan Usaha')">
            Buka dengan Kasera Pro
          </button>
        `}
      </div>
    `;
  }

  return `
    ${headerHtml}
    <div class="pill-row" style="margin-bottom: 14px;">
      <button class="pill ${reportTab === 'laba' ? 'active' : ''}" onclick="Kasera.setReportTab('laba')">Laba Rugi</button>
      <button class="pill ${reportTab === 'arus' ? 'active' : ''}" onclick="Kasera.setReportTab('arus')">Arus Kas</button>
      <button class="pill ${reportTab === 'admin' ? 'active' : ''}" onclick="Kasera.setReportTab('admin')">Kesiapan Admin</button>
    </div>
    ${bodyHtml}
  `;
};