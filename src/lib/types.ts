// =============================================================
// Tipe-tipe data utama aplikasi "Petualangan Sehari di Sekolah Pintar"
// =============================================================

/** Topik utama kurikulum (Unit 1–7 & Unit 10 Singapore Math Level 2) */
export type Topik = 'penjumlahan' | 'pengurangan' | 'perkalian' | 'pembagian';

/** Keterampilan konsep yang dinilai terpisah di Rapor */
export type Keterampilan =
	| 'nilaiTempat' // Nilai Tempat & Menyimpan/Meminjam
	| 'keluargaFakta'
	| 'modelBatang'
	| 'pengelompokan' // Kelompok Sama Banyak / Berbagi Rata
	| 'hitungMental'; // Ikatan Bilangan & Hitung Cepat Mental

/** Nama benda sekolah yang dapat digambar oleh komponen IkonBenda */
export type NamaBenda =
	| 'pensil'
	| 'buku'
	| 'penghapus'
	| 'kue'
	| 'bola'
	| 'cone'
	| 'tali'
	| 'krayon'
	| 'apel';

/** Tab/meja di Zona Pemahaman */
export type MejaId = 'penjumlahan' | 'pengurangan' | 'perkalian' | 'pembagian' | 'modelBatang';

/** Halaman utama aplikasi */
export type Tampilan = 'beranda' | 'pemahaman' | 'petualangan' | 'rapor';

export type PosId = 'kelas' | 'perpustakaan' | 'kantin' | 'lapangan' | 'aula';

// -------------------------------------------------------------
// Soal (Question) – setiap jenis tantangan punya bentuk data sendiri
// -------------------------------------------------------------

interface SoalDasar {
	id: string;
	topik: Topik;
	keterampilan: Keterampilan[];
	/** Kalimat cerita/perintah yang dibacakan pemandu */
	cerita: string;
	/** Petunjuk singkat bila siswa meminta bantuan */
	petunjuk?: string;
	/** Penanda pintu terkunci (tantangan angka rumpang di akhir pos) */
	kunciPintu?: boolean;
}

/** Papan susun ke bawah R–P–S (dengan tombol simpan/pinjam) */
export interface SoalKolom extends SoalDasar {
	jenis: 'kolom';
	operasi: '+' | '-';
	a: number;
	b: number;
}

/** Hitung cepat mental (Unit 10) */
export interface SoalMental extends SoalDasar {
	jenis: 'mental';
	operasi: '+' | '-';
	a: number;
	b: number;
	/** Strategi yang dianjurkan (ditampilkan sebagai scaffolding) */
	strategi: 'bulatkan' | 'pecah';
	/** Bilangan pembulatan (khusus strategi bulatkan), mis. 7 → 10 */
	pembulatan?: number;
	/** Langkah-langkah hitung cepat ala buku (Unit 10) */
	langkah: string[];
}

/** Ikatan Bilangan (Bagian–Bagian–Keseluruhan) */
export interface SoalIkatan extends SoalDasar {
	jenis: 'ikatan';
	keseluruhan: number;
	bagian1: number;
	bagian2: number;
	dicari: 'keseluruhan' | 'bagian1' | 'bagian2';
}

/** Kalimat matematika dengan angka rumpang, mis. ___ × 3 = 15 */
export interface SoalRumpang extends SoalDasar {
	jenis: 'rumpang';
	operasi: '+' | '-' | '×' | '÷';
	/** [kiri, kanan, hasil]; null = rumpang */
	suku: [number | null, number | null, number | null];
	jawaban: number;
}

/** Drag-and-drop benda ke wadah/keranjang */
export interface SoalKelompok extends SoalDasar {
	jenis: 'kelompok';
	mode: 'kali' | 'bagiRata' | 'bagiKelompok';
	benda: NamaBenda;
	namaWadah: string;
	/** kali: banyak kelompok; bagiRata: banyak keranjang; bagiKelompok: isi tiap kelompok */
	banyakKelompok: number;
	isiPerKelompok: number;
	/** Jawaban akhir yang diminta */
	jawaban: number;
	/** Kalimat jawaban, mis. "Setiap regu mendapat ___ bola." */
	kalimatJawaban: string;
}

/** Keluarga Fakta: 2 kalimat perkalian + 2 kalimat pembagian */
export interface SoalFakta extends SoalDasar {
	jenis: 'fakta';
	baris: number;
	kolom: number;
	benda: NamaBenda;
}

/** Segmen batang pada Model Batang */
export interface SegmenBatang {
	id: string;
	/** Teks yang tertulis di batang, mis. "245" atau "?" */
	teks: string;
	/** Nilai sebenarnya untuk menentukan panjang proporsional */
	nilai: number;
}

export interface BarisModel {
	label: string;
	/** Segmen yang benar (urutan bebas) */
	segmen: SegmenBatang[];
}

export interface SpesifikasiModel {
	tipe: 'bagianKeseluruhan' | 'perbandingan' | 'unitSama' | 'bagiRata' | 'kelompokUnit';
	baris: BarisModel[];
	/** Label kurung kurawal (keseluruhan / selisih) */
	kurung: { jenis: 'keseluruhan' | 'selisih'; teks: string; /** baris yang diberi kurung keseluruhan */ baris?: number };
	/** Kepingan pengecoh tambahan di rak */
	pengecoh: SegmenBatang[];
	/** Pilihan label kurung kurawal */
	pilihanKurung: string[];
	/** Kalimat matematika penyelesaian, ditampilkan setelah benar */
	kalimat: string;
}

/** Soal cerita yang wajib diselesaikan dengan Model Batang dulu */
export interface SoalModel extends SoalDasar {
	jenis: 'model';
	model: SpesifikasiModel;
	jawaban: number;
	satuan: string;
	/** Operasi utama untuk diagnosis jawaban */
	operasi: '+' | '-' | '×' | '÷';
	angka: [number, number];
}

export type Soal =
	| SoalKolom
	| SoalMental
	| SoalIkatan
	| SoalRumpang
	| SoalKelompok
	| SoalFakta
	| SoalModel;

/** Jawaban yang dikirim komponen tantangan */
export type NilaiJawaban = number | number[];

// -------------------------------------------------------------
// Pos Petualangan
// -------------------------------------------------------------
export interface Pos {
	id: PosId;
	nomor: number;
	nama: string;
	misi: string;
	topik: Topik | 'campuran';
	pemandu: string;
	sapaan: string;
	warna: string;
	lencana: string;
	ikonLencana: string;
	/** Posisi di peta (persen) */
	x: number;
	y: number;
	soal: Soal[];
}

// -------------------------------------------------------------
// Umpan balik & penilaian
// -------------------------------------------------------------
export type JenisKesalahan =
	| 'benar'
	| 'lupaMenyimpan'
	| 'menulisDuaAngka'
	| 'lupaMeminjam'
	| 'lupaMengurangiPinjaman'
	| 'meminjamLewatNol'
	| 'salahOperasi'
	| 'kelebihanKelompok'
	| 'kekuranganKelompok'
	| 'tertukarKaliBagi'
	| 'kolomSalah'
	| 'selisihKecil'
	| 'terlaluBesar'
	| 'terlaluKecil'
	| 'kosong'
	| 'umum';

export type JenisBantuan = 'blok' | 'kolom' | 'kelompok' | 'model' | 'ikatan' | 'garisBilangan' | 'fakta';

export interface HasilUmpanBalik {
	benar: boolean;
	jenis: JenisKesalahan;
	judul: string;
	pesan: string;
	/** Bantuan visual CPA yang disarankan */
	bantuan?: JenisBantuan;
}

/** Catatan hasil satu soal di petualangan */
export interface CatatanSoal {
	idSoal: string;
	pos: PosId;
	topik: Topik;
	keterampilan: Keterampilan[];
	percobaan: number;
	benarPertama: boolean;
	benarAkhir: boolean;
	pakaiBantuan: boolean;
	/** Untuk soal yang punya langkah menyusun (model batang/pengelompokan): */
	percobaanSusun: number;
	susunPertamaBenar: boolean | null;
	waktu: number;
}
