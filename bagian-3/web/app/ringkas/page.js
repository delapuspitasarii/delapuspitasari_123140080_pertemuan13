"use client";

import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);
  const kendali = useRef(null);

  async function ringkas() {
    setGalat("");
    setAdaHasil(false);
    kendali.current = new AbortController();
    setMemuat(true);

    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        signal: kendali.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
      });

      if (!r.ok) {
        const errData = await r.json().catch(() => ({}));
        throw new Error(errData.detail || `Server membalas kode ${r.status}`);
      }

      const data = await r.json();
      setKategori(data.kategori);
      setHasilEdit(data.poin.map((p, idx) => `${idx + 1}. ${p}`).join("\n"));
      setAdaHasil(true);
    } catch (e) {
      if (e.name !== "AbortError") {
        setGalat(`Gagal meringkas pengumuman (${e.message}). Periksa koneksi server dan coba lagi.`);
      }
    } finally {
      setMemuat(false);
    }
  }

  function batalkan() {
    if (kendali.current) {
      kendali.current.abort();
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "40px auto", padding: 24, background: "#ffffff", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
      <h1 style={{ marginTop: 0 }}>Ringkas Pengumuman</h1>
      <p style={{ color: "#475569", fontSize: 14 }}>
        Tempel teks pengumuman kampus (minimal 50 karakter) untuk diringkas menjadi maksimal 3 poin utama.
      </p>

      <label htmlFor="input-teks" style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
        Teks Pengumuman
      </label>
      <textarea
        id="input-teks"
        rows={6}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Masukkan isi pengumuman kampus minimal 50 karakter di sini..."
        disabled={memuat}
        style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14, boxSizing: "border-box" }}
      />

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 14 }}>
        <button
          type="button"
          onClick={ringkas}
          disabled={memuat || teks.trim().length === 0}
          style={{
            padding: "10px 18px",
            borderRadius: 8,
            border: "none",
            background: memuat ? "#94a3b8" : "#2563eb",
            color: "#fff",
            fontWeight: 600,
            cursor: memuat ? "not-allowed" : "pointer",
          }}
        >
          {memuat ? "Sedang Meringkas..." : "Ringkas"}
        </button>

        {memuat && (
          <button
            type="button"
            onClick={batalkan}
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

      {memuat && (
        <p style={{ marginTop: 12, padding: "10px 14px", background: "#eff6ff", color: "#1d4ed8", borderRadius: 8, fontSize: 14 }}>
          Sedang memproses ringkasan dengan AI... Perkiraan waktu tunggu 5 sampai 15 detik.
        </p>
      )}

      {galat && (
        <div role="alert" style={{ marginTop: 14, padding: 12, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 8, fontSize: 14 }}>
          <strong>Terjadi Galat:</strong> {galat}
        </div>
      )}

      {adaHasil && (
        <section style={{ marginTop: 20, padding: 16, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
              Dibuat AI, periksa dulu
            </span>
            <span style={{ fontSize: 13, color: "#334155" }}>
              Kategori: <strong>{kategori}</strong>
            </span>
          </div>

          <label htmlFor="hasil-edit" style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Hasil Ringkasan (dapat diedit sebelum digunakan):
          </label>
          <textarea
            id="hasil-edit"
            rows={5}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #94a3b8", fontSize: 14, boxSizing: "border-box" }}
          />
        </section>
      )}
    </main>
  );
}