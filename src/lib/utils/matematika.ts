// =============================================================
// Fungsi bantu matematika: nilai tempat, menyimpan, meminjam, acak
// =============================================================

export interface Digit3 {
	ratusan: number;
	puluhan: number;
	satuan: number;
}

/** Memecah bilangan 0–999 menjadi Ratusan–Puluhan–Satuan */
export function pecahNilaiTempat(n: number): Digit3 {
	const x = Math.max(0, Math.floor(n));
	return {
		ratusan: Math.floor(x / 100) % 10,
		puluhan: Math.floor(x / 10) % 10,
		satuan: x % 10
	};
}

/** Digit dari kanan ke kiri: [satuan, puluhan, ratusan] */
export function digitDariKanan(n: number, panjang = 3): number[] {
	const hasil: number[] = [];
	let x = Math.abs(Math.floor(n));
	for (let i = 0; i < panjang; i++) {
		hasil.push(x % 10);
		x = Math.floor(x / 10);
	}
	return hasil;
}

export const NAMA_KOLOM = ['satuan', 'puluhan', 'ratusan'] as const;
export const NAMA_KOLOM_BESAR = ['Satuan', 'Puluhan', 'Ratusan'] as const;

/** Langkah-langkah penjumlahan bersusun beserta simpanan tiap kolom */
export function langkahPenjumlahan(a: number, b: number) {
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	const langkah: { kolom: number; x: number; y: number; simpanMasuk: number; jumlah: number; tulis: number; simpanKeluar: number }[] = [];
	let simpan = 0;
	for (let i = 0; i < 3; i++) {
		const jumlah = da[i] + db[i] + simpan;
		langkah.push({
			kolom: i,
			x: da[i],
			y: db[i],
			simpanMasuk: simpan,
			jumlah,
			tulis: jumlah % 10,
			simpanKeluar: jumlah >= 10 ? 1 : 0
		});
		simpan = jumlah >= 10 ? 1 : 0;
	}
	return langkah;
}

/** Penjumlahan bila siswa LUPA menyimpan (tiap kolom hanya ditulis satuannya) */
export function jumlahTanpaMenyimpan(a: number, b: number): number {
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	let hasil = 0;
	for (let i = 0; i < 3; i++) hasil += ((da[i] + db[i]) % 10) * 10 ** i;
	return hasil;
}

/** Kesalahan "mengurangi angka kecil dari angka besar" di setiap kolom */
export function kurangKecilDariBesar(a: number, b: number): number {
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	let hasil = 0;
	for (let i = 0; i < 3; i++) hasil += Math.abs(da[i] - db[i]) * 10 ** i;
	return hasil;
}

/** Kesalahan: sudah menambah 10 pada kolom, tetapi lupa mengurangi kolom yang dipinjam */
export function kurangLupaMengurangiPinjaman(a: number, b: number): number {
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	let hasil = 0;
	for (let i = 0; i < 3; i++) {
		let atas = da[i];
		if (atas < db[i]) atas += 10;
		hasil += ((atas - db[i]) % 10) * 10 ** i;
	}
	return hasil;
}

/** Langkah-langkah pengurangan bersusun dengan meminjam (termasuk melewati nol) */
export function langkahPengurangan(a: number, b: number) {
	const atas = digitDariKanan(a);
	const bawah = digitDariKanan(b);
	const pinjam: { dari: number; ke: number }[] = [];
	for (let i = 0; i < 3; i++) {
		if (atas[i] < bawah[i]) {
			// cari kolom kiri yang bisa dipinjam
			let j = i + 1;
			while (j < 3 && atas[j] === 0) j++;
			if (j >= 3) break;
			while (j > i) {
				atas[j] -= 1;
				atas[j - 1] += 10;
				pinjam.push({ dari: j, ke: j - 1 });
				j--;
			}
		}
	}
	return { atasSetelahPinjam: atas, bawah, pinjam, hasil: a - b };
}

/** Apakah penjumlahan memerlukan menyimpan? */
export function perluMenyimpan(a: number, b: number): boolean {
	return langkahPenjumlahan(a, b).some((l) => l.simpanKeluar > 0);
}

/** Apakah pengurangan memerlukan meminjam? */
export function perluMeminjam(a: number, b: number): boolean {
	const da = digitDariKanan(a);
	const db = digitDariKanan(b);
	return da.some((d, i) => d < db[i]);
}

/** Bilangan bulat acak dalam rentang [min, max] */
export function acak(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pilihAcak<T>(arr: readonly T[]): T {
	return arr[Math.floor(Math.random() * arr.length)];
}

export function acakUrutan<T>(arr: readonly T[]): T[] {
	const salinan = [...arr];
	for (let i = salinan.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[salinan[i], salinan[j]] = [salinan[j], salinan[i]];
	}
	return salinan;
}

/** Format angka gaya Indonesia (1.000) */
export function formatAngka(n: number): string {
	return n.toLocaleString('id-ID');
}

/** Membulatkan ke puluhan terdekat */
export function bulatkanPuluhan(n: number): number {
	return Math.round(n / 10) * 10;
}

/** Penjelasan strategi hitung cepat mental (Unit 10) sebagai baris-baris kalimat */
export function langkahHitungMental(a: number, b: number, operasi: '+' | '-', strategi: 'bulatkan' | 'pecah'): string[] {
	if (strategi === 'bulatkan') {
		const bulat = bulatkanPuluhan(b) === 0 ? 10 : bulatkanPuluhan(b);
		const beda = bulat - b;
		if (operasi === '+') {
			const s = a + bulat;
			return [
				`${b} dibulatkan menjadi ${bulat}.`,
				`${a} + ${bulat} = ${s}`,
				beda >= 0 ? `${s} − ${beda} = ${s - beda}` : `${s} + ${-beda} = ${s - beda}`,
				`Jadi, ${a} + ${b} = ${a + b}`
			];
		}
		const s = a - bulat;
		return [
			`${b} dibulatkan menjadi ${bulat}.`,
			`${a} − ${bulat} = ${s}`,
			beda >= 0 ? `${s} + ${beda} = ${s + beda}` : `${s} − ${-beda} = ${s + beda}`,
			`Jadi, ${a} − ${b} = ${a - b}`
		];
	}
	// strategi pecah: pecah a sesuai nilai tempat b
	const tempat = b < 10 ? 1 : b < 100 ? 10 : 100;
	if (tempat === 1) {
		const sisa = a % 10;
		const dasar = a - sisa;
		const r = operasi === '+' ? sisa + b : sisa - b;
		if (operasi === '-' && r < 0) {
			return [`${a} = ${dasar} + ${sisa}`, `Satuannya kurang, gunakan cara membulatkan ya!`, `Jadi, ${a} − ${b} = ${a - b}`];
		}
		return [
			`${a} = ${dasar} + ${sisa}`,
			`${sisa} ${operasi === '+' ? '+' : '−'} ${b} = ${r}`,
			`${dasar} + ${r} = ${dasar + r}`,
			`Jadi, ${a} ${operasi === '+' ? '+' : '−'} ${b} = ${operasi === '+' ? a + b : a - b}`
		];
	}
	const atasTempat = (Math.floor(a / tempat) % 10) * tempat;
	const lain = a - atasTempat;
	const r = operasi === '+' ? atasTempat + b : atasTempat - b;
	return [
		`${a} = ${lain} + ${atasTempat}`,
		`${atasTempat} ${operasi === '+' ? '+' : '−'} ${b} = ${r}`,
		`${lain} + ${r} = ${lain + r}`,
		`Jadi, ${a} ${operasi === '+' ? '+' : '−'} ${b} = ${operasi === '+' ? a + b : a - b}`
	];
}
