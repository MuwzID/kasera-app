/* =========================================================
   KASERA v4.1 — SET IKON DUOTONE & HELPER KOMPONEN UI
   ========================================================= */

window.Kasera = window.Kasera || {};

/* 36 Ikon Duotone Biru-Kuning Sesuai Kasera Icon Set */
Kasera.ICONS = {
  tunai: `<rect x="3" y="6.5" width="18" height="11" rx="3" stroke="#1261C9"/><circle cx="12" cy="12" r="2.6" fill="#F8BA1A"/><circle cx="6.5" cy="12" r="1" fill="#1261C9" stroke="none"/><circle cx="17.5" cy="12" r="1" fill="#1261C9" stroke="none"/>`,
  qris: `<rect x="6" y="3" width="12" height="18" rx="3" stroke="#1261C9"/><rect x="8.8" y="6.2" width="2.4" height="2.4" rx="0.5" fill="#1261C9" stroke="none"/><rect x="12.8" y="6.2" width="2.4" height="2.4" rx="0.5" fill="#1261C9" stroke="none"/><rect x="8.8" y="10.2" width="2.4" height="2.4" rx="0.5" fill="#1261C9" stroke="none"/><rect x="12.8" y="10.2" width="2.4" height="2.4" rx="0.5" fill="#F8BA1A" stroke="none"/><line x1="9.5" y1="16.5" x2="14.5" y2="16.5" stroke="#1261C9"/>`,
  nota: `<path d="M6 4h12v16l-2.2-1.6L13.5 20 12 18.4 10.5 20l-2.3-1.6L6 20V4z" stroke="#1261C9"/><line x1="9" y1="8.5" x2="15" y2="8.5" stroke="#1261C9"/><line x1="9" y1="12" x2="15" y2="12" stroke="#1261C9"/><line x1="9" y1="15.2" x2="12.5" y2="15.2" stroke="#F8BA1A" stroke-width="2.6"/>`,
  scan: `<path d="M4.5 8V6A1.5 1.5 0 0 1 6 4.5h2M19.5 8V6A1.5 1.5 0 0 0 18 4.5h-2M4.5 16v2A1.5 1.5 0 0 0 6 19.5h2M19.5 16v2a1.5 1.5 0 0 1-1.5 1.5h-2" stroke="#1261C9"/><line x1="8" y1="12" x2="16" y2="12" stroke="#F8BA1A" stroke-width="2.8"/>`,
  tip: `<path d="M9.5 17h5M10.2 20h3.6M8.5 13.8A5.5 5.5 0 1 1 15.5 13.8c-.7.6-1 1.4-1 2.2h-5c0-.8-.3-1.6-1-2.2z" stroke="#1261C9"/><circle cx="12" cy="9.6" r="1.8" fill="#F8BA1A" stroke="none"/>`,
  bel: `<path d="M18 15.5H6l1.3-2.2V10a4.7 4.7 0 0 1 9.4 0v3.3l1.3 2.2zM10.3 18.3a2 2 0 0 0 3.4 0" stroke="#1261C9"/><circle cx="17.5" cy="6.2" r="2.3" fill="#F8BA1A" stroke="none"/>`,
  cari: `<circle cx="10.8" cy="10.8" r="6" stroke="#1261C9"/><line x1="15.4" y1="15.4" x2="20" y2="20" stroke="#1261C9"/><circle cx="10.8" cy="10.8" r="1.8" fill="#F8BA1A" stroke="none"/>`,
  buku: `<rect x="5.5" y="3.5" width="13" height="17" rx="2.5" stroke="#1261C9"/><path d="M13.5 3.5v5.5l1.7-1.2 1.7 1.2V3.5z" fill="#F8BA1A" stroke="none"/><line x1="8.8" y1="12" x2="14.5" y2="12" stroke="#1261C9"/><line x1="8.8" y1="15.5" x2="15.2" y2="15.5" stroke="#1261C9"/>`,
  kilau: `<path d="M10.5 4.2l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7 1.7-4.6z" fill="#F8BA1A" stroke="#1261C9"/><path d="M18.3 5v4.2M16.2 7.1h4.2" stroke="#1261C9"/>`,
  perisai: `<path d="M12 3.5L5.5 6.2v5.3c0 4.2 2.8 7.5 6.5 9 3.7-1.5 6.5-4.8 6.5-9V6.2L12 3.5z" fill="#FFE599" stroke="#1261C9"/><path d="M9.2 11.8l2 2 3.8-3.8" stroke="#1261C9"/>`,
  centang: `<circle cx="12" cy="12" r="8.2" fill="#FFE599" stroke="#1261C9"/><path d="M8.8 12.2l2.2 2.2 4.4-4.4" stroke="#1261C9"/>`,
  tick: `<path d="M5.5 12.5l4.2 4.2L18.8 7.6" stroke="#1261C9" stroke-width="2.6"/>`,
  grafik: `<line x1="6.5" y1="19" x2="6.5" y2="13.5" stroke="#1261C9" stroke-width="3"/><line x1="12" y1="19" x2="12" y2="9.5" stroke="#1261C9" stroke-width="3"/><line x1="17.5" y1="19" x2="17.5" y2="5.5" stroke="#F8BA1A" stroke-width="3"/>`,
  bank: `<path d="M3.5 19.5h17M4.5 9.5h15L12 4.5 4.5 9.5zM7.2 10v9.5M12 10v9.5M16.8 10v9.5" stroke="#1261C9"/><circle cx="12" cy="7.5" r="1.2" fill="#F8BA1A" stroke="none"/>`,
  kardus: `<path d="M12 3.8l7.5 4.2v8L12 20.2 4.5 16V8L12 3.8zM4.5 8L12 12.2 19.5 8M12 12.2v8" stroke="#1261C9"/><path d="M8.5 5.8l7.2 4.1" stroke="#F8BA1A" stroke-width="2.8"/>`,
  petir: `<path d="M13.2 3.5L6.5 13h4.8l-.8 7.5L17.5 11h-4.8l.5-7.5z" fill="#F8BA1A" stroke="#1261C9"/>`,
  tim: `<circle cx="9.2" cy="8.5" r="3" stroke="#1261C9"/><path d="M3.8 19a5.4 5.4 0 0 1 10.8 0" stroke="#1261C9"/><circle cx="16.2" cy="9.5" r="2.2" fill="#F8BA1A" stroke="#1261C9"/><path d="M15.8 14.3a4.2 4.2 0 0 1 4.4 4.7" stroke="#1261C9"/>`,
  toko: `<path d="M4.5 9.5L6 4.5h12l1.5 5c0 1.4-1.1 2.4-2.5 2.4s-2.5-1-2.5-2.4c0 1.4-1.1 2.4-2.5 2.4s-2.5-1-2.5-2.4c0 1.4-1.1 2.4-2.5 2.4S4.5 10.9 4.5 9.5z" stroke="#1261C9"/><path d="M5.8 11.8V19.5h12.4v-7.7" stroke="#1261C9"/><rect x="10" y="14.2" width="4" height="5.3" rx="0.8" fill="#F8BA1A" stroke="none"/>`,
  perkakas: `<path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8l-4.6 4.6a1.8 1.8 0 0 0 2.6 2.6l4.6-4.6a4.5 4.5 0 0 0 5.8-5.8l-2.3 2.3-2.6-2.6 2.3-2.3z" stroke="#1261C9"/><circle cx="6.2" cy="17.8" r="1.2" fill="#F8BA1A" stroke="none"/>`,
  dokumen: `<path d="M6.5 3.8h7.2l4.3 4.3v12.1H6.5V3.8zM13.5 3.8v4.5H18" stroke="#1261C9"/><line x1="9.5" y1="12" x2="15" y2="12" stroke="#1261C9"/><line x1="9.5" y1="15.5" x2="14.5" y2="15.5" stroke="#F8BA1A" stroke-width="2.6"/>`,
  rumah: `<path d="M3.8 11L12 4.2 20.2 11M5.8 9.8V19.5h12.4V9.8" stroke="#1261C9"/><rect x="10" y="14" width="4" height="5.5" rx="0.8" fill="#F8BA1A" stroke="none"/>`,
  koin: `<circle cx="12" cy="12" r="8.2" stroke="#1261C9"/><circle cx="12" cy="12" r="4.6" fill="#F8BA1A" stroke="#1261C9"/>`,
  jam: `<circle cx="12" cy="13" r="6.8" stroke="#1261C9"/><path d="M5.2 6.8L7.5 4.5M18.8 6.8L16.5 4.5M12 9.5V13l2.6 1.6" stroke="#1261C9"/><circle cx="12" cy="13" r="1.4" fill="#F8BA1A" stroke="none"/>`,
  gembok: `<rect x="5.5" y="10.5" width="13" height="9.2" rx="2.8" stroke="#1261C9"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" stroke="#1261C9"/><circle cx="12" cy="15.1" r="1.5" fill="#F8BA1A" stroke="none"/>`,
  naik: `<polyline points="19.5 7.5 13 14 9.5 10.5 4.5 15.5" stroke="#1261C9"/><polyline points="14.8 7.5 19.5 7.5 19.5 12.2" stroke="#1261C9"/><circle cx="4.8" cy="15.5" r="1.8" fill="#F8BA1A" stroke="none"/>`,
  peringatan: `<path d="M12 4L3.8 19h16.4L12 4z" fill="#FFE599" stroke="#1261C9"/><line x1="12" y1="9.8" x2="12" y2="13.8" stroke="#1261C9"/><circle cx="12" cy="16.4" r="1" fill="#1261C9" stroke="none"/>`,
  'panah-kanan': `<line x1="5" y1="12" x2="18.5" y2="12" stroke="#1261C9"/><polyline points="13.5 7 18.5 12 13.5 17" stroke="#1261C9"/>`,
  kembali: `<polyline points="15 5.5 8.5 12 15 18.5" stroke="#1261C9"/>`,
  chat: `<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H10l-4.2 3.4V16H7a2.5 2.5 0 0 1-2.5-2.5v-7z" stroke="#1261C9"/><circle cx="9.2" cy="10" r="1.1" fill="#1261C9" stroke="none"/><circle cx="12" cy="10" r="1.2" fill="#F8BA1A" stroke="none"/><circle cx="14.8" cy="10" r="1.1" fill="#1261C9" stroke="none"/>`,
  'teman-ai': `<defs><linearGradient id="seraGradIco" x1="15%" y1="10%" x2="88%" y2="88%"><stop offset="0%" stop-color="#76D5FF"/><stop offset="100%" stop-color="#1E60E6"/></linearGradient></defs><path d="M8.2 2.9h7.6c3.8 0 6 2.2 6 6v3.6c0 3.8-2.2 6-6 6H10c-1.7 1.7-4 3.1-6.9 3.3-.4 0-.5-.3-.3-.6 1.2-1.2 1.9-2.6 1.9-3.9-1.7-1.1-2.6-3-2.6-5.5V8.9c0-3.8 2.2-6 6-6z" fill="url(#seraGradIco)" stroke="none"/><path d="M18.5 3.8q0 2.1 2 2.1-2 0-2 2.1 0-2.1-2-2.1 2 0 2-2.1z" fill="#FFCA28" stroke="none"/><circle cx="8.5" cy="11.1" r="2.8" fill="#FFFFFF" stroke="none"/><circle cx="15.5" cy="11.1" r="2.8" fill="#FFFFFF" stroke="none"/><circle cx="8.1" cy="10.5" r="1.35" fill="#132E96" stroke="none"/><circle cx="15.1" cy="10.5" r="1.35" fill="#132E96" stroke="none"/><circle cx="7.6" cy="10" r="0.5" fill="#FFFFFF" stroke="none"/><circle cx="14.6" cy="10" r="0.5" fill="#FFFFFF" stroke="none"/>`,
  beranda: `<rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="#1261C9"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" fill="#F8BA1A" stroke="#1261C9"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#1261C9"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#1261C9"/>`,
  keranjang: `<path d="M3 5h2.5l2.2 9.5a1.2 1.2 0 0 0 1.2.9h8.8a1.2 1.2 0 0 0 1.2-.9L20.5 8H6.5" stroke="#1261C9"/><circle cx="9.5" cy="19.2" r="1.6" fill="#F8BA1A" stroke="none"/><circle cx="17" cy="19.2" r="1.6" fill="#F8BA1A" stroke="none"/>`,
  menu: `<line x1="4.5" y1="7" x2="19.5" y2="7" stroke="#1261C9" stroke-width="2.6"/><line x1="4.5" y1="12" x2="15" y2="12" stroke="#F8BA1A" stroke-width="2.6"/><line x1="4.5" y1="17" x2="19.5" y2="17" stroke="#1261C9" stroke-width="2.6"/>`,
  plus: `<path d="M12 5v14M5 12h14" stroke="#1261C9" stroke-width="2.6"/>`,
  user: `<circle cx="12" cy="8.2" r="3.6" fill="#FFE599" stroke="#1261C9"/><path d="M5 19.5a7 7 0 0 1 14 0" stroke="#1261C9"/>`,
  email: `<path d="M4.2 7.2L12 12.6l7.8-5.4" fill="#FFE599" stroke="#1261C9"/><rect x="3.5" y="5.5" width="17" height="13" rx="3" stroke="#1261C9"/>`,
  pengaturan: `<circle cx="12" cy="12" r="3" fill="#F8BA1A" stroke="#1261C9"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="#1261C9"/>`,
};

Kasera.icon = function (name, size = 20, boxed = false) {
  const inner = Kasera.ICONS[name] || Kasera.ICONS.koin;
  const svg = `<span class="ks-ico"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${inner}</svg></span>`;
  if (!boxed) return svg;
  const cls = boxed === 'sm' ? 'ks-ico-box sm' : (boxed === 'lg' ? 'ks-ico-box lg' : 'ks-ico-box');
  return `<span class="${cls}">${svg}</span>`;
};

Kasera.escapeHtml = function (str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

Kasera.formatRp = function (num) {
  const val = Math.round(Number(num) || 0);
  const prefix = val < 0 ? '-Rp ' : 'Rp ';
  return prefix + Math.abs(val).toLocaleString('id-ID');
};

Kasera.formatCompactRp = function (num) {
  const val = Number(num) || 0;
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  if (abs >= 1000000000) {
    return `${sign}Rp ${(abs / 1000000000).toFixed(2).replace('.', ',').replace(/,00$/, '')} M`;
  }
  if (abs >= 1000000) {
    return `${sign}Rp ${(abs / 1000000).toFixed(2).replace('.', ',').replace(/0$/, '').replace(/,$/, '')} jt`;
  }
  if (abs >= 1000) {
    return `${sign}Rp ${Math.round(abs / 1000)} rb`;
  }
  return `${sign}Rp ${Math.round(abs)}`;
};

Kasera.formatShortChart = function (num) {
  const val = Number(num) || 0;
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  if (abs >= 1000000) {
    return `${sign}${(abs / 1000000).toFixed(1).replace('.', ',')}jt`;
  }
  if (abs >= 1000) {
    return `${sign}${Math.round(abs / 1000)}rb`;
  }
  return `${sign}${Math.round(abs)}`;
};

Kasera.formatDateShort = function (iso) {
  if (!iso) return '-';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const day = parseInt(parts[2], 10);
  const month = months[parseInt(parts[1], 10) - 1] || '';
  return `${day} ${month} ${parts[0]}`;
};

Kasera.getGreeting = function () {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

Kasera.getInitials = function (name) {
  const words = String(name || 'KS').trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return words[0].slice(0, 2).toUpperCase();
};

Kasera.renderAvatarContent = function (avatarUrl, fallbackName) {
  if (avatarUrl) {
    return `<img src="${avatarUrl}" alt="Foto Profil" />`;
  }
  return Kasera.escapeHtml(Kasera.getInitials(fallbackName));
};

Kasera.getCategoryIconName = function (cat) {
  const map = {
    'Penjualan Tunai': 'tunai',
    'Penjualan QRIS': 'qris',
    'Pelunasan Faktur': 'nota',
    'Modal Tambahan': 'bank',
    'Pemasukan Lain': 'kilau',
    'Belanja Stok': 'kardus',
    'Listrik & Air': 'petir',
    'Gaji Karyawan': 'tim',
    'Operasional Toko': 'toko',
    'Bayar Tagihan': 'dokumen',
    'Ambil Uang Pribadi': 'rumah'
  };
  return map[cat] || 'koin';
};

Kasera.getCategoryIcon = function (cat, size = 20) {
  return Kasera.icon(Kasera.getCategoryIconName(cat), size);
};

Kasera.getStatusBadgeClass = function (status) {
  const map = {
    Dikirim: 'badge-blue',
    'Jatuh Tempo': 'badge-red',
    Lunas: 'badge-green',
    Draft: 'badge-amber'
  };
  return map[status] || 'badge-blue';
};

Kasera.renderCategoryChips = function () {
  const wrap = document.getElementById('txCategoryChips');
  const priveHint = document.getElementById('priveHint');
  if (!wrap) return;

  const list = Kasera.CATEGORIES[Kasera.state.selectedTxType] || [];
  if (!list.includes(Kasera.state.selectedTxCategory)) {
    Kasera.state.selectedTxCategory = list[0] || '';
  }

  wrap.innerHTML = list
    .map((cat) => {
      const selected = cat === Kasera.state.selectedTxCategory ? 'selected' : '';
      return `
        <button type="button" class="chip ${selected}" style="display:inline-flex; align-items:center; gap:6px;" onclick="Kasera.selectTxCategory('${Kasera.escapeHtml(cat)}')">
          ${Kasera.getCategoryIcon(cat, 16)} ${Kasera.escapeHtml(cat)}
        </button>
      `;
    })
    .join('');

  if (priveHint) {
    priveHint.classList.toggle('hidden', Kasera.state.selectedTxCategory !== 'Ambil Uang Pribadi');
  }
};

Kasera.renderStokModalBody = function () {
  const body = document.getElementById('stokModalBody');
  if (!body) return;

  const tab = Kasera.state.stokTab;
  const { inventory, equipment } = Kasera.state.data;
  const sum = Kasera.getSummary();

  const tabSwitch = `
    <div class="pill-row" style="margin-bottom: 12px;">
      <button type="button" class="pill ${tab === 'dagang' ? 'active' : ''}" onclick="Kasera.openStokModal('dagang')">Barang Dagang</button>
      <button type="button" class="pill ${tab === 'peralatan' ? 'active' : ''}" onclick="Kasera.openStokModal('peralatan')">Peralatan &amp; Susut</button>
    </div>
  `;

  if (tab === 'dagang') {
    body.innerHTML = `
      ${tabSwitch}
      <div class="info-banner" style="margin-bottom: 12px;">
        Total nilai persediaan saat ini: <strong>${Kasera.formatRp(sum.totalStokNilai)}</strong>
      </div>
      <div class="list-stack" style="gap: 9px;">
        ${inventory.map((item) => {
          const isLow = item.qty <= item.minQty;
          return `
            <div class="card" style="padding: 12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
              <div style="display:flex; align-items:center; gap:10px;">
                ${Kasera.icon(isLow ? 'peringatan' : 'kardus', 20, 'sm')}
                <div>
                  <div style="font-size:13.5px; font-weight:700;">${Kasera.escapeHtml(item.name)}</div>
                  <div style="font-size:11.5px; color:var(--slate-500);">
                    Modal ${Kasera.formatRp(item.buyPrice)}/${item.unit} •
                    <strong style="color:${isLow ? '#DC3545' : '#138A57'};">${isLow ? 'Menipis' : 'Aman'}</strong>
                  </div>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:7px;">
                <button type="button" class="mini-act-btn" onclick="Kasera.adjustStock('${item.id}', -1)">-</button>
                <strong style="min-width:44px; text-align:center; font-size:12.5px;">${item.qty} ${item.unit}</strong>
                <button type="button" class="mini-act-btn green" onclick="Kasera.adjustStock('${item.id}', 1)">+</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  body.innerHTML = `
    ${tabSwitch}
    <div class="info-banner" style="margin-bottom: 12px;">
      Total penyusutan bulanan otomatis masuk Laba Rugi: <strong>${Kasera.formatRp(sum.totalPenyusutan)}/bln</strong>
    </div>
    <div class="list-stack" style="gap: 9px;">
      ${equipment.map((eq) => {
        const monthly = Math.round((eq.value * eq.depreciationPct) / 100);
        return `
          <div class="card" style="padding: 12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span class="inline-title-ico" style="font-size:13.5px; font-weight:700;">
                ${Kasera.icon('perkakas', 18)} ${Kasera.escapeHtml(eq.name)}
              </span>
              <span class="badge badge-blue">${eq.depreciationPct}% / bln</span>
            </div>
            <div style="font-size:12px; color:var(--slate-500); margin-bottom:8px;">
              Harga beli: ${Kasera.formatRp(eq.value)} • Susut: <strong>${Kasera.formatRp(monthly)}/bln</strong>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${[1, 2, 3, 4, 5].map((pct) => `
                <button type="button" class="mini-act-btn ${eq.depreciationPct === pct ? 'green' : ''}" onclick="Kasera.updateDepreciation('${eq.id}', ${pct})">
                  ${pct}%
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};

Kasera.renderNotifModalBody = function () {
  const body = document.getElementById('notifModalBody');
  if (!body) return;

  const sum = Kasera.getSummary();
  const items = [];

  sum.overdueSales.forEach((inv) => {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px; border-color:#FECACA; background:#FFF7F7;">
        <div class="inline-title-ico" style="font-size:13px; font-weight:700; color:#B91C1C;">
          ${Kasera.icon('jam', 17)} Piutang Jatuh Tempo: ${Kasera.escapeHtml(inv.partner)}
        </div>
        <div style="font-size:12px; color:var(--slate-500); margin:4px 0 8px;">${inv.code} • ${Kasera.formatRp(inv.amount)}</div>
        <button type="button" class="mini-act-btn green" onclick="Kasera.closeModal('notifModal'); Kasera.switchTab('penjualan')">Lihat Penjualan</button>
      </div>
    `);
  });

  sum.overduePurchases.forEach((bil) => {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px; border-color:#FDE68A; background:#FFFBEB;">
        <div class="inline-title-ico" style="font-size:13px; font-weight:700; color:#92400E;">
          ${Kasera.icon('nota', 17)} Tagihan Grosir: ${Kasera.escapeHtml(bil.partner)}
        </div>
        <div style="font-size:12px; color:var(--slate-500); margin:4px 0 8px;">${bil.code} • ${Kasera.formatRp(bil.amount)}</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.switchTab('pembelian')">Lihat Pembelian</button>
      </div>
    `);
  });

  sum.lowStockItems.forEach((stk) => {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px;">
        <div class="inline-title-ico" style="font-size:13px; font-weight:700;">
          ${Kasera.icon('kardus', 17)} Stok Menipis: ${Kasera.escapeHtml(stk.name)}
        </div>
        <div style="font-size:12px; color:var(--slate-500); margin:4px 0 8px;">Sisa ${stk.qty} ${stk.unit} (batas aman ${stk.minQty} ${stk.unit})</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.openStokModal('dagang')">Kelola Stok</button>
      </div>
    `);
  });

  if (sum.pendingBank.length > 0) {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px;">
        <div class="inline-title-ico" style="font-size:13px; font-weight:700;">
          ${Kasera.icon('cari', 17)} ${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau
        </div>
        <div style="font-size:12px; color:var(--slate-500); margin:4px 0 8px;">Catat otomatis agar saldo buku sama dengan bank.</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.openReviewBankModal()">Tinjau Sekarang</button>
      </div>
    `);
  }

  body.innerHTML = items.length
    ? items.join('')
    : '<p style="text-align:center; font-size:13px; color:var(--slate-500); padding:18px 0;">Semua aman! Tidak ada pengingat mendesak hari ini.</p>';
};

Kasera.renderReviewBankBody = function () {
  const body = document.getElementById('reviewBankBody');
  if (!body) return;

  const list = Kasera.state.data.pendingBank;
  if (list.length === 0) {
    body.innerHTML = '<p style="text-align:center; font-size:13px; color:var(--slate-500); padding:18px 0;">Semua mutasi rekening sudah cocok dengan catatan kas.</p>';
    return;
  }

  body.innerHTML = list.map((item) => `
    <div class="card" style="padding:12px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
        <strong style="font-size:13.5px;">${Kasera.escapeHtml(item.title)}</strong>
        <strong style="font-size:13.5px; color:${item.type === 'masuk' ? '#138A57' : '#DC3545'};">
          ${item.type === 'masuk' ? '+' : '-'} ${Kasera.formatRp(item.amount)}
        </strong>
      </div>
      <div style="font-size:12px; color:var(--slate-500); margin-bottom:10px;">${Kasera.escapeHtml(item.desc)}</div>
      <button type="button" class="btn btn-primary btn-sm btn-block" onclick="Kasera.recordPendingBank('${item.id}')">
        Catat ke Kas &amp; Bank
      </button>
    </div>
  `).join('');
};

Kasera.renderAiChatBox = function () {
  const box = document.getElementById('aiChatBox');
  if (!box) return;

  box.innerHTML = Kasera.state.aiMessages
    .map((m) => `<div class="ai-bubble ${m.sender}">${m.text}</div>`)
    .join('');
  box.scrollTop = box.scrollHeight;
};