"use client";

import { useRef, useState } from "react";

const DAFTAR_KATEGORI = [
  "Fiksi",
  "Teknologi",
  "Sains",
  "Sejarah",
  "Pengembangan Diri",
  "Bisnis",
];

export default function HalamanRekomendasiBuku() {
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [kategoriEdit, setKategoriEdit] = useState("Teknologi");
  const [ringkasanEdit, setRingkasanEdit] = useState("");
  const [keyakinan, setKeyakinan] = useState(null);
  const [modeAi, setModeAi] = useState("");
  const [koleksiBuku, setKoleksiBuku] = useState([]);
  const abortRef = useRef(null);

  async function mintaSaranAi(e) {
    e.preventDefault();
    setGalat("");
    setRingkasanEdit("");
    setKeyakinan(null);

    const controller = new AbortController();
    abortRef.current = controller;
    setMemuat(true);

    try {
      const resp = await fetch("http://127.0.0.1:8000/rekomendasi-buku", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul, deskripsi }),
        signal: controller.signal,
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || "Gagal mendapatkan rekomendasi dari server.");
      }

      setKategoriEdit(data.kategori);
      setRingkasanEdit(data.ringkasan);
      setKeyakinan(data.keyakinan);
      setModeAi(data.mode);
    } catch (err) {
      if (err.name !== "AbortError") {
        setGalat(err.message || "Terjadi kesalahan saat menghubungi server.");
      }
    } finally {
      setMemuat(false);
      abortRef.current = null;
    }
  }

  function batalkanPermintaan() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  }

  function simpanBuku() {
    if (!judul.trim() || !ringkasanEdit.trim()) return;
    setKoleksiBuku((prev) => [
      {
        id: Date.now(),
        judul: judul.trim(),
        kategori: kategoriEdit,
        ringkasan: ringkasanEdit.trim(),
      },
      ...prev,
    ]);
    setJudul("");
    setDeskripsi("");
    setRingkasanEdit("");
    setKeyakinan(null);
  }

  return (
    <main style={{ maxWidth: 680, margin: "36px auto", padding: 24, background: "#ffffff", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginTop: 0, marginBottom: 4 }}>Rak Buku Pribadi</h1>
      <p style={{ color: "#475569", marginTop: 0, fontSize: 14 }}>
        Tambah koleksi buku baru dan gunakan asisten AI untuk menyarankan kategori serta ringkasan sinopsis.
      </p>

      <form onSubmit={mintaSaranAi}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Judul Buku</label>
        <input
          type="text"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Contoh: Pemrograman Web Modern dengan Python dan React"
          required
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 14, boxSizing: "border-box" }}
        />

        <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>Deskripsi / Sinopsis Buku</label>
        <textarea
          rows={4}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="Masukkan sinopsis atau catatan singkat isi buku minimal 20 karakter..."
          required
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", boxSizing: "border-box" }}
        />

        <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14 }}>
          <button
            type="submit"
            disabled={memuat}
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              border: "none",
              background: memuat ? "#94a3b8" : "#2563eb",
              color: "#ffffff",
              fontWeight: 600,
              cursor: memuat ? "not-allowed" : "pointer",
            }}
          >
            {memuat ? "Menganalisis buku..." : "Minta Saran Kategori AI"}
          </button>

          {memuat && (
            <button
              type="button"
              onClick={batalkanPermintaan}
              style={{
                padding: "10px 16px",
                borderRadius: 8,
                border: "1px solid #dc2626",
                background: "#fef2f2",
                color: "#dc2626",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {galat && (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: 14 }}>
          <strong>Terjadi Galat:</strong> {galat}
        </div>
      )}

      {ringkasanEdit && (
        <section style={{ marginTop: 20, padding: 16, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
              Saran AI, periksa dulu
            </span>
            <span style={{ fontSize: 12, color: "#64748b" }}>
              Keyakinan: {keyakinan ? `${Math.round(keyakinan * 100)}%` : "-"} ({modeAi})
            </span>
          </div>

          <label style={{ display: "block", fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
            Kategori Buku (dapat diubah sebelum disimpan):
          </label>
          <select
            value={kategoriEdit}
            onChange={(e) => setKategoriEdit(e.target.value)}
            style={{ width: "100%", padding: 9, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12, background: "#ffffff" }}
          >
            {DAFTAR_KATEGORI.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>

          <label style={{ display: "block", fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
            Ringkasan Sinopsis (dapat diedit sebelum disimpan):
          </label>
          <textarea
            rows={3}
            value={ringkasanEdit}
            onChange={(e) => setRingkasanEdit(e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #cbd5e1", boxSizing: "border-box", marginBottom: 12 }}
          />

          <button
            type="button"
            onClick={simpanBuku}
            style={{ padding: "9px 16px", borderRadius: 8, border: "none", background: "#16a34a", color: "#ffffff", fontWeight: 600, cursor: "pointer" }}
          >
            Simpan ke Rak Buku
          </button>
        </section>
      )}

      {koleksiBuku.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Daftar Koleksi Rak Buku ({koleksiBuku.length})</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {koleksiBuku.map((item) => (
              <div key={item.id} style={{ padding: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{item.judul}</strong>
                  <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 6, background: "#eff6ff", color: "#1d4ed8", fontWeight: 600 }}>
                    {item.kategori}
                  </span>
                </div>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#475569" }}>{item.ringkasan}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}