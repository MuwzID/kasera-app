/* =========================================================
   KASERA v4.4 — CONTROLLER UTAMA, PIN PRIVASI KASIR, SOUND & OCR v3
   ========================================================= */

window.Kasera = window.Kasera || {};

Kasera.ONBOARDING_KEY = 'kasera_v4_onboarded';
Kasera._obSlide = 0;
Kasera._scanStream = null;
Kasera._scanFacingMode = 'environment';
Kasera._lastScanResult = null;
Kasera._tesseractLoading = null;
Kasera._tempAvatar = null;
Kasera._audioCtx = null;
Kasera._pinMode = 'unlock';

Kasera.init = function () {
  Kasera.loadState();
  Kasera.initSoundEngine();
  Kasera.bindOnboardingSwipe();

  Kasera.setAuthMode('daftar');
  Kasera.updatePlanChip();
  Kasera.goOnboardingSlide(0);

  Kasera.showPreAuthScreen('splashScreen');
  setTimeout(() => {
    Kasera.showPreAuthScreen('onboardingScreen');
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

  ['regOwner', 'regUsername', 'regBiz'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.required = isRegister;
  });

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

  const ownerEl = document.getElementById('regOwner');
  const userEl = document.getElementById('regUsername');
  const bizEl = document.getElementById('regBiz');
  const emailEl = document.getElementById('loginEmail');
  const passEl = document.getElementById('loginPass');

  const email = (emailEl?.value || '').trim();
  const pass = (passEl?.value || '').trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (Kasera.state.authMode === 'daftar') {
    const owner = (ownerEl?.value || '').trim();
    const rawUser = (userEl?.value || '').trim();
    const biz = (bizEl?.value || '').trim();

    if (!owner) {
      ownerEl?.focus();
      return Kasera.showToast('Isi Nama Pemilik terlebih dahulu.');
    }
    if (!rawUser) {
      userEl?.focus();
      return Kasera.showToast('Isi Username terlebih dahulu.');
    }
    if (!biz) {
      bizEl?.focus();
      return Kasera.showToast('Isi Nama Usaha terlebih dahulu.');
    }
    if (!email || !emailValid) {
      emailEl?.focus();
      return Kasera.showToast('Masukkan alamat Email yang valid.');
    }
    if (pass.length < 6) {
      passEl?.focus();
      return Kasera.showToast('Kata sandi minimal 6 karakter.');
    }

    Kasera.state.data.profile.ownerName = owner;
    if (Kasera.state.data.staff[0]) Kasera.state.data.staff[0].name = owner;
    Kasera.state.data.profile.username = Kasera.normalizeUsername(rawUser, owner);
    Kasera.state.data.profile.businessName = biz;
    Kasera.state.data.profile.email = email;

    Kasera.saveState();
    Kasera.playSound('success');
    Kasera.showToast(`Akun @${Kasera.state.data.profile.username} siap digunakan!`);
  } else {
    if (!email || !emailValid) {
      emailEl?.focus();
      return Kasera.showToast('Masukkan alamat Email yang valid.');
    }
    if (pass.length < 6) {
      passEl?.focus();
      return Kasera.showToast('Masukkan kata sandi (minimal 6 karakter).');
    }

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
    return Kasera.showToast('Nonaktifkan MMode Privasi PIN dengan PIN Pemilik terlebih dahulu.');
  }
  Kasera.state.isLoggedIn = false;
  Kasera.setAuthMode('masuk');
  Kasera.showPreAuthScreen('loginScreen');
  Kasera.showToast('Berhasil keluar dari akun.');
};

/* ----- EDIT PROFIL, RENAME, USERNAME & FOTO PP ----- */
Kasera.openProfileModal = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('MMode Privasi PIN aktif: edit profil khusus pemilik.');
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

/* ----- MMode Privasi PIN & KUNCI PIN PEMILIK ----- */
Kasera.toggleKasirMode = function (checked) {
  if (checked) {
    Kasera.state.data.isKasirMode = true;
    Kasera.addAuditLog('Mengaktifkan MMode Privasi PIN (Kunci PIN)');
    Kasera.saveState();
    Kasera.renderCurrentPage();
    Kasera.playSound('success');
    Kasera.showToast('MMode Privasi PIN aktif. Saldo & laporan disembunyikan.');
  } else {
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
    if (descEl) descEl.textContent = 'Masukkan 4 angka PIN baru. PIN ini diperlukan untuk menonaktifkan MMode Privasi PIN.';
    if (btnEl) btnEl.textContent = 'Simpan PIN Baru';
  } else {
    if (titleEl) titleEl.textContent = 'Masukkan PIN Pemilik';
    if (descEl) descEl.textContent = 'Verifikasi 4 digit PIN Pemilik untuk keluar dari MMode Privasi PIN (PIN bawaan: 1234).';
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
    Kasera.addAuditLog('Memperbarui PIN Pemilik MMode Privasi PIN');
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
  Kasera.addAuditLog('Menonaktifkan MMode Privasi PIN (verifikasi PIN Pemilik)');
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

/* ----- KAMERA SCAN NOTA / STRUK AI (POTRET 3:4 + OCR ASLI v3) ----- */
Kasera.triggerScanNota = function () {
  if (!Kasera.isProActive()) {
    return Kasera.openProModal('Kamera Scan Nota AI');
  }
  Kasera.openScanModal();
};

Kasera.ensureTesseract = function () {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (Kasera._tesseractLoading) return Kasera._tesseractLoading;

  Kasera._tesseractLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error('OCR gagal dimuat')));
    script.onerror = () => reject(new Error('Gagal memuat mesin OCR (cek koneksi internet)'));
    document.head.appendChild(script);
  });

  return Kasera._tesseractLoading;
};

Kasera.openScanModal = function () {
  Kasera._lastScanResult = null;
  Kasera.resetScanUI();
  Kasera.openModal('scanModal');
  Kasera.startScanCamera();
};

Kasera.resetScanUI = function () {
  const stage = document.getElementById('scanStage');
  const video = document.getElementById('scanVideo');
  const preview = document.getElementById('scanPreviewImg');
  const overlay = document.getElementById('scanOverlay');
  const loading = document.getElementById('scanLoadingOverlay');
  const fallback = document.getElementById('scanFallbackMsg');
  const controls = document.getElementById('scanControls');
  const resultBox = document.getElementById('scanResultBox');
  const status = document.getElementById('scanStatusText');
  const snapBtn = document.getElementById('btnSnapScan');

  stage?.classList.remove('hidden');
  video?.classList.remove('hidden');
  if (preview) { preview.src = ''; preview.classList.add('hidden'); }
  overlay?.classList.remove('hidden');
  loading?.classList.add('hidden');
  fallback?.classList.add('hidden');
  controls?.classList.remove('hidden');
  resultBox?.classList.add('hidden');
  if (snapBtn) snapBtn.disabled = false;
  if (status) status.textContent = 'Mengaktifkan kamera potret...';
};

Kasera.startScanCamera = async function () {
  const video = document.getElementById('scanVideo');
  const fallback = document.getElementById('scanFallbackMsg');
  const status = document.getElementById('scanStatusText');
  const snapBtn = document.getElementById('btnSnapScan');

  Kasera.stopScanCamera();

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    fallback?.classList.remove('hidden');
    if (snapBtn) snapBtn.disabled = true;
    if (status) status.textContent = 'Kamera tidak tersedia. Klik Galeri untuk pilih foto struk.';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: Kasera._scanFacingMode },
        width: { ideal: 1280 },
        height: { ideal: 1920 }
      },
      audio: false
    });
    Kasera._scanStream = stream;
    if (video) {
      video.srcObject = stream;
      await video.play();
    }
    fallback?.classList.add('hidden');
    if (snapBtn) snapBtn.disabled = false;
    if (status) status.textContent = 'Posisikan struk di dalam bingkai tegak, pastikan angka tajam lalu jepret.';
  } catch (err) {
    fallback?.classList.remove('hidden');
    if (snapBtn) snapBtn.disabled = true;
    if (status) status.textContent = 'Izin kamera belum aktif. Gunakan tombol Galeri untuk unggah foto struk.';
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

Kasera.switchScanCamera = function () {
  Kasera._scanFacingMode = Kasera._scanFacingMode === 'environment' ? 'user' : 'environment';
  Kasera.startScanCamera();
  Kasera.showToast(Kasera._scanFacingMode === 'environment' ? 'Beralih ke kamera belakang.' : 'Beralih ke kamera depan.');
};

Kasera.retakeScan = function () {
  Kasera._lastScanResult = null;
  Kasera.resetScanUI();
  Kasera.startScanCamera();
};

Kasera.captureScanPhoto = function () {
  const video = document.getElementById('scanVideo');
  const canvas = document.getElementById('scanCanvas');
  const preview = document.getElementById('scanPreviewImg');
  if (!video || !canvas || !video.videoWidth) {
    return Kasera.showToast('Kamera belum siap. Gunakan tombol Galeri.');
  }

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const targetRatio = 3 / 4;
  let sx = 0, sy = 0, sw = vw, sh = vh;

  if (vw / vh > targetRatio) {
    sw = Math.round(vh * targetRatio);
    sx = Math.round((vw - sw) / 2);
  } else {
    sh = Math.round(vw / targetRatio);
    sy = Math.round((vh - sh) / 2);
  }

  const outW = Math.min(1200, Math.max(720, sw));
  const outH = Math.round(outW / targetRatio);
  canvas.width = outW;
  canvas.height = outH;
  canvas.getContext('2d').drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);

  const imgUrl = canvas.toDataURL('image/jpeg', 0.92);
  Kasera.playSound('shutter');
  Kasera.stopScanCamera();

  video.classList.add('hidden');
  if (preview) {
    preview.src = imgUrl;
    preview.classList.remove('hidden');
  }
  Kasera.runReceiptOCR(imgUrl);
};

Kasera.handleScanFile = function (event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    Kasera.stopScanCamera();
    document.getElementById('scanVideo')?.classList.add('hidden');
    document.getElementById('scanFallbackMsg')?.classList.add('hidden');
    const preview = document.getElementById('scanPreviewImg');
    if (preview) {
      preview.src = e.target.result;
      preview.classList.remove('hidden');
    }
    Kasera.playSound('shutter');
    Kasera.runReceiptOCR(e.target.result);
  };
  reader.readAsDataURL(file);
  event.target.value = '';
};

Kasera.preprocessReceiptImage = function (dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1500;
      const minWidth = 900;
      let w = img.width;
      let h = img.height;

      if (w < minWidth && h < maxDim) {
        const up = Math.min(2, minWidth / w);
        w = Math.round(w * up);
        h = Math.round(h * up);
      } else if (Math.max(w, h) > maxDim) {
        const down = maxDim / Math.max(w, h);
        w = Math.round(w * down);
        h = Math.round(h * down);
      }

      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;

      let minL = 255, maxL = 0;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum < minL) minL = lum;
        if (lum > maxL) maxL = lum;
      }
      const range = Math.max(30, maxL - minL);
      const contrast = 1.35;

      for (let i = 0; i < d.length; i += 4) {
        let lum = ((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] - minL) / range) * 255;
        lum = (lum - 128) * contrast + 128;
        lum = Math.max(0, Math.min(255, lum));
        d[i] = d[i + 1] = d[i + 2] = lum;
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
};

Kasera.setScanProgress = function (pct, label) {
  const bar = document.getElementById('scanProgressBar');
  const txt = document.getElementById('scanProgressLabel');
  if (bar) bar.style.width = `${Math.max(8, Math.min(100, pct))}%`;
  if (txt && label) txt.textContent = label;
};

Kasera.runReceiptOCR = async function (imgDataUrl) {
  const loading = document.getElementById('scanLoadingOverlay');
  const controls = document.getElementById('scanControls');
  const status = document.getElementById('scanStatusText');

  loading?.classList.remove('hidden');
  controls?.classList.add('hidden');
  Kasera.setScanProgress(12, 'Menyiapkan mesin Sera OCR...');
  if (status) status.textContent = 'Sedang memindai struk, mohon tunggu sebentar...';

  try {
    const processedUrl = await Kasera.preprocessReceiptImage(imgDataUrl);
    Kasera.setScanProgress(24, 'Memuat model baca teks...');

    const Tesseract = await Kasera.ensureTesseract();
    const res = await Tesseract.recognize(processedUrl, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          const pct = Math.round(35 + m.progress * 62);
          Kasera.setScanProgress(pct, `Membaca teks struk... ${Math.round(m.progress * 100)}%`);
        } else if (m.status) {
          Kasera.setScanProgress(30, 'Memproses gambar struk...');
        }
      }
    });

    const rawText = (res?.data?.text || '').trim();
    const parsed = Kasera.parseReceiptText(rawText);
    Kasera._lastScanResult = { ...parsed, imgDataUrl, rawText };

    Kasera.showScanResultCard(Kasera._lastScanResult);
    Kasera.playSound('success');
  } catch (err) {
    loading?.classList.add('hidden');
    controls?.classList.remove('hidden');
    if (status) status.textContent = 'Gagal membaca struk. Pastikan koneksi aktif atau foto ulang lebih terang.';
    Kasera.showToast('Scan gagal: ' + (err.message || 'coba foto ulang'));
  }
};

Kasera.parseReceiptText = function (rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const extractAmounts = (line) => {
    let clean = line
      .replace(/^[^a-zA-Z]*\d{5,}\b/g, ' ')
      .replace(/\d+(?:[.,]\d+)*[.,]\d{1,2}[.,]\d+(?:[.,]\d+)*/g, ' ')
      .replace(/\d+(?:[.,]\d+){3,}/g, ' ')
      .replace(/\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/g, ' ')
      .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
      .replace(/\b08\d{2}[\s\-]?\d{3,4}[\s\-]?\d{3,4}\b/g, ' ')
      .replace(/\b\d{7,}\b/g, ' ');

    clean = clean.replace(/(?<=\d)[Oo](?=\d|[.,]|\b)/g, '0');
    clean = clean.replace(/(?<=\d)[lI](?=\d|[.,]|\b)/g, '1');
    clean = clean.replace(/(\d)[.,]{1,2}\s*(?=\d{3}(?!\d))/g, '$1.');
    clean = clean.replace(/([.,])00(?![\d])/g, '');

    const matches = clean.match(/(?:rp\.?\s*)?(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d.,])|(?<![\d.,])[1-9]\d{3,6}(?![\d.,])/gi) || [];
    const nums = [];

    matches.forEach((token) => {
      const hasSep = /\./.test(token.replace(/rp\.?/i, ''));
      const digits = token.replace(/[^\d]/g, '');
      if (!digits || digits.startsWith('0')) return;
      const val = parseInt(digits, 10);
      if (isNaN(val) || val < 500 || val > 50000000) return;
      if (!hasSep && val >= 2015 && val <= 2035) return;
      if (!hasSep && val % 50 !== 0) return;
      nums.push({ val, hasSep });
    });
    return nums;
  };

  let totalFromLabel = 0;
  let totalLabelScore = -1;
  let cashVal = 0;
  let changeVal = 0;
  const bodyAmounts = [];

  for (let i = 0; i < lines.length; i++) {
    const low = lines[i].toLowerCase();
    const compact = low.replace(/[^a-z0-9]/g, '');

    const isNoiseLine =
      /\b(npwp|nap|pkp|telp|wa|fax)\b/i.test(low) ||
      /(npwp|pkp|penguk|jl|jll|jalan|gatot|gatut|subrot|subroid|sokaraja|telp|rcp|shopee|voucher|pesanantar|kenapajak|termasukppn|diskon|discount|hemat|poin|point)/.test(compact) ||
      /\d+[.,]\s*\d+[.,]\s*\d+[.,]\s*\d+/.test(lines[i]) ||
      /\d+[.,]\d{1,2}[.,]\d{3}/.test(lines[i]);

    if (isNoiseLine) continue;

    const isChange = /(kembali|kembai|kemeali|kenbali|kembal|change|susuk)/.test(compact);
    const isCash = /(tunai|tuna1|cash|ca5h|casb|bayartunai|uangbayar)/.test(compact) && !/(total|t0tal|tota1)/.test(compact);
    const isGrandTotal = /(grandtotal|totalbayar|totalbelanja|totalharga|totaltagihan|hargajual|nettotal|jumlahbayar)/.test(compact);
    const isTotal = /(total|t0tal|tota1|t0ta1|totai|iotal|1otal)/.test(compact) && !/(subtotal|item|qty|barang|pcs)/.test(compact);
    const isSubtotal = /(subtotal|jumlah|tagihan)/.test(compact);

    let lineNums = extractAmounts(lines[i]);
    if (lineNums.length === 0 && (isGrandTotal || isTotal || isCash || isChange) && lines[i + 1]) {
      lineNums = extractAmounts(lines[i + 1]);
    }

    if (isChange && lineNums.length > 0) {
      changeVal = lineNums[lineNums.length - 1].val;
      continue;
    }

    if (isCash && lineNums.length > 0) {
      cashVal = lineNums[lineNums.length - 1].val;
      continue;
    }

    lineNums.forEach(({ val, hasSep }) => {
      bodyAmounts.push({ val, hasSep, idx: i });

      if (isGrandTotal || isTotal || isSubtotal) {
        let sc = isGrandTotal ? 100 : (isTotal ? 90 : 55);
        if (hasSep) sc += 10;
        if (val % 100 === 0) sc += 5;
        if (sc > totalLabelScore || (sc === totalLabelScore && val > totalFromLabel)) {
          totalLabelScore = sc;
          totalFromLabel = val;
        }
      }
    });
  }

  const computedFromCash = (cashVal > 0 && changeVal > 0 && cashVal > changeVal)
    ? (cashVal - changeVal)
    : 0;

  let matchedBySum = 0;
  for (let i = 2; i < bodyAmounts.length; i++) {
    const candidate = bodyAmounts[i].val;
    const prevVals = bodyAmounts.slice(0, i).map((b) => b.val);
    const sumAll = prevVals.reduce((a, b) => a + b, 0);
    if (sumAll === candidate) {
      matchedBySum = candidate;
      break;
    }
  }

  let bestAmount = 0;
  if (computedFromCash > 0 && (computedFromCash === totalFromLabel || computedFromCash === matchedBySum || totalFromLabel === 0)) {
    bestAmount = computedFromCash;
  } else if (matchedBySum > 0) {
    bestAmount = matchedBySum;
  } else if (totalFromLabel > 0) {
    bestAmount = totalFromLabel;
  } else if (computedFromCash > 0) {
    bestAmount = computedFromCash;
  } else if (bodyAmounts.length > 0) {
    bestAmount = Math.max(...bodyAmounts.map((b) => b.val));
  } else if (cashVal > 0) {
    bestAmount = cashVal;
  }

  let merchant = '';
  let bestMerchantScore = -1;

  for (let i = 0; i < Math.min(6, lines.length); i++) {
    const rawLine = lines[i];
    const alphaCount = (rawLine.match(/[a-zA-Z]/g) || []).length;
    const noiseCount = (rawLine.match(/[|\[\]{}_~<>\\]/g) || []).length;
    if (alphaCount < 5 || noiseCount >= 2) continue;

    const cleaned = rawLine.replace(/[^a-zA-Z0-9\s&.,\/-]/g, ' ').replace(/\s+/g, ' ').trim();
    const lowC = cleaned.toLowerCase();
    if (/^(jl\.?|jll|jalan|rt|rw|telp|hp|wa|npwp|nap|tgl|tol|tanggal|kasir|no\.|\d)/i.test(lowC)) continue;

    const words = cleaned.split(' ').filter((w) => w.length >= 2);
    if (words.length < 2 && alphaCount < 7) continue;

    let mScore = Math.min(alphaCount, 24) + words.length * 4;
    if (/\b(pt|cv|ud|tb|toko|warung|pasaraya|mart|minimarket|supermarket|grosir|apotek|cafe|kopi|resto|bakery|indomaret|alfamart|alfamidi|rita)\b/i.test(cleaned)) {
      mScore += 40;
    }
    if (cleaned === cleaned.toUpperCase()) mScore += 8;

    if (mScore > bestMerchantScore) {
      bestMerchantScore = mScore;
      merchant = cleaned.slice(0, 36);
    }
  }

  const fullLow = rawText.toLowerCase();
  let category = 'Belanja Stok';
  if (/(pln|listrik|token|pdam|wifi|indihome|internet|tagihan air)/.test(fullLow)) {
    category = 'Listrik & Air';
  } else if (/(spbu|pertamina|pertalite|pertamax|bensin|parkir|plastik|kresek|lakban|fotocopy|atk|gunting|bulpoint|bolpoin|pulpen)/.test(fullLow)) {
    category = 'Operasional Toko';
  }

  const wallet = /(qris|debit|kredit|card|transfer|bca|bri|bni|mandiri|gopay|ovo|dana|shopeepay|non\s*tunai)/.test(fullLow)
    ? 'QRIS'
    : 'Tunai';

  const note = merchant ? `Scan Nota: ${merchant}` : 'Scan Nota Belanja';
  return { amount: bestAmount, merchant, category, wallet, note };
};

Kasera.showScanResultCard = function (res) {
  document.getElementById('scanStage')?.classList.add('hidden');
  document.getElementById('scanLoadingOverlay')?.classList.add('hidden');
  document.getElementById('scanControls')?.classList.add('hidden');

  const box = document.getElementById('scanResultBox');
  const thumb = document.getElementById('scanThumbImg');
  const amtEl = document.getElementById('scanResAmount');
  const metaEl = document.getElementById('scanResMeta');
  const noteEl = document.getElementById('scanResNote');
  const rawEl = document.getElementById('scanRawText');
  const status = document.getElementById('scanStatusText');

  if (thumb) thumb.src = res.imgDataUrl || '';
  if (amtEl) {
    amtEl.textContent = res.amount > 0 ? Kasera.formatRp(res.amount) : 'Belum terbaca';
    amtEl.classList.toggle('is-warn', res.amount <= 0);
  }
  if (metaEl) metaEl.textContent = `${res.category} • ${res.wallet}`;
  if (noteEl) noteEl.textContent = res.note;
  if (rawEl) rawEl.textContent = res.rawText || '(Tidak ada teks terbaca. Coba foto lebih dekat & terang.)';

  if (status) {
    status.textContent = res.amount > 0
      ? 'Nominal berhasil dibaca! Cek dulu sebelum masuk ke catatan.'
      : 'Nominal belum terbaca jelas (foto agak buram/gelap). Kamu bisa Foto Ulang atau isi manual.';
  }

  box?.classList.remove('hidden');
};

Kasera.applyScanResult = function () {
  const res = Kasera._lastScanResult;
  Kasera.closeScanModal();
  Kasera.openTxModal('keluar');

  if (res) {
    const amtInput = document.getElementById('txAmount');
    const noteInput = document.getElementById('txNote');
    if (amtInput && res.amount > 0) amtInput.value = res.amount;
    if (noteInput) noteInput.value = res.note || 'Scan Nota Belanja';
    Kasera.selectTxCategory(res.category || 'Belanja Stok');
    Kasera.selectTxWallet(res.wallet || 'Tunai');
  }

  Kasera.showToast(res?.amount > 0 ? 'Data hasil scan dimasukkan. Cek lalu klik Simpan.' : 'Silakan lengkapi nominal lalu Simpan.');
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
    date: new Date().toISOString().slice(0, 10),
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
    return Kasera.showToast('MMode Privasi PIN aktif: penghapusan catatan dikunci.');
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
      date: new Date().toISOString().slice(0, 10),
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
    date: new Date().toISOString().slice(0, 10),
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
    reply = `Indikator internal kerapian administrasi usahamu saat ini <strong>${sum.adminScore}/100</strong>. Rutin catat kas harian dan tagih ${sum.overdueSales.length} faktur jatuh tempo agar laporan bulanan makin rapi.`;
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
    return Kasera.showToast('MMode Privasi PIN aktif: kelola karyawan khusus pemilik.');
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
    return Kasera.showToast('MMode Privasi PIN aktif: pencatatan gaji khusus pemilik.');
  }
  const stf = Kasera.state.data.staff.find((s) => s.id === id);
  if (!stf || stf.salary <= 0) return;

  Kasera.state.data.transactions.unshift({
    id: 'tx-' + Date.now(),
    type: 'keluar',
    amount: stf.salary,
    category: 'Gaji Karyawan',
    wallet: 'Tunai',
    date: new Date().toISOString().slice(0, 10),
    note: `Gaji bulanan ${stf.name}`
  });
  Kasera.addAuditLog(`Mencatat pembayaran gaji ${stf.name} (${Kasera.formatRp(stf.salary)})`);
  Kasera.saveState();
  Kasera.renderCurrentPage();
  Kasera.playSound('success');
  Kasera.showToast(`Gaji ${stf.name} berhasil dicatat ke Kas.`);
};

Kasera.handleExportPDF = function () {
  if (!Kasera.isProActive()) return Kasera.openProModal('Ekspor Laporan Laba Rugi PDF');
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
  a.download = 'Laporan_Kasera_${new Date().toISOString().slice(0, 7)}.csv';
  a.click();
  URL.revokeObjectURL(url);
  Kasera.playSound('success');
  Kasera.showToast('File Excel (CSV) berhasil diunduh.');
};

Kasera.handleResetDemo = function () {
  if (Kasera.state.data.isKasirMode) {
    return Kasera.showToast('MMode Privasi PIN aktif: atur ulang data dikunci.');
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

/* =========================================================
   FITUR PILIHAN BAHASA (INDONESIA / ENGLISH — i18n ENGINE)
   ========================================================= */

Kasera.LANG_KEY = 'kasera_app_lang';

Kasera.getLang = function () {
  if (Kasera.state?.data?.lang === 'en') return 'en';
  if (Kasera.state?.data?.lang === 'id') return 'id';
  return localStorage.getItem(Kasera.LANG_KEY) === 'en' ? 'en' : 'id';
};

Kasera.setLanguage = function (lang) {
  const next = lang === 'en' ? 'en' : 'id';
  if (Kasera.state?.data) {
    Kasera.state.data.lang = next;
    Kasera.saveState();
  }
  try {
    localStorage.setItem(Kasera.LANG_KEY, next);
  } catch (err) {
    // Abaikan jika browser membatasi localStorage
  }

  document.documentElement.lang = next;

  if (Kasera.state?.aiMessages?.length === 1 && Kasera.state.aiMessages[0].sender === 'bot') {
    Kasera.state.aiMessages[0].text = next === 'en'
      ? 'Hi! I\'m <strong>Sera AI</strong>, your Kasera finance assistant. Ask anything about net profit, equipment depreciation, low stock, or bookkeeping readiness.'
      : 'Halo! Aku <strong>Sera AI</strong>, asisten keuangan Kasera. Tanya apa saja soal laba bersih, penyusutan alat, stok menipis, atau kerapian administrasi usahamu.';
  }

  if (Kasera.state?.isLoggedIn) {
    Kasera.renderCurrentPage();
  }
  Kasera.applyLanguage();
  Kasera.playSound('success');
  Kasera.showToast(next === 'en' ? 'Language switched to English.' : 'Bahasa diubah ke Indonesia.');
};

Kasera.I18N_EXACT = {
  'Beranda': 'Home',
  'Penjualan': 'Sales',
  'Pembelian': 'Purchases',
  'Kas & Bank': 'Cash & Bank',
  'Lainnya': 'More',
  'Pengaturan': 'Settings',
  'Laporan': 'Reports',
  'Detail': 'Details',
  'Batal': 'Cancel',
  'Simpan': 'Save',
  'Tutup': 'Close',
  'Kembali': 'Back',
  'Lanjut': 'Next',
  'Lewati': 'Skip',
  'Semua': 'All',
  'Keluar': 'Log Out',
  'Keluar Akun': 'Log Out',
  'Ubah': 'Edit',
  'Hapus': 'Delete',
  'Tambah': 'Add',
  'Aktif': 'Active',
  'Nonaktif': 'Off',
  'Kas rapi, usaha naik.': 'Tidy cash, growing business.',
  'Mulai Gratis': 'Start Free',
  'Buat Akun Kasera': 'Create Kasera Account',
  'Masuk ke Kasera': 'Sign In to Kasera',
  'Buat Akun & Mulai': 'Create Account & Start',
  'Masuk': 'Sign In',
  'Daftar': 'Sign Up',
  'Buat Akun': 'Sign Up',
  'Pilih Paket': 'Choose Plan',
  'Kasera Gratis': 'Kasera Free',
  'Paket Gratis': 'Free Plan',
  'Coba Gratis 7 Hari': 'Try 7 Days Free',
  'Lanjutkan dengan Google': 'Continue with Google',
  'Masuk Cepat (Demo)': 'Quick Demo Access',
  'Sudah punya akun?': 'Already have an account?',
  'Belum punya akun?': 'Don\'t have an account?',
  'Kata sandi': 'Password',
  'atau masuk cepat': 'or quick sign in',
  'Coba Langsung': 'Try Now',
  'Lupa kata sandi?': 'Forgot password?',
  'Lihat Tur Aplikasi': 'View App Tour',
  'Total Kas & Bank': 'Total Cash & Bank',
  'Pemasukan': 'Income',
  'Pengeluaran': 'Expenses',
  'Piutang': 'Receivables',
  'Utang': 'Payables',
  'Faktur': 'Invoice',
  'Tagihan': 'Bills',
  'Scan': 'Scan',
  'Catat': 'Record',
  'Laba usaha': 'Business Profit',
  'Laba Usaha': 'Business Profit',
  'Laba Bersih': 'Net Profit',
  'Arus Kas': 'Cash Flow',
  'Uang Pribadi': 'Personal Draw',
  'Ambil Uang Pribadi': 'Personal Withdrawal',
  'Belum ada transaksi': 'No transactions yet',
  'Belum ada catatan transaksi': 'No transactions recorded yet',
  'Draft': 'Draft',
  'Dikirim': 'Sent',
  'Jatuh Tempo': 'Overdue',
  'Lunas': 'Paid',
  'Belum Lunas': 'Unpaid',
  'Tandai Lunas': 'Mark Paid',
  'Ingatkan WA': 'Remind via WA',
  'Buat Faktur Penjualan': 'Create Sales Invoice',
  'Catat Tagihan Pembelian': 'Record Purchase Bill',
  'Nama Pelanggan / Usaha': 'Customer / Business Name',
  'Nama Pemasok / Grosir': 'Supplier / Wholesaler Name',
  'Catat Transaksi': 'Record Transaction',
  'Scan Nota': 'Scan Receipt',
  '+ Pemasukan': '+ Income',
  '- Pengeluaran': '- Expense',
  'Nominal (Rp)': 'Amount (Rp)',
  'Kategori': 'Category',
  'Dompet / Pembayaran': 'Wallet / Payment',
  'Tunai (Laci)': 'Cash (Drawer)',
  'QRIS / Bank': 'QRIS / Bank',
  'Catatan Singkat (Opsional)': 'Short Note (Optional)',
  'Penjualan Tunai': 'Cash Sales',
  'Penjualan QRIS': 'QRIS Sales',
  'Pelunasan Faktur': 'Invoice Payment',
  'Modal Tambahan': 'Additional Capital',
  'Pemasukan Lain': 'Other Income',
  'Belanja Stok': 'Stock Purchase',
  'Listrik & Air': 'Utilities',
  'Gaji Karyawan': 'Staff Salary',
  'Operasional Toko': 'Store Operations',
  'Bayar Tagihan': 'Bill Payment',
  'Scan Nota AI': 'AI Receipt Scan',
  'Posisikan struk tegak (potret) & terang': 'Hold receipt upright (portrait) & well-lit',
  'Galeri': 'Gallery',
  'Putar': 'Flip',
  'Hasil Baca Sera OCR': 'Sera OCR Result',
  'Catatan:': 'Note:',
  'Lihat teks mentah hasil baca struk': 'View raw OCR receipt text',
  'Foto Ulang': 'Retake',
  'Pakai ke Catatan': 'Use in Entry',
  'Belum terbaca': 'Not detected',
  'Stok & Peralatan': 'Stock & Equipment',
  'Barang Dagang': 'Inventory',
  'Peralatan Usaha': 'Business Equipment',
  'Laba Rugi': 'Profit & Loss',
  'Indikator Internal Kesiapan Administrasi': 'Internal Bookkeeping Readiness',
  'Kesiapan Admin': 'Admin Readiness',
  'Ekspor PDF': 'Export PDF',
  'Ekspor Excel': 'Export Excel',
  'Edukasi Keuangan': 'Finance Tips',
  'Edukasi': 'Learn',
  'Karyawan': 'Staff',
  'Karyawan & Akses': 'Staff & Access',
  'MMode Privasi PIN': 'Cashier Privacy Mode',
  'Suara Ketukan UI': 'UI Tap Sounds',
  'Edit Profil': 'Edit Profile',
  'Simpan Profil': 'Save Profile',
  'Atur PIN Pemilik': 'Set Owner PIN',
  'Ubah PIN Pemilik': 'Change Owner PIN',
  'Masukkan PIN Pemilik': 'Enter Owner PIN',
  'Buka Mode Pemilik': 'Unlock Owner Mode',
  'Simpan PIN Baru': 'Save New PIN',
  'Atur Ulang Data': 'Reset Data',
  'Panduan': 'Guide',
  'Kebijakan Privasi': 'Privacy Policy',
  'Paham, Terima Kasih!': 'Got it, Thanks!',
  'Tanya Sera AI': 'Ask Sera AI',
  'Kirim': 'Send'
};

Kasera.I18N_PATTERNS = [
  [/^Selamat pagi,/i, 'Good morning,'],
  [/^Selamat siang,/i, 'Good afternoon,'],
  [/^Selamat sore,/i, 'Good afternoon,'],
  [/^Selamat malam,/i, 'Good evening,'],
  [/^Tunai\s+/i, 'Cash '],
  [/^Pribadi\s+/i, 'Personal '],
  [/^Bersih\s+/i, 'Net '],
  [/\bSusut\b/g, 'Depr.'],
  [/\bfaktur aktif\b/gi, 'active invoices'],
  [/\btagihan aktif\b/gi, 'active bills'],
  [/\bbulan ini\b/gi, 'this month'],
  [/\bHari ini,/g, 'Today,'],
  [/^Paket:\s*Gratis/i, 'Plan: Free'],
  [/^Paket:\s*Pro Trial \((\d+)h\)/i, 'Plan: Pro Trial ($1d)'],
  [/^Nominal berhasil dibaca! Cek dulu sebelum masuk ke catatan\./i, 'Amount detected! Review before saving to your log.'],
  [/^Arahkan kamera ke struk belanja secara tegak, lalu tekan tombol jepret\./i, 'Point camera upright at the receipt, then tap capture.'],
  [/^Posisikan struk di dalam bingkai tegak, pastikan angka tajam lalu jepret\./i, 'Align receipt inside the frame, keep numbers sharp, then tap capture.'],
  [/^Mengaktifkan kamera potret\.\.\./i, 'Starting portrait camera...'],
  [/^Sedang memindai struk, mohon tunggu sebentar\.\.\./i, 'Scanning receipt, please wait...']
];

Kasera.translateString = function (str, lang) {
  if (!str || lang !== 'en') return str;
  const trimmed = str.trim();
  if (!trimmed) return str;

  if (Object.prototype.hasOwnProperty.call(Kasera.I18N_EXACT, trimmed)) {
    return str.replace(trimmed, Kasera.I18N_EXACT[trimmed]);
  }

  if (trimmed.includes('•')) {
    const parts = trimmed.split('•').map((p) => {
      const t = p.trim();
      return Kasera.I18N_EXACT[t] || (t === 'Tunai' ? 'Cash' : t);
    });
    const joined = parts.join(' • ');
    if (joined !== trimmed) return str.replace(trimmed, joined);
  }

  let out = trimmed;
  for (let i = 0; i < Kasera.I18N_PATTERNS.length; i++) {
    const [regex, rep] = Kasera.I18N_PATTERNS[i];
    if (regex.test(out)) out = out.replace(regex, rep);
  }
  return out !== trimmed ? str.replace(trimmed, out) : str;
};

Kasera.applyLanguage = function (rootEl) {
  const lang = Kasera.getLang();
  const root = rootEl || document.body;
  if (!root) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'PRE' || tag === 'TEXTAREA') {
        return NodeFilter.FILTER_REJECT;
      }
      if (parent.closest('[data-no-i18n="true"]')) return NodeFilter.FILTER_REJECT;
      return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });

  let node;
  while ((node = walker.nextNode())) {
    if (typeof node._kaseraOrig !== 'string') {
      node._kaseraOrig = node.nodeValue;
    }
    node.nodeValue = lang === 'en'
      ? Kasera.translateString(node._kaseraOrig, 'en')
      : node._kaseraOrig;
  }

  const phMap = {
    'Cari transaksi...': 'Search transactions...',
    'Cari faktur atau pelanggan...': 'Search invoice or customer...',
    'Cari tagihan atau pemasok...': 'Search bill or supplier...',
    'Misal: Belanja minyak goreng 2 dus': 'e.g. Cooking oil restock',
    'Tanya Sera AI soal kas, stok, administrasi...': 'Ask Sera AI about cash, stock, bookkeeping...',
    'Nama lengkap pemilik': 'Owner full name',
    'Nama usaha / warung': 'Business / store name'
  };

  root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
    if (!el.dataset.origPlaceholder) el.dataset.origPlaceholder = el.placeholder;
    const orig = el.dataset.origPlaceholder;
    el.placeholder = lang === 'en' ? (phMap[orig] || orig) : orig;
  });

  document.querySelectorAll('.kasera-lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
};

Kasera.injectSettingsLanguageCard = function () {
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  if (container.querySelector('#kaseraLangCard')) return;

  const lang = Kasera.getLang();
  const card = document.createElement('div');
  card.id = 'kaseraLangCard';
  card.className = 'lang-setting-card';
  card.setAttribute('data-no-i18n', 'true');
  card.innerHTML = `
    <div class="lang-setting-left">
      <div class="lang-setting-ico" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M2 12h20"></path>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
        </svg>
      </div>
      <div>
        <div class="lang-setting-title">${lang === 'en' ? 'App Language' : 'Bahasa Aplikasi'}</div>
        <div class="lang-setting-sub">${lang === 'en' ? 'Indonesian / English' : 'Indonesia / Inggris'}</div>
      </div>
    </div>
    <div class="lang-pill-group">
      <button type="button" class="kasera-lang-btn ${lang === 'id' ? 'active' : ''}" data-lang="id" onclick="Kasera.setLanguage('id')">ID</button>
      <button type="button" class="kasera-lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en" onclick="Kasera.setLanguage('en')">EN</button>
    </div>
  `;

  const headerEl = container.querySelector('.v4-top-bar, .page-header, .settings-header, .top-bar, header');
  if (headerEl && headerEl.parentNode) {
    headerEl.insertAdjacentElement('afterend', card);
  } else {
    container.prepend(card);
  }
};

(function () {
  const origRenderPage = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    origRenderPage.apply(this, arguments);
    Kasera.injectSettingsLanguageCard();
    Kasera.applyLanguage();
  };

  const origShowPreAuth = Kasera.showPreAuthScreen;
  Kasera.showPreAuthScreen = function () {
    origShowPreAuth.apply(this, arguments);
    Kasera.applyLanguage();
  };

  const origOpenModal = Kasera.openModal;
  Kasera.openModal = function (id) {
    origOpenModal.apply(this, arguments);
    Kasera.applyLanguage(document.getElementById(id));
  };

  if (typeof Kasera.renderCategoryChips === 'function') {
    const origChips = Kasera.renderCategoryChips;
    Kasera.renderCategoryChips = function () {
      origChips.apply(this, arguments);
      Kasera.applyLanguage(document.getElementById('txModal'));
    };
  }

  const origAskAi = Kasera.askAi;
  Kasera.askAi = function (question) {
    if (Kasera.getLang() !== 'en') return origAskAi.apply(this, arguments);

    const sum = Kasera.getSummary();
    const low = String(question || '').toLowerCase();
    let reply = `<strong>Sera AI</strong> summary: Total Cash &amp; Bank is <strong>${Kasera.formatRp(sum.totalKasBank)}</strong> with Net Profit of <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (${sum.marginPct}% margin).`;

    if (low.includes('profit') || low.includes('laba') || low.includes('untung')) {
      reply = `Your net profit this month is <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (${sum.marginPct}% margin), after business costs &amp; depreciation of ${Kasera.formatRp(sum.totalPenyusutan)} and separated from personal withdrawals of ${Kasera.formatRp(sum.totalAmbilPribadi)}.`;
    } else if (low.includes('depr') || low.includes('equip') || low.includes('alat') || low.includes('susut')) {
      reply = `Total equipment depreciation this month is <strong>${Kasera.formatRp(sum.totalPenyusutan)}</strong> across ${Kasera.state.data.equipment.length} assets.`;
    } else if (low.includes('stock') || low.includes('stok')) {
      reply = sum.lowStockItems.length
        ? `${sum.lowStockItems.length} items are running low: <strong>${sum.lowStockItems.map((s) => `${s.name} (${s.qty} ${s.unit})`).join(', ')}</strong>. Consider restocking soon.`
        : 'All inventory stock levels look safe today.';
    } else if (low.includes('kur') || low.includes('loan') || low.includes('pinjam')) {
      reply = `Your internal bookkeeping readiness score is <strong>${sum.adminScore}/100</strong>. Keep recording daily cash flow to keep your monthly reports clean.`;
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
})();

/* =========================================================
   KARTU SOSIAL MEDIA & KONTAK RESMI KASERA (HALAMAN PENGATURAN)
   ========================================================= */

Kasera.OFFICIAL_LINKS = [
  {
    id: 'ig',
    label: 'Instagram',
    url: 'https://www.instagram.com/kaseraumkm.id/',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"></rect><circle cx="12" cy="12" r="4.2"></circle><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"></circle></svg>'
  },
  {
    id: 'fb',
    label: 'Facebook',
    url: 'https://www.facebook.com/kaseraumkm.id',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"/></svg>'
  },
  {
    id: 'tt',
    label: 'TikTok',
    url: 'https://www.tiktok.com/@kaseraumkm.id',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>'
  },
  {
    id: 'email',
    label: 'Email',
    url: 'mailto:kaseraumkm@gmail.com',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="3"></rect><path d="m3.5 6 8.5 6.5L20.5 6"></path></svg>'
  },
  {
    id: 'contact',
    label: 'Kontak',
    labelEn: 'Contact',
    url: 'https://wa.me/6285727282287?text=Halo%20Tim%20Kasera',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
  }
];

Kasera.injectSocialLinksCard = function () {
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  if (container.querySelector('#kaseraSocialCard')) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const card = document.createElement('div');
  card.id = 'kaseraSocialCard';
  card.className = 'social-connect-card';
  card.setAttribute('data-no-i18n', 'true');

  card.innerHTML = `
    <div class="social-connect-head">
      <div class="social-connect-title">${isEn ? 'Connect with Kasera' : 'Terhubung dengan Kasera'}</div>
      <div class="social-connect-sub">${isEn ? 'Follow updates or reach our support team' : 'Ikuti info terbaru & hubungi tim dukungan kami'}</div>
    </div>
    <div class="social-icon-grid">
      ${Kasera.OFFICIAL_LINKS.map((item) => `
        <a class="social-icon-item" href="${item.url}" target="_blank" rel="noopener noreferrer">
          <span class="social-icon-tile">${item.svg}</span>
          <span class="social-icon-label">${isEn && item.labelEn ? item.labelEn : item.label}</span>
        </a>
      `).join('')}
    </div>
  `;

  container.appendChild(card);
};

(function () {
  const prevRender = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    prevRender.apply(this, arguments);
    Kasera.injectSocialLinksCard();
  };
})();

/* =========================================================
   SOSIAL MEDIA & KONTAK USAHA PENGGUNA (EDIT PROFIL + PDF)
   ========================================================= */

Kasera.BIZ_SOCIAL_FIELDS = [
  {
    key: 'ig',
    label: 'Instagram',
    placeholder: '@namatoko atau link IG',
    placeholderEn: '@storename or IG link',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"></rect><circle cx="12" cy="12" r="4.2"></circle><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"></circle></svg>'
  },
  {
    key: 'fb',
    label: 'Facebook',
    placeholder: 'Nama halaman atau link FB',
    placeholderEn: 'Page name or FB link',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"/></svg>'
  },
  {
    key: 'tt',
    label: 'TikTok',
    placeholder: '@namatoko atau link TikTok',
    placeholderEn: '@storename or TikTok link',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>'
  },
  {
    key: 'email',
    label: 'Email',
    placeholder: 'email@tokokamu.com',
    placeholderEn: 'email@yourstore.com',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="3"></rect><path d="m3.5 6 8.5 6.5L20.5 6"></path></svg>'
  },
  {
    key: 'contact',
    label: 'Kontak',
    labelEn: 'Contact',
    placeholder: '08xxxxxxxxxx (WA / Telepon)',
    placeholderEn: '08xxxxxxxxxx (WA / Phone)',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
  }
];

Kasera.buildSocialUrl = function (key, rawVal) {
  const val = String(rawVal || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val) || /^mailto:/i.test(val) || /^tel:/i.test(val)) return val;

  if (key === 'ig') return 'https://instagram.com/' + val.replace(/^@+/, '');
  if (key === 'fb') return 'https://facebook.com/' + val.replace(/^@+/, '');
  if (key === 'tt') return 'https://tiktok.com/@' + val.replace(/^@+/, '');
  if (key === 'email') return 'mailto:' + val;
  if (key === 'contact') {
    let digits = val.replace(/[^\d]/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    return digits ? `https://wa.me/${digits}` : '';
  }
  return val;
};

Kasera.ensureProfileSocialInputs = function () {
  const modal = document.getElementById('profileModal');
  if (!modal) return;
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';

  let box = document.getElementById('bizSocialInputsWrap');
  if (!box) {
    box = document.createElement('div');
    box.id = 'bizSocialInputsWrap';
    box.className = 'biz-social-form-box';
    box.setAttribute('data-no-i18n', 'true');

    const bizTypeEl = document.getElementById('editBizType');
    const anchor = bizTypeEl?.closest('.input-group') || modal.querySelector('form .input-group:last-of-type');
    if (anchor && anchor.parentNode) {
      anchor.insertAdjacentElement('afterend', box);
    } else {
      modal.querySelector('form')?.appendChild(box);
    }
  }

  const socials = Kasera.state?.data?.profile?.socials || {};
  box.innerHTML = `
    <div class="biz-social-form-title">${isEn ? 'Store Social Media & Contact (Optional)' : 'Sosial Media & Kontak Usaha (Opsional)'}</div>
    <div class="biz-social-form-sub">${isEn ? 'Shown on your store profile & PDF reports.' : 'Tampil di profil usaha & otomatis masuk di ekspor laporan PDF.'}</div>
    <div class="biz-social-inputs-list">
      ${Kasera.BIZ_SOCIAL_FIELDS.map((f) => `
        <div class="biz-social-input-row">
          <span class="biz-social-input-ico" title="${isEn && f.labelEn ? f.labelEn : f.label}">${f.svg}</span>
          <input
            type="${f.key === 'email' ? 'email' : 'text'}"
            id="editSocial_${f.key}"
            class="input-field biz-social-field"
            placeholder="${isEn ? f.placeholderEn : f.placeholder}"
            value="${Kasera.escapeHtml(socials[f.key] || '')}"
          />
        </div>
      `).join('')}
    </div>
  `;
};

Kasera.injectBizSocialCard = function () {
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  if (container.querySelector('#kaseraBizSocialCard')) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const socials = Kasera.state?.data?.profile?.socials || {};
  const filled = Kasera.BIZ_SOCIAL_FIELDS.filter((f) => (socials[f.key] || '').trim() !== '');

  const card = document.createElement('div');
  card.id = 'kaseraBizSocialCard';
  card.className = 'biz-social-display-card';
  card.setAttribute('data-no-i18n', 'true');

  if (filled.length === 0) {
    card.innerHTML = `
      <button type="button" class="biz-social-empty-btn" onclick="Kasera.openProfileModal()">
        <span class="biz-social-empty-ico">+</span>
        <span class="biz-social-empty-text">
          <strong>${isEn ? 'Add Store Social Media & Contact' : 'Tambah Sosmed & Kontak Usaha'}</strong>
          <span>Instagram, Facebook, TikTok, Email, ${isEn ? 'Contact' : 'Kontak'}</span>
        </span>
      </button>
    `;
  } else {
    card.innerHTML = `
      <div class="biz-social-disp-head">
        <span>${isEn ? 'Store Socials & Contact' : 'Sosmed & Kontak Usaha'}</span>
        <button type="button" class="biz-social-edit-link" onclick="Kasera.openProfileModal()">${isEn ? 'Edit' : 'Ubah'}</button>
      </div>
      <div class="biz-social-disp-row">
        ${filled.map((f) => {
          const val = socials[f.key].trim();
          const url = Kasera.buildSocialUrl(f.key, val);
          return `
            <a class="biz-social-pill" href="${Kasera.escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${Kasera.escapeHtml(val)}">
              <span class="biz-social-pill-ico">${f.svg}</span>
              <span class="biz-social-pill-txt">${Kasera.escapeHtml(isEn && f.labelEn ? f.labelEn : f.label)}</span>
            </a>
          `;
        }).join('')}
      </div>
    `;
  }

  const profileBtn = container.querySelector('.profile-card-btn');
  if (profileBtn && profileBtn.parentNode) {
    profileBtn.insertAdjacentElement('afterend', card);
  } else {
    const langCard = container.querySelector('#kaseraLangCard');
    if (langCard && langCard.parentNode) {
      langCard.insertAdjacentElement('beforebegin', card);
    } else {
      container.prepend(card);
    }
  }
};

Kasera.updatePrintSocialFooter = function () {
  let el = document.getElementById('kaseraPrintFooter');
  if (!el) {
    el = document.createElement('div');
    el.id = 'kaseraPrintFooter';
    el.className = 'print-social-footer';
    document.body.appendChild(el);
  }

  const profile = Kasera.state?.data?.profile || {};
  const socials = profile.socials || {};
  const parts = Kasera.BIZ_SOCIAL_FIELDS
    .filter((f) => (socials[f.key] || '').trim() !== '')
    .map((f) => `${f.label}: ${socials[f.key].trim()}`);

  el.innerHTML = parts.length
    ? `<strong>${Kasera.escapeHtml(profile.businessName || 'Kasera')}</strong> • ${Kasera.escapeHtml(parts.join('  |  '))}`
    : '';
};

(function () {
  const origOpenProfile = Kasera.openProfileModal;
  Kasera.openProfileModal = function () {
    Kasera.ensureProfileSocialInputs();
    origOpenProfile.apply(this, arguments);
    const socials = Kasera.state?.data?.profile?.socials || {};
    Kasera.BIZ_SOCIAL_FIELDS.forEach((f) => {
      const inp = document.getElementById(`editSocial_${f.key}`);
      if (inp) inp.value = socials[f.key] || '';
    });
  };

  const origSaveProfile = Kasera.saveProfile;
  Kasera.saveProfile = function (event) {
    const nextSocials = {};
    Kasera.BIZ_SOCIAL_FIELDS.forEach((f) => {
      const inp = document.getElementById(`editSocial_${f.key}`);
      nextSocials[f.key] = inp ? inp.value.trim() : (Kasera.state?.data?.profile?.socials?.[f.key] || '');
    });

    origSaveProfile.apply(this, arguments);

    const modal = document.getElementById('profileModal');
    if (modal && modal.classList.contains('hidden') && Kasera.state?.data?.profile) {
      Kasera.state.data.profile.socials = nextSocials;
      Kasera.saveState();
      Kasera.renderCurrentPage();
    }
  };

  const origRender = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    origRender.apply(this, arguments);
    Kasera.injectBizSocialCard();
  };

  const origExportPDF = Kasera.handleExportPDF;
  Kasera.handleExportPDF = function () {
    Kasera.updatePrintSocialFooter();
    origExportPDF.apply(this, arguments);
  };
})();

/* =========================================================
   FITUR PELENGKAP: BACKUP/RESTORE (.JSON), FAQ & INFO VERSI
   ========================================================= */

Kasera._getModalHost = function () {
  return document.getElementById('txModal')?.parentElement || document.body;
};

Kasera.getTodayIso = function () {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/* ----- 1. CADANGKAN & PULIHKAN DATA (BACKUP & RESTORE JSON) ----- */
Kasera.exportBackupJson = function () {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  if (Kasera.state?.data?.isKasirMode) {
    return Kasera.showToast(
      isEn ? 'Cashier Privacy Mode active: Backup is for owner only.' : 'MMode Privasi PIN aktif: Cadangkan data khusus pemilik.'
    );
  }

  const payload = {
    app: 'Kasera',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: Kasera.state.data
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Backup_Kasera_${Kasera.getTodayIso()}.json`;
  a.click();
  URL.revokeObjectURL(url);

  Kasera.addAuditLog('Mengunduh file cadangan data (Backup JSON)');
  Kasera.saveState();
  Kasera.playSound('success');
  Kasera.showToast(isEn ? 'Backup file (.json) downloaded.' : 'File cadangan (.json) berhasil diunduh.');
};

Kasera.triggerRestoreJson = function () {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  if (Kasera.state?.data?.isKasirMode) {
    return Kasera.showToast(
      isEn ? 'Cashier Privacy Mode active: Restore is for owner only.' : 'MMode Privasi PIN aktif: Pulihkan data khusus pemilik.'
    );
  }

  let input = document.getElementById('kaseraRestoreInput');
  if (!input) {
    input = document.createElement('input');
    input.id = 'kaseraRestoreInput';
    input.type = 'file';
    input.accept = '.json,application/json';
    input.className = 'hidden';
    input.onchange = Kasera.handleRestoreJsonFile;
    document.body.appendChild(input);
  }
  input.value = '';
  input.click();
};

Kasera.handleRestoreJsonFile = function (event) {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const restored = parsed?.data && parsed?.app === 'Kasera' ? parsed.data : parsed;

      if (!restored || typeof restored !== 'object' || !Array.isArray(restored.transactions) || !restored.profile) {
        throw new Error('Format file bukan cadangan Kasera');
      }

      Kasera.state.data = restored;
      Kasera.addAuditLog(`Memulihkan data dari file ${file.name}`);
      Kasera.saveState();
      Kasera.renderCurrentPage();
      if (typeof Kasera.applyLanguage === 'function') Kasera.applyLanguage();
      Kasera.playSound('success');
      Kasera.showToast(isEn ? 'Data restored successfully!' : 'Data pembukuan berhasil dipulihkan!');
    } catch (err) {
      Kasera.showToast(isEn ? 'Invalid backup file.' : 'File cadangan tidak valid atau rusak.');
    }
  };
  reader.readAsText(file);
};

/* ----- 2. PUSAT BANTUAN (FAQ) ----- */
Kasera.openFaqModal = function () {
  let modal = document.getElementById('faqModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'faqModal';
    modal.className = 'modal-backdrop hidden';
    modal.setAttribute('data-no-i18n', 'true');
    modal.onclick = (e) => {
      if (e.target === modal) Kasera.closeModal('faqModal');
    };
    Kasera._getModalHost().appendChild(modal);
  }

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const faqs = isEn
    ? [
        {
          q: 'How do I separate business cash from personal spending?',
          a: 'Record it as Expense and pick the "Personal Withdrawal" category. Kasera automatically separates it so your business net profit stays accurate.'
        },
        {
          q: 'Why is there no Delete button on transaction history?',
          a: 'To protect bookkeeping integrity and prevent accidental or unauthorized deletions by staff. If a mistake occurs, record a counter-entry with a clear note.'
        },
        {
          q: 'Tips for accurate AI Receipt Scanning (OCR)?',
          a: 'Place the receipt flat on a dark plain background in good lighting, hold the phone upright (portrait), and ensure the TOTAL numbers look sharp.'
        },
        {
          q: 'How does Cashier Privacy Mode (PIN) work?',
          a: 'Turn it on in Settings when handing the phone to staff. Total balance, net profit, and Reports are hidden. Turning it off requires your 4-digit Owner PIN (default: 1234).'
        },
        {
          q: 'How do I keep my data safe if I switch phones?',
          a: 'Use Backup Data (.json) in Settings regularly and save the file to Google Drive or WhatsApp. You can restore it anytime with one tap.'
        }
      ]
    : [
        {
          q: 'Bagaimana cara memisahkan uang usaha dan uang pribadi?',
          a: 'Catat sebagai Pengeluaran lalu pilih kategori "Ambil Uang Pribadi". Kasera otomatis memisahkannya dari biaya operasional agar hitungan laba bersih tetap jujur.'
        },
        {
          q: 'Kenapa riwayat transaksi tidak ada tombol hapus?',
          a: 'Demi menjaga keamanan dan integritas pembukuan agar catatan tidak bisa dihapus sembarangan saat toko dijaga karyawan. Jika ada salah catat, buat transaksi koreksi dengan catatan penjelas.'
        },
        {
          q: 'Tips agar hasil Scan Nota AI terbaca akurat?',
          a: 'Letakkan struk rata di alas polos yang gelap dan terang, posisikan kamera tegak (potret), lalu pastikan angka di baris TOTAL tampak tajam sebelum dijepret.'
        },
        {
          q: 'Bagaimana cara kerja MMode Privasi PIN (PIN)?',
          a: 'Aktifkan di Pengaturan saat HP toko dipegang kasir. Total saldo, laba bersih, dan menu Laporan otomatis disembunyikan. Untuk kembali ke Mode Pemilik wajib memasukkan 4 digit PIN (bawaan: 1234).'
        },
        {
          q: 'Bagaimana menjaga data aman saat ganti HP?',
          a: 'Gunakan fitur Cadangkan Data (.json) di Pengaturan secara berkala dan simpan file-nya di Google Drive. Saat pindah HP, cukup klik Pulihkan Data.'
        }
      ];

  const waContact = (Kasera.OFFICIAL_LINKS || []).find((x) => x.id === 'contact')?.url || 'https://wa.me/6285727282287?text=Halo%20Tim%20Kasera';

  modal.innerHTML = `
    <div class="modal-sheet faq-sheet">
      <div class="sheet-handle"></div>
      <div class="sheet-header" style="margin-bottom: 12px;">
        <span class="sheet-title">${isEn ? 'Help Center (FAQ)' : 'Pusat Bantuan (FAQ)'}</span>
        <button type="button" class="btn btn-outline btn-sm" onclick="Kasera.closeModal('faqModal')">${isEn ? 'Close' : 'Tutup'}</button>
      </div>

      <div class="faq-list">
        ${faqs.map((item, i) => `
          <details class="faq-item" ${i === 0 ? 'open' : ''}>
            <summary>${item.q}</summary>
            <p>${item.a}</p>
          </details>
        `).join('')}
      </div>

      <a class="btn btn-primary btn-block faq-wa-btn" href="${waContact}" target="_blank" rel="noopener noreferrer">
        ${isEn ? 'Contact Kasera Support (WhatsApp)' : 'Hubungi Tim Bantuan Kasera (WhatsApp)'}
      </a>
    </div>
  `;

  Kasera.openModal('faqModal');
};

/* ----- SISIPKAN KE HALAMAN PENGATURAN ----- */
Kasera.injectToolsAndFaqUI = function () {
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';

  if (!container.querySelector('#kaseraToolsCard')) {
    const card = document.createElement('div');
    card.id = 'kaseraToolsCard';
    card.className = 'tools-data-card';
    card.setAttribute('data-no-i18n', 'true');
    card.innerHTML = `
      <div class="tools-data-head">${isEn ? 'Backup & Help' : 'Cadangan Data & Bantuan'}</div>

      <div class="tools-backup-grid">
        <button type="button" class="tools-mini-btn" onclick="Kasera.exportBackupJson()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          <span>${isEn ? 'Backup (.json)' : 'Cadangkan Data'}</span>
        </button>
        <button type="button" class="tools-mini-btn" onclick="Kasera.triggerRestoreJson()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <span>${isEn ? 'Restore (.json)' : 'Pulihkan Data'}</span>
        </button>
      </div>

      <button type="button" class="tools-row-btn" onclick="Kasera.openFaqModal()">
        <span class="tools-row-ico">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </span>
        <span class="tools-row-txt">
          <strong>${isEn ? 'Help Center (FAQ)' : 'Pusat Bantuan (FAQ)'}</strong>
          <span>${isEn ? 'Quick answers & WhatsApp support' : 'Tanya-jawab cepat & bantuan WhatsApp'}</span>
        </span>
        <span class="tools-row-chev">›</span>
      </button>
    `;

    const socialCard = container.querySelector('#kaseraSocialCard');
    if (socialCard && socialCard.parentNode) {
      socialCard.insertAdjacentElement('beforebegin', card);
    } else {
      container.appendChild(card);
    }
  }

  if (!container.querySelector('#kaseraVersionFoot')) {
    const foot = document.createElement('div');
    foot.id = 'kaseraVersionFoot';
    foot.className = 'kasera-version-footer';
    foot.setAttribute('data-no-i18n', 'true');
    foot.innerHTML = `
      <strong>Kasera v1.0.0</strong> • ${isEn ? 'Tidy cash, growing business.' : 'Kas rapi, usaha naik.'}<br/>
      <span>${isEn ? 'Developed by Kasera Team — P2MW UMP' : 'Dikembangkan oleh Tim Kasera — P2MW UMP'}</span>
    `;
    container.appendChild(foot);
  }
};

(function () {
  const prevRender = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    prevRender.apply(this, arguments);
    Kasera.injectToolsAndFaqUI();
  };
})();

/* =========================================================
   INTEGRASI SERA AI VIA VERCEL SERVERLESS PROXY (/api/sera)
   ========================================================= */

Kasera.formatAiMarkdown = function (text) {
  return Kasera.escapeHtml(text || '')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
};

Kasera.getOfflineAiReply = function (question) {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const sum = Kasera.getSummary();
  const low = String(question || '').toLowerCase();

  if (isEn) {
    if (low.includes('profit') || low.includes('laba') || low.includes('untung')) {
      return `Your net profit this month is <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (${sum.marginPct}% margin), after business costs &amp; depreciation of ${Kasera.formatRp(sum.totalPenyusutan)} and separated from personal withdrawals of ${Kasera.formatRp(sum.totalAmbilPribadi)}.`;
    }
    if (low.includes('depr') || low.includes('equip') || low.includes('alat') || low.includes('susut')) {
      return `Total equipment depreciation this month is <strong>${Kasera.formatRp(sum.totalPenyusutan)}</strong> across ${Kasera.state.data.equipment.length} assets.`;
    }
    if (low.includes('stock') || low.includes('stok')) {
      return sum.lowStockItems.length
        ? `${sum.lowStockItems.length} items are running low: <strong>${sum.lowStockItems.map((s) => `${s.name} (${s.qty} ${s.unit})`).join(', ')}</strong>. Consider restocking soon.`
        : 'All inventory stock levels look safe today.';
    }
    if (low.includes('kur') || low.includes('admin') || low.includes('loan') || low.includes('pinjam')) {
      return `Your internal bookkeeping readiness score is <strong>${sum.adminScore}/100</strong>. Keep recording daily cash flow and follow up on ${sum.overdueSales.length} overdue invoices to keep your monthly reports clean.`;
    }
    return `<strong>Sera AI</strong> summary: Total Cash &amp; Bank is <strong>${Kasera.formatRp(sum.totalKasBank)}</strong> with Net Profit of <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (${sum.marginPct}% margin).`;
  }

  if (low.includes('laba') || low.includes('untung')) {
    return `Laba bersih bulan ini sebesar <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%), sudah dipotong biaya usaha &amp; penyusutan alat ${Kasera.formatRp(sum.totalPenyusutan)} dan dipisah dari uang pribadi ${Kasera.formatRp(sum.totalAmbilPribadi)}.`;
  }
  if (low.includes('susut') || low.includes('alat')) {
    return `Total penyusutan peralatan usahamu bulan ini adalah <strong>${Kasera.formatRp(sum.totalPenyusutan)}</strong> dari ${Kasera.state.data.equipment.length} aset. Kamu bisa ubah persennya di menu Stok &amp; Peralatan.`;
  }
  if (low.includes('stok')) {
    return sum.lowStockItems.length
      ? `Ada ${sum.lowStockItems.length} barang menipis: <strong>${sum.lowStockItems.map((s) => `${s.name} (${s.qty} ${s.unit})`).join(', ')}</strong>. Sebaiknya segera restok.`
      : 'Semua stok barang dagang dalam kondisi aman hari ini.';
  }
  if (low.includes('kur') || low.includes('admin') || low.includes('pinjam')) {
    return `Indikator internal kerapian administrasi usahamu saat ini <strong>${sum.adminScore}/100</strong>. Rutin catat kas harian dan tagih ${sum.overdueSales.length} faktur jatuh tempo agar laporan bulanan makin rapi.`;
  }
  return `Ringkasan dari <strong>Sera AI</strong>: Total Kas &amp; Bank saat ini <strong>${Kasera.formatRp(sum.totalKasBank)}</strong> dengan Laba Bersih <strong>${Kasera.formatRp(sum.untungBersih)}</strong> (margin ${sum.marginPct}%).`;
};

Kasera.askAi = async function (question) {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const sum = Kasera.getSummary();
  const bizName = Kasera.state?.data?.profile?.businessName || 'UMKM';

  Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
  Kasera.state.aiMessages.push({ sender: 'user', text: Kasera.escapeHtml(question) });
  Kasera.state.aiMessages.push({
    sender: 'bot',
    isTyping: true,
    text: '<span class="ai-typing-dots"><span></span><span></span><span></span></span>'
  });
  Kasera.renderAiChatBox();

  const systemPrompt = `Kamu adalah Sera AI, asisten penjelas laporan keuangan UMKM di aplikasi Kasera untuk usaha "${bizName}".
Jawab singkat, ramah, praktis (maksimal 3-4 kalimat) dalam bahasa ${isEn ? 'Inggris' : 'Indonesia'}.
Aturan ketat: jelaskan HANYA berdasarkan angka hasil hitungan sistem di bawah ini, jangan mengarang angka baru, dan jangan memberikan janji atau rekomendasi pembiayaan/kredit perbankan.
Ringkasan angka sistem saat ini:
- Total Kas & Bank: ${Kasera.formatRp(sum.totalKasBank)} (Tunai: ${Kasera.formatRp(sum.saldoTunai)}, QRIS/Bank: ${Kasera.formatRp(sum.saldoQRIS)})
- Pemasukan: ${Kasera.formatRp(sum.totalMasuk)}, Pengeluaran: ${Kasera.formatRp(sum.totalKeluarAll)}
- Laba Bersih: ${Kasera.formatRp(sum.untungBersih)} (Margin ${sum.marginPct}%)
- Ambil Uang Pribadi (Prive): ${Kasera.formatRp(sum.totalAmbilPribadi)}
- Piutang: ${Kasera.formatRp(sum.totalPiutang)}, Utang: ${Kasera.formatRp(sum.totalUtang)}
- Indikator Internal Kesiapan Administrasi: ${sum.adminScore}/100`;

  try {
    const res = await fetch('/api/sera', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, systemPrompt })
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Proxy /api/sera tidak aktif (HTTP ${res.status})`);
    }

    const json = await res.json();
    if (!res.ok || !json.reply) {
      throw new Error(json?.error || `HTTP ${res.status}`);
    }

    Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
    Kasera.state.aiMessages.push({ sender: 'bot', text: Kasera.formatAiMarkdown(json.reply) });
    Kasera.renderAiChatBox();
    Kasera.playSound('success');
  } catch (err) {
    console.warn('[Kasera Sera AI] Fallback ke mode offline:', err.message);
    Kasera.state.aiMessages = Kasera.state.aiMessages.filter((m) => !m.isTyping);
    Kasera.state.aiMessages.push({ sender: 'bot', text: Kasera.getOfflineAiReply(question) });
    Kasera.renderAiChatBox();
    Kasera.playSound('success');
  }
};

/* =========================================================
   PILIHAN PAKET KASERA PRO (RINGKAS & TERPUSAT DI MODAL)
   ========================================================= */

Kasera.PRO_PLANS = {
  mingguan: {
    key: 'mingguan',
    label: 'Mingguan',
    labelEn: 'Weekly',
    price: 9000,
    unit: '/minggu',
    unitEn: '/week',
    days: 7,
    badge: 'Fleksibel',
    badgeEn: 'Flexible',
    note: '~Rp 1.286/hari',
    noteEn: '~Rp 1,286/day'
  },
  bulanan: {
    key: 'bulanan',
    label: 'Bulanan',
    labelEn: 'Monthly',
    price: 25000,
    unit: '/bulan',
    unitEn: '/month',
    days: 30,
    badge: 'Populer',
    badgeEn: 'Popular',
    note: 'Hemat 30,6% vs mingguan',
    noteEn: 'Save 30.6% vs weekly'
  },
  tahunan: {
    key: 'tahunan',
    label: 'Tahunan',
    labelEn: 'Yearly',
    price: 250000,
    unit: '/tahun',
    unitEn: '/year',
    days: 365,
    badge: 'Hemat 2 Bln',
    badgeEn: 'Save 2 Mos',
    note: 'Rp 20.833/bln • Hemat 50 rb',
    noteEn: 'Rp 20,833/mo • Save 50k'
  },
  community: {
    key: 'community',
    label: 'Pro + Community',
    labelEn: 'Pro + Community',
    price: 40000,
    unit: '/bulan',
    unitEn: '/month',
    days: 30,
    badge: 'Bundel',
    badgeEn: 'Bundle',
    note: 'Pro + Grup & Klinik UMKM',
    noteEn: 'Pro + UMKM Group & Clinic'
  }
};

Kasera.getPlanDisplayName = function (plan, isEn = false) {
  if (!plan) return 'Kasera Pro';
  if (plan.key === 'community') return 'Kasera Pro + Community';
  return `Kasera Pro ${isEn ? plan.labelEn : plan.label}`;
};

Kasera.openCommunityPlan = function () {
  if (Kasera.state?.data) {
    Kasera.state.data.proBillingCycle = 'community';
    Kasera.saveState();
  }
  Kasera.openProModal('Bundel Pro + Community');
  Kasera.renderProModalPlans();
};

Kasera.ensureProCycleStyle = function () {
  if (document.getElementById('kaseraProCycleStyle')) return;
  const style = document.createElement('style');
  style.id = 'kaseraProCycleStyle';
  style.textContent = `
    .pro-cycle-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; margin:12px 0; }
    .pro-cycle-card {
      position:relative; border:1.5px solid #E2E8F0; background:#FFFFFF; border-radius:14px;
      padding:10px 8px; text-align:center; cursor:pointer; transition:all .18s ease; font-family:inherit;
    }
    .pro-cycle-card.active {
      border-color:#2563EB; background:#EFF6FF; box-shadow:0 4px 12px rgba(37,99,235,.14);
    }
    .pro-cycle-badge {
      display:inline-block; font-size:9.5px; font-weight:700; padding:2px 6px; border-radius:999px;
      background:#E2E8F0; color:#334155; margin-bottom:5px; white-space:nowrap;
    }
    .pro-cycle-card.active .pro-cycle-badge { background:#2563EB; color:#FFFFFF; }
    .pro-cycle-name { font-size:12px; font-weight:700; color:#0F172A; }
    .pro-cycle-price { font-size:13px; font-weight:800; color:#2563EB; margin-top:3px; }
    .pro-cycle-unit { font-size:10px; color:#64748B; }
    .pro-cycle-note { font-size:9.5px; color:#059669; font-weight:600; margin-top:4px; line-height:1.25; }

    .pro-cycle-pills { display:grid; grid-template-columns:repeat(2,1fr); gap:6px; margin:10px 0 6px; }
    .pro-cycle-pill {
      border:1.5px solid #CBD5E1; background:#FFFFFF; color:#334155; border-radius:10px;
      padding:7px 6px; font-size:11px; font-weight:700; cursor:pointer; font-family:inherit; transition:all .15s ease;
    }
    .pro-cycle-pill.active { border-color:#2563EB; background:#2563EB; color:#FFFFFF; }
    .pro-cycle-preview {
      text-align:center; font-size:11.5px; font-weight:600; color:#059669;
      margin:6px 0 12px; line-height:1.4;
    }

    .kasera-pro-bar {
      display:flex; align-items:center; justify-content:space-between; gap:10px;
      padding:13px 14px; border-radius:16px; margin:12px 0; cursor:pointer;
      background:linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%);
      border:1.5px solid #BFDBFE; box-shadow:0 2px 8px rgba(37,99,235,.06);
      transition:transform .15s ease, box-shadow .15s ease;
    }
    .kasera-pro-bar:active { transform:scale(.99); }
    .kasera-pro-bar.is-pro {
      background:linear-gradient(135deg, #ECFDF5 0%, #FFFFFF 100%);
      border-color:#A7F3D0;
    }
    .kasera-pro-bar-left { display:flex; align-items:center; gap:10px; min-width:0; }
    .kasera-pro-bar-icon {
      width:36px; height:36px; border-radius:11px; flex-shrink:0;
      display:flex; align-items:center; justify-content:center; font-size:16px;
      background:#2563EB; color:#FFFFFF; font-weight:800;
    }
    .kasera-pro-bar.is-pro .kasera-pro-bar-icon { background:#059669; }
    .kasera-pro-bar-title { font-size:13px; font-weight:800; color:#0F172A; line-height:1.2; }
    .kasera-pro-bar-sub {
      font-size:11px; color:#475569; margin-top:2px;
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    }
    .kasera-pro-bar-cta {
      flex-shrink:0; border:none; border-radius:999px; padding:7px 12px;
      font-size:11.5px; font-weight:700; cursor:pointer; font-family:inherit;
      background:#2563EB; color:#FFFFFF;
    }
    .kasera-pro-bar.is-pro .kasera-pro-bar-cta { background:#FFFFFF; color:#059669; border:1px solid #A7F3D0; }

    .kasera-home-badge-clickable { cursor:pointer !important; transition:transform .15s ease, opacity .15s ease; }
    .kasera-home-badge-clickable:active { transform:scale(.96); opacity:.85; }
    .kasera-demo-downgrade {
      display:block; width:100%; margin-top:8px; padding:6px; border:none; background:transparent;
      color:#64748B; font-size:11.5px; font-weight:600; cursor:pointer; text-decoration:underline; font-family:inherit;
    }
  `;
  document.head.appendChild(style);
};

Kasera.getProCycle = function () {
  const saved = Kasera.state?.data?.proBillingCycle;
  return Kasera.PRO_PLANS[saved] ? saved : 'bulanan';
};

Kasera.getProRemainingDays = function () {
  const endsAt = Kasera.state?.data?.proTrialEndsAt;
  if (!endsAt) return null;
  const diff = endsAt - Date.now();
  return diff > 0 ? Math.ceil(diff / (24 * 60 * 60 * 1000)) : 0;
};

Kasera.openManageProModal = function (event) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  Kasera.playSound('tap');
  Kasera.openProModal();

  const desc = document.getElementById('proFeatureDesc');
  if (!desc) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const isPro = typeof Kasera.isProActive === 'function' && Kasera.isProActive();
  const activePlan = Kasera.PRO_PLANS[Kasera.getProCycle()];
  const planName = Kasera.getPlanDisplayName(activePlan, isEn);
  const daysLeft = Kasera.getProRemainingDays();

  if (isPro) {
    desc.textContent = isEn
      ? `Active plan: ${planName}${daysLeft ? ` (${daysLeft} days left)` : ''}. Switch billing cycle anytime.`
      : `Paket aktif: ${planName}${daysLeft ? ` (${daysLeft} hari tersisa)` : ''}. Ganti paket kapan saja.`;
  } else {
    desc.textContent = isEn
      ? 'Unlock Local Receipt Scan (OCR), PDF/Excel export, 1-click WA reminders, fair-use Sera AI, and PIN Privacy.'
      : 'Buka Scan Nota Lokal (OCR), Ekspor PDF/Excel, pengingat WA 1-klik, kuota fair-use Sera AI, dan Mode Privasi PIN.';
  }
};

Kasera.selectProCycle = function (cycleKey, event) {
  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  if (!Kasera.PRO_PLANS[cycleKey]) return;

  if (Kasera.state?.data) {
    Kasera.state.data.proBillingCycle = cycleKey;
    Kasera.saveState();
  }
  Kasera.playSound('tap');
  Kasera.renderProModalPlans();
  Kasera.injectPlanScreenCycles();
  Kasera.updatePlanChip();

  if (Kasera.state?.currentTab === 'pengaturan') {
    const existing = document.getElementById('kaseraSettingsProCard');
    if (existing) existing.remove();
    Kasera.injectSettingsProCard();
  }
};

Kasera.downgradeToFreeDemo = function () {
  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  if (!Kasera.state?.data) return;
  Kasera.state.data.isPro = false;
  Kasera.state.data.proTrialEndsAt = null;
  Kasera.addAuditLog('Beralih ke Paket Kasera Gratis (Mode Demo)');
  Kasera.saveState();
  Kasera.closeModal('proModal');
  Kasera.renderCurrentPage();
  Kasera.updatePlanChip();
  Kasera.showToast(isEn ? 'Switched back to Free Plan.' : 'Kembali ke Paket Kasera Gratis.');
};

Kasera.renderProModalPlans = function () {
  Kasera.ensureProCycleStyle();
  const desc = document.getElementById('proFeatureDesc');
  if (!desc) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const current = Kasera.getProCycle();
  const activePlan = Kasera.PRO_PLANS[current];
  const planName = Kasera.getPlanDisplayName(activePlan, isEn);
  const isPro = typeof Kasera.isProActive === 'function' && Kasera.isProActive();
  const isCommunity = current === 'community';

  let wrap = document.getElementById('kaseraProModalPlans');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'kaseraProModalPlans';
    wrap.setAttribute('data-no-i18n', 'true');
    desc.insertAdjacentElement('afterend', wrap);
  }

  wrap.innerHTML = `
    <div style="font-size:12px; font-weight:700; color:#0F172A; margin-top:10px;">
      ${isEn ? 'Choose Kasera Pro Plan:' : 'Pilih Paket & Siklus Langganan:'}
    </div>
    <div class="pro-cycle-grid">
      ${Object.values(Kasera.PRO_PLANS).map((p) => `
        <button type="button" class="pro-cycle-card ${p.key === current ? 'active' : ''}" onclick="Kasera.selectProCycle('${p.key}', event)">
          <span class="pro-cycle-badge">${isEn ? p.badgeEn : p.badge}</span>
          <div class="pro-cycle-name">${isEn ? p.labelEn : p.label}</div>
          <div class="pro-cycle-price">${Kasera.formatRp(p.price)}</div>
          <div class="pro-cycle-unit">${isEn ? p.unitEn : p.unit}</div>
          <div class="pro-cycle-note">${isEn ? p.noteEn : p.note}</div>
        </button>
      `).join('')}
    </div>
  `;

  const titleEl = document.getElementById('proModalTitle');
  if (titleEl) {
    titleEl.textContent = isCommunity
      ? (isEn ? 'Kasera Pro + Community Bundle' : 'Bundel Kasera Pro + Community')
      : (isEn ? 'Keep Your Business Tidy & Measurable' : 'Bantu Usaha Makin Rapi & Terukur');
  }

  const benefitsEl = document.getElementById('proModalBenefits');
  if (benefitsEl) {
    benefitsEl.setAttribute('data-no-i18n', 'true');
    benefitsEl.innerHTML = isEn
      ? `
        • <strong>Local Receipt Scan (OCR):</strong> Snap receipts, auto-read directly on device.<br />
        • <strong>Profit &amp; Loss PDF/Excel Export:</strong> Tidy monthly business reports.<br />
        • <strong>1-Click WA Reminder:</strong> Polite due-date follow-ups via WhatsApp.<br />
        • <strong>Sera AI &amp; PIN Privacy:</strong> Fair-use quota (up to 100 chats/mo) + cashier lock.
        ${isCommunity ? '<br />• <strong style="color:#1D4ED8;">Kasera Community Bonus:</strong> UMKM discussion group &amp; Bookkeeping Clinic sessions.' : ''}
      `
      : `
        • <strong>Scan Nota Lokal (OCR):</strong> Foto struk belanja, nominal terbaca langsung di perangkat.<br />
        • <strong>Laporan Laba Rugi &amp; Ekspor PDF/Excel:</strong> Rekap rapi untuk arsip administrasi usaha.<br />
        • <strong>Ingatkan Pelanggan via WA:</strong> Kirim pengingat tagihan jatuh tempo 1 klik.<br />
        • <strong>Sera AI &amp; Mode Privasi PIN:</strong> Kuota fair-use (s.d. 100 chat/bln) + kunci privasi kasir.
        ${isCommunity ? '<br />• <strong style="color:#1D4ED8;">Bonus Kasera Community:</strong> Akses grup diskusi sesama UMKM &amp; sesi Klinik Pembukuan Santai.' : ''}
      `;
  }

  const priceNoteEl = document.getElementById('proModalPriceNote');
  if (priceNoteEl) {
    priceNoteEl.setAttribute('data-no-i18n', 'true');
    priceNoteEl.textContent = isEn
      ? `After 7-day trial, ${Kasera.formatRp(activePlan.price)}${activePlan.unitEn} or automatically return to Free Plan.`
      : `Setelah 7 hari, ${Kasera.formatRp(activePlan.price)}${activePlan.unit} atau otomatis kembali ke Paket Gratis.`;
  }

  const proModal = document.getElementById('proModal');
  const ctaBtn = proModal?.querySelector('[onclick*="activateProTrial"]');
  if (ctaBtn) {
    ctaBtn.textContent = isPro
      ? (isEn ? `Use ${planName} (${Kasera.formatRp(activePlan.price)})` : `Pakai ${planName} (${Kasera.formatRp(activePlan.price)})`)
      : (isEn ? `Activate ${planName} (${Kasera.formatRp(activePlan.price)})` : `Aktifkan ${planName} (${Kasera.formatRp(activePlan.price)})`);

    let downgradeBtn = document.getElementById('kaseraDemoDowngradeBtn');
    if (isPro) {
      if (!downgradeBtn) {
        downgradeBtn = document.createElement('button');
        downgradeBtn.id = 'kaseraDemoDowngradeBtn';
        downgradeBtn.type = 'button';
        downgradeBtn.className = 'kasera-demo-downgrade';
        downgradeBtn.setAttribute('data-no-i18n', 'true');
        downgradeBtn.onclick = Kasera.downgradeToFreeDemo;
        ctaBtn.insertAdjacentElement('afterend', downgradeBtn);
      }
      downgradeBtn.textContent = isEn ? 'Switch back to Free Plan (Demo)' : 'Kembali ke Paket Gratis (Mode Demo)';
    } else if (downgradeBtn) {
      downgradeBtn.remove();
    }
  }
};

Kasera.injectPlanScreenCycles = function () {
  Kasera.ensureProCycleStyle();
  const screen = document.getElementById('planScreen');
  if (!screen) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const current = Kasera.getProCycle();
  const activePlan = Kasera.PRO_PLANS[current];
  const isCommunity = current === 'community';

  const proCard = screen.querySelector('[onclick*="selectPlan(\'pro\')"], [onclick*="selectPlan(\\"pro\\")"]')?.closest('.plan-card')
    || screen.querySelectorAll('.plan-card')[1];
  if (!proCard) return;

  const planNameEl = proCard.querySelector('.plan-name');
  if (planNameEl) {
    planNameEl.setAttribute('data-no-i18n', 'true');
    planNameEl.textContent = isCommunity ? 'Kasera Pro + Community' : 'Kasera Pro';
  }

  const featureList = proCard.querySelector('.plan-features');
  if (featureList) {
    let commLi = featureList.querySelector('#kaseraCommunityPlanFeat');
    if (isCommunity) {
      if (!commLi) {
        commLi = document.createElement('li');
        commLi.id = 'kaseraCommunityPlanFeat';
        commLi.setAttribute('data-no-i18n', 'true');
        commLi.style.color = '#1D4ED8';
        featureList.appendChild(commLi);
      }
      commLi.innerHTML = isEn
        ? '<strong>Community Bonus:</strong> UMKM discussion group &amp; Bookkeeping Clinic'
        : '<strong>Bonus Community:</strong> Grup diskusi UMKM &amp; Klinik Pembukuan Santai';
    } else if (commLi) {
      commLi.remove();
    }
  }

  const priceEl = proCard.querySelector('.plan-price, [class*="price"]')
    || Array.from(proCard.querySelectorAll('div, p, h3, h4')).find((el) =>
      !el.closest('#kaseraPlanScreenCycles') && /^\s*Rp\s*[\d.,]+/i.test(el.textContent || '')
    );

  if (priceEl) {
    priceEl.setAttribute('data-no-i18n', 'true');
    const unitLabel = (isEn ? activePlan.unitEn : activePlan.unit).replace('/', '/ ');
    const unitSpan = priceEl.querySelector('span, small');
    if (unitSpan) {
      const textNode = Array.from(priceEl.childNodes).find((n) => n.nodeType === 3 && n.nodeValue.trim());
      if (textNode) {
        textNode.nodeValue = `${Kasera.formatRp(activePlan.price)} `;
      } else {
        priceEl.insertBefore(document.createTextNode(`${Kasera.formatRp(activePlan.price)} `), unitSpan);
      }
      unitSpan.textContent = unitLabel;
    } else {
      priceEl.innerHTML = `${Kasera.formatRp(activePlan.price)} <span style="font-size:0.55em; font-weight:500; color:#64748B;">${unitLabel}</span>`;
    }
  }

  let box = document.getElementById('kaseraPlanScreenCycles');
  if (!box) {
    box = document.createElement('div');
    box.id = 'kaseraPlanScreenCycles';
    box.setAttribute('data-no-i18n', 'true');
    const proBtn = proCard.querySelector('button');
    if (proBtn && proBtn.parentNode === proCard) {
      proCard.insertBefore(box, proBtn);
    } else {
      proCard.appendChild(box);
    }
  }

  const benefitMap = {
    mingguan: isEn ? '~Rp 1,286/day • Flexible short-term plan' : '~Rp 1.286/hari • Cocok untuk coba fleksibel',
    bulanan: isEn ? 'Save 30.6% vs weekly • Most popular' : 'Hemat 30,6% vs mingguan • Paling populer',
    tahunan: isEn ? 'Rp 20,833/mo • Save Rp 50k (2 mos free)' : 'Setara Rp 20.833/bln • Hemat Rp 50 rb',
    community: isEn ? 'All Pro features + UMKM Discussion Group & Clinic' : 'Semua fitur Pro + Grup Diskusi & Klinik Pembukuan UMKM'
  };

  box.innerHTML = `
    <div class="pro-cycle-pills">
      ${Object.values(Kasera.PRO_PLANS).map((p) => `
        <button type="button" class="pro-cycle-pill ${p.key === current ? 'active' : ''}" onclick="Kasera.selectProCycle('${p.key}', event)">
          ${isEn ? p.labelEn : p.label}
        </button>
      `).join('')}
    </div>
    <div class="pro-cycle-preview">${benefitMap[current]}</div>
  `;
};

Kasera.injectSettingsProCard = function () {
  Kasera.ensureProCycleStyle();
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  if (container.querySelector('#kaseraSettingsProCard')) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const activePlan = Kasera.PRO_PLANS[Kasera.getProCycle()];
  const planName = Kasera.getPlanDisplayName(activePlan, isEn);
  const isPro = typeof Kasera.isProActive === 'function' && Kasera.isProActive();
  const daysLeft = Kasera.getProRemainingDays();

  const bar = document.createElement('div');
  const iconHtml = isPro
    ? `<img src="assets/logo-kasera-pro.png" alt="Kasera Pro" style="width:100%; height:100%; object-fit:cover; border-radius:10px;">`
    : `<span style="font-size:16px; font-weight:800;">✦</span>`;
  bar.id = 'kaseraSettingsProCard';
  bar.className = `kasera-pro-bar ${isPro ? 'is-pro' : ''}`;
  bar.setAttribute('data-no-i18n', 'true');
  bar.onclick = Kasera.openManageProModal;
  bar.innerHTML = `
    <div class="kasera-pro-bar-left">
      <div class="kasera-pro-bar-icon" style="${isPro ? 'background:transparent; padding:0;' : ''}">${iconHtml}</div>
      <div style="min-width:0;">
        <div class="kasera-pro-bar-title">
          ${isPro
            ? planName
            : (isEn ? 'Kasera Free Plan' : 'Paket Kasera Gratis')}
        </div>
        <div class="kasera-pro-bar-sub">
          ${isPro
            ? (isEn
                ? `Active${daysLeft ? ` • ${daysLeft} days left` : ''} • ${Kasera.formatRp(activePlan.price)}${activePlan.unitEn}`
                : `Aktif${daysLeft ? ` • ${daysLeft} hari tersisa` : ''} • ${Kasera.formatRp(activePlan.price)}${activePlan.unit}`)
            : (isEn ? 'Upgrade: OCR Scan, PDF/Excel Export & PIN Lock' : 'Upgrade: Scan Nota OCR, Ekspor Laporan & PIN Kasir')}
        </div>
      </div>
    </div>
    <button type="button" class="kasera-pro-bar-cta" onclick="Kasera.openManageProModal(event)">
      ${isPro ? (isEn ? 'Manage →' : 'Kelola →') : 'Upgrade →'}
    </button>
  `;

  const profileAnchor = Array.from(container.querySelectorAll('[onclick*="Profile"], [onclick*="profile"], .card, .settings-card, .tools-data-card'))
    .find((el) => /@[a-z0-9._-]+/i.test(el.textContent || ''));

  if (profileAnchor && profileAnchor.parentNode) {
    profileAnchor.insertAdjacentElement('afterend', bar);
  } else {
    const toolsCard = container.querySelector('#kaseraToolsCard');
    if (toolsCard && toolsCard.parentNode) {
      toolsCard.insertAdjacentElement('beforebegin', bar);
    } else {
      container.prepend(bar);
    }
  }
};

Kasera.bindHomePlanBadge = function () {
  Kasera.ensureProCycleStyle();
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'beranda') return;

  const badge = Array.from(container.querySelectorAll('span, div, button')).find((el) => {
    if (el.children.length > 1) return false;
    const txt = (el.textContent || '').trim();
    return txt.length > 0 && txt.length <= 24 && /^(PRO|TRIAL|GRATIS|FREE)(\s|$|•|·)/i.test(txt);
  });

  if (badge && !badge.dataset.kaseraProBound) {
    badge.dataset.kaseraProBound = '1';
    badge.classList.add('kasera-home-badge-clickable');
    badge.title = 'Kelola Paket Kasera Pro';
    badge.addEventListener('click', Kasera.openManageProModal);
  }
};

(function () {
  const prevUpdateChip = Kasera.updatePlanChip;
  Kasera.updatePlanChip = function () {
    prevUpdateChip.apply(this, arguments);
    const chip = document.getElementById('selectedPlanChip');
    if (!chip || !Kasera.state?.data) return;
    const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
    const plan = Kasera.PRO_PLANS[Kasera.getProCycle()];
    if (Kasera.isProActive()) {
      const shortName = plan.key === 'community' ? 'Pro + Community' : `Pro ${isEn ? plan.labelEn : plan.label}`;
      chip.textContent = isEn ? `Plan: ${shortName} ▾` : `Paket: ${shortName} ▾`;
    }
  };

  const prevSelectPlan = Kasera.selectPlan;
  Kasera.selectPlan = function (planType) {
    prevSelectPlan.apply(this, arguments);
    if (planType === 'pro' && Kasera.state?.data) {
      const plan = Kasera.PRO_PLANS[Kasera.getProCycle()];
      const planName = Kasera.getPlanDisplayName(plan, false);
      Kasera.state.data.proBillingCycle = plan.key;
      Kasera.state.data.proTrialEndsAt = Date.now() + plan.days * 24 * 60 * 60 * 1000;
      Kasera.saveState();
      Kasera.updatePlanChip();
      Kasera.showToast(`Paket ${planName} (${Kasera.formatRp(plan.price)}${plan.unit}) dipilih.`);
    }
  };

  const prevOpenProModal = Kasera.openProModal;
  Kasera.openProModal = function () {
    prevOpenProModal.apply(this, arguments);
    Kasera.renderProModalPlans();
  };

  Kasera.activateProTrial = function () {
    const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
    const plan = Kasera.PRO_PLANS[Kasera.getProCycle()];
    const planName = Kasera.getPlanDisplayName(plan, isEn);
    Kasera.state.data.isPro = true;
    Kasera.state.data.proBillingCycle = plan.key;
    Kasera.state.data.proTrialEndsAt = Date.now() + plan.days * 24 * 60 * 60 * 1000;
    Kasera.addAuditLog(`Mengaktifkan ${planName} (${Kasera.formatRp(plan.price)}${plan.unit})`);
    Kasera.saveState();
    Kasera.closeModal('proModal');
    Kasera.renderCurrentPage();
    Kasera.updatePlanChip();
    Kasera.playSound('success');
    Kasera.showToast(
      isEn
        ? `${planName} (${Kasera.formatRp(plan.price)}) is active!`
        : `${planName} (${Kasera.formatRp(plan.price)}${plan.unit}) aktif!`
    );
  };

  const prevShowPreAuth = Kasera.showPreAuthScreen;
  Kasera.showPreAuthScreen = function (screenId) {
    prevShowPreAuth.apply(this, arguments);
    if (screenId === 'planScreen') Kasera.injectPlanScreenCycles();
  };

  const prevRender = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    prevRender.apply(this, arguments);
    Kasera.injectSettingsProCard();
    Kasera.bindHomePlanBadge();
  };
})();

/* =========================================================
   TAUTAN MASUK KE WEBSITE RESMI KASERA (KASERA-WEB)
   ========================================================= */

// Ganti dengan URL Vercel kasera-web kamu sekarang (nanti tinggal ganti ke 'https://kaseraumkm.id')
Kasera.WEB_URL = 'https://kasera-web-iota.vercel.app';

Kasera.ensureWebLinkStyle = function () {
  if (document.getElementById('kaseraWebLinkStyle')) return;
  const style = document.createElement('style');
  style.id = 'kaseraWebLinkStyle';
  style.textContent = `
    .kasera-web-card {
      margin: 12px 0;
      padding: 14px;
      border-radius: 16px;
      background: #FFFFFF;
      border: 1.5px solid #DCEBFF;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }
    .kasera-web-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .kasera-web-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .kasera-web-icon {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #EFF6FF;
      color: #2563EB;
      font-size: 16px;
      font-weight: 800;
    }
    .kasera-web-title {
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.2;
    }
    .kasera-web-sub {
      font-size: 11px;
      color: #64748B;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kasera-web-btn {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 7px 12px;
      border-radius: 999px;
      background: #EFF6FF;
      color: #2563EB;
      border: 1px solid #BFDBFE;
      font-size: 11.5px;
      font-weight: 700;
      text-decoration: none;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .kasera-web-btn:active {
      background: #2563EB;
      color: #FFFFFF;
    }
    .kasera-web-links {
      display: flex;
      gap: 6px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px dashed #E2E8F0;
    }
    .kasera-web-chip {
      flex: 1;
      text-align: center;
      padding: 6px 4px;
      border-radius: 10px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      color: #334155;
      font-size: 10.5px;
      font-weight: 700;
      text-decoration: none;
    }
    .kasera-web-chip:active {
      background: #EFF6FF;
      border-color: #93C5FD;
      color: #2563EB;
    }
    .kasera-preauth-web {
      text-align: center;
      margin-top: 12px;
      font-size: 12px;
      color: #64748B;
    }
    .kasera-preauth-web a {
      color: #2563EB;
      font-weight: 700;
      text-decoration: none;
    }
  `;
  document.head.appendChild(style);
};

Kasera.injectSettingsWebCard = function () {
  Kasera.ensureWebLinkStyle();
  const container = document.getElementById('pageContainer');
  if (!container || Kasera.state?.currentTab !== 'pengaturan') return;
  if (container.querySelector('#kaseraSettingsWebCard')) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const baseUrl = (Kasera.WEB_URL || 'https://kasera-web-iota.vercel.app').replace(/\/$/, '');

  const card = document.createElement('div');
  card.id = 'kaseraSettingsWebCard';
  card.className = 'kasera-web-card';
  card.setAttribute('data-no-i18n', 'true');
  card.innerHTML = `
    <div class="kasera-web-top">
      <div class="kasera-web-left">
        <div class="kasera-web-icon" aria-hidden="true">🌐</div>
        <div style="min-width:0;">
          <div class="kasera-web-title">${isEn ? 'Official Kasera Website' : 'Website Resmi Kasera'}</div>
          <div class="kasera-web-sub">${isEn ? 'Product info, UMKM articles & partnership' : 'Info produk, edukasi UMKM & kemitraan'}</div>
        </div>
      </div>
      <a class="kasera-web-btn" href="${baseUrl}" target="_blank" rel="noopener noreferrer">
        ${isEn ? 'Visit ↗' : 'Buka Web ↗'}
      </a>
    </div>
    <div class="kasera-web-links">
      <a class="kasera-web-chip" href="${baseUrl}/#edukasi" target="_blank" rel="noopener noreferrer">${isEn ? 'Education' : 'Edukasi'}</a>
      <a class="kasera-web-chip" href="${baseUrl}/#kemitraan" target="_blank" rel="noopener noreferrer">${isEn ? 'Partnership' : 'Kemitraan'}</a>
      <a class="kasera-web-chip" href="${baseUrl}/#faq" target="_blank" rel="noopener noreferrer">FAQ</a>
    </div>
  `;

  const proBar = container.querySelector('#kaseraSettingsProCard');
  if (proBar && proBar.parentNode) {
    proBar.insertAdjacentElement('afterend', card);
  } else {
    container.appendChild(card);
  }
};

Kasera.injectPreAuthWebLink = function () {
  Kasera.ensureWebLinkStyle();
  const screen = document.getElementById('planScreen');
  if (!screen || screen.querySelector('#kaseraPreAuthWebLink')) return;

  const isEn = typeof Kasera.getLang === 'function' && Kasera.getLang() === 'en';
  const baseUrl = (Kasera.WEB_URL || 'https://kasera-web-iota.vercel.app').replace(/\/$/, '');

  const wrap = document.createElement('div');
  wrap.id = 'kaseraPreAuthWebLink';
  wrap.className = 'kasera-preauth-web';
  wrap.setAttribute('data-no-i18n', 'true');
  wrap.innerHTML = `
    <a href="${baseUrl}" target="_blank" rel="noopener noreferrer">
      ${isEn ? 'Visit Official Kasera Website ↗' : 'Lihat Website Resmi Kasera ↗'}
    </a>
  `;
  screen.appendChild(wrap);
};

(function () {
  const prevRender = Kasera.renderCurrentPage;
  Kasera.renderCurrentPage = function () {
    prevRender.apply(this, arguments);
    Kasera.injectSettingsWebCard();
  };

  const prevShowPreAuth = Kasera.showPreAuthScreen;
  Kasera.showPreAuthScreen = function (screenId) {
    prevShowPreAuth.apply(this, arguments);
    if (screenId === 'planScreen') Kasera.injectPreAuthWebLink();
  };
})();