/* =========================================================
   HALAMAN: BUKU KASBON (UTANG & PIUTANG UMKM)
   ========================================================= */

window.Kasera = window.Kasera || {};
Kasera.pages = Kasera.pages || {};

Kasera.pages.renderKasbon = function () {
  const { kasbonTab } = Kasera.state;
  const { kasbon } = Kasera.state.data;
  const sum = Kasera.getSummary();

  const list = kasbon.filter(k => k.kind === kasbonTab);

  return `
    <div class="pill-row">
      <button class="pill ${kasbonTab === 'piutang' ? 'active' : ''}" onclick="Kasera.setKasbonTab('piutang')">
        Pelanggan Utang (${sum.activePiutang.length})
      </button>
      <button class="pill ${kasbonTab === 'utang' ? 'active' : ''}" onclick="Kasera.setKasbonTab('utang')">
        Utang Grosir (${sum.activeUtang.length})
      </button>
    </div>

    <div class="grid-2" style="margin: 12px 0 14px;">
      <div class="card" style="padding: 13px;">
        <div class="stat-label">Pelanggan Belum Bayar</div>
        <div class="stat-value" style="font-size:17px; color: var(--blue-600);">${Kasera.formatCompactRp(sum.totalPiutang)}</div>
      </div>
      <div class="card" style="padding: 13px;">
        <div class="stat-label">Utang ke Grosir</div>
        <div class="stat-value" style="font-size:17px; color: var(--amber-700);">${Kasera.formatCompactRp(sum.totalUtang)}</div>
      </div>
    </div>

    <button class="btn btn-outline btn-block" style="margin-bottom: 14px;" onclick="Kasera.openKasbonModal()">
      + Catat Kasbon Baru
    </button>

    <div class="list-stack">
      ${list.length === 0 ? `
        <div class="card" style="text-align:center; padding: 26px 16px; color: var(--slate-500);">
          Belum ada catatan kasbon di tab ini.
        </div>
      ` : list.map(k => {
        const st = k.paid
          ? { text: 'Lunas', cls: 'badge-green' }
          : Kasera.getDueStatus(k.dueDate);

        return `
          <div class="kasbon-card">
            <div class="kasbon-top">
              <div class="tx-left">
                <div class="avatar-circle">${Kasera.getInitials(k.name)}</div>
                <div class="tx-info">
                  <div class="tx-title">${k.name}</div>
                  <div class="tx-sub">${k.note}</div>
                  <div class="tx-sub">Jatuh tempo: ${Kasera.formatDateShort(k.dueDate)} 2026</div>
                </div>
              </div>
              <div class="tx-right">
                <div class="tx-amount">${Kasera.formatRp(k.amount)}</div>
                <span class="badge ${st.cls}" style="margin-top:4px;">${st.text}</span>
              </div>
            </div>

            ${!k.paid ? `
              <div class="kasbon-actions">
                <button class="btn btn-primary btn-sm" style="flex:1;" onclick="Kasera.markKasbonPaid('${k.id}')">
                  ✓ Tandai Lunas
                </button>
                ${k.kind === 'piutang' ? `
                  <button class="btn btn-outline btn-sm" style="flex:1;" onclick="Kasera.handleTagihWA('${k.id}')">
                    💬 Tagih WA <span class="badge-pro">PRO</span>
                  </button>
                ` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
};
