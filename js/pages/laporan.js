/* =========================================================
   HALAMAN: LAPORAN AKUNTANSI OTOMATIS, PENYUSUTAN & SKOR KUR
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderLaporan = function () {
  const { reportTab } = Kasera.state;
  const { isKasirMode, isPro, profile, equipment } = Kasera.state.data;
  const sum = Kasera.getSummary();
  const isLoss = sum.untungBersih < 0;

  if (isKasirMode) {
    return `
      <div class="card" style="text-align:center; padding: 36px 20px;">
        <div style="font-size: 40px; margin-bottom: 10px;">🔒</div>
        <h3 style="margin-bottom: 6px;">Laporan Khusus Pemilik</h3>
        <p style="font-size: 13px; color: var(--slate-500); line-height: 1.5; margin-bottom: 16px;">
          Saat Mode Kasir aktif, karyawan tidak dapat melihat total laba bersih, rincian penyusutan aset, atau mengekspor laporan keuangan.
        </p>
        <button class="btn btn-outline btn-sm" onclick="Kasera.switchTab('pengaturan')">
          Buka Pengaturan Demo
        </button>
      </div>
    `;
  }

  let bodyHtml = '';

  if (reportTab === 'laba') {
    bodyHtml = `
      <div class="card" style="margin-bottom: 14px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:10px;">
          <div>
            <div style="font-size: 16px; font-weight: 800;">Laporan Laba Rugi UMKM</div>
            <div style="font-size: 12px; color: var(--slate-500);">${profile.businessName} • Desember 2026</div>
          </div>
          <span class="badge-pro">PRO REPORT</span>
        </div>

        <div style="font-size:11px; font-weight:800; color:var(--slate-400); letter-spacing:0.6px; margin-top:6px;">PEMASUKAN</div>
        <div class="report-row">
          <span>Total Penjualan &amp; Pemasukan</span>
          <strong style="color: var(--green-600);">${Kasera.formatRp(sum.totalMasuk)}</strong>
        </div>

        <div style="font-size:11px; font-weight:800; color:var(--slate-400); letter-spacing:0.6px; margin-top:11px;">BIAYA USAHA &amp; PENYUSUTAN</div>
        <div class="report-row">
          <span>Belanja Barang Dagang</span>
          <span>(${Kasera.formatRp(sum.kulakan)})</span>
        </div>
        <div class="report-row">
          <span>Listrik, Air &amp; Operasional</span>
          <span>(${Kasera.formatRp(sum.operasional)})</span>
        </div>
        <div class="report-row">
          <span>Gaji Karyawan</span>
          <span>(${Kasera.formatRp(sum.gaji)})</span>
        </div>
        <div class="report-row" style="background: var(--blue-50); padding: 8px 10px; border-radius: 10px; margin: 4px 0;">
          <div>
            <span style="font-weight: 700; color: var(--blue-600);">Penyusutan Peralatan (${equipment.length} aset)</span>
            <div style="font-size: 10.5px; color: var(--slate-500);">Cadangan ganti alat rusak tiap bulan</div>
          </div>
          <div style="text-align:right;">
            <strong style="color: var(--blue-600);">(${Kasera.formatRp(sum.totalPenyusutan)})</strong>
            <div><button class="section-link" style="font-size:10.5px;" onclick="Kasera.openStokModal('peralatan')">Atur %</button></div>
          </div>
        </div>

        <div class="report-row total ${isLoss ? 'loss' : ''}">
          <span>${isLoss ? 'Rugi Bersih Usaha' : 'Laba Bersih Usaha'}</span>
          <span>${Kasera.formatRp(sum.untungBersih)}</span>
        </div>

        <div class="info-banner" style="margin-top: 12px; margin-bottom: 0;">
          🏠 <strong>Pemisahan Uang Pribadi (Prive):</strong> Pengambilan pribadi bulan ini sebesar <strong>${Kasera.formatRp(sum.totalAmbilPribadi)}</strong> dipisah otomatis. Di balik layar, Kasera tetap mencatat jurnal penyesuaian penyusutan agar laba tidak semu.
        </div>
      </div>

      ${!isPro ? `
        <div class="card" style="margin-bottom: 14px; background: var(--yellow-100); border-color: #F5DC87;">
          <div style="font-size: 13px; font-weight: 800; color: var(--navy-900); margin-bottom: 4px;">
            ✨ Paket Gratis vs Kasera Pro
          </div>
          <p style="font-size: 12px; color: var(--navy-700); line-height: 1.45; margin-bottom: 10px;">
            Pencatatan harian selalu gratis. Upgrade ke <strong>Kasera Pro</strong> untuk mengunduh laporan Laba Rugi resmi (PDF &amp; Excel) siap lampirkan ke bank.
          </p>
          <button class="btn btn-yellow btn-sm btn-block" onclick="Kasera.openProModal('Laporan Laba Rugi & Ekspor PDF/Excel')">
            Coba Mode Demo Pro
          </button>
        </div>
      ` : ''}

      <div class="grid-2 no-print">
        <button class="btn btn-outline" onclick="Kasera.handleExportPDF()">
          📄 PDF <span class="badge-pro">PRO</span>
        </button>
        <button class="btn btn-primary" onclick="Kasera.handleExportCSV()">
          📊 Excel <span class="badge-pro">PRO</span>
        </button>
      </div>
    `;
  } else if (reportTab === 'arus') {
    bodyHtml = `
      <div class="card" style="margin-bottom: 14px;">
        <div style="font-size: 16px; font-weight: 800; margin-bottom: 10px;">Ringkasan Arus Kas &amp; Bank</div>
        <div class="report-row">
          <span>Total Uang Masuk</span>
          <strong style="color: var(--green-600);">+ ${Kasera.formatRp(sum.totalMasuk)}</strong>
        </div>
        <div class="report-row">
          <span>Total Uang Keluar (Termasuk Pribadi)</span>
          <strong style="color: var(--red-600);">- ${Kasera.formatRp(sum.totalKeluarAll)}</strong>
        </div>
        <div class="report-row total">
          <span>Sisa Kas Bersih</span>
          <span>${Kasera.formatRp(sum.saldoTunai + sum.saldoQRIS)}</span>
        </div>
      </div>

      <div class="card" style="margin-bottom: 14px;">
        <div style="font-size: 15px; font-weight: 800; margin-bottom: 8px;">Posisi Saldo Saat Ini</div>
        <div class="report-row">
          <span>💵 Uang Laci (Tunai)</span>
          <strong>${Kasera.formatRp(sum.saldoTunai)}</strong>
        </div>
        <div class="report-row">
          <span>📱 Rekening &amp; QRIS</span>
          <strong>${Kasera.formatRp(sum.saldoQRIS)}</strong>
        </div>
        <div class="report-row">
          <span>🔎 Mutasi Belum Dicatat</span>
          <button class="section-link" onclick="Kasera.openReviewBankModal()">
            ${sum.pendingBank.length > 0 ? `${sum.pendingBank.length} perlu ditinjau` : 'Semua sudah cocok ✓'}
          </button>
        </div>
      </div>

      <div class="card">
        <div style="font-size: 14px; font-weight: 800; margin-bottom: 6px;">⚙️ Alur Akuntansi di Balik Layar</div>
        <p style="font-size: 12px; color: var(--slate-500); line-height: 1.55;">
          Setiap catatan harian di Kasera otomatis dikelompokkan mengikuti siklus akuntansi: <strong>Jurnal Harian → Penyesuaian Penyusutan Aset → Neraca Lajur → Laporan Laba Rugi &amp; Arus Kas</strong>, sehingga pedagang tidak perlu pusing dengan istilah debit-kredit.
        </p>
      </div>
    `;
  } else {
    const statusText = sum.kurScore >= 75 ? 'Siap Ajukan KUR Bank' : 'Perlu Perapihan Kas';
    bodyHtml = `
      <div class="card-blue" style="margin-bottom: 14px;">
        <div style="font-size: 12.5px; opacity: 0.9; font-weight: 600;">Indikator Kesehatan Usaha &amp; KUR</div>
        <div style="display:flex; align-items:baseline; gap:8px; margin-top:4px;">
          <span style="font-size: 38px; font-weight: 800;">${sum.kurScore}</span>
          <span style="font-size: 14.5px; opacity: 0.88; font-weight: 700;">/ 100 • ${statusText}</span>
        </div>
        <div class="kur-meter">
          <div class="kur-meter-fill" style="width: ${sum.kurScore}%;"></div>
        </div>
        <div style="font-size: 11.5px; opacity: 0.92;">
          Dihitung dari rutinitas catatan harian, laba bersih setelah penyusutan, pemisahan uang pribadi, dan rasio kasbon.
        </div>
      </div>

      <div class="card" style="margin-bottom: 14px;">
        <div class="section-head">
          <span class="section-title">Simulasi Plafon KUR Aman</span>
          <span class="badge-pro">PRO</span>
        </div>
        ${isPro ? `
          <div style="background: var(--blue-50); border-radius: 14px; padding: 14px; margin-bottom: 12px;">
            <div style="font-size: 12px; color: var(--slate-500);">Rekomendasi Pinjaman Maksimal</div>
            <div style="font-size: 23px; font-weight: 800; color: var(--blue-600); margin-top: 2px;">
              ${Kasera.formatRp(sum.plafonAman)}
            </div>
            <div style="font-size: 12px; color: var(--navy-700); margin-top: 4px;">
              Estimasi cicilan ~${Kasera.formatRp(sum.plafonAman / 24)}/bln (tenor 24 bln, aman di bawah 30% laba bulanan).
            </div>
          </div>
          <div style="font-size: 12.5px; color: var(--navy-700); line-height: 1.65;">
            ✅ Pemasukan &amp; pengeluaran tercatat rutin.<br>
            ✅ Penyusutan peralatan sudah dihitung (${Kasera.formatRp(sum.totalPenyusutan)}/bln).<br>
            ✅ Uang pribadi terpisah dari biaya operasional.<br>
            💡 <strong>Saran:</strong> Tagih kasbon terlambat agar arus kas tunai makin kuat sebelum survei bank.
          </div>
        ` : `
          <p style="font-size: 13px; color: var(--slate-500); line-height: 1.5; margin-bottom: 12px;">
            Buka rekomendasi plafon pinjaman aman, tips menaikkan skor, dan cetak paket PDF siap diajukan ke bank.
          </p>
          <button class="btn btn-yellow btn-block" onclick="Kasera.openProModal('Analisis & Paket Laporan KUR')">
            Buka dengan Kasera Pro
          </button>
        `}
      </div>
    `;
  }

  return `
    <div class="pill-row" style="margin-bottom: 14px;">
      <button class="pill ${reportTab === 'laba' ? 'active' : ''}" onclick="Kasera.setReportTab('laba')">Laba Rugi</button>
      <button class="pill ${reportTab === 'arus' ? 'active' : ''}" onclick="Kasera.setReportTab('arus')">Arus Kas</button>
      <button class="pill ${reportTab === 'kur' ? 'active' : ''}" onclick="Kasera.setReportTab('kur')">Skor KUR</button>
    </div>
    ${bodyHtml}
  `;
};