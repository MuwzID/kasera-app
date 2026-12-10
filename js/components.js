/* =========================================================
   KASERA v4 — HELPER FORMATTER & KOMPONEN UI REUSABLE
   ========================================================= */

window.Kasera = window.Kasera || {};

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

Kasera.getCategoryIcon = function (cat) {
  const map = {
    'Penjualan Tunai': '💵',
    'Penjualan QRIS': '📱',
    'Pelunasan Faktur': '🧾',
    'Modal Tambahan': '🏦',
    'Pemasukan Lain': '✨',
    'Belanja Stok': '📦',
    'Listrik & Air': '⚡',
    'Gaji Karyawan': '👥',
    'Operasional Toko': '🛠️',
    'Bayar Tagihan': '📑',
    'Ambil Uang Pribadi': '🏠'
  };
  return map[cat] || '💰';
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
      return `<button type="button" class="chip ${selected}" onclick="Kasera.selectTxCategory('${Kasera.escapeHtml(cat)}')">${Kasera.getCategoryIcon(cat)} ${Kasera.escapeHtml(cat)}</button>`;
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
      <button type="button" class="pill ${tab === 'dagang' ? 'active' : ''}" onclick="Kasera.openStokModal('dagang')">📦 Barang Dagang</button>
      <button type="button" class="pill ${tab === 'peralatan' ? 'active' : ''}" onclick="Kasera.openStokModal('peralatan')">🔧 Peralatan &amp; Susut</button>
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
              <div>
                <div style="font-size:13.5px; font-weight:800;">${Kasera.escapeHtml(item.name)}</div>
                <div style="font-size:11.5px; color:var(--slate-500);">
                  Modal ${Kasera.formatRp(item.buyPrice)}/${item.unit} •
                  <strong style="color:${isLow ? '#DC3545' : '#138A57'};">${isLow ? 'Menipis' : 'Aman'}</strong>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:7px;">
                <button type="button" class="mini-act-btn" onclick="Kasera.adjustStock('${item.id}', -1)">-</button>
                <strong style="min-width:44px; text-align:center; font-size:13px;">${item.qty} ${item.unit}</strong>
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
              <strong style="font-size:13.5px;">${Kasera.escapeHtml(eq.name)}</strong>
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
        <div style="font-size:13px; font-weight:800; color:#B91C1C;">⏰ Piutang Jatuh Tempo: ${Kasera.escapeHtml(inv.partner)}</div>
        <div style="font-size:12px; color:var(--slate-500); margin:3px 0 8px;">${inv.code} • ${Kasera.formatRp(inv.amount)}</div>
        <button type="button" class="mini-act-btn green" onclick="Kasera.closeModal('notifModal'); Kasera.switchTab('penjualan')">Lihat Penjualan</button>
      </div>
    `);
  });

  sum.overduePurchases.forEach((bil) => {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px; border-color:#FDE68A; background:#FFFBEB;">
        <div style="font-size:13px; font-weight:800; color:#92400E;">🧾 Tagihan Grosir: ${Kasera.escapeHtml(bil.partner)}</div>
        <div style="font-size:12px; color:var(--slate-500); margin:3px 0 8px;">${bil.code} • ${Kasera.formatRp(bil.amount)}</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.switchTab('pembelian')">Lihat Pembelian</button>
      </div>
    `);
  });

  sum.lowStockItems.forEach((stk) => {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px;">
        <div style="font-size:13px; font-weight:800;">📦 Stok Menipis: ${Kasera.escapeHtml(stk.name)}</div>
        <div style="font-size:12px; color:var(--slate-500); margin:3px 0 8px;">Sisa ${stk.qty} ${stk.unit} (batas aman ${stk.minQty} ${stk.unit})</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.openStokModal('dagang')">Kelola Stok</button>
      </div>
    `);
  });

  if (sum.pendingBank.length > 0) {
    items.push(`
      <div class="card" style="padding:12px; margin-bottom:9px;">
        <div style="font-size:13px; font-weight:800;">🔎 ${sum.pendingBank.length} Mutasi Rekening Perlu Ditinjau</div>
        <div style="font-size:12px; color:var(--slate-500); margin:3px 0 8px;">Catat otomatis agar saldo buku sama dengan bank.</div>
        <button type="button" class="mini-act-btn" onclick="Kasera.closeModal('notifModal'); Kasera.openReviewBankModal()">Tinjau Sekarang</button>
      </div>
    `);
  }

  body.innerHTML = items.length
    ? items.join('')
    : '<p style="text-align:center; font-size:13px; color:var(--slate-500); padding:18px 0;">Semua aman! Tidak ada pengingat mendesak hari ini. 🎉</p>';
};

Kasera.renderReviewBankBody = function () {
  const body = document.getElementById('reviewBankBody');
  if (!body) return;

  const list = Kasera.state.data.pendingBank;
  if (list.length === 0) {
    body.innerHTML = '<p style="text-align:center; font-size:13px; color:var(--slate-500); padding:18px 0;">Semua mutasi rekening sudah cocok dengan catatan kas. ✓</p>';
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
        ✓ Catat ke Kas &amp; Bank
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