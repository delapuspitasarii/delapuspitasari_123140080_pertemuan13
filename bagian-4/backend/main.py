import asyncio
import json
import os
from collections import defaultdict
from time import monotonic
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

load_dotenv()

app = FastAPI(title="API AI Rak Buku Pribadi", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RIWAYAT: dict[str, list[float]] = defaultdict(list)


def batas_permintaan(request: Request):
    ip = request.client.host if request.client else "unknown"
    kini = monotonic()
    RIWAYAT[ip] = [t for t in RIWAYAT[ip] if kini - t < 60]
    if len(RIWAYAT[ip]) >= 8:
        raise HTTPException(status_code=429, detail="Terlalu banyak permintaan. Coba lagi dalam 1 menit.")
    RIWAYAT[ip].append(kini)


KategoriBuku = Literal[
    "Fiksi",
    "Teknologi",
    "Sains",
    "Sejarah",
    "Pengembangan Diri",
    "Bisnis",
]


class BukuMasuk(BaseModel):
    judul: str = Field(..., min_length=3, max_length=150)
    deskripsi: str = Field(..., min_length=20, max_length=2000)


class RekomendasiKeluar(BaseModel):
    kategori: KategoriBuku
    ringkasan: str = Field(..., min_length=10, max_length=300)
    keyakinan: float = Field(..., ge=0.0, le=1.0)
    mode: Literal["gemini-api", "simulasi-lokal"]


async def panggil_layanan_ai(judul: str, deskripsi: str) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()

    if api_key and api_key != "isi_dengan_api_key_gemini_anda":
        prompt = (
            "Kamu adalah asisten pustakawan untuk aplikasi Rak Buku Pribadi. "
            "Klasifikasikan buku berikut ke salah satu kategori persis ini: "
            "Fiksi, Teknologi, Sains, Sejarah, Pengembangan Diri, Bisnis. "
            "Buat juga ringkasan sinopsis 1 kalimat (maksimal 220 karakter) dalam bahasa Indonesia. "
            "Kembalikan HANYA JSON valid dengan format: "
            '{"kategori": "...", "ringkasan": "...", "keyakinan": 0.85}.\n\n'
            f"Judul: {judul}\nDeskripsi: {deskripsi}"
        )
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        }
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code != 200:
                raise HTTPException(status_code=502, detail="Layanan AI gagal merespons dengan benar.")
            data = resp.json()
            teks_json = data["candidates"][0]["content"]["parts"][0]["text"]
            hasil = json.loads(teks_json)
            hasil["mode"] = "gemini-api"
            return hasil

    await asyncio.sleep(2.5)
    gabungan = f"{judul} {deskripsi}".lower()

    if any(k in gabungan for k in ["python", "web", "program", "algoritma", "data", "komputer", "ai"]):
        kategori = "Teknologi"
    elif any(k in gabungan for k in ["novel", "kisah", "petualangan", "cerita", "fantasi", "misteri"]):
        kategori = "Fiksi"
    elif any(k in gabungan for k in ["fisika", "kimia", "biologi", "alam", "semesta", "sains"]):
        kategori = "Sains"
    elif any(k in gabungan for k in ["sejarah", "perang", "kerajaan", "revolusi", "masa lalu"]):
        kategori = "Sejarah"
    elif any(k in gabungan for k in ["bisnis", "keuangan", "investasi", "startup", "ekonomi", "manajemen"]):
        kategori = "Bisnis"
    else:
        kategori = "Pengembangan Diri"

    ringkasan = f"Buku '{judul}' membahas pokok bahasan utama seputar {deskripsi[:120].strip()}..."
    return {
        "kategori": kategori,
        "ringkasan": ringkasan,
        "keyakinan": 0.86,
        "mode": "simulasi-lokal",
    }


@app.post(
    "/rekomendasi-buku",
    response_model=RekomendasiKeluar,
    dependencies=[Depends(batas_permintaan)],
)
async def rekomendasi_buku(data: BukuMasuk):
    try:
        mentah = await panggil_layanan_ai(data.judul, data.deskripsi)
        tervalidasi = RekomendasiKeluar.model_validate(mentah)
        return tervalidasi
    except HTTPException:
        raise
    except (ValidationError, KeyError, json.JSONDecodeError) as err:
        raise HTTPException(
            status_code=502,
            detail=f"Keluaran layanan AI tidak sesuai format yang diharapkan: {err}",
        ) from err