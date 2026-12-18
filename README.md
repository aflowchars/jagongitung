# 🏫 Petualangan Sehari di Sekolah Pintar

Game edukasi matematika interaktif untuk **siswa SD Kelas 3**, berdasarkan kurikulum
**Singapore Math Level 2A & 2B** (Unit 1–7 & Unit 10), 100% berbahasa Indonesia.

Dibangun dengan **SvelteKit 2 + Svelte 5 (Runes: `$state`, `$derived`, `$props`, `$effect`)**
dan **Tailwind CSS v4**.

---

## 🚀 Cara Menjalankan

Syarat: **Node.js 20.19+ atau 22.12+** (cek dengan `node -v`).

```bash
# 1. Masuk ke folder proyek
cd sekolah-pintar

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev
```

Buka **http://localhost:5173** di browser (bisa juga dari tablet/HP di jaringan yang sama,
lihat alamat "Network" di terminal).

Perintah lain:

| Perintah          | Fungsi                                                         |
| ----------------- | -------------------------------------------------------------- |
| `npm run check`   | Pemeriksaan TypeScript & Svelte                                |
| `npm run build`   | Membuat versi produksi (situs statis di folder `build/`)       |
| `npm run preview` | Menjalankan hasil build secara lokal                           |

Folder `build/` hasil `npm run build` bisa diunggah ke hosting statis mana pun
(Netlify, Vercel, GitHub Pages, server sekolah, dll.).

---

## 🗂️ Struktur Folder

```
sekolah-pintar/
├── package.json
├── svelte.config.js          # adapter-static (SPA) + mode runes
├── vite.config.ts            # plugin Tailwind v4 + SvelteKit
├── tsconfig.json
└── src/
    ├── app.html
    ├── app.css               # tema Tailwind v4 (@theme), utilitas kustom, animasi
    ├── app.d.ts
    ├── routes/
    │   ├── +layout.ts        # ssr = false (berjalan di browser)
    │   ├── +layout.svelte    # NavBar, muat & simpan progres otomatis
    │   └── +page.svelte      # pengalih tampilan: Beranda / Pemahaman / Petualangan / Rapor
    └── lib/
        ├── types.ts                      # semua tipe TypeScript
        ├── data/questions.ts             # bank soal 5 pos + pembuat Model Batang
        ├── state/
        │   ├── game.svelte.ts            # state game (runes) + localStorage
        │   └── ui.svelte.ts              # navigasi
        ├── utils/
        │   ├── feedbackEngine.ts         # diagnosis kesalahan & umpan balik
        │   ├── assessment.ts             # perhitungan Rapor
        │   ├── matematika.ts             # nilai tempat, menyimpan, meminjam
        │   ├── dnd.svelte.ts             # drag-and-drop Pointer Events (mouse + sentuh)
        │   └── sound.ts                  # efek suara Web Audio API
        └── components/
            ├── common/                   # Avatar, Pemandu, Blok, Model Batang, Bantuan Visual, dll.
            ├── pemahaman/                # Zona Pemahaman (5 meja alat peraga)
            ├── adventure/                # Peta sekolah, MainPos, challenges/*
            └── assessment/               # Rapor Saya
```

---

## 🧮 Section 1 – Zona Pemahaman (Concrete → Pictorial → Abstract)

| Meja | Isi |
| --- | --- |
| **Meja Penjumlahan** | Blok Ratusan/Puluhan/Satuan di papan R–P–S, animasi **tukar 10 satuan → 1 puluhan** (dan 10 puluhan → 1 ratusan), misi terpandu (245 + 138, 286 + 365, …); **Ikatan Bilangan** (geser apel antar bagian) & **Buat Sepuluh** (bingkai sepuluh); **Garis Bilangan** melompat untuk Hitung Cepat (69 + 7, 438 − 60, 592 + 400, …) |
| **Meja Pengurangan** | **Metode Coret** dan **Meminjam**: seret 1 puluhan ke kolom satuan → pecah menjadi 10 satuan (termasuk melewati nol seperti 400 − 205) |
| **Meja Perkalian** | Seret benda sekolah ke piring/kotak **sama banyak**; setiap wadah penuh memicu lompatan penjumlahan berulang hingga `4 × 3 = 12` |
| **Meja Pembagian** | **Berbagi Rata**, **Mengelompokkan**, dan **Susunan** yang otomatis menampilkan 4 kalimat **Keluarga Fakta** |
| **Papan Model Batang** | Seret batang proporsional: Bagian–Keseluruhan, Perbandingan (selisih & "lebih banyak"), Unit Sama Besar (×), Berbagi Rata & Mengelompokkan (÷), dengan cerita acak |

## 🗺️ Section 2 – Petualangan Sehari di Sekolah Pintar

Avatar siswa (seragam merah-putih) **berjalan** di denah sekolah menuju 5 pos:

1. **Ruang Kelas 3** (Bu Sari) – penjumlahan, menyimpan, ikatan bilangan, hitung cepat
2. **Perpustakaan** (Pak Budi) – pengurangan, meminjam (termasuk lewat nol), perbandingan
3. **Kantin & Koperasi** (Bu Rina) – perkalian 2, 3, 4, 5, 10 & angka rumpang
4. **Lapangan Olahraga** (Pak Andi) – pembagian & keluarga fakta
5. **Aula Ujian Kepala Sekolah** (Ibu Ratna) – *boss stage*: wajib **susun Model Batang → pilih operasi → hitung**

Setiap pos diakhiri **tantangan angka rumpang untuk membuka gembok pintu** ruangan berikutnya.
Ada bintang (⭐ 1–3 per soal), lencana ruangan, energi ❤️ (terisi ulang saat masuk ruangan),
efek suara dengan tombol bisu, dan penyimpanan progres otomatis di `localStorage`.

## 📒 Continuous Feedback & Rapor Petualang

- **Umpan balik diagnostik** untuk setiap jawaban, mis. `245 + 138 = 373` →
  *"Coba cek lagi kolom satuan: 5 + 8 = 13. Tulis 3 di kolom satuan, lalu jangan lupa simpan 1 puluhan…"*.
  Kesalahan yang dikenali: lupa menyimpan, menulis dua angka dalam satu kolom, membalik angka saat
  mengurangi, lupa mengurangi kolom yang dipinjam, meminjam melewati nol, salah operasi,
  kelebihan/kekurangan kelompok, perkalian–pembagian tertukar, pembulatan setengah jalan, dll.
- Setelah **salah 1 kali**, muncul **bantuan visual otomatis** (blok nilai tempat, garis bilangan,
  ikatan bilangan, kelompok benda, susunan, atau model batang).
- **Rapor Saya** memisahkan:
  - **Skor Ketepatan Jawaban** – persentase jawaban akhir benar (maks. 3 percobaan).
  - **Skor Pemahaman Konsep** – 40% benar di percobaan pertama + 30% kemandirian (tanpa bantuan)
    + 30% ketepatan menyusun Model Batang/pengelompokan.
  - Rincian per topik & keterampilan konsep, rekomendasi belajar dengan tombol pintas ke meja
    latihan, tabel detail jawaban, dan tombol **Cetak Rapor**.

## ✏️ Menambah / Mengubah Soal

Semua soal ada di `src/lib/data/questions.ts`. Untuk soal cerita Model Batang, gunakan fungsi
pembantu `modelGabung`, `modelBagian`, `modelSelisih`, `modelLebihBanyak`, `modelKali`,
`modelBagiRata`, atau `modelKelompokUnit` – papan model, kepingan pengecoh, dan kalimat
penyelesaian dibuat otomatis.
