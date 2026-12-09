/* =========================================================
   HALAMAN: PENGATURAN (PENGGUNA & PERAN, PANDUAN, PRIVASI)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderPengaturan = function () {
  const { profile, isPro, isKasirMode, auditLogs, staff } = Kasera.state.data;

  return `
    <!-- Kartu Profil Usaha -->
    <div class="card" style="margin-bottom: 14px; display:flex; align-items:center; gap: 14px;">
      <div class="avatar-circle" style="width:52px; height:52px; font-size:18px; background:var(--blue-600); color:#FFF;">
        ${Kasera.getInitials(profile.businessName)}
      </div>
      <div style="min-width:0; flex:1;">
        <div style="font-size:16px; font-weight:800;">${profile.businessName}</div>
        <div style="font-size:12px; color:var(--slate-500);">${profile.ownerName} • ${profile.businessType}</div>
        <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap;">
          ${isPro ? '<span class="badge-pro">KASERA PRO AKTIF</span>' : '<span class="badge badge-blue">Paket Gratis</span>'}
          <span class="badge badge-green">Service &amp; Educate</span>
        </div>
      </div>
    </div>

    <!-- Panel Kontrol Demo P2MW -->
    <div class="card" style="margin-bottom: 14px;">
      <div style="font-size: 14px; font-weight: 800; margin-bottom: 4px; color: var(--blue-600);">
        ⚡ Panel Simulasi Demo (P2MW)
      </div>

      <div class="setting-row">
        <div>
          <div class="setting-title">Aktifkan Kasera Pro (Demo)</div>
          <div class="setting-desc">Buka Foto Nota AI, Tagih WA, &amp; Ekspor Laporan KUR</div>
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

    <!-- Pengguna & Peran (Pengaturan Karyawan & Gaji) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <div>
          <span class="section-title">👥 Pengguna &amp; Peran</span>
          <div style="font-size: 11px; color: var(--slate-500);">Kelola karyawan, peran akses &amp; gaji rutin</div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="Kasera.openStaffModal()">+ Tambah</button>
      </div>

      <div class="list-stack" style="gap: 8px;">
        ${staff.map(s => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding: 9px 11px; background: var(--blue-50); border-radius: 13px;">
            <div>
              <div style="font-size: 13px; font-weight: 800;">${s.name} <span style="font-weight:600; color:var(--blue-600);">• ${s.role}</span></div>
              <div style="font-size: 11px; color: var(--slate-500);">${s.access}${s.salary > 0 ? ` • Gaji ${Kasera.formatRp(s.salary)}/bln` : ''}</div>
            </div>
            ${s.salary > 0 ? `<button class="btn btn-primary btn-sm" onclick="Kasera.payStaffSalary('${s.id}')">Catat Gaji</button>` : '<span class="badge badge-blue">Admin</span>'}
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Bantuan, Panduan & Legalitas Play Store -->
    <div class="card" style="margin-bottom: 14px;">
      <div style="font-size: 14px; font-weight: 800; margin-bottom: 4px;">📖 Bantuan &amp; Informasi</div>

      <button class="menu-btn-row" onclick="Kasera.openGuideModal()">
        <div>
          <div class="setting-title">Panduan Penggunaan Aplikasi</div>
          <div class="setting-desc">Langkah mudah mulai pakai Kasera untuk pengguna baru</div>
        </div>
        <span style="font-weight:800; color:var(--blue-600);">›</span>
      </button>

      <button class="menu-btn-row" onclick="Kasera.openStokModal('peralatan')">
        <div>
          <div class="setting-title">Pengaturan Peralatan &amp; Penyusutan</div>
          <div class="setting-desc">Atur daftar aset alat &amp; persentase susut bulanan</div>
        </div>
        <span style="font-weight:800; color:var(--blue-600);">›</span>
      </button>

      <button class="menu-btn-row" onclick="Kasera.openPrivacyModal()">
        <div>
          <div class="setting-title">Kebijakan &amp; Privasi</div>
          <div class="setting-desc">Perlindungan data usaha &amp; hak pengguna (Standar Play Store)</div>
        </div>
        <span style="font-weight:800; color:var(--blue-600);">›</span>
      </button>
    </div>

    <!-- CCTV Catatan (Audit Log) -->
    <div class="card" style="margin-bottom: 14px;">
      <div class="section-head">
        <span class="section-title">CCTV Catatan (Audit Log)</span>
        <span class="badge-pro">PRO</span>
      </div>
      <div class="list-stack" style="gap: 8px;">
        ${auditLogs.slice(0, 5).map(log => `
          <div style="font-size: 12px; padding-bottom: 8px; border-bottom: 1px solid #EEF5FF;">
            <div style="font-weight: 700; color: var(--navy-900);">${log.action}</div>
            <div style="font-size: 11px; color: var(--slate-500);">${log.actor} • ${log.time}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Aksi Akun -->
    <div class="grid-2">
      <button class="btn btn-outline" onclick="Kasera.handleResetDemo()">Reset Data Demo</button>
      <button class="btn btn-danger-soft" onclick="Kasera.logout()">Keluar</button>
    </div>
  `;
};