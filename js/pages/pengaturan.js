/* =========================================================
   HALAMAN: LAINNYA (MODUL & EDUKASI) & PENGATURAN (TERPISAH)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

/* ----- TAB LAINNYA: FOKUS MODUL BISNIS, EDUKASI & SERA AI ----- */
Kasera.pages.renderLainnya = function () {
  const sum = Kasera.getSummary();

  return `
    <!-- Header -->
    <div class="v4-top-bar">
      <h1 class="v4-page-title">Lainnya</h1>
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

    <!-- Grid 2x2 Modul Utama -->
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

      <button class="lainnya-tile" onclick="Kasera.triggerScanNota()">
        ${Kasera.icon('scan', 22, true)}
        <div class="lainnya-tile-title">Scan Nota AI</div>
        <div class="lainnya-tile-sub">Foto struk belanja otomatis</div>
      </button>
    </div>

    <!-- Asisten AI & Bantuan -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="inline-title-ico" style="font-size: 14px; font-weight: 800; margin-bottom: 6px;">
        ${Kasera.icon('tip', 18)} Asisten &amp; Panduan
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
    </div>

    <!-- Daftar Artikel Edukasi Keuangan (Service & Educate) -->
    <div class="card">
      <div class="section-head">
        <div>
          <span class="section-title inline-title-ico">${Kasera.icon('buku', 19)} Edukasi Keuangan UMKM</span>
          <div style="font-size:11px; color:var(--slate-500); margin-top:2px;">Bacaan singkat atur kas &amp; akuntansi santai</div>
        </div>
        <span class="badge badge-blue">Service &amp; Educate</span>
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
  `;
};

/* ----- HALAMAN PENGATURAN: TERPISAH DARI LAINNYA ----- */
Kasera.pages.renderPengaturan = function () {
  const { profile, isKasirMode, soundEnabled, auditLogs, staff } = Kasera.state.data;
  const proActive = Kasera.isProActive();
  const daysLeft = Kasera.getTrialDaysLeft();

  return `
    <!-- Header dengan Tombol Kembali -->
    <div class="v4-top-bar">
      <div style="display:flex; align-items:center; gap:10px;">
        <button class="v4-circle-btn" style="width:36px; height:36px;" onclick="Kasera.goBackFromSettings()" title="Kembali">
          ${Kasera.icon('kembali', 18)}
        </button>
        <h1 class="v4-page-title" style="font-size:21px;">Pengaturan</h1>
      </div>
      ${proActive
        ? `<span class="badge-pro">PRO TRIAL • ${daysLeft}H</span>`
        : '<span class="badge badge-blue">Gratis</span>'}
    </div>

    <!-- Kartu Profil Usaha (Klik untuk Ganti Foto PP, Nama & Username) -->
    <button type="button" class="card profile-card-btn" onclick="Kasera.openProfileModal()">
      <div class="v4-avatar" style="width:52px; height:52px; font-size:17px;">
        ${Kasera.renderAvatarContent(profile.avatar, profile.ownerName)}
      </div>
      <div style="min-width:0; flex:1;">
        <div style="font-size:15px; font-weight:800; color:var(--navy-900);">${Kasera.escapeHtml(profile.businessName)}</div>
        <div style="font-size:12px; color:var(--slate-500); margin-top:2px;">
          ${Kasera.escapeHtml(profile.ownerName)} • <strong>@${Kasera.escapeHtml(profile.username || 'kasera')}</strong>
        </div>
        <div style="font-size:11px; color:var(--blue-600); font-weight:700; margin-top:3px;">
          ${isKasirMode ? 'Edit profil terkunci (Mode Privasi Kasir)' : 'Ketuk untuk ubah nama, username & foto profil ›'}
        </div>
      </div>
    </button>

    <!-- Paket Trial 7 Hari & Preferensi Aplikasi -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="inline-title-ico" style="font-size: 14px; font-weight: 800; margin-bottom: 6px; color: var(--blue-600);">
        ${Kasera.icon('petir', 18)} Paket &amp; Preferensi Aplikasi
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Trial Kasera Pro (7 Hari Gratis)</div>
          <div class="setting-desc">
            ${proActive
              ? `Aktif • Sisa ${daysLeft} hari. Buka Kamera Scan Nota AI, Tagih WA &amp; Ekspor KUR`
              : 'Coba gratis 7 hari fitur Kamera Scan Nota AI, Tagih WA &amp; Ekspor KUR'}
          </div>
        </div>
        <label class="switch">
          <input type="checkbox" ${proActive ? 'checked' : ''} onchange="Kasera.toggleProTrial(this.checked)">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Suara Ketukan UI</div>
          <div class="setting-desc">Efek suara halus saat mengetuk tombol &amp; menyimpan catatan</div>
        </div>
        <label class="switch">
          <input type="checkbox" ${soundEnabled !== false ? 'checked' : ''} onchange="Kasera.toggleSound(this.checked)">
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Mode Privasi Kasir (Kunci PIN)</div>
          <div class="setting-desc">
            Sembunyikan saldo &amp; laba bersih, serta kunci hapus nota. Butuh PIN Pemilik untuk menonaktifkan.
          </div>
          ${!isKasirMode ? `
            <button type="button" class="pin-inline-btn" onclick="Kasera.openPinModal('change')">
              Atur PIN Pemilik (Bawaan: 1234)
            </button>
          ` : `
            <div style="font-size:11px; color:#1261C9; font-weight:700; margin-top:4px;">
              Aktif • Geser sakelar &amp; masukkan PIN untuk keluar
            </div>
          `}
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
          <div class="staff-row">
            <div style="min-width:0;">
              <div style="font-size: 13px; font-weight: 700;">
                ${Kasera.escapeHtml(s.name)} <span style="font-weight:600; color:var(--blue-600);">• ${Kasera.escapeHtml(s.role)}</span>
              </div>
              <div style="font-size: 11px; color: var(--slate-500); margin-top:2px;">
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

    <!-- Keamanan & Privasi -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <span class="section-title inline-title-ico">${Kasera.icon('perisai', 18)} Keamanan &amp; Audit Log</span>
        <span class="badge-pro">PRO</span>
      </div>

      <div class="list-stack" style="gap: 8px; margin-bottom: 10px;">
        ${auditLogs.slice(0, 5).map((log) => `
          <div style="font-size: 12px; padding-bottom: 8px; border-bottom: 1px solid #EEF5FF;">
            <div style="font-weight: 700; color: var(--navy-900);">${Kasera.escapeHtml(log.action)}</div>
            <div style="font-size: 11px; color: var(--slate-500);">${Kasera.escapeHtml(log.actor)} • ${Kasera.escapeHtml(log.time)}</div>
          </div>
        `).join('')}
      </div>

      <button class="menu-btn-row" onclick="Kasera.openPrivacyModal()">
        <div style="display:flex; align-items:center; gap:10px;">
          ${Kasera.icon('perisai', 18, 'sm')}
          <div>
            <div class="setting-title">Kebijakan &amp; Privasi</div>
            <div class="setting-desc">Perlindungan data usaha &amp; keamanan akun</div>
          </div>
        </div>
        ${Kasera.icon('panah-kanan', 16)}
      </button>
    </div>

    <!-- Aksi Akun -->
    <div class="grid-2" style="gap: 10px;">
      <button class="btn btn-outline" onclick="Kasera.handleResetDemo()">Atur Ulang Data</button>
      <button class="btn btn-danger-soft" onclick="Kasera.logout()">Keluar</button>
    </div>
  `;
};