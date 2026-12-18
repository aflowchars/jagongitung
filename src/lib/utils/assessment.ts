// =============================================================
// Penilaian Akhir: "Rapor Petualang Kelas 3"
// Memisahkan Skor Ketepatan Jawaban & Skor Pemahaman Konsep
// =============================================================
import type { CatatanSoal, Keterampilan, MejaId, Topik } from '#lib/types';

export interface Skor {
	jumlah: number;
	ketepatan: number; // 0–100
	pemahaman: number; // 0–100
	benarPertama: number;
	mandiri: number;
}

export type Tingkat = 'dikuasai' | 'hampir' | 'perlu' | 'belum';

export const LABEL_TOPIK: Record<Topik, string> = {
	penjumlahan: 'Penjumlahan',
	pengurangan: 'Pengurangan',
	perkalian: 'Perkalian',
	pembagian: 'Pembagian'
};

export const LABEL_KETERAMPILAN: Record<Keterampilan, string> = {
	nilaiTempat: 'Nilai Tempat & Menyimpan/Meminjam',
	keluargaFakta: 'Keluarga Fakta',
	modelBatang: 'Model Batang',
	pengelompokan: 'Kelompok Sama Banyak & Berbagi Rata',
	hitungMental: 'Ikatan Bilangan & Hitung Cepat'
};

export const MEJA_TOPIK: Record<Topik, MejaId> = {
	penjumlahan: 'penjumlahan',
	pengurangan: 'pengurangan',
	perkalian: 'perkalian',
	pembagian: 'pembagian'
};

export const MEJA_KETERAMPILAN: Record<Keterampilan, MejaId> = {
	nilaiTempat: 'penjumlahan',
	keluargaFakta: 'pembagian',
	modelBatang: 'modelBatang',
	pengelompokan: 'perkalian',
	hitungMental: 'penjumlahan'
};

export const SARAN_TOPIK: Record<Topik, string> = {
	penjumlahan: 'Latih menyimpan dengan blok nilai tempat di Meja Penjumlahan.',
	pengurangan: 'Latih meminjam (termasuk melewati angka nol) di Meja Pengurangan.',
	perkalian: 'Isi piring dengan benda sama banyak di Meja Perkalian.',
	pembagian: 'Coba Berbagi Rata & Mengelompokkan di Meja Pembagian.'
};

export const SARAN_KETERAMPILAN: Record<Keterampilan, string> = {
	nilaiTempat: 'Tukar 10 satuan menjadi 1 puluhan, dan pecah 1 puluhan menjadi 10 satuan.',
	keluargaFakta: 'Ubah susunan benda dan amati 4 kalimat keluarga fakta.',
	modelBatang: 'Susun batang Bagian–Keseluruhan, Perbandingan, dan Unit Sama Besar.',
	pengelompokan: 'Seret benda ke wadah sampai semua wadah berisi sama banyak.',
	hitungMental: 'Coba Ikatan Bilangan "Buat Sepuluh" dan lompat di Garis Bilangan.'
};

/** Skor pemahaman konsep untuk satu soal (0–1) */
function nilaiPemahaman(c: CatatanSoal): number {
	const percobaanPertama = c.benarPertama ? 1 : c.benarAkhir && c.percobaan === 2 ? 0.4 : 0;
	const kemandirian = !c.pakaiBantuan && c.benarAkhir ? 1 : c.benarAkhir ? 0.3 : 0;
	const susun =
		c.susunPertamaBenar === null
			? percobaanPertama
			: c.susunPertamaBenar
				? 1
				: c.percobaanSusun <= 2
					? 0.5
					: 0.2;
	return 0.4 * percobaanPertama + 0.3 * kemandirian + 0.3 * susun;
}

export function hitungSkor(daftar: CatatanSoal[]): Skor {
	const jumlah = daftar.length;
	if (jumlah === 0) return { jumlah: 0, ketepatan: 0, pemahaman: 0, benarPertama: 0, mandiri: 0 };
	const benarAkhir = daftar.filter((c) => c.benarAkhir).length;
	const benarPertama = daftar.filter((c) => c.benarPertama).length;
	const mandiri = daftar.filter((c) => !c.pakaiBantuan && c.benarAkhir).length;
	const pemahaman = daftar.reduce((a, c) => a + nilaiPemahaman(c), 0) / jumlah;
	return {
		jumlah,
		ketepatan: Math.round((benarAkhir / jumlah) * 100),
		pemahaman: Math.round(pemahaman * 100),
		benarPertama,
		mandiri
	};
}

export function tingkatDari(skor: Skor): Tingkat {
	if (skor.jumlah === 0) return 'belum';
	const rata = (skor.ketepatan + skor.pemahaman) / 2;
	// "Dikuasai" menuntut jawaban tepat DAN pemahaman konsep yang kuat
	if (skor.ketepatan >= 80 && skor.pemahaman >= 70) return 'dikuasai';
	if (rata >= 60) return 'hampir';
	return 'perlu';
}

export const INFO_TINGKAT: Record<Tingkat, { label: string; warna: string; ikon: string }> = {
	dikuasai: { label: 'Sudah Dikuasai', warna: '#2d8a5f', ikon: '🌟' },
	hampir: { label: 'Hampir Dikuasai', warna: '#e9a800', ikon: '👍' },
	perlu: { label: 'Perlu Diperkuat', warna: '#e63946', ikon: '💪' },
	belum: { label: 'Belum Dicoba', warna: '#8d99ae', ikon: '🔒' }
};

export interface Rapor {
	keseluruhan: Skor;
	perTopik: { topik: Topik; label: string; skor: Skor; tingkat: Tingkat }[];
	perKeterampilan: { keterampilan: Keterampilan; label: string; skor: Skor; tingkat: Tingkat }[];
}

export function buatRapor(catatan: Record<string, CatatanSoal>): Rapor {
	const semua = Object.values(catatan);
	const topikList: Topik[] = ['penjumlahan', 'pengurangan', 'perkalian', 'pembagian'];
	const ketList: Keterampilan[] = ['nilaiTempat', 'keluargaFakta', 'modelBatang', 'pengelompokan', 'hitungMental'];
	return {
		keseluruhan: hitungSkor(semua),
		perTopik: topikList.map((t) => {
			const skor = hitungSkor(semua.filter((c) => c.topik === t));
			return { topik: t, label: LABEL_TOPIK[t], skor, tingkat: tingkatDari(skor) };
		}),
		perKeterampilan: ketList.map((k) => {
			const skor = hitungSkor(semua.filter((c) => c.keterampilan.includes(k)));
			return { keterampilan: k, label: LABEL_KETERAMPILAN[k], skor, tingkat: tingkatDari(skor) };
		})
	};
}

export function predikat(nilai: number): string {
	if (nilai >= 90) return 'Istimewa';
	if (nilai >= 80) return 'Sangat Baik';
	if (nilai >= 70) return 'Baik';
	if (nilai >= 60) return 'Cukup';
	return 'Terus Berlatih';
}
