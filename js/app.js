/* =========================================================
   KASERA v4.4 — CONTROLLER UTAMA, PIN PRIVASI KASIR & SOUND
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.ONBOARDING_KEY = 'kasera_v4_onboarded';
Kasera._obSlide = 0;
Kasera._scanStream = null;
Kasera._tempAvatar = null;
Kasera._audioCtx = null;
Kasera._pinMode = 'unlock';

Kasera.init = function () {
  Kasera.loadState();
  Kasera.initSoundEngine();
  Kasera.bindOnboardingSwipe();

  const doneOb = localStorage.getItem(Kasera.ONBOARDING_KEY) === '1';
  Kasera.setAuthMode(doneOb ? 'masuk' : 'daftar');
  Kasera.updatePlanChip();

  Kasera.showPreAuthScreen('splashScreen');
  setTimeout(() => {
    Kasera.showPreAuthScreen(doneOb ? 'loginScreen' : 'onboardingScreen');
  }, 1250);
};

/* ----- SUARA KETUKAN UI (WEB AUDIO API — OFFLINE & RINGAN) ----- */
Kasera.initSoundEngine = function () {
  if (Kasera._soundBound) return;
  Kasera._soundBound = true;

  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('button, .v4-stat-card, .hero-kas-card, .plan-card, .switch');
    if (!target) return;
    Kasera.playSound('tap');
  }, { passive: true });
};

Kasera.playSound = function (kind = 'tap') {
  if (!Kasera.state.data || Kasera.state.data.soundEnabled === false) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!Kasera._audioCtx) Kasera._audioCtx = new AudioCtx();
    const ctx = Kasera._audioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (kind === 'shutter') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.start(now);
      osc.stop(now + 0.065);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.start(now);
      osc.stop(now + 0.032);
    }
  } catch (err) {
    // Abaikan jika perangkat memblokir audio otomatis
  }
};

Kasera.toggleSound = function (checked) {
  Kasera.state.data.soundEnabled = checked;
  Kasera.saveState();
  if (checked) Kasera.playSound('success');
  Kasera.showToast(checked ? 'Suara ketukan UI aktif.' : 'Suara ketukan dimatikan.');
};

/* ----- ALUR PRE-AUTH (SPLASH -> ONBOARDING -> PAKET -> BUAT AKUN/MASUK) ----- */
Kasera.showPreAuthScreen = function (screenId) {
  ['splashScreen', 'onboardingScreen', 'planScreen', 'loginScreen'].forEach((id) => {
    document.getElementById(id)?.classList.toggle('hidden', id !== screenId);
  });
  document.getElementById('mainApp')?.classList.add('hidden');
  if (screenId === 'loginScreen') Kasera.updatePlanChip();
};

Kasera.goOnboardingSlide = function (idx) {
  Kasera._obSlide = Math.max(0, Math.min(2, idx));
  document.querySelectorAll('#onboardingScreen .ob-slide').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.slide) === Kasera._obSlide);
  });
  document.querySelectorAll('#onboardingScreen .ob-dot').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.dot) === Kasera._obSlide);
  });
  const btn = document.getElementById('obNextBtn');
  if (btn) btn.textContent = Kasera._obSlide === 2 ? 'Mulai Gratis' : 'Lanjut';
};

Kasera.nextOnboarding = function () {
  if (Kasera._obSlide < 2) {
    Kasera.goOnboardingSlide(Kasera._obSlide + 1);
  } else {
    localStorage.setItem(Kasera.ONBOARDING_KEY, '1');
    Kasera.showPreAuthScreen('planScreen');
  }
};

Kasera.skipOnboarding = function () {
  localStorage.setItem(Kasera.ONBOARDING_KEY, '1');
  Kasera.showPreAuthScreen('planScreen');
};

Kasera.replayOnboarding = function () {
  Kasera.goOnboardingSlide(0);
  Kasera.showPreAuthScreen('onboardingScreen');
};

Kasera.bindOnboardingSwipe = function () {
  const stage = document.getElementById('obStage');
  if (!stage || stage.dataset.swipeBound) return;
  stage.dataset.swipeBound = '1';

  let startX = 0;
  stage.addEventListener('touchstart', (e) => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) < 42) return;
    if (diff < 0 && Kasera._obSlide < 2) Kasera.goOnboardingSlide(Kasera._obSlide + 1);
    if (diff > 0 && Kasera._obSlide > 0) Kasera.goOnboardingSlide(Kasera._obSlide - 1);
  }, { passive: true });
};

Kasera.selectPlan = function (planType) {
  const isPro = planType === 'pro';
  Kasera.state.data.isPro = isPro;
  Kasera.state.data.proTrialEndsAt = isPro ? Date.now() + 7 * 24 * 60 * 60 * 1000 : null;
  Kasera.saveState();
  Kasera.setAuthMode('daftar');
  Kasera.showPreAuthScreen('loginScreen');
  Kasera.showToast(isPro ? 'Trial Kasera Pro 7 Hari dipilih.' : 'Paket Kasera Gratis dipilih.');
};

Kasera.openLoginDirectly = function () {
  Kasera.setAuthMode('masuk');
  Kasera.showPreAuthScreen('loginScreen');
};

Kasera.updatePlanChip = function () {
  const chip = document.getElementById('selectedPlanChip');
  if (!chip || !Kasera.state.data) return;
  const days = Kasera.getTrialDaysLeft();
  chip.textContent = Kasera.isProActive() ? `Paket: Pro Trial (${days}h) ▾` : 'Paket: Gratis ▾';
};

/* ----- AUTENTIKASI (BUAT AKUN & MASUK) ----- */
Kasera.normalizeUsername = function (raw, fallbackOwner) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (cleaned) return cleaned;
  return String(fallbackOwner || 'kasera').toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_umkm';
};

Kasera.setAuthMode = function (mode) {
  Kasera.state.authMode = mode;
  const isRegister = mode === 'daftar';

  document.getElementById('tabLoginDaftar')?.classList.toggle('active', isRegister);
  document.getElementById('tabLoginMasuk')?.classList.toggle('active', !isRegister);
  document.getElementById('registerFields')?.classList.toggle('hidden', !isRegister);

  const titleEl = document.getElementById('loginFormTitle');
  const btnEl = document.getElementById('loginSubmitBtn');
  if (titleEl) titleEl.textContent = isRegister ? 'Buat Akun Kasera' : 'Masuk ke Kasera';
  if (btnEl) btnEl.textContent = isRegister ? 'Buat Akun & Mulai' : 'Masuk';
};

Kasera.togglePasswordVis = function () {
  const input = document.getElementById('loginPass');
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
};

Kasera.login = function (event) {
  event.preventDefault();

  if (Kasera.state.authMode === 'daftar') {
    const owner = document.getElementById('regOwner')?.value.trim();
    const rawUser = document.getElementById('regUsername')?.value.trim();
    const biz = document.getElementById('regBiz')?.value.trim();
    const email = document.getElementById('loginEmail')?.value.trim();

    if (owner) {
      Kasera.state.data.profile.ownerName = owner;
      if (Kasera.state.data.staff[0]) Kasera.state.data.staff[0].name = owner;
    }
    if (rawUser || owner) {
      Kasera.state.data.profile.username = Kasera.normalizeUsername(rawUser, owner || Kasera.state.data.profile.ownerName);
    }
    if (biz) Kasera.state.data.profile.businessName = biz;
    if (email) Kasera.state.data.profile.email = email;

    Kasera.saveState();
    Kasera.playSound('success');
    Kasera.showToast(`Akun @${Kasera.state.data.profile.username} siap digunakan!`);
  } else {
    Kasera.playSound('success');
    Kasera.showToast(`Selamat datang kembali, ${Kasera.state.data.profile.ownerName}!`);
  }

  Kasera.enterMainApp();
};

Kasera.loginGoogle = function () {
  Kasera.playSound('success');
  Kasera.showToast(`Masuk sebagai @${Kasera.state.data.profile.username}.`);
  Kasera.enterMainApp();
};

Kasera.quickDemoLogin = function () {
  Kasera.playSound('success');
  Kasera.showToast('Masuk langsung ke Kasera.');
  Kasera.enterMainApp();
};

Kasera.enterMainApp = function () {
  Kasera.state.isLoggedIn = true;
  localStorage.setItem(Kasera.ONBOARDING_KEY, '1');
  ['splashScreen', 'onboardingScreen', 'planScreen', 'loginScreen'].forEach((id) => {
    document.getElementById(id)?.classList.add('hidden');
  });
  document.getElementById('mainApp')?.classList.remove('hidden');
  Kasera.switchTab('beranda');
};

Kasera.logout = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Nonaktifkan Mode Privasi Kasir dengan PIN Pemilik terlebih dahulu.');
  }
  Kasera.state.isLoggedIn = false;
  Kasera.setAuthMode('masuk');
  Kasera.showPreAuthScreen('loginScreen');
  Kasera.showToast('Berhasil keluar dari akun.');
};

/* ----- EDIT PROFIL, RENAME, USERNAME & FOTO PP ----- */
Kasera.openProfileModal = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Privasi Kasir aktif: edit profil khusus pemilik.');
  }
  const { profile } = Kasera.state.data;
  Kasera._tempAvatar = profile.avatar || '';

  document.getElementById('editOwnerName').value = profile.ownerName || '';
  document.getElementById('editUsername').value = profile.username || '';
  document.getElementById('editBizName').value = profile.businessName || '';
  document.getElementById('editBizType').value = profile.businessType || '';

  Kasera.updateAvatarPreview();
  Kasera.openModal('profileModal');
};

Kasera.updateAvatarPreview = function () {
  const el = document.getElementById('profileAvatarPreview');
  if (!el) return;
  const owner = document.getElementById('editOwnerName')?.value || Kasera.state.data.profile.ownerName;
  el.innerHTML = Kasera.renderAvatarContent(Kasera._tempAvatar, owner);
};

Kasera.handleAvatarSelect = function (event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const size = 240;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

      Kasera._tempAvatar = canvas.toDataURL('image/jpeg', 0.82);
      Kasera.updateAvatarPreview();
      Kasera.playSound('success');
      Kasera.showToast('Foto profil dipilih. Klik Simpan Profil.');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
};

Kasera.removeAvatar = function () {
  Kasera._tempAvatar = '';
  Kasera.updateAvatarPreview();
  Kasera.showToast('Foto profil dihapus.');
};

Kasera.saveProfile = function (event) {
  event.preventDefault();
  const owner = document.getElementById('editOwnerName').value.trim();
  const username = Kasera.normalizeUsername(document.getElementById('editUsername').value, owner);
  const bizName = document.getElementById('editBizName').value.trim();
  const bizType = document.getElementById('editBizType').value.trim();

  if (!owner || !bizName) return Kasera.showToast('Nama pemilik dan nama usaha wajib diisi.');

  const p = Kasera.state.data.profile;
  p.ownerName = owner;
  p.username = username;
  p.businessName = bizName;
  p.businessType = bizType || 'UMKM';
  p.avatar = Kasera._tempAvatar || '';

  if (Kasera.state.data.staff[0]) Kasera.state.data.staff[0].name = owner;

  Kasera.addAuditLog(`Memperbarui profil usaha (@${username} — ${bizName})`);
  Kasera.saveState();
  Kasera.closeModal('profileModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast('Profil & foto berhasil diperbarui.');
};

/* ----- MODE PRIVASI KASIR & KUNCI PIN PEMILIK ----- */
Kasera.toggleKasirMode = function (checked) {
  if (checked) {
    Kasera.state.data.isKasirMode = true;
    Kasera.addAuditLog('Mengaktifkan Mode Privasi Kasir (Kunci PIN)');
    Kasera.saveState();
    Kasera.renderCurrentPage();
    Kasera.playSound('success');
    Kasera.showToast('Mode Privasi Kasir aktif. Saldo & tombol hapus terkunci.');
  } else {
    // Tetap biarkan toggle menyala sampai PIN Pemilik benar
    Kasera.renderCurrentPage();
    Kasera.openPinModal('unlock');
  }
};

Kasera.openPinModal = function (mode) {
  Kasera._pinMode = mode || 'unlock';
  const titleEl = document.getElementById('pinModalTitle');
  const descEl = document.getElementById('pinModalDesc');
  const btnEl = document.getElementById('pinSubmitBtn');
  const inputEl = document.getElementById('pinInput');
  const errEl = document.getElementById('pinErrorMsg');

  if (inputEl) inputEl.value = '';
  if (errEl) errEl.classList.add('hidden');

  if (Kasera._pinMode === 'change') {
    if (titleEl) titleEl.textContent = 'Atur PIN Pemilik (4 Digit)';
    if (descEl) descEl.textContent = 'Masukkan 4 angka PIN baru. PIN ini diperlukan untuk menonaktifkan Mode Privasi Kasir.';
    if (btnEl) btnEl.textContent = 'Simpan PIN Baru';
  } else {
    if (titleEl) titleEl.textContent = 'Masukkan PIN Pemilik';
    if (descEl) descEl.textContent = 'Verifikasi 4 digit PIN Pemilik untuk keluar dari Mode Privasi Kasir (PIN bawaan: 1234).';
    if (btnEl) btnEl.textContent = 'Buka Mode Pemilik';
  }

  Kasera.openModal('pinModal');
  setTimeout(() => inputEl?.focus(), 120);
};

Kasera.submitPinForm = function (event) {
  event.preventDefault();
  const inputEl = document.getElementById('pinInput');
  const errEl = document.getElementById('pinErrorMsg');
  const val = String(inputEl?.value || '').trim();

  if (!/^\d{4}$/.test(val)) {
    if (errEl) {
      errEl.textContent = 'PIN harus terdiri dari tepat 4 angka.';
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (Kasera._pinMode === 'change') {
    Kasera.state.data.ownerPin = val;
    Kasera.addAuditLog('Memperbarui PIN Pemilik Mode Privasi Kasir');
    Kasera.saveState();
    Kasera.closeModal('pinModal');
    Kasera.playSound('success');
    Kasera.showToast('PIN Pemilik berhasil diperbarui.');
    return;
  }

  const savedPin = String(Kasera.state.data.ownerPin || '1234');
  if (val !== savedPin) {
    if (errEl) {
      errEl.textContent = 'PIN salah. Silakan coba lagi.';
      errEl.classList.remove('hidden');
    }
    if (inputEl) {
      inputEl.value = '';
      inputEl.focus();
    }
    return;
  }

  Kasera.state.data.isKasirMode = false;
  Kasera.addAuditLog('Menonaktifkan Mode Privasi Kasir (verifikasi PIN Pemilik)');
  Kasera.saveState();
  Kasera.closeModal('pinModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast('Verifikasi berhasil. Kembali ke Mode Pemilik.');
};

/* ----- NAVIGASI & RENDER HALAMAN ----- */
Kasera.switchTab = function (tab) {
  const mainTabs = ['beranda', 'penjualan', 'pembelian', 'kasbank', 'lainnya'];
  if (mainTabs.includes(Kasera.state.currentTab) && !mainTabs.includes(tab)) {
    Kasera.state.prevTab = Kasera.state.currentTab;
  }

  Kasera.state.currentTab = tab;

  const navTab = tab === 'laporan'
    ? 'lainnya'
    : (tab === 'pengaturan' ? (Kasera.state.prevTab || 'beranda') : tab);

  document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === navTab);
  });

  const fabPlus = document.getElementById('fabPlusBtn');
  if (fabPlus) {
    const showPlus = tab === 'penjualan' || tab === 'pembelian' || tab === 'kasbank';
    fabPlus.classList.toggle('hidden', !showPlus);
  }

  Kasera.renderCurrentPage();

  const container = document.getElementById('pageContainer');
  if (container) {
    container.scrollTop = 0;
    container.classList.remove('animate-page');
    void container.offsetWidth;
    container.classList.add('animate-page');
  }
};

Kasera.goBackFromSettings = function () {
  Kasera.switchTab(Kasera.state.prevTab || 'beranda');
};

Kasera.renderCurrentPage = function () {
  const container = document.getElementById('pageContainer');
  if (!container) return;

  const map = {
    beranda: Kasera.pages.renderBeranda,
    penjualan: Kasera.pages.renderPenjualan,
    pembelian: Kasera.pages.renderPembelian,
    kasbank: Kasera.pages.renderKasBank,
    laporan: Kasera.pages.renderLaporan,
    lainnya: Kasera.pages.renderLainnya,
    pengaturan: Kasera.pages.renderPengaturan
  };

  const renderFn = map[Kasera.state.currentTab] || Kasera.pages.renderBeranda;
  container.innerHTML = renderFn();
};

Kasera.handleContextualFab = function () {
  const tab = Kasera.state.currentTab;
  if (tab === 'penjualan') Kasera.openInvoiceModal('penjualan');
  else if (tab === 'pembelian') Kasera.openInvoiceModal('pembelian');
  else Kasera.openTxModal('masuk');
};

/* ----- MODAL HELPERS ----- */
Kasera.openModal = function (id) {
  document.getElementById(id)?.classList.remove('hidden');
};

Kasera.closeModal = function (id) {
  document.getElementById(id)?.classList.add('hidden');
};

/* ----- KAMERA SCAN NOTA / STRUK AI ----- */
Kasera.triggerScanNota = function () {
  if (!Kasera.isProActive()) {
    return Kasera.openProModal('Kamera Scan Nota AI');
  }
  Kasera.openScanModal();
};

Kasera.openScanModal = function () {
  const video = document.getElementById('scanVideo');
  const preview = document.getElementById('scanPreviewImg');
  const overlay = document.getElementById('scanOverlay');
  const fallback = document.getElementById('scanFallbackMsg');
  const status = document.getElementById('scanStatusText');
  const snapBtn = document.getElementById('btnSnapScan');

  if (preview) { preview.src = ''; preview.classList.add('hidden'); }
  if (video) video.classList.remove('hidden');
  if (overlay) overlay.classList.remove('hidden');
  if (fallback) fallback.classList.add('hidden');
  if (snapBtn) snapBtn.disabled = false;
  if (status) status.textContent = 'Mengaktifkan kamera belakang...';

  Kasera.openModal('scanModal');
  Kasera.startScanCamera();
};

Kasera.startScanCamera = async function () {
  const video = document.getElementById('scanVideo');
  const fallback = document.getElementById('scanFallbackMsg');
  const status = document.getElementById('scanStatusText');
  const snapBtn = document.getElementById('btnSnapScan');

  Kasera.stopScanCamera();

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (fallback) fallback.classList.remove('hidden');
    if (snapBtn) snapBtn.disabled = true;
    if (status) status.textContent = 'Browser tidak mendukung kamera langsung. Klik Ambil / Pilih Foto.';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    });
    Kasera._scanStream = stream;
    if (video) {
      video.srcObject = stream;
      await video.play();
    }
    if (status) status.textContent = 'Arahkan kamera ke nota/struk belanja, lalu klik Jepret Nota.';
  } catch (err) {
    if (fallback) fallback.classList.remove('hidden');
    if (snapBtn) snapBtn.disabled = true;
    if (status) status.textContent = 'Izin kamera belum aktif. Gunakan tombol Ambil / Pilih Foto.';
  }
};

Kasera.stopScanCamera = function () {
  if (Kasera._scanStream) {
    Kasera._scanStream.getTracks().forEach((t) => t.stop());
    Kasera._scanStream = null;
  }
  const video = document.getElementById('scanVideo');
  if (video) video.srcObject = null;
};

Kasera.closeScanModal = function () {
  Kasera.stopScanCamera();
  Kasera.closeModal('scanModal');
};

Kasera.captureScanPhoto = function () {
  const video = document.getElementById('scanVideo');
  const canvas = document.getElementById('scanCanvas');
  const preview = document.getElementById('scanPreviewImg');
  if (!video || !canvas || !video.videoWidth) {
    return Kasera.showToast('Kamera belum siap. Gunakan tombol Ambil / Pilih Foto.');
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

  const imgUrl = canvas.toDataURL('image/jpeg', 0.85);
  Kasera.playSound('shutter');
  Kasera.stopScanCamera();

  video.classList.add('hidden');
  if (preview) {
    preview.src = imgUrl;
    preview.classList.remove('hidden');
  }
  Kasera.processScannedReceipt('Foto Kamera Nota');
};

Kasera.handleScanFile = function (event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    Kasera.stopScanCamera();
    const video = document.getElementById('scanVideo');
    const preview = document.getElementById('scanPreviewImg');
    const fallback = document.getElementById('scanFallbackMsg');
    if (video) video.classList.add('hidden');
    if (fallback) fallback.classList.add('hidden');
    if (preview) {
      preview.src = e.target.result;
      preview.classList.remove('hidden');
    }
    Kasera.playSound('shutter');
    Kasera.processScannedReceipt(file.name || 'Struk Belanja');
  };
  reader.readAsDataURL(file);
  event.target.value = '';
};

Kasera.processScannedReceipt = function (sourceName) {
  const status = document.getElementById('scanStatusText');
  if (status) status.textContent = 'Sera AI sedang membaca nominal & item dari nota...';

  const samples = [
    { amount: 185000, note: 'Scan Nota: Belanja minyak & gula grosir', cat: 'Belanja Stok' },
    { amount: 325000, note: 'Scan Nota: Restok beras & kebutuhan toko', cat: 'Belanja Stok' },
    { amount: 75000, note: 'Scan Nota: Plastik kemasan & operasional', cat: 'Operasional Toko' }
  ];
  const pick = samples[Math.floor(Math.random() * samples.length)];

  setTimeout(() => {
    Kasera.closeScanModal();
    Kasera.openTxModal('keluar');
    document.getElementById('txAmount').value = pick.amount;
    document.getElementById('txNote').value = pick.note;
    Kasera.selectTxCategory(pick.cat);
    Kasera.playSound('success');
    Kasera.showToast(`Nota (${sourceName}) terbaca Sera AI. Cek nominal lalu Simpan.`);
  }, 950);
};

/* ----- TRANSAKSI KAS & BANK ----- */
Kasera.openTxModal = function (type) {
  Kasera.setTxType(type || 'masuk');
  Kasera.selectTxWallet('Tunai');
  const amt = document.getElementById('txAmount');
  const note = document.getElementById('txNote');
  if (amt) amt.value = '';
  if (note) note.value = '';
  Kasera.openModal('txModal');
};

Kasera.setTxType = function (type) {
  Kasera.state.selectedTxType = type;
  document.getElementById('btnTypeMasuk')?.classList.toggle('active-masuk', type === 'masuk');
  document.getElementById('btnTypeKeluar')?.classList.toggle('active-keluar', type === 'keluar');
  Kasera.renderCategoryChips();
};

Kasera.selectTxCategory = function (cat) {
  Kasera.state.selectedTxCategory = cat;
  Kasera.renderCategoryChips();
};

Kasera.selectTxWallet = function (wallet) {
  Kasera.state.selectedTxWallet = wallet;
  document.getElementById('walletTunai')?.classList.toggle('selected', wallet === 'Tunai');
  document.getElementById('walletQRIS')?.classList.toggle('selected', wallet === 'QRIS');
};

Kasera.addQuickAmount = function (val) {
  const input = document.getElementById('txAmount');
  if (!input) return;
  input.value = (Number(input.value) || 0) + val;
};

Kasera.submitTransaction = function (event) {
  event.preventDefault();
  const amount = Number(document.getElementById('txAmount')?.value || 0);
  const note = document.getElementById('txNote')?.value.trim() || '';
  if (amount <= 0) return Kasera.showToast('Masukkan nominal lebih dari Rp 0.');

  const tx = {
    id: 'tx-' + Date.now(),
    type: Kasera.state.selectedTxType,
    amount,
    category: Kasera.state.selectedTxCategory || 'Penjualan Tunai',
    wallet: Kasera.state.selectedTxWallet || 'Tunai',
    date: '2026-12-10',
    note: note || Kasera.state.selectedTxCategory
  };

  Kasera.state.data.transactions.unshift(tx);
  Kasera.addAuditLog(`Mencatat ${tx.type === 'masuk' ? 'pemasukan' : 'pengeluaran'} ${Kasera.formatRp(tx.amount)} (${tx.category})`);
  Kasera.saveState();
  Kasera.closeModal('txModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast('Transaksi berhasil disimpan ke Kas & Bank.');
};

Kasera.deleteTransaction = function (id) {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Privasi Kasir aktif: penghapusan catatan dikunci.');
  }
  const idx = Kasera.state.data.transactions.findIndex((t) => t.id === id);
  if (idx === -1) return;
  const removed = Kasera.state.data.transactions.splice(idx, 1)[0];
  Kasera.addAuditLog(`Menghapus transaksi ${removed.note} (${Kasera.formatRp(removed.amount)})`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast('Catatan transaksi dihapus.');
};

Kasera.setTxFilter = function (filter) {
  Kasera.state.txFilter = filter;
  Kasera.renderCurrentPage();
};

Kasera.setTxSearch = function (val) {
  Kasera.state.txSearch = val;
  Kasera.renderCurrentPage();
  const el = document.getElementById('txSearchInput');
  if (el) {
    el.focus();
    el.setSelectionRange(val.length, val.length);
  }
};

/* ----- FAKTUR PENJUALAN & TAGIHAN PEMBELIAN ----- */
Kasera.openInvoiceModal = function (kind) {
  const isSales = kind === 'penjualan';
  document.getElementById('invKind').value = kind;
  document.getElementById('invoiceModalTitle').textContent = isSales
    ? 'Buat Faktur Penjualan'
    : 'Catat Tagihan Pembelian';
  document.getElementById('invPartnerLabel').textContent = isSales
    ? 'Nama Pelanggan / Usaha'
    : 'Nama Pemasok / Grosir';
  document.getElementById('invPartner').value = '';
  document.getElementById('invAmount').value = '';
  document.getElementById('invNote').value = '';
  document.getElementById('invStatus').value = 'Dikirim';
  Kasera.openModal('invoiceModal');
};

Kasera.submitInvoice = function (event) {
  event.preventDefault();
  const kind = document.getElementById('invKind').value;
  const partner = document.getElementById('invPartner').value.trim();
  const amount = Number(document.getElementById('invAmount').value || 0);
  const status = document.getElementById('invStatus').value;
  const dueDate = document.getElementById('invDue').value || '2026-12-20';
  const note = document.getElementById('invNote').value.trim();

  if (!partner || amount <= 0) return Kasera.showToast('Lengkapi nama dan nominal faktur.');

  const prefix = kind === 'penjualan' ? 'INV' : 'BIL';
  const num = Math.floor(420 + Math.random() * 500);
  const inv = {
    id: 'inv-' + Date.now(),
    kind,
    code: `${prefix}-2026-0${num}`,
    partner,
    amount,
    status,
    dueDate,
    note: note || (kind === 'penjualan' ? 'Penjualan barang dagang' : 'Pembelian stok usaha')
  };

  Kasera.state.data.invoices.unshift(inv);

  if (status === 'Lunas') {
    Kasera.state.data.transactions.unshift({
      id: 'tx-' + Date.now(),
      type: kind === 'penjualan' ? 'masuk' : 'keluar',
      amount,
      category: kind === 'penjualan' ? 'Pelunasan Faktur' : 'Bayar Tagihan',
      wallet: 'QRIS',
      date: '2026-12-10',
      note: `${inv.code} (${partner})`
    });
  }

  Kasera.addAuditLog(`Membuat ${inv.code} untuk ${partner} (${Kasera.formatRp(amount)})`);
  Kasera.saveState();
  Kasera.closeModal('invoiceModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast(`${inv.code} berhasil disimpan.`);
};

Kasera.markInvoicePaid = function (id) {
  const inv = Kasera.state.data.invoices.find((i) => i.id === id);
  if (!inv || inv.status === 'Lunas') return;

  inv.status = 'Lunas';
  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: inv.kind === 'penjualan' ? 'masuk' : 'keluar',
    amount: inv.amount,
    category: inv.kind === 'penjualan' ? 'Pelunasan Faktur' : 'Bayar Tagihan',
    wallet: 'QRIS',
    date: '2026-12-10',
    note: `Lunas ${inv.code} (${inv.partner})`
  });

  Kasera.addAuditLog(`Melunasi ${inv.code} (${inv.partner}) sebesar ${Kasera.formatRp(inv.amount)}`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast(`${inv.code} ditandai Lunas dan otomatis masuk Kas.`);
};

Kasera.remindInvoiceWa = function (id) {
  const inv = Kasera.state.data.invoices.find((i) => i.id === id);
  if (!inv) return;
  if (!Kasera.isProActive()) {
    return Kasera.openProModal('Kirim Pengingat Tagihan via WhatsApp');
  }
  const text = encodeURIComponent(
    `Halo ${inv.partner}, izin mengingatkan tagihan ${inv.code} sebesar ${Kasera.formatRp(inv.amount)} jatuh tempo ${Kasera.formatDateShort(inv.dueDate)}. Terima kasih — ${Kasera.state.data.profile.businessName}.`
  );
  window.open(`https://wa.me/?text=${text}`, '_blank');
  Kasera.showToast(`Pesan pengingat WA untuk ${inv.partner} disiapkan.`);
};

Kasera.setInvoiceFilter = function (kind, status) {
  if (kind === 'penjualan') Kasera.state.salesFilter = status;
  else Kasera.state.purchaseFilter = status;
  Kasera.renderCurrentPage();
};

Kasera.setInvoiceSearch = function (kind, val) {
  if (kind === 'penjualan') Kasera.state.salesSearch = val;
  else Kasera.state.purchaseSearch = val;
  Kasera.renderCurrentPage();
  const el = document.getElementById(kind === 'penjualan' ? 'salesSearchInput' : 'purchaseSearchInput');
  if (el) {
    el.focus();
    el.setSelectionRange(val.length, val.length);
  }
};

/* ----- STOK & PERALATAN ----- */
Kasera.openStokModal = function (tab) {
  Kasera.state.stokTab = tab || 'dagang';
  Kasera.renderStokModalBody();
  Kasera.openModal('stokModal');
};

Kasera.adjustStock = function (id, delta) {
  const item = Kasera.state.data.inventory.find((s) => s.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.renderCurrentPage();
};

Kasera.updateDepreciation = function (id, pct) {
  const eq = Kasera.state.data.equipment.find((e) => e.id === id);
  if (!eq) return;
  eq.depreciationPct = pct;
  Kasera.addAuditLog(`Mengubah penyusutan ${eq.name} menjadi ${pct}%/bulan`);
  Kasera.saveState();
  Kasera.renderStokModalBody();
  Kasera.renderCurrentPage();
  Kasera.showToast(`Penyusutan ${eq.name} diatur ke ${pct}%/bln.`);
};

Kasera.openNotifModal = function () {
  Kasera.renderNotifModalBody();
  Kasera.openModal('notifModal');
};

/* ----- EDUKASI & SERA AI ----- */
Kasera.openEduModal = function (id) {
  const art = Kasera.EDU_ARTICLES.find((a) => a.id === id);
  if (!art) return;
  const titleEl = document.getElementById('eduModalTitle');
  if (titleEl) {
    titleEl.innerHTML = `<span class="inline-title-ico">${Kasera.icon(art.icon, 20)} ${Kasera.escapeHtml(art.tag)}</span>`;
  }
  document.getElementById('eduModalBody').innerHTML = `
    <h3 style="font-size:16px; font-weight:800; color:var(--navy-900); margin-bottom:8px;">${art.title}</h3>
    <p style="font-size:13px; color:var(--slate-500); line-height:1.55; margin-bottom:12px;">${art.summary}</p>
    <div class="card" style="font-size:12.5px; line-height:1.7; margin-bottom:14px;">
      ${art.points.map((pt, i) => `<div><strong>${i + 1}.</strong> ${pt}</div>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" onclick="Kasera.closeModal('eduModal')">Paham, Terima Kasih!</button>
  `;
  Kasera.openModal('eduModal');
};

Kasera.openAiModal = function () {
  Kasera.renderAiChatBox();
  Kasera.openModal('aiModal');
};

Kasera.submitAiForm = function (event) {
  event.preventDefault();
  const input = document.getElementById('aiInput');
  const q = input?.value.trim();
  if (!q) return;
  input.value = '';
  Kasera.askAi(q);
};

Kasera.askAi = function (question) {
  const sum = Kasera.getSummary();
  const low = question.toLowerCase();
  let reply = `Ringkasan dari <strong>Sera AI</strong>: Total Kas &amp; Bank saat ini <strong>${Kasera.formatRp(sum.totalKasBank)}</strong> dengan Laba Bersih <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%).`;

  if (low.includes('laba') || low.includes('untung')) {
    reply = `Laba bersih bulan ini sebesar <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%), sudah dipotong biaya usaha &amp; penyusutan alat ${Kasera.formatRp(sum.totalPenyusutan)} dan dipisah dari uang pribadi ${Kasera.formatRp(sum.totalAmbilPribadi)}.`;
  } else if (low.includes('susut') || low.includes('alat')) {
    reply = `Total penyusutan peralatan usahamu bulan ini adalah <strong>${Kasera.formatRp(sum.totalPenyusutan)}</strong> dari ${Kasera.state.data.equipment.length} aset. Kamu bisa ubah persennya di menu Stok &amp; Peralatan.`;
  } else if (low.includes('stok')) {
    reply = sum.lowStockItems.length
      ? `Ada ${sum.lowStockItems.length} barang menipis: <strong>${sum.lowStockItems.map((s) => `${s.name} (${s.qty} ${s.unit})`).join(', ')}</strong>. Sebaiknya segera restok.`
      : 'Semua stok barang dagang dalam kondisi aman hari ini.';
  } else if (low.includes('kur') || low.includes('pinjam')) {
    reply = `Skor kesiapan KUR usahamu saat ini <strong>${sum.kurScore}/100</strong> dengan simulasi plafon aman sekitar <strong>${Kasera.formatRp(sum.plafonAman)}</strong>. Rutin catat kas dan tagih ${sum.overdueSales.length} faktur jatuh tempo agar skor makin tinggi.`;
  }

  Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
  Kasera.state.aiMessages.push({ sender: 'user', text: Kasera.escapeHtml(question) });
  Kasera.state.aiMessages.push({
    sender: 'bot',
    isTyping: true,
    text: '<span class="ai-typing-dots"><span></span><span></span><span></span></span>'
  });
  Kasera.renderAiChatBox();

  clearTimeout(Kasera._aiReplyTimer);
  Kasera._aiReplyTimer = setTimeout(() => {
    Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
    Kasera.state.aiMessages.push({ sender: 'bot', text: reply });
    Kasera.renderAiChatBox();
    Kasera.playSound('success');
  }, 450);
};

/* ----- LAPORAN, TRIAL 7 HARI & PENGATURAN ----- */
Kasera.setReportTab = function (tab) {
  Kasera.state.reportTab = tab;
  Kasera.renderCurrentPage();
};

Kasera.openProModal = function (featureName) {
  const desc = document.getElementById('proFeatureDesc');
  if (desc) {
    desc.textContent = `Fitur "${featureName}" termasuk paket Kasera Pro. Aktifkan Trial 7 Hari gratis untuk langsung menggunakannya sekarang.`;
  }
  Kasera.openModal('proModal');
};

Kasera.activateProTrial = function () {
  Kasera.state.data.isPro = true;
  Kasera.state.data.proTrialEndsAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  Kasera.addAuditLog('Mengaktifkan Trial Kasera Pro selama 7 hari');
  Kasera.saveState();
  Kasera.closeModal('proModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast('Trial Kasera Pro 7 Hari aktif! Semua fitur terbuka.');
};

Kasera.toggleProTrial = function (checked) {
  Kasera.state.data.isPro = checked;
  Kasera.state.data.proTrialEndsAt = checked
    ? (Kasera.state.data.proTrialEndsAt && Kasera.state.data.proTrialEndsAt > Date.now()
        ? Kasera.state.data.proTrialEndsAt
        : Date.now() + 7 * 24 * 60 * 60 * 1000)
    : null;
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.showToast(checked ? 'Trial Kasera Pro 7 Hari aktif.' : 'Kembali ke Paket Gratis.');
};

Kasera.openStaffModal = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Privasi Kasir aktif: kelola karyawan khusus pemilik.');
  }
  Kasera.openModal('staffModal');
};

Kasera.openGuideModal = () => Kasera.openModal('guideModal');
Kasera.openPrivacyModal = () => Kasera.openModal('privacyModal');

Kasera.submitStaff = function (event) {
  event.preventDefault();
  const name = document.getElementById('stfName').value.trim();
  const role = document.getElementById('stfRole').value.trim();
  const salary = Number(document.getElementById('stfSalary').value || 0);
  if (!name) return;

  Kasera.state.data.staff.push({
    id: 'stf-' + Date.now(),
    name,
    role: role || 'Kasir Harian',
    access: 'Akses Terbatas (Catat Saja)',
    salary
  });
  Kasera.addAuditLog(`Menambahkan pengguna ${name} (${role})`);
  Kasera.saveState();
  Kasera.closeModal('staffModal');
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast(`${name} berhasil ditambahkan.`);
};

Kasera.payStaffSalary = function (id) {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Privasi Kasir aktif: pencatatan gaji khusus pemilik.');
  }
  const stf = Kasera.state.data.staff.find((s) => s.id === id);
  if (!stf || stf.salary <= 0) return;

  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: 'keluar',
    amount: stf.salary,
    category: 'Gaji Karyawan',
    wallet: 'Tunai',
    date: '2026-12-10',
    note: `Gaji bulanan ${stf.name}`
  });
  Kasera.addAuditLog(`Mencatat pembayaran gaji ${stf.name} (${Kasera.formatRp(stf.salary)})`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast(`Gaji ${stf.name} berhasil dicatat ke Kas.`);
};

Kasera.handleExportPDF = function () {
  if (!Kasera.isProActive()) return Kasera.openProModal('Ekspor Laporan PDF Siap KUR');
  window.print();
};

Kasera.handleExportCSV = function () {
  if (!Kasera.isProActive()) return Kasera.openProModal('Ekspor Laporan Excel (CSV)');

  const rows = [['Tanggal', 'Jenis', 'Kategori', 'Dompet', 'Nominal', 'Catatan']];
  Kasera.state.data.transactions.forEach((t) => {
    rows.push([t.date, t.type, t.category, t.wallet, t.amount, t.note || '']);
  });

  const csv = '\uFEFF' + rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Laporan_Kasera_Des2026.csv';
  a.click();
  URL.revokeObjectURL(url);
  Kasera.playSound('success');
  Kasera.showToast('File Excel (CSV) berhasil diunduh.');
};

Kasera.handleResetDemo = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('Mode Privasi Kasir aktif: atur ulang data dikunci.');
  }
  localStorage.removeItem(Kasera.ONBOARDING_KEY);
  Kasera.resetState();
  Kasera.renderCurrentPage();
  Kasera.showToast('Data berhasil diatur ulang ke awal.');
};

Kasera.showToast = function (msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(Kasera._toastTimer);
  Kasera._toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
};

document.addEventListener('DOMContentLoaded', Kasera.init);