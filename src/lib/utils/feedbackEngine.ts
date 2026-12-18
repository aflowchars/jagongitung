// =============================================================
// Mesin Umpan Balik Diagnostik (Continuous Feedback)
// Mendeteksi JENIS kesalahan siswa dan memberi pesan yang spesifik,
// ramah anak, dan menyemangati – dalam Bahasa Indonesia.
// =============================================================
import type {
	HasilUmpanBalik,
	JenisBantuan,
	NilaiJawaban,
	Soal,
	SoalFakta,
	SoalIkatan,
	SoalKelompok,
	SoalKolom,
	SoalMental,
	SoalModel,
	SoalRumpang
} from '#lib/types';
import {
	NAMA_KOLOM,
	bulatkanPuluhan,
	digitDariKanan,
	jumlahTanpaMenyimpan,
	kurangKecilDariBesar,
	kurangLupaMengurangiPinjaman,
	langkahPenjumlahan,
	perluMeminjam,
	perluMenyimpan,
	pilihAcak
} from './matematika';

const PUJIAN = [
	'Hebat sekali!',
	'Luar biasa!',
	'Pintar!',
	'Mantap!',
	'Kerja bagus!',
	'Keren!',
	'Tepat sekali!'
];

const SEMANGAT = ['Hampir tepat!', 'Ayo coba lagi!', 'Sedikit lagi!', 'Jangan menyerah!'];

function benar(pesan: string): HasilUmpanBalik {
	return { benar: true, jenis: 'benar', judul: pilihAcak(PUJIAN), pesan };
}

function salah(
	jenis: HasilUmpanBalik['jenis'],
	pesan: string,
	bantuan?: JenisBantuan,
	judul?: string
): HasilUmpanBalik {
	return { benar: false, jenis, judul: judul ?? pilihAcak(SEMANGAT), pesan, bantuan };
}

function kosong(): HasilUmpanBalik {
	return salah('kosong', 'Isi dulu jawabanmu di kotak yang tersedia, ya!', undefined, 'Kotaknya masih kosong');
}

function angkaValid(n: unknown): n is number {
	return typeof n === 'number' && Number.isFinite(n);
}

// -------------------------------------------------------------
// Kalimat Keluarga Fakta (dipakai komponen & penilaian)
// -------------------------------------------------------------
export interface KalimatFakta {
	/** Potongan kalimat; null = kotak isian */
	bagian: (string | null)[];
	jawaban: number;
}

export function kalimatKeluargaFakta(baris: number, kolom: number): KalimatFakta[] {
	const total = baris * kolom;
	return [
		{ bagian: [`${baris}`, '×', `${kolom}`, '=', null], jawaban: total },
		{ bagian: [`${kolom}`, '×', null, '=', `${total}`], jawaban: baris },
		{ bagian: [`${total}`, '÷', `${baris}`, '=', null], jawaban: kolom },
		{ bagian: [`${total}`, '÷', null, '=', `${baris}`], jawaban: kolom }
	];
}

// -------------------------------------------------------------
// Diagnosis per kolom nilai tempat (R–P–S)
// -------------------------------------------------------------
function diagnosaKolomPenjumlahan(a: number, b: number, jawab: number): HasilUmpanBalik {
	const benarNya = a + b;
	const langkah = langkahPenjumlahan(a, b);
	const dJawab = digitDariKanan(jawab, 4);
	const dBenar = digitDariKanan(benarNya, 4);

	// 1) Lupa menyimpan
	if (perluMenyimpan(a, b) && jawab === jumlahTanpaMenyimpan(a, b)) {
		const l = langkah.find((x) => x.simpanKeluar > 0)!;
		const ekspresi = l.simpanMasuk ? `${l.x} + ${l.y} + 1 (simpanan)` : `${l.x} + ${l.y}`;
		const kolomTujuan = NAMA_KOLOM[l.kolom + 1] ?? 'ribuan';
		return salah(
			'lupaMenyimpan',
			`Coba cek lagi kolom ${NAMA_KOLOM[l.kolom]}: ${ekspresi} = ${l.jumlah}. Tulis ${l.tulis} di kolom ${NAMA_KOLOM[l.kolom]}, lalu jangan lupa simpan 1 ${kolomTujuan} ke kolom ${kolomTujuan} ya!`,
			'blok',
			'Hampir tepat!'
		);
	}

	// 2) Menulis hasil kolom dua angka sekaligus (mis. 3 7 13)
	const tanpaSimpanGabung = Number(
		[langkah[2], langkah[1], langkah[0]]
			.map((l) => l.x + l.y)
			.join('')
			.replace(/^0+/, '') || '0'
	);
	if (perluMenyimpan(a, b) && jawab === tanpaSimpanGabung) {
		const l = langkah.find((x) => x.x + x.y >= 10)!;
		return salah(
			'menulisDuaAngka',
			`Di kolom ${NAMA_KOLOM[l.kolom]}, ${l.x} + ${l.y} = ${l.x + l.y}. Satu kolom hanya boleh diisi SATU angka. Tulis ${(l.x + l.y) % 10}, lalu 1 puluhannya disimpan ke kolom sebelah kiri.`,
			'blok'
		);
	}

	// 3) Salah operasi
	if (jawab === Math.abs(a - b)) {
		return salah(
			'salahOperasi',
			`Sepertinya kamu mengurangkan. Lihat tandanya: "+" artinya kedua bilangan digabung (ditambah).`,
			'blok'
		);
	}

	// 4) Periksa kolom pertama (dari kanan) yang salah
	for (let i = 0; i < 3; i++) {
		if (dJawab[i] !== dBenar[i]) {
			const l = langkah[i];
			const ekspresi = l.simpanMasuk ? `${l.x} + ${l.y} + 1 (simpanan)` : `${l.x} + ${l.y}`;
			const lanjut = l.simpanKeluar ? ` Tulis ${l.tulis} dan simpan 1 ke kolom berikutnya.` : '';
			const awal = i > 0 ? `Kolom ${NAMA_KOLOM.slice(0, i).join(' dan ')} sudah benar! ` : '';
			const jenis = l.simpanMasuk && dJawab[i] === dBenar[i] - 1 ? 'lupaMenyimpan' : 'kolomSalah';
			return salah(
				jenis,
				`${awal}Periksa lagi kolom ${NAMA_KOLOM[i]}: ${ekspresi} = ${l.jumlah}.${lanjut}`,
				'blok'
			);
		}
	}
	if (dJawab[3] !== dBenar[3]) {
		return salah('kolomSalah', `Periksa lagi angka paling depan. Apakah ada simpanan dari kolom ratusan?`, 'blok');
	}
	return salah('umum', `Coba hitung lagi pelan-pelan, mulai dari kolom satuan.`, 'blok');
}

function diagnosaKolomPengurangan(a: number, b: number, jawab: number): HasilUmpanBalik {
	const benarNya = a - b;
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	const butuhPinjam = perluMeminjam(a, b);
	// meminjam melewati nol: kolom puluhan 0 dan satuan perlu meminjam
	const lewatNol = da[0] < db[0] && da[1] === 0 && da[2] > 0;

	if (butuhPinjam && jawab === kurangKecilDariBesar(a, b)) {
		const i = da.findIndex((d, k) => d < db[k]);
		const tambahan = lewatNol
			? ` Karena puluhannya 0, pinjam dulu 1 ratusan menjadi 10 puluhan, baru pinjam 1 puluhan untuk satuan.`
			: ` Pinjam 1 ${NAMA_KOLOM[i + 1]} dulu, sehingga ${da[i]} menjadi ${da[i] + 10}.`;
		return salah(
			lewatNol ? 'meminjamLewatNol' : 'lupaMeminjam',
			`Ups! Di kolom ${NAMA_KOLOM[i]}, ${da[i]} tidak bisa dikurangi ${db[i]}. Jangan dibalik menjadi ${db[i]} − ${da[i]}, ya.${tambahan}`,
			'blok',
			'Hampir tepat!'
		);
	}

	if (butuhPinjam && jawab === kurangLupaMengurangiPinjaman(a, b)) {
		const i = da.findIndex((d, k) => d < db[k]);
		return salah(
			lewatNol ? 'meminjamLewatNol' : 'lupaMengurangiPinjaman',
			lewatNol
				? `Kamu sudah meminjam, hebat! Tapi ingat: ${da[2]} ratusan menjadi ${da[2] - 1} ratusan, dan 10 puluhan menjadi 9 puluhan setelah dipinjam satuan.`
				: `Kamu sudah meminjam, hebat! Tapi jangan lupa: kolom ${NAMA_KOLOM[i + 1]} yang dipinjam berkurang 1 (${da[i + 1]} menjadi ${da[i + 1] - 1}).`,
			'blok',
			'Hampir tepat!'
		);
	}

	if (jawab === a + b) {
		return salah(
			'salahOperasi',
			`Sepertinya kamu menjumlahkan. Lihat tandanya: "−" artinya diambil/dikurangi.`,
			'blok'
		);
	}

	if (lewatNol) {
		return salah(
			'meminjamLewatNol',
			`Soal ini meminjam melewati angka nol. Langkahnya: ${da[2]} ratusan → ${da[2] - 1} ratusan + 10 puluhan, lalu 10 puluhan → 9 puluhan + 10 satuan. Sekarang ${da[0] + 10} − ${db[0]} di kolom satuan.`,
			'blok'
		);
	}

	const dJawab = digitDariKanan(jawab);
	const dBenar = digitDariKanan(benarNya);
	for (let i = 0; i < 3; i++) {
		if (dJawab[i] !== dBenar[i]) {
			const awal = i > 0 ? `Kolom ${NAMA_KOLOM.slice(0, i).join(' dan ')} sudah benar! ` : '';
			return salah('kolomSalah', `${awal}Periksa lagi kolom ${NAMA_KOLOM[i]}. Apakah ada yang dipinjam dari kolom ini?`, 'blok');
		}
	}
	return salah('umum', 'Coba hitung lagi pelan-pelan, mulai dari kolom satuan.', 'blok');
}

function pesanBenarKolom(soal: { a: number; b: number; operasi: '+' | '-' }): string {
	if (soal.operasi === '+') {
		const hasil = soal.a + soal.b;
		return perluMenyimpan(soal.a, soal.b)
			? `${soal.a} + ${soal.b} = ${hasil}. Kamu menyimpan dengan tepat!`
			: `${soal.a} + ${soal.b} = ${hasil}. Penjumlahan tanpa menyimpan, rapi sekali!`;
	}
	const hasil = soal.a - soal.b;
	return perluMeminjam(soal.a, soal.b)
		? `${soal.a} − ${soal.b} = ${hasil}. Meminjamnya pas sekali!`
		: `${soal.a} − ${soal.b} = ${hasil}. Pengurangan tanpa meminjam, mantap!`;
}

// -------------------------------------------------------------
// Diagnosis per jenis soal
// -------------------------------------------------------------
function nilaiKolom(soal: SoalKolom, jawab: number): HasilUmpanBalik {
	const kunci = soal.operasi === '+' ? soal.a + soal.b : soal.a - soal.b;
	if (jawab === kunci) return benar(pesanBenarKolom(soal));
	return soal.operasi === '+'
		? diagnosaKolomPenjumlahan(soal.a, soal.b, jawab)
		: diagnosaKolomPengurangan(soal.a, soal.b, jawab);
}

function nilaiMental(soal: SoalMental, jawab: number): HasilUmpanBalik {
	const { a, b, operasi } = soal;
	const kunci = operasi === '+' ? a + b : a - b;
	if (jawab === kunci) {
		return benar(`${a} ${operasi === '+' ? '+' : '−'} ${b} = ${kunci}. Hitung cepatmu jitu!`);
	}
	const bulat = soal.pembulatan ?? bulatkanPuluhan(b);
	if (soal.strategi === 'bulatkan' && bulat !== b) {
		const setengahJalan = operasi === '+' ? a + bulat : a - bulat;
		if (jawab === setengahJalan) {
			const beda = bulat - b;
			return salah(
				'selisihKecil',
				operasi === '+'
					? `Kamu sudah membulatkan ${b} menjadi ${bulat}: ${a} + ${bulat} = ${setengahJalan}. Karena kelebihan ${beda}, sekarang kurangi ${beda} lagi, ya!`
					: `Kamu sudah membulatkan ${b} menjadi ${bulat}: ${a} − ${bulat} = ${setengahJalan}. Karena terlalu banyak mengambil ${beda}, sekarang tambahkan ${beda} lagi, ya!`,
				'garisBilangan',
				'Hampir tepat!'
			);
		}
	}
	if (Math.abs(jawab - kunci) === 10 || Math.abs(jawab - kunci) === 100) {
		return salah(
			'kolomSalah',
			`Satuannya sudah benar! Periksa lagi angka ${Math.abs(jawab - kunci) === 10 ? 'puluhan' : 'ratusan'}nya.`,
			'garisBilangan'
		);
	}
	if (operasi === '+' && jawab === Math.abs(a - b)) {
		return salah('salahOperasi', `Sepertinya kamu mengurangkan. Soal ini meminta kita menambah ${b}.`, 'garisBilangan');
	}
	if (operasi === '-' && jawab === a + b) {
		return salah('salahOperasi', `Sepertinya kamu menjumlahkan. Soal ini meminta kita mengurangi ${b}.`, 'garisBilangan');
	}
	return salah(
		jawab > kunci ? 'terlaluBesar' : 'terlaluKecil',
		`Jawabanmu ${jawab > kunci ? 'terlalu besar' : 'terlalu kecil'}. Coba gunakan garis bilangan dan lompat ${soal.strategi === 'bulatkan' ? 'ke puluhan terdekat dulu' : 'per nilai tempat'}.`,
		'garisBilangan'
	);
}

function nilaiIkatan(soal: SoalIkatan, jawab: number): HasilUmpanBalik {
	const kunci = soal[soal.dicari];
	if (jawab === kunci) {
		return benar(`${soal.bagian1} + ${soal.bagian2} = ${soal.keseluruhan}. Ikatan bilangannya lengkap!`);
	}
	if (soal.dicari === 'keseluruhan') {
		if (jawab === Math.abs(soal.bagian1 - soal.bagian2)) {
			return salah(
				'salahOperasi',
				'Untuk mencari KESELURUHAN, kita menggabungkan (menjumlahkan) kedua bagian, bukan mengurangkannya.',
				'ikatan'
			);
		}
		return salah(
			jawab > kunci ? 'terlaluBesar' : 'terlaluKecil',
			`Keseluruhan = bagian + bagian. Coba hitung ${soal.bagian1} + ${soal.bagian2}. Ingat cara "Buat Sepuluh"!`,
			'ikatan'
		);
	}
	const bagianLain = soal.dicari === 'bagian1' ? soal.bagian2 : soal.bagian1;
	if (jawab === soal.keseluruhan + bagianLain) {
		return salah(
			'salahOperasi',
			`Untuk mencari BAGIAN yang hilang, kurangi keseluruhan dengan bagian yang sudah diketahui: ${soal.keseluruhan} − ${bagianLain}.`,
			'ikatan'
		);
	}
	return salah(
		jawab > kunci ? 'terlaluBesar' : 'terlaluKecil',
		`Coba hitung ${soal.keseluruhan} − ${bagianLain}. Bagian + bagian harus sama dengan ${soal.keseluruhan}.`,
		'ikatan'
	);
}

function hitung(a: number, op: SoalRumpang['operasi'], b: number): number {
	switch (op) {
		case '+':
			return a + b;
		case '-':
			return a - b;
		case '×':
			return a * b;
		case '÷':
			return a / b;
	}
}

function nilaiRumpang(soal: SoalRumpang, jawab: number): HasilUmpanBalik {
	const [k, n, h] = soal.suku;
	const isi: [number, number, number] = [k ?? jawab, n ?? jawab, h ?? jawab];
	const kalimat = `${isi[0]} ${soal.operasi === '-' ? '−' : soal.operasi} ${isi[1]} = ${isi[2]}`;
	if (jawab === soal.jawaban) {
		return benar(`${kalimat}. ${soal.kunciPintu ? 'Kunci pintunya terbuka!' : 'Kalimat matematikanya lengkap!'}`);
	}
	const op = soal.operasi;
	const bantuan: JenisBantuan = op === '×' || op === '÷' ? 'kelompok' : 'ikatan';
	const hasilCek = hitung(isi[0], op, isi[1]);
	const cek = `Coba periksa: ${isi[0]} ${op === '-' ? '−' : op} ${isi[1]} = ${Number.isInteger(hasilCek) ? hasilCek : 'bukan bilangan bulat'}, bukan ${isi[2]}.`;

	// Rumpang di salah satu faktor perkalian: ___ × 3 = 15
	if (op === '×' && h !== null) {
		const diketahui = (k ?? n)!;
		if (jawab === h * diketahui) {
			return salah('tertukarKaliBagi', `Kamu mengalikan ${h} × ${diketahui}. Pikirkan: berapa kelompok ${diketahui} yang jumlahnya ${h}? Gunakan pembagian: ${h} ÷ ${diketahui}.`, bantuan);
		}
		if (jawab === h - diketahui) {
			return salah('salahOperasi', `Kamu mengurangkan ${h} − ${diketahui}. Pada perkalian, cari berapa kali ${diketahui} dijumlahkan sampai ${h}.`, bantuan);
		}
		return salah(jawab * diketahui > h ? 'terlaluBesar' : 'terlaluKecil', `${cek} Hitung lompat ${diketahui}-an: ${Array.from({ length: Math.min(soal.jawaban, 10) }, (_, i) => (i + 1) * diketahui).join(', ')}.`, bantuan);
	}
	// Rumpang pada pembagian
	if (op === '÷') {
		if (k === null && n !== null && h !== null) {
			if (jawab === h / n || jawab === h + n) {
				return salah('tertukarKaliBagi', `Bilangan yang dibagi adalah KESELURUHAN. Jika ada ${n} kelompok berisi ${h}, keseluruhannya ${n} × ${h}.`, bantuan);
			}
		}
		if (n === null && k !== null && h !== null && jawab === k * h) {
			return salah('tertukarKaliBagi', `Kamu mengalikan. Pikirkan: ${k} dibagi berapa agar setiap bagian mendapat ${h}? Ingat keluarga fakta: ${h} × ___ = ${k}.`, bantuan);
		}
		return salah('umum', cek, bantuan);
	}
	if (op === '+' && h !== null && (k === null || n === null)) {
		const diketahui = (k ?? n)!;
		if (jawab === h + diketahui) {
			return salah('salahOperasi', `Untuk mencari bagian yang hilang, kurangi keseluruhan dengan bagian yang diketahui: ${h} − ${diketahui}.`, bantuan);
		}
	}
	if (op === '-' && n === null && k !== null && h !== null && jawab === k + h) {
		return salah('salahOperasi', `Berapa yang diambil dari ${k} supaya tersisa ${h}? Hitung ${k} − ${h}.`, bantuan);
	}
	if (op === '-' && k === null && n !== null && h !== null && jawab === h - n) {
		return salah('salahOperasi', `Bilangan pertama adalah keseluruhan. Gabungkan sisa dan yang diambil: ${h} + ${n}.`, bantuan);
	}
	return salah('umum', cek, bantuan);
}

function nilaiKelompok(soal: SoalKelompok, jawab: number): HasilUmpanBalik {
	const { mode, banyakKelompok: g, isiPerKelompok: s } = soal;
	if (jawab === soal.jawaban) {
		if (mode === 'kali') return benar(`${g} × ${s} = ${g * s}. ${Array(g).fill(s).join(' + ')} = ${g * s}!`);
		if (mode === 'bagiRata') return benar(`${g * s} ÷ ${g} = ${s}. Semua mendapat bagian yang sama banyak!`);
		return benar(`${g * s} ÷ ${s} = ${g}. Ada ${g} kelompok yang sama banyak!`);
	}
	if (mode === 'kali') {
		if (jawab === g + s)
			return salah('salahOperasi', `Kamu menjumlahkan ${g} + ${s}. Perkalian adalah penjumlahan berulang: ${Array(g).fill(s).join(' + ')}.`, 'kelompok');
		if (jawab === s * (g + 1))
			return salah('kelebihanKelompok', `Kamu menghitung satu kelompok terlalu banyak. Hitung lagi: ada ${g} ${soal.namaWadah}, bukan ${g + 1}.`, 'kelompok');
		if (jawab === s * (g - 1))
			return salah('kekuranganKelompok', `Ada satu kelompok yang terlewat. Hitung lagi: ada ${g} ${soal.namaWadah}.`, 'kelompok');
		return salah(jawab > g * s ? 'terlaluBesar' : 'terlaluKecil', `Hitung lompat ${s}-an sebanyak ${g} kali: ${Array.from({ length: g }, (_, i) => (i + 1) * s).join(', ')}.`, 'kelompok');
	}
	const total = g * s;
	const pembagi = mode === 'bagiRata' ? g : s;
	if (jawab === total - pembagi)
		return salah('salahOperasi', `Kamu mengurangkan ${total} − ${pembagi}. Pada pembagian, kita membagi ${total} benda sama banyak.`, 'kelompok');
	if (jawab === total * pembagi)
		return salah('tertukarKaliBagi', `Kamu mengalikan. Membagi artinya memecah menjadi kelompok yang sama banyak, jadi hasilnya lebih kecil dari ${total}.`, 'kelompok');
	return salah(
		jawab * pembagi > total ? 'terlaluBesar' : 'terlaluKecil',
		`Coba cek: ${jawab} × ${pembagi} = ${jawab * pembagi}, padahal bendanya ada ${total}.`,
		'kelompok'
	);
}

function nilaiFakta(soal: SoalFakta, jawab: number[]): HasilUmpanBalik {
	const kalimat = kalimatKeluargaFakta(soal.baris, soal.kolom);
	if (jawab.length < kalimat.length || jawab.some((x) => !angkaValid(x))) return kosong();
	const salahIdx = kalimat.map((k, i) => (k.jawaban === jawab[i] ? -1 : i)).filter((i) => i >= 0);
	if (salahIdx.length === 0) {
		return benar(`Keluarga fakta ${soal.baris}, ${soal.kolom}, dan ${soal.baris * soal.kolom} lengkap: 2 kalimat perkalian dan 2 kalimat pembagian!`);
	}
	const nomor = salahIdx.map((i) => i + 1).join(' dan ');
	const adaBagi = salahIdx.some((i) => i >= 2);
	return salah(
		'umum',
		`Kalimat nomor ${nomor} belum tepat. ${adaBagi ? `Ingat: pembagian adalah kebalikan perkalian. Jika ${soal.baris} × ${soal.kolom} = ${soal.baris * soal.kolom}, maka ${soal.baris * soal.kolom} ÷ ${soal.baris} = ${soal.kolom}.` : `Hitung bendanya: ada ${soal.baris} baris, setiap baris berisi ${soal.kolom}.`}`,
		'fakta'
	);
}

function nilaiModel(soal: SoalModel, jawab: number): HasilUmpanBalik {
	const [x, y] = soal.angka;
	if (jawab === soal.jawaban) {
		return benar(`${soal.model.kalimat}. Jawabannya ${soal.jawaban} ${soal.satuan}. Model batangmu membantu sekali!`);
	}
	switch (soal.operasi) {
		case '+':
			if (jawab === Math.abs(x - y))
				return salah('salahOperasi', `Lihat model batangmu: tanda tanya ada di KESELURUHAN. Keseluruhan didapat dengan menjumlahkan semua bagian.`, 'model');
			return diagnosaKolomPenjumlahan(x, y, jawab).jenis === 'lupaMenyimpan'
				? { ...diagnosaKolomPenjumlahan(x, y, jawab), bantuan: 'model' }
				: salah('umum', `Model batangnya sudah benar! Sekarang hitung ${x} + ${y} dengan teliti, mulai dari satuan.`, 'model');
		case '-':
			if (jawab === x + y)
				return salah('salahOperasi', `Lihat model batangmu: yang dicari adalah ${soal.model.tipe === 'perbandingan' ? 'SELISIH (bagian yang lebih)' : 'BAGIAN yang hilang'}. Jadi kita mengurangkan: ${x} − ${y}.`, 'model');
			{
				const d = diagnosaKolomPengurangan(x, y, jawab);
				return { ...d, bantuan: 'model' };
			}
		case '×':
			if (jawab === x + y)
				return salah('salahOperasi', `Pada model unit sama besar, ada ${x} batang yang sama, masing-masing ${y}. Gunakan perkalian: ${x} × ${y}.`, 'model');
			return salah(jawab > x * y ? 'terlaluBesar' : 'terlaluKecil', `Hitung lompat ${y}-an sebanyak ${x} kali, ya.`, 'model');
		case '÷':
			if (jawab === x - y)
				return salah('salahOperasi', `Kita membagi ${x} sama banyak, bukan mengurangi. Gunakan ${x} ÷ ${y}.`, 'model');
			if (jawab === x * y)
				return salah('tertukarKaliBagi', `Kamu mengalikan. Pembagian membuat bilangan lebih kecil. Hitung ${x} ÷ ${y}.`, 'model');
			return salah('umum', `Coba cek: ${jawab} × ${y} = ${jawab * y}, padahal keseluruhannya ${x}.`, 'model');
	}
}

// -------------------------------------------------------------
// Fungsi utama
// -------------------------------------------------------------
export function nilaiJawaban(soal: Soal, jawaban: NilaiJawaban): HasilUmpanBalik {
	if (soal.jenis === 'fakta') {
		return nilaiFakta(soal, Array.isArray(jawaban) ? jawaban : [jawaban]);
	}
	const jawab = Array.isArray(jawaban) ? jawaban[0] : jawaban;
	if (!angkaValid(jawab)) return kosong();
	switch (soal.jenis) {
		case 'kolom':
			return nilaiKolom(soal, jawab);
		case 'mental':
			return nilaiMental(soal, jawab);
		case 'ikatan':
			return nilaiIkatan(soal, jawab);
		case 'rumpang':
			return nilaiRumpang(soal, jawab);
		case 'kelompok':
			return nilaiKelompok(soal, jawab);
		case 'model':
			return nilaiModel(soal, jawab);
	}
}

/** Kunci jawaban dalam bentuk teks (ditampilkan setelah 3 kali salah) */
export function kunciJawaban(soal: Soal): string {
	switch (soal.jenis) {
		case 'kolom':
			return soal.operasi === '+'
				? `${soal.a} + ${soal.b} = ${soal.a + soal.b}`
				: `${soal.a} − ${soal.b} = ${soal.a - soal.b}`;
		case 'mental':
			return soal.operasi === '+'
				? `${soal.a} + ${soal.b} = ${soal.a + soal.b}`
				: `${soal.a} − ${soal.b} = ${soal.a - soal.b}`;
		case 'ikatan':
			return `${soal.bagian1} + ${soal.bagian2} = ${soal.keseluruhan}`;
		case 'rumpang': {
			const [k, n, h] = soal.suku;
			return `${k ?? soal.jawaban} ${soal.operasi === '-' ? '−' : soal.operasi} ${n ?? soal.jawaban} = ${h ?? soal.jawaban}`;
		}
		case 'kelompok': {
			const g = soal.banyakKelompok;
			const s = soal.isiPerKelompok;
			if (soal.mode === 'kali') return `${g} × ${s} = ${g * s}`;
			if (soal.mode === 'bagiRata') return `${g * s} ÷ ${g} = ${s}`;
			return `${g * s} ÷ ${s} = ${g}`;
		}
		case 'fakta': {
			const t = soal.baris * soal.kolom;
			return `${soal.baris} × ${soal.kolom} = ${t}; ${soal.kolom} × ${soal.baris} = ${t}; ${t} ÷ ${soal.baris} = ${soal.kolom}; ${t} ÷ ${soal.kolom} = ${soal.baris}`;
		}
		case 'model':
			return `${soal.model.kalimat} → ${soal.jawaban} ${soal.satuan}`;
	}
}

/** Bantuan visual default untuk tiap jenis soal */
export function bantuanUntuk(soal: Soal): JenisBantuan {
	switch (soal.jenis) {
		case 'kolom':
			return 'blok';
		case 'mental':
			return 'garisBilangan';
		case 'ikatan':
			return 'ikatan';
		case 'rumpang':
			return soal.operasi === '×' || soal.operasi === '÷' ? 'kelompok' : 'ikatan';
		case 'kelompok':
			return 'kelompok';
		case 'fakta':
			return 'fakta';
		case 'model':
			return 'model';
	}
}
