// =============================================================
// Bank Soal "Petualangan Sehari di Sekolah Pintar"
// Diadaptasi dari Singapore Math Level 2A & 2B (Unit 1–7 & Unit 10)
// ke konteks sekolah di Indonesia.
// =============================================================
import type {
	BarisModel,
	Keterampilan,
	Pos,
	SegmenBatang,
	SoalModel,
	SpesifikasiModel
} from '#lib/types';

// -------------------------------------------------------------
// Pembantu pembuat Model Batang
// -------------------------------------------------------------
let nomorSegmen = 0;
function seg(teks: string, nilai: number): SegmenBatang {
	return { id: `s${++nomorSegmen}`, teks, nilai };
}
function salinan(teks: string, nilai: number, jumlah: number): SegmenBatang[] {
	return Array.from({ length: jumlah }, () => seg(teks, nilai));
}

interface OpsiModel {
	id: string;
	cerita: string;
	satuan: string;
	keterampilan?: Keterampilan[];
	petunjuk?: string;
}

/** Bagian–Keseluruhan: mencari keseluruhan (a + b = ?) */
export function modelGabung(o: OpsiModel & { label: string; a: number; b: number; pengecoh: number }): SoalModel {
	const model: SpesifikasiModel = {
		tipe: 'bagianKeseluruhan',
		baris: [{ label: o.label, segmen: [seg(`${o.a}`, o.a), seg(`${o.b}`, o.b)] }],
		kurung: { jenis: 'keseluruhan', teks: '?', baris: 0 },
		pengecoh: [seg(`${o.pengecoh}`, o.pengecoh)],
		pilihanKurung: ['?', `${o.a}`, `${o.b}`],
		kalimat: `${o.a} + ${o.b} = ${o.a + o.b}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'penjumlahan',
		keterampilan: o.keterampilan ?? ['modelBatang', 'nilaiTempat'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? 'Dua bagian digabung menjadi keseluruhan. Tanda tanya ada di keseluruhan.',
		model,
		jawaban: o.a + o.b,
		satuan: o.satuan,
		operasi: '+',
		angka: [o.a, o.b]
	};
}

/** Bagian–Keseluruhan: mencari bagian (keseluruhan − bagian = ?) */
export function modelBagian(o: OpsiModel & { label: string; keseluruhan: number; bagian: number; pengecoh: number }): SoalModel {
	const sisa = o.keseluruhan - o.bagian;
	const model: SpesifikasiModel = {
		tipe: 'bagianKeseluruhan',
		baris: [{ label: o.label, segmen: [seg(`${o.bagian}`, o.bagian), seg('?', sisa)] }],
		kurung: { jenis: 'keseluruhan', teks: `${o.keseluruhan}`, baris: 0 },
		pengecoh: [seg(`${o.keseluruhan}`, o.keseluruhan), seg(`${o.pengecoh}`, o.pengecoh)],
		pilihanKurung: ['?', `${o.keseluruhan}`, `${o.bagian}`],
		kalimat: `${o.keseluruhan} − ${o.bagian} = ${sisa}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'pengurangan',
		keterampilan: o.keterampilan ?? ['modelBatang', 'nilaiTempat'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? 'Keseluruhan sudah diketahui. Salah satu bagian belum diketahui, beri tanda tanya.',
		model,
		jawaban: sisa,
		satuan: o.satuan,
		operasi: '-',
		angka: [o.keseluruhan, o.bagian]
	};
}

/** Perbandingan: mencari selisih (berapa lebih banyak/sedikit) */
export function modelSelisih(o: OpsiModel & { labelA: string; labelB: string; a: number; b: number }): SoalModel {
	const selisih = o.a - o.b;
	const model: SpesifikasiModel = {
		tipe: 'perbandingan',
		baris: [
			{ label: o.labelA, segmen: [seg(`${o.a}`, o.a)] },
			{ label: o.labelB, segmen: [seg(`${o.b}`, o.b)] }
		],
		kurung: { jenis: 'selisih', teks: '?' },
		pengecoh: [seg(`${o.a + o.b}`, o.a + o.b)],
		pilihanKurung: ['?', `${o.a}`, `${o.b}`],
		kalimat: `${o.a} − ${o.b} = ${selisih}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'pengurangan',
		keterampilan: o.keterampilan ?? ['modelBatang', 'nilaiTempat'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? 'Bandingkan dua batang. Bagian yang lebih panjang adalah SELISIHNYA.',
		model,
		jawaban: selisih,
		satuan: o.satuan,
		operasi: '-',
		angka: [o.a, o.b]
	};
}

/** Perbandingan "lebih banyak": batang B = batang A + selisih, cari B */
export function modelLebihBanyak(o: OpsiModel & { labelA: string; labelB: string; a: number; lebih: number }): SoalModel {
	const model: SpesifikasiModel = {
		tipe: 'perbandingan',
		baris: [
			{ label: o.labelA, segmen: [seg(`${o.a}`, o.a)] },
			{ label: o.labelB, segmen: [seg(`${o.a}`, o.a), seg(`${o.lebih}`, o.lebih)] }
		],
		kurung: { jenis: 'keseluruhan', teks: '?', baris: 1 },
		pengecoh: [seg(`${o.a + o.lebih}`, o.a + o.lebih)],
		pilihanKurung: ['?', `${o.a}`, `${o.lebih}`],
		kalimat: `${o.a} + ${o.lebih} = ${o.a + o.lebih}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'penjumlahan',
		keterampilan: o.keterampilan ?? ['modelBatang', 'nilaiTempat'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? `Batang ${o.labelB} sama panjang dengan batang ${o.labelA}, DITAMBAH bagian yang lebih.`,
		model,
		jawaban: o.a + o.lebih,
		satuan: o.satuan,
		operasi: '+',
		angka: [o.a, o.lebih]
	};
}

/** Unit Sama Besar (perkalian): n unit × isi */
export function modelKali(o: OpsiModel & { label: string; unit: number; isi: number }): SoalModel {
	const model: SpesifikasiModel = {
		tipe: 'unitSama',
		baris: [{ label: o.label, segmen: salinan(`${o.isi}`, o.isi, o.unit) }],
		kurung: { jenis: 'keseluruhan', teks: '?', baris: 0 },
		pengecoh: [...salinan(`${o.isi}`, o.isi, 2), seg(`${o.unit}`, o.unit)],
		pilihanKurung: ['?', `${o.unit}`, `${o.isi}`],
		kalimat: `${o.unit} × ${o.isi} = ${o.unit * o.isi}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'perkalian',
		keterampilan: o.keterampilan ?? ['modelBatang', 'pengelompokan'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? `Buat ${o.unit} batang yang sama panjang, masing-masing bernilai ${o.isi}.`,
		model,
		jawaban: o.unit * o.isi,
		satuan: o.satuan,
		operasi: '×',
		angka: [o.unit, o.isi]
	};
}

/** Berbagi Rata (pembagian): keseluruhan dibagi ke n unit, tiap unit "?" */
export function modelBagiRata(o: OpsiModel & { label: string; total: number; unit: number }): SoalModel {
	const isi = o.total / o.unit;
	const model: SpesifikasiModel = {
		tipe: 'bagiRata',
		baris: [{ label: o.label, segmen: salinan('?', isi, o.unit) }],
		kurung: { jenis: 'keseluruhan', teks: `${o.total}`, baris: 0 },
		pengecoh: [...salinan('?', isi, 2), seg(`${o.unit}`, o.unit)],
		pilihanKurung: ['?', `${o.total}`, `${o.unit}`],
		kalimat: `${o.total} ÷ ${o.unit} = ${isi}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'pembagian',
		keterampilan: o.keterampilan ?? ['modelBatang', 'pengelompokan'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? `Keseluruhan ${o.total} dibagi menjadi ${o.unit} bagian yang sama panjang.`,
		model,
		jawaban: isi,
		satuan: o.satuan,
		operasi: '÷',
		angka: [o.total, o.unit]
	};
}

/** Mengelompokkan (pembagian): berapa unit berisi k agar menjadi total */
export function modelKelompokUnit(o: OpsiModel & { label: string; total: number; isi: number }): SoalModel {
	const banyak = o.total / o.isi;
	const model: SpesifikasiModel = {
		tipe: 'kelompokUnit',
		baris: [{ label: o.label, segmen: salinan(`${o.isi}`, o.isi, banyak) }],
		kurung: { jenis: 'keseluruhan', teks: `${o.total}`, baris: 0 },
		pengecoh: [...salinan(`${o.isi}`, o.isi, 2)],
		pilihanKurung: ['?', `${o.total}`, `${o.isi}`],
		kalimat: `${o.total} ÷ ${o.isi} = ${banyak}`
	};
	return {
		id: o.id,
		jenis: 'model',
		topik: 'pembagian',
		keterampilan: o.keterampilan ?? ['modelBatang', 'pengelompokan'],
		cerita: o.cerita,
		petunjuk: o.petunjuk ?? `Susun batang bernilai ${o.isi} sampai panjangnya sama dengan ${o.total}. Hitung banyaknya batang!`,
		model,
		jawaban: banyak,
		satuan: o.satuan,
		operasi: '÷',
		angka: [o.total, o.isi]
	};
}

export function barisModelTeks(b: BarisModel): string {
	return b.segmen.map((s) => s.teks).join(' + ');
}

// =============================================================
// DATA 5 POS PETUALANGAN
// =============================================================
export const DAFTAR_POS: Pos[] = [
	{
		id: 'kelas',
		nomor: 1,
		nama: 'Ruang Kelas 3',
		misi: 'Bantu Bu Sari merapikan buku paket & alat tulis',
		topik: 'penjumlahan',
		pemandu: 'Bu Sari',
		sapaan:
			'Selamat pagi! Aku Bu Sari, wali kelas 3. Hari ini banyak buku paket dan alat tulis yang harus dihitung. Yuk, bantu Ibu menjumlahkan!',
		warna: '#ef476f',
		lencana: 'Lencana Ahli Menjumlah',
		ikonLencana: '➕',
		x: 18,
		y: 30,
		soal: [
			{
				id: 'k1',
				jenis: 'ikatan',
				topik: 'penjumlahan',
				keterampilan: ['hitungMental'],
				cerita:
					'Di meja guru ada 9 buku tulis merah dan 5 buku tulis biru. Berapa buku tulis seluruhnya? Lengkapi Ikatan Bilangannya!',
				petunjuk: 'Buat Sepuluh: pecah 5 menjadi 1 dan 4. 9 + 1 = 10, lalu 10 + 4 = …',
				keseluruhan: 14,
				bagian1: 9,
				bagian2: 5,
				dicari: 'keseluruhan'
			},
			{
				id: 'k2',
				jenis: 'kolom',
				topik: 'penjumlahan',
				keterampilan: ['nilaiTempat'],
				cerita:
					'Kelas 3A mengumpulkan 321 tutup botol untuk prakarya, Kelas 3B mengumpulkan 568. Berapa tutup botol seluruhnya?',
				petunjuk: 'Jumlahkan mulai dari kolom Satuan, lalu Puluhan, lalu Ratusan.',
				operasi: '+',
				a: 321,
				b: 568
			},
			{
				id: 'k3',
				jenis: 'kolom',
				topik: 'penjumlahan',
				keterampilan: ['nilaiTempat'],
				cerita:
					'Di lemari kelas ada 245 buku paket Matematika dan 138 buku paket Bahasa Indonesia. Berapa buku paket seluruhnya?',
				petunjuk: '5 + 8 = 13. Tulis 3 di kolom Satuan dan simpan 1 puluhan!',
				operasi: '+',
				a: 245,
				b: 138
			},
			{
				id: 'k4',
				jenis: 'mental',
				topik: 'penjumlahan',
				keterampilan: ['hitungMental'],
				cerita: 'Bu Sari punya 69 lembar kertas origami. Dimas membawa 7 lembar lagi. Hitung cepat: 69 + 7 = ?',
				petunjuk: 'Bulatkan 7 menjadi 10, lalu kurangi kelebihannya.',
				operasi: '+',
				a: 69,
				b: 7,
				strategi: 'bulatkan',
				pembulatan: 10,
				langkah: ['69 + 10 = 79', '79 − 3 = 76', 'Jadi, 69 + 7 = 76']
			},
			{
				id: 'k5',
				jenis: 'kolom',
				topik: 'penjumlahan',
				keterampilan: ['nilaiTempat'],
				cerita:
					'Koperasi kelas menyimpan 286 pensil dan 365 penghapus. Berapa banyak alat tulis seluruhnya?',
				petunjuk: 'Soal ini perlu menyimpan DUA kali: di kolom Satuan dan di kolom Puluhan.',
				operasi: '+',
				a: 286,
				b: 365
			},
			{
				id: 'k6',
				jenis: 'mental',
				topik: 'penjumlahan',
				keterampilan: ['hitungMental'],
				cerita: 'Ada 158 kartu kosakata di papan. Siti menempel 30 kartu lagi. Hitung cepat: 158 + 30 = ?',
				petunjuk: 'Pecah 158 menjadi 108 dan 50. 50 + 30 = 80.',
				operasi: '+',
				a: 158,
				b: 30,
				strategi: 'pecah',
				langkah: ['158 = 108 + 50', '50 + 30 = 80', '108 + 80 = 188', 'Jadi, 158 + 30 = 188']
			},
			{
				id: 'k7',
				jenis: 'rumpang',
				topik: 'penjumlahan',
				keterampilan: ['hitungMental', 'nilaiTempat'],
				cerita: 'Pintu menuju Perpustakaan terkunci! Isi angka rumpang untuk membuka gemboknya.',
				petunjuk: 'Bagian + bagian = keseluruhan. Cari bagian yang hilang dengan 600 − 250.',
				operasi: '+',
				suku: [null, 250, 600],
				jawaban: 350,
				kunciPintu: true
			}
		]
	},
	{
		id: 'perpustakaan',
		nomor: 2,
		nama: 'Perpustakaan Sekolah',
		misi: 'Bantu Pak Budi menghitung sisa & selisih buku',
		topik: 'pengurangan',
		pemandu: 'Pak Budi',
		sapaan:
			'Ssst… selamat datang di perpustakaan! Aku Pak Budi, pustakawan sekolah. Banyak buku dipinjam hari ini. Bantu Bapak menghitung sisanya, ya!',
		warna: '#118ab2',
		lencana: 'Lencana Pustakawan Cilik',
		ikonLencana: '📚',
		x: 50,
		y: 22,
		soal: [
			{
				id: 'p1',
				jenis: 'kolom',
				topik: 'pengurangan',
				keterampilan: ['nilaiTempat'],
				cerita: 'Perpustakaan punya 739 buku cerita. Sebanyak 325 buku sedang dipinjam. Berapa buku yang masih ada di rak?',
				petunjuk: 'Kurangi mulai dari kolom Satuan. Soal ini tidak perlu meminjam.',
				operasi: '-',
				a: 739,
				b: 325
			},
			{
				id: 'p2',
				jenis: 'kolom',
				topik: 'pengurangan',
				keterampilan: ['nilaiTempat'],
				cerita: 'Ada 581 buku pelajaran di gudang. Sebanyak 247 buku dibagikan ke kelas. Berapa buku yang tersisa?',
				petunjuk: '1 tidak bisa dikurangi 7. Pinjam 1 puluhan: 8 puluhan menjadi 7, dan 1 menjadi 11.',
				operasi: '-',
				a: 581,
				b: 247
			},
			{
				id: 'p3',
				jenis: 'ikatan',
				topik: 'pengurangan',
				keterampilan: ['hitungMental'],
				cerita: 'Ada 52 majalah anak. Sebanyak 27 majalah sudah disampul. Berapa majalah yang belum disampul?',
				petunjuk: 'Keseluruhan − bagian = bagian yang lain.',
				keseluruhan: 52,
				bagian1: 27,
				bagian2: 25,
				dicari: 'bagian2'
			},
			{
				id: 'p4',
				jenis: 'kolom',
				topik: 'pengurangan',
				keterampilan: ['nilaiTempat'],
				cerita: 'Pak Budi membeli 400 sampul plastik. Sebanyak 205 sampul sudah dipakai. Berapa sampul yang tersisa?',
				petunjuk: 'Puluhannya 0! Pinjam dulu dari Ratusan, lalu dari Puluhan.',
				operasi: '-',
				a: 400,
				b: 205
			},
			{
				id: 'p5',
				jenis: 'mental',
				topik: 'pengurangan',
				keterampilan: ['hitungMental'],
				cerita: 'Di rak komik ada 95 buku. Sebanyak 9 buku dipinjam. Hitung cepat: 95 − 9 = ?',
				petunjuk: 'Bulatkan 9 menjadi 10. Kurangi 10, lalu tambahkan 1.',
				operasi: '-',
				a: 95,
				b: 9,
				strategi: 'bulatkan',
				pembulatan: 10,
				langkah: ['95 − 10 = 85', '85 + 1 = 86', 'Jadi, 95 − 9 = 86']
			},
			modelSelisih({
				id: 'p6',
				cerita: 'Rak A berisi 150 buku dongeng. Rak B berisi 110 buku sains. Berapa lebih banyak buku di Rak A daripada di Rak B?',
				labelA: 'Rak A',
				labelB: 'Rak B',
				a: 150,
				b: 110,
				satuan: 'buku'
			}),
			{
				id: 'p7',
				jenis: 'mental',
				topik: 'pengurangan',
				keterampilan: ['hitungMental'],
				cerita: 'Ada 438 kartu anggota perpustakaan. Sebanyak 60 kartu sudah kedaluwarsa. Hitung cepat: 438 − 60 = ?',
				petunjuk: 'Bulatkan 60 menjadi 100. Kurangi 100, lalu tambahkan 40.',
				operasi: '-',
				a: 438,
				b: 60,
				strategi: 'bulatkan',
				pembulatan: 100,
				langkah: ['438 − 100 = 338', '338 + 40 = 378', 'Jadi, 438 − 60 = 378']
			},
			{
				id: 'p8',
				jenis: 'rumpang',
				topik: 'pengurangan',
				keterampilan: ['hitungMental', 'nilaiTempat'],
				cerita: 'Pintu menuju Kantin terkunci! Isi angka rumpang untuk membuka gemboknya.',
				petunjuk: 'Berapa yang diambil dari 700 supaya tersisa 450? Hitung 700 − 450.',
				operasi: '-',
				suku: [700, null, 450],
				jawaban: 250,
				kunciPintu: true
			}
		]
	},
	{
		id: 'kantin',
		nomor: 3,
		nama: 'Kantin & Koperasi',
		misi: 'Siapkan paket jajanan & alat tulis sama banyak',
		topik: 'perkalian',
		pemandu: 'Bu Rina',
		sapaan:
			'Halo, anak pintar! Aku Bu Rina dari kantin dan koperasi sekolah. Kita akan menyiapkan paket-paket yang isinya SAMA BANYAK. Ayo!',
		warna: '#f3722c',
		lencana: 'Lencana Juru Paket',
		ikonLencana: '✖️',
		x: 82,
		y: 30,
		soal: [
			{
				id: 'n1',
				jenis: 'kelompok',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Bu Rina menyiapkan 4 piring. Setiap piring diisi 3 kue. Seret kue ke setiap piring sampai penuh!',
				petunjuk: 'Isi setiap piring dengan 3 kue. Lalu hitung: 3 + 3 + 3 + 3.',
				mode: 'kali',
				benda: 'kue',
				namaWadah: 'piring',
				banyakKelompok: 4,
				isiPerKelompok: 3,
				jawaban: 12,
				kalimatJawaban: 'Ada ___ kue seluruhnya.'
			},
			{
				id: 'n2',
				jenis: 'rumpang',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Koperasi membuat paket berisi 3 penghapus. Ada 15 penghapus. Berapa paket yang bisa dibuat?',
				petunjuk: 'Hitung lompat 3-an: 3, 6, 9, 12, 15. Berapa lompatan?',
				operasi: '×',
				suku: [null, 3, 15],
				jawaban: 5
			},
			{
				id: 'n3',
				jenis: 'kelompok',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Ada 3 kotak krayon. Setiap kotak berisi 5 krayon. Seret krayon ke dalam kotak!',
				petunjuk: '5 + 5 + 5 = …',
				mode: 'kali',
				benda: 'krayon',
				namaWadah: 'kotak',
				banyakKelompok: 3,
				isiPerKelompok: 5,
				jawaban: 15,
				kalimatJawaban: 'Ada ___ krayon seluruhnya.'
			},
			{
				id: 'n4',
				jenis: 'rumpang',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Setiap kantong jajan berisi 5 permen. Ada 40 permen. Lengkapi kalimat perkaliannya!',
				petunjuk: 'Hitung lompat 5-an sampai 40.',
				operasi: '×',
				suku: [5, null, 40],
				jawaban: 8
			},
			modelKali({
				id: 'n5',
				cerita: 'Koperasi menerima 6 kotak pensil. Setiap kotak berisi 10 pensil. Berapa pensil seluruhnya?',
				label: 'Kotak pensil',
				unit: 6,
				isi: 10,
				satuan: 'pensil'
			}),
			{
				id: 'n6',
				jenis: 'rumpang',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Setiap baki kantin memuat 4 gelas susu. Ada 28 gelas susu. Berapa baki yang diperlukan?',
				petunjuk: 'Hitung lompat 4-an: 4, 8, 12, … sampai 28.',
				operasi: '×',
				suku: [null, 4, 28],
				jawaban: 7
			},
			{
				id: 'n7',
				jenis: 'rumpang',
				topik: 'perkalian',
				keterampilan: ['pengelompokan'],
				cerita: 'Pintu menuju Lapangan Olahraga terkunci! Isi angka rumpang untuk membuka gemboknya.',
				petunjuk: '4 dikali berapa sama dengan 36? Hitung lompat 4-an.',
				operasi: '×',
				suku: [4, null, 36],
				jawaban: 9,
				kunciPintu: true
			}
		]
	},
	{
		id: 'lapangan',
		nomor: 4,
		nama: 'Lapangan Olahraga',
		misi: 'Bagi bola, cone, dan tali lompat secara adil',
		topik: 'pembagian',
		pemandu: 'Pak Andi',
		sapaan:
			'Ayo semangat! Aku Pak Andi, guru olahraga. Semua regu harus mendapat peralatan yang SAMA BANYAK supaya adil. Bantu Bapak membaginya!',
		warna: '#2d8a5f',
		lencana: 'Lencana Pembagi Adil',
		ikonLencana: '➗',
		x: 68,
		y: 72,
		soal: [
			{
				id: 'l1',
				jenis: 'kelompok',
				topik: 'pembagian',
				keterampilan: ['pengelompokan'],
				cerita: 'Ada 12 bola. Pak Andi membaginya SAMA BANYAK kepada 3 regu. Seret bola satu per satu ke keranjang regu!',
				petunjuk: 'Berbagi Rata: beri satu bola ke setiap keranjang bergiliran sampai habis.',
				mode: 'bagiRata',
				benda: 'bola',
				namaWadah: 'keranjang',
				banyakKelompok: 3,
				isiPerKelompok: 4,
				jawaban: 4,
				kalimatJawaban: 'Setiap regu mendapat ___ bola.'
			},
			{
				id: 'l2',
				jenis: 'kelompok',
				topik: 'pembagian',
				keterampilan: ['pengelompokan'],
				cerita: 'Ada 15 cone. Setiap pos latihan memerlukan 5 cone. Kelompokkan cone-nya! Berapa pos latihan yang bisa dibuat?',
				petunjuk: 'Mengelompokkan: masukkan 5 cone ke setiap kelompok, lalu hitung kelompoknya.',
				mode: 'bagiKelompok',
				benda: 'cone',
				namaWadah: 'pos',
				banyakKelompok: 3,
				isiPerKelompok: 5,
				jawaban: 3,
				kalimatJawaban: 'Ada ___ pos latihan.'
			},
			{
				id: 'l3',
				jenis: 'fakta',
				topik: 'pembagian',
				keterampilan: ['keluargaFakta'],
				cerita: 'Tali lompat disusun dalam 3 baris. Setiap baris ada 4 tali. Lengkapi Keluarga Faktanya!',
				petunjuk: '2 kalimat perkalian dan 2 kalimat pembagian memakai angka 3, 4, dan 12.',
				baris: 3,
				kolom: 4,
				benda: 'tali'
			},
			{
				id: 'l4',
				jenis: 'rumpang',
				topik: 'pembagian',
				keterampilan: ['keluargaFakta'],
				cerita: 'Ada 20 rompi. Setiap regu mendapat 4 rompi. Berapa regu yang mendapat rompi?',
				petunjuk: 'Keluarga fakta: 4 × ___ = 20, jadi 20 ÷ ___ = 4.',
				operasi: '÷',
				suku: [20, null, 4],
				jawaban: 5
			},
			modelBagiRata({
				id: 'l5',
				cerita: 'Dimas dan 4 temannya berbagi 30 botol air minum sama banyak. Berapa botol yang didapat setiap anak?',
				label: '5 anak',
				total: 30,
				unit: 5,
				satuan: 'botol',
				petunjuk: 'Dimas + 4 teman = 5 anak. Buat 5 batang sama panjang, keseluruhannya 30.'
			}),
			{
				id: 'l6',
				jenis: 'fakta',
				topik: 'pembagian',
				keterampilan: ['keluargaFakta'],
				cerita: 'Bola basket disusun 2 baris. Setiap baris ada 5 bola. Lengkapi Keluarga Faktanya!',
				petunjuk: 'Gunakan angka 2, 5, dan 10.',
				baris: 2,
				kolom: 5,
				benda: 'bola'
			},
			{
				id: 'l7',
				jenis: 'rumpang',
				topik: 'pembagian',
				keterampilan: ['keluargaFakta'],
				cerita: 'Pintu menuju Aula terkunci! Isi angka rumpang untuk membuka gemboknya.',
				petunjuk: 'Jika ada 4 kelompok berisi 6, keseluruhannya 4 × 6.',
				operasi: '÷',
				suku: [null, 4, 6],
				jawaban: 24,
				kunciPintu: true
			}
		]
	},
	{
		id: 'aula',
		nomor: 5,
		nama: 'Aula Ujian Kepala Sekolah',
		misi: 'Tantangan akhir: susun Model Batang sebelum menghitung!',
		topik: 'campuran',
		pemandu: 'Ibu Kepala Sekolah',
		sapaan:
			'Selamat datang di Aula! Aku Ibu Ratna, Kepala Sekolah. Ini tantangan terakhir. Ingat aturannya: SUSUN MODEL BATANG dulu, baru hitung jawabannya. Kamu pasti bisa!',
		warna: '#7b5ea7',
		lencana: 'Lencana Juara Sekolah Pintar',
		ikonLencana: '🏆',
		x: 28,
		y: 74,
		soal: [
			modelGabung({
				id: 'a1',
				cerita: 'Kelas 3A mengumpulkan 345 botol plastik. Kelas 3B mengumpulkan 278 botol plastik. Berapa botol plastik yang dikumpulkan kedua kelas?',
				label: 'Botol plastik',
				a: 345,
				b: 278,
				pengecoh: 67,
				satuan: 'botol'
			}),
			modelBagian({
				id: 'a2',
				cerita: 'Aula punya 520 kursi. Sebanyak 286 kursi sudah ditata untuk upacara. Berapa kursi yang belum ditata?',
				label: 'Kursi aula',
				keseluruhan: 520,
				bagian: 286,
				pengecoh: 806,
				satuan: 'kursi'
			}),
			modelSelisih({
				id: 'a3',
				cerita: 'Sekolah punya 312 buku cerita dan 148 buku atlas. Berapa lebih banyak buku cerita daripada buku atlas?',
				labelA: 'Buku cerita',
				labelB: 'Buku atlas',
				a: 312,
				b: 148,
				satuan: 'buku'
			}),
			modelKali({
				id: 'a4',
				cerita: 'Ada 8 regu cerdas cermat. Setiap regu terdiri dari 3 siswa. Berapa siswa yang ikut lomba?',
				label: 'Regu',
				unit: 8,
				isi: 3,
				satuan: 'siswa'
			}),
			modelKelompokUnit({
				id: 'a5',
				cerita: 'Ibu Kepala Sekolah membagikan 36 spidol. Setiap kelompok mendapat 4 spidol. Berapa kelompok yang mendapat spidol?',
				label: 'Spidol',
				total: 36,
				isi: 4,
				satuan: 'kelompok'
			}),
			modelLebihBanyak({
				id: 'a6',
				cerita: 'Tim Merah mendapat 109 poin. Tim Biru mendapat 241 poin LEBIH BANYAK daripada Tim Merah. Berapa poin Tim Biru?',
				labelA: 'Tim Merah',
				labelB: 'Tim Biru',
				a: 109,
				lebih: 241,
				satuan: 'poin'
			})
		]
	}
];

export function ambilPos(id: string): Pos | undefined {
	return DAFTAR_POS.find((p) => p.id === id);
}

export const SEMUA_SOAL = DAFTAR_POS.flatMap((p) => p.soal.map((s) => ({ ...s, pos: p.id })));
