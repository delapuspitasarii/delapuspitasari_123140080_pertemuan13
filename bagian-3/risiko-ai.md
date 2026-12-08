# Tugas Bagian 3 — Analisis Risiko Fitur AI pada Website UTS (Rak Buku Pribadi)

- **Nama:** Dela Puspita Sari
- **NIM:** 123140080
- **Tema UTS:** Rak Buku Pribadi

## Dua Risiko Terbesar Fitur AI dan Pengendaliannya

1. **Halusinasi dan Salah Prediksi Kategori Buku:**
  - **Risiko:** Model AI selalu menghasilkan tebakan dan berpotensi keliru mengelompokkan judul buku yang ambigu, terlalu singkat, atau belum pernah ditemui pada data latih, maupun menghasilkan kategori di luar daftar yang tersedia sehingga mengacaukan data koleksi buku pengguna.
  - **Pengendalian:**
    - Memvalidasi setiap keluaran model di server FastAPI menggunakan skema **Pydantic** dengan tipe `Literal` yang ketat agar kategori di luar daftar ditolak (`502`).
    - Menerapkan ambang batas keyakinan (*threshold*) `0.60`, memberi label jujur (*"Saran AI, periksa dulu"*), dan tetap menempatkan keputusan akhir di tangan manusia dengan membiarkan pengguna mengoreksi pilihan kategori sebelum disimpan ke database.

2. **Kebocoran Kunci API dan Lonjakan Permintaan Tanpa Batas:**
- **Risiko:** Menempatkan pemanggilan layanan AI langsung di kode frontend (`"use client"`) akan membocorkan kunci API ke browser pengguna, dan tombol pemicu tanpa pembatasan dapat memicu ratusan request berulang yang menghabiskan kuota maupun biaya layanan AI.
  - **Pengendalian:**
    - Menyimpan kunci API secara eksklusif di file `.env` pada server backend FastAPI sehingga browser hanya berkomunikasi dengan server aplikasi sendiri.
    - Menonaktifkan tombol aksi saat proses memuat berlangsung (`disabled={memuat}`), menyediakan tombol **Batal (`AbortController`)**, serta menerapkan pembatasan laju permintaan (*rate limiting* `429`) di sisi server.