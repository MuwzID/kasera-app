/* =========================================================
   HALAMAN: LAINNYA (MENU LENGKAP, DEMO P2MW & SERA AI v4.1)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderLainnya = function () {
  const { profile, isPro, isKasirMode, auditLogs, staff } = Kasera.state.data;

  return `
    <!-- Header -->
    <div class="v4-top-bar">
      <h1 class="v4-page-title">Lainnya</h1>
      ${isPro ? '<span class="badge-pro">KASERA PRO</span>' : '<span class="badge badge-blue">Gratis</span>'}
    </div>

    <!-- Kartu Profil Usaha -->
    <div class="card" style="margin-bottom: 14px; display:flex; align-items:center; gap: 13px;">
      <div class="v4-avatar" style="width:50px; height:50px; font-size:16px;">
        ${Kasera.getInitials(profile.businessName)}
      </div>
      <div style="min-width:0; flex:1;">
        <div style="font-size:15.5px; font-weight:800;">${Kasera.escapeHtml(profile.businessName)}</div>
        <div style="font-size:12px; color:var(--slate-500);">${Kasera.escapeHtml(profile.ownerName)} • ${Kasera.escapeHtml(profile.businessType)}</div>
      </div>
    </div>

    <!-- Grid 2x2 Pintasan Modul Utama -->
    <div class="lainnya-grid">
      <button class="lainnya-tile" onclick="Kasera.switchTab('laporan')">
        ${Kasera.icon('grafik', 22, true)}
        <div class="lainnya-tile-title">Laporan &amp; KUR</div>
        <div class="lainnya-tile-sub">Laba rugi, arus kas, skor KUR</div>
      </button>

      <button class="lainnya-tile" onclick="Kasera.openStokModal('dagang')">
        ${Kasera.icon('kardus', 22, true)}
        <div class="lainnya-tile-title">Stok Barang</div>
        <div class="lainnya-tile-sub">Pantau &amp; ubah stok jualan</div>
      </button>

      <button class="lainnya-tile" onclick="Kasera.openStokModal('peralatan')">
        ${Kasera.icon('perkakas', 22, true)}
        <div class="lainnya-tile-title">Peralatan &amp; Susut</div>
        <div class="lainnya-tile-sub">Atur aset &amp; % penyusutan</div>
      </button>

      <button class="lainnya-tile" onclick="Kasera.openEduModal('edu-1')">
        ${Kasera.icon('buku', 22, true)}
        <div class="lainnya-tile-title">Edukasi UMKM</div>
        <div class="lainnya-tile-sub">Panduan kas &amp; akuntansi</div>
      </button>
    </div>

    <!-- Panel Kontrol Demo P2MW -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="inline-title-ico" style="font-size: 14px; font-weight: 800; margin-bottom: 6px; color: var(--blue-600);">
        ${Kasera.icon('petir', 18)} Panel Simulasi Demo (P2MW)
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Aktifkan Kasera Pro (Demo)</div>
          <div class="setting-desc">Buka Scan Nota AI, Tagih WA, &amp; Ekspor Laporan KUR</div>
        </div>
        <label class="switch">
          <input type="checkbox" ${isPro ? 'checked' : ''} onchange="Kasera.toggleProMode(this.checked)">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Simulasi Mode Kasir Anti-Curang</div>
          <div class="setting-desc">Sembunyikan laba bersih &amp; kunci tombol hapus nota</div>
        </div>
        <label class="switch">
          <input type="checkbox" ${isKasirMode ? 'checked' : ''} onchange="Kasera.toggleKasirMode(this.checked)">
          <span class="slider"></span>
        </label>
      </div>
    </div>

    <!-- Pengguna & Peran -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <div>
          <span class="section-title inline-title-ico">${Kasera.icon('tim', 19)} Pengguna &amp; Peran</span>
          <div style="font-size: 11px; color: var(--slate-500); margin-top:2px;">Kelola karyawan, peran akses &amp; gaji</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="Kasera.openStaffModal()">+ Tambah</button>
      </div>

      <div class="list-stack" style="gap: 8px;">
        ${staff.map((s) => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding: 9px 11px; background:#F4F9FF; border-radius: 13px;">
            <div>
              <div style="font-size: 13px; font-weight: 700;">
                ${Kasera.escapeHtml(s.name)} <span style="font-weight:600; color:var(--blue-600);">• ${Kasera.escapeHtml(s.role)}</span>
              </div>
              <div style="font-size: 11px; color: var(--slate-500);">
                ${Kasera.escapeHtml(s.access)}${s.salary > 0 ? ` • Gaji ${Kasera.formatRp(s.salary)}/bln` : ''}
              </div>
            </div>
            ${s.salary > 0
              ? `<button class="btn btn-primary btn-sm" onclick="Kasera.payStaffSalary('${s.id}')">Catat Gaji</button>`
              : '<span class="badge badge-blue">Admin</span>'}
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Bantuan, Sera AI & Privasi -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="inline-title-ico" style="font-size: 14px; font-weight: 800; margin-bottom: 6px;">
        ${Kasera.icon('tip', 18)} Bantuan &amp; Informasi
      </div>

      <button class="menu-btn-row" onclick="Kasera.openAiModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('teman-ai', 18, 'sm')}
          <div>
            <div class="setting-title">Tanya Sera AI</div>
            <div class="setting-desc">Asisten pintar analisis laba, stok &amp; skor KUR</div>
          </div>
        </div>
        ${Kasera.icon('panah-kanan', 16)}
      </button>

      <button class="menu-btn-row" onclick="Kasera.openGuideModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('buku', 18, 'sm')}
          <div>
            <div class="setting-title">Panduan Penggunaan Aplikasi</div>
            <div class="setting-desc">Langkah cepat memakai Kasera untuk pengguna baru</div>
          </div>
        </div>
        ${Kasera.icon('panah-kanan', 16)}
      </button>

      <button class="menu-btn-row" onclick="Kasera.openPrivacyModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('perisai', 18, 'sm')}
          <div>
            <div class="setting-title">Kebijakan &amp; Privasi</div>
            <div class="setting-desc">Perlindungan data usaha (Standar Play Store)</div>
          </div>
        </div>
        ${Kasera.icon('panah-kanan', 16)}
      </button>
    </div>

    <!-- CCTV Catatan (Audit Log) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <span class="section-title inline-title-ico">${Kasera.icon('perisai', 18)} CCTV Catatan (Audit Log)</span>
        <span class="badge-pro">PRO</span>
      </div>
      <div class="list-stack" style="gap: 8px;">
        ${auditLogs.slice(0, 5).map((log) => `
          <div style="font-size: 12px; padding-bottom: 8px; border-bottom: 1px solid #EEF5FF;">
            <div style="font-weight: 700; color: var(--navy-900);">${Kasera.escapeHtml(log.action)}</div>
            <div style="font-size: 11px; color: var(--slate-500);">${Kasera.escapeHtml(log.actor)} • ${Kasera.escapeHtml(log.time)}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Aksi Akun -->
    <div class="grid-2" style="gap: 10px;">
      <button class="btn btn-outline" onclick="Kasera.handleResetDemo()">Reset Data Demo</button>
      <button class="btn btn-danger-soft" onclick="Kasera.logout()">Keluar</button>
    </div>
  `;
};