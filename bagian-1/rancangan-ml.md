# Tugas Bagian 1 — Perancangan Machine Learning pada Website UTS (Rak Buku Pribadi)

- **Nama:** Dela Puspita Sari
- **NIM:** 123140080
- **Tema UTS:** Rak Buku Pribadi

## 1. Perbandingan Dua Fitur Website UTS (Machine Learning vs Aturan Biasa)

1. **Fitur yang Cocok untuk Machine Learning — Saran Kategori Buku Otomatis:**
   - **Cara kerja:** Memprediksi kategori buku (*Teknologi, Novel, Sejarah, Komik*) secara otomatis ketika pengguna mengetik judul atau deskripsi singkat buku baru di formulir tambah buku.
   - **Alasan:** Judul dan sinopsis buku memiliki variasi kata yang sangat beragam serta kontekstual, sehingga tidak efektif bila harus ditangani dengan aturan if-else manual yang terus bertambah; model dapat mempelajari pola kata dari arsip data buku yang sudah berlabel kategori.

2. **Fitur yang Cukup dengan Aturan Biasa — Filter Status Bacaan & Statistik Koleksi:**
   - **Cara kerja:** Menyaring daftar koleksi buku berdasarkan status bacaan (dimiliki, sedang dibaca, ingin dibeli), validasi rentang 	ahun_terbit (1000–2100), serta menghitung total buku per kategori.
   - **Alasan:** Aturannya sudah pasti, eksak, dan deterministik sehingga cukup diselesaikan menggunakan percabangan if-else biasa maupun kueri SQL WHERE dan GROUP BY tanpa perlu pelatihan model.
