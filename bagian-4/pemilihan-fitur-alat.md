# Tugas 4 — Pemilihan Fitur AI dan Alat untuk Website UTS (Rak Buku Pribadi)

- **Nama:** Dela Puspita Sari
- **NIM:** 123140080
- **Tema Website UTS:** Rak Buku Pribadi
- **Fitur AI yang Dipilih:** Saran Kategori Buku Otomatis dan Ringkasan Deskripsi Buku

## 1. Alasan Pemilihan Fitur AI
Pada aplikasi manajemen koleksi **Rak Buku Pribadi**, pengguna sering memasukkan judul dan sinopsis singkat buku baru tanpa langsung mengetahui pengelompokan rak yang tepat. Fitur AI ini memberikan saran kategori bacaan (dari daftar kategori baku: `Fiksi`, `Teknologi`, `Sains`, `Sejarah`, `Pengembangan Diri`, `Bisnis`) beserta ringkasan satu kalimat yang tetap dapat disunting oleh pengguna sebelum disimpan.

## 2. Pemilihan Alat AI Berdasarkan Tiga Pertanyaan
Alat yang dipilih adalah **API LLM Penyedia (Google Gemini API)** yang dipanggil melalui backend **FastAPI**, dengan pertimbangan tiga aspek utama:

1. **Privasi (Bolehkah data pengguna keluar dari server aplikasi?):**
  - **Boleh.** Data yang dikirim ke model hanyalah judul buku dan sinopsis/deskripsi buku yang bersifat publik dan bukan data pribadi sensitif maupun kredensial pengguna. Kunci API disimpan aman di file `.env` pada server backend FastAPI.
2. **Biaya (Berapa permintaan per hari, dan berapa harga per permintaan?):**
  - Website koleksi buku pribadi berskala mahasiswa/pengguna individu memiliki estimasi sekitar **20–100 permintaan per hari** (saat pengguna menambah buku baru). Dengan volume rendah tersebut, penggunaan **API Gemini (`gemini-2.5-flash`)** berada dalam kuota gratis (*free tier*) atau berbiaya sangat rendah, serta dilindungi pembatasan laju (*rate limiting* HTTP `429`) di server agar tidak terjadi lonjakan permintaan.
3. **Kecepatan (Berapa lama pengguna mau menunggu?):**
  - Proses klasifikasi kategori dan ringkasan deskripsi membutuhkan waktu sekitar **1–3 detik** melalui API cloud tanpa membebani RAM/GPU server lokal. Karena dapat melebihi ambang 1 detik, antarmuka React dilengkapi indikator status memuat dan tombol **Batal (`AbortController`)**.