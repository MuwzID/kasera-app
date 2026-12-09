/* =========================================================
   KASERA - KOMPONEN UI (TOAST, MODAL PRO, EKSPOR CSV FIX)
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.toastTimer = null;

Kasera.showToast = function (message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(Kasera.toastTimer);
  Kasera.toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 2600);
};

Kasera.requirePro = function (featureName, callback) {
  if (Kasera.state.data.isPro) {
    callback();
  } else {
    Kasera.openProModal(featureName);
  }
};

Kasera.openProModal = function (featureName) {
  const modal = document.getElementById('proModal');
  const desc = document.getElementById('proFeatureDesc');
  if (desc) {
    desc.textContent = `Fitur "${featureName}" tersedia di paket Kasera Pro (Rp 25.000/bln). Pencatatan harian tetap gratis selamanya!`;
  }
  modal.classList.remove('hidden');
};

Kasera.closeModal = function (modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('hidden');
};

/* Ekspor Transaksi Nyata ke File CSV (Fixed newline & UTF-8 BOM) */
Kasera.exportTransactionsCSV = function () {
  const rows = [
    ['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Dompet', 'Nominal (Rp)', 'Dicatat Oleh']
  ];
  Kasera.state.data.transactions.forEach(t => {
    rows.push([
      t.date,
      t.type === 'masuk' ? 'Pemasukan / Penjualan' : 'Pengeluaran / Pembelian',
      t.category,
      `"${(t.note || '').replace(/"/g, '""')}"`,
      t.wallet,
      t.type === 'masuk' ? t.amount : -t.amount,
      t.createdBy || 'Pemilik'
    ]);
  });

  const csvString = '\uFEFF' + rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'Laporan_Kasera_Des2026.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  Kasera.showToast('Berhasil unduh Laporan_Kasera_Des2026.csv!');
};

/* Kirim Pengingat Kasbon via WhatsApp */
Kasera.sendKasbonWA = function (item) {
  const biz = Kasera.state.data.profile.businessName;
  const text = `Halo ${item.name}, izin mengingatkan catatan kasbon di ${biz} sebesar ${Kasera.formatRp(item.amount)} (${item.note}) dengan jatuh tempo ${Kasera.formatDateShort(item.dueDate)} 2026. Terima kasih banyak ya`;
  const url = `https://wa.me/${item.phone || ''}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
  Kasera.showToast('Membuka pesan pengingat WhatsApp...');
};