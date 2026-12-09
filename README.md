# Kasera v3 — Aplikasi Pencatatan & Edukasi Keuangan UMKM (*Service & Educate*)

**Tagline:** *Kas rapi, usaha naik.*

Prototipe web *mobile-first* P2MW yang telah diperbarui sesuai hasil sesi mentoring (9 Desember 2026).

## Pembaruan Utama di Versi 3 (Revisi Mentor)
- **Konsep *Service & Educate*:** Penambahan area **Edukasi Keuangan UMKM** langsung di Beranda (termasuk slot kerja sama artikel/mitra).
- **Stok Barang Dagang & Peralatan Terpisah:** Mengganti 4 tombol cepat lama di Beranda menjadi blok lebar **Stok Barang Dagang**, dipisahkan tegas dari **Peralatan Usaha (Aset Tetap)**.
- **Prinsip Akuntansi & Penyusutan Aset:** Pengaturan persentase penyusutan peralatan bulanan yang otomatis memotong dan merapikan angka di **Laporan Laba Rugi**.
- **Grafik Laba Perusahaan (Untung vs Rugi):** Mengubah judul grafik menjadi *Laba Perusahaan* dengan kode warna merah & tanda minus saat rugi.
- **Notifikasi & Istilah Ramah UMKM:** Menambah **ikon lonceng notifikasi** di pojok kanan atas, mengganti istilah *Rekonsiliasi* menjadi **Perlu Ditinjau / Belum Dicatat**, serta menghadirkan tombol **Teman AI** interaktif.
- **Kelengkapan Pengaturan:** Menambah menu **Pengguna & Peran** (karyawan & gaji), **Panduan Penggunaan Aplikasi**, serta halaman **Kebijakan & Privasi** (standar unggah Google Play Store).
- **Perbaikan Bug:** Memperbaiki sintaks ekspor Excel/CSV di `js/components.js` dan *auto-scroll* tab di `js/app.js`.

## Cara Update ke Folder Proyek & GitHub/Vercel
1. Ekstrak file ZIP ini dan timpa seluruh isi folder `kasera-app` di komputermu (jangan hapus folder `.git` yang sudah ada).
2. Cek tampilan lokal lewat **Live Server** (`Ctrl + Shift + R` di browser).
3. Push ke GitHub agar link Vercel otomatis ikut terbarui:
   ```bash
   cd kasera-app
   git add .
   git commit -m "feat: revisi mentor service-educate, stok, penyusutan, teman ai"
   git push
   ```
