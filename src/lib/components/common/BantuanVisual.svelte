<script lang="ts">
	// Bantuan visual otomatis (scaffolding Concrete–Pictorial–Abstract)
	// Muncul setelah siswa salah 1 kali.
	import type { JenisBantuan, Soal } from '#lib/types';
	import { NAMA_KOLOM_BESAR, digitDariKanan, langkahPenjumlahan, langkahPengurangan } from '#lib/utils/matematika';
	import { slide } from 'svelte/transition';
	import BlokNilaiTempat from './BlokNilaiTempat.svelte';
	import DiagramIkatan from './DiagramIkatan.svelte';
	import GarisBilangan from './GarisBilangan.svelte';
	import IkonBenda from './IkonBenda.svelte';
	import ModelBatangStatis from './ModelBatangStatis.svelte';

	interface Props {
		soal: Soal;
		jenis: JenisBantuan;
	}

	let { soal, jenis }: Props = $props();

	// ---------- data untuk blok nilai tempat ----------
	const dataBlok = $derived.by(() => {
		if (soal.jenis === 'kolom') return { a: soal.a, b: soal.b, op: soal.operasi };
		if (soal.jenis === 'model' && (soal.operasi === '+' || soal.operasi === '-'))
			return { a: soal.angka[0], b: soal.angka[1], op: soal.operasi as '+' | '-' };
		if (soal.jenis === 'mental') return { a: soal.a, b: soal.b, op: soal.operasi };
		return null;
	});

	const langkahTeks = $derived.by(() => {
		if (!dataBlok) return [] as string[];
		const { a, b, op } = dataBlok;
		if (op === '+') {
			return langkahPenjumlahan(a, b)
				.filter((l) => l.x + l.y + l.simpanMasuk > 0 || l.kolom === 0)
				.map((l) => {
					const ekspresi = l.simpanMasuk ? `${l.x} + ${l.y} + 1` : `${l.x} + ${l.y}`;
					return `${NAMA_KOLOM_BESAR[l.kolom]}: ${ekspresi} = ${l.jumlah}${l.simpanKeluar ? ` → tulis ${l.tulis}, simpan 1 ke kolom ${NAMA_KOLOM_BESAR[l.kolom + 1] ?? 'Ribuan'}` : ''}`;
				});
		}
		const { atasSetelahPinjam, bawah, pinjam } = langkahPengurangan(a, b);
		const hasil: string[] = [];
		for (const p of pinjam) {
			hasil.push(`Pinjam 1 ${NAMA_KOLOM_BESAR[p.dari].toLowerCase()} → menjadi 10 ${NAMA_KOLOM_BESAR[p.ke].toLowerCase()}`);
		}
		for (let i = 0; i < 3; i++) {
			if (atasSetelahPinjam[i] === 0 && bawah[i] === 0 && i > 0 && a < 10 ** i) continue;
			hasil.push(`${NAMA_KOLOM_BESAR[i]}: ${atasSetelahPinjam[i]} − ${bawah[i]} = ${atasSetelahPinjam[i] - bawah[i]}`);
		}
		return hasil;
	});

	// ---------- data garis bilangan ----------
	const dataGaris = $derived.by(() => {
		if (soal.jenis !== 'mental') return null;
		const { a, b, operasi, strategi, pembulatan } = soal;
		const tanda = operasi === '+' ? 1 : -1;
		if (strategi === 'bulatkan' && pembulatan) {
			return { mulai: a, lompatan: [tanda * pembulatan, -tanda * (pembulatan - b)] };
		}
		const tempat = b >= 100 ? 100 : b >= 10 ? 10 : 1;
		const banyak = Math.round(b / tempat);
		return { mulai: a, lompatan: Array.from({ length: banyak }, () => tanda * tempat) };
	});

	// ---------- data kelompok sama banyak ----------
	const dataKelompok = $derived.by(() => {
		if (soal.jenis === 'kelompok') return { kelompok: soal.banyakKelompok, isi: soal.isiPerKelompok, benda: soal.benda };
		if (soal.jenis === 'rumpang' && (soal.operasi === '×' || soal.operasi === '÷')) {
			const [k, n, h] = soal.suku;
			const nilai = [k ?? soal.jawaban, n ?? soal.jawaban, h ?? soal.jawaban];
			if (soal.operasi === '×') return { kelompok: nilai[0], isi: nilai[1], benda: 'kue' as const };
			// a ÷ b = c → b kelompok berisi c
			return { kelompok: nilai[1], isi: nilai[2], benda: 'bola' as const };
		}
		return null;
	});

	// ---------- data ikatan bilangan ----------
	const dataIkatan = $derived.by(() => {
		if (soal.jenis === 'ikatan')
			return {
				keseluruhan: soal.dicari === 'keseluruhan' ? '?' : soal.keseluruhan,
				bagian1: soal.dicari === 'bagian1' ? '?' : soal.bagian1,
				bagian2: soal.dicari === 'bagian2' ? '?' : soal.bagian2,
				buatSepuluh: soal.dicari === 'keseluruhan' && soal.bagian1 < 10 && soal.bagian2 < 10 && soal.keseluruhan > 10
			};
		if (soal.jenis === 'rumpang' && (soal.operasi === '+' || soal.operasi === '-')) {
			const [k, n, h] = soal.suku;
			if (soal.operasi === '+')
				return { keseluruhan: h ?? '?', bagian1: k ?? '?', bagian2: n ?? '?', buatSepuluh: false };
			return { keseluruhan: k ?? '?', bagian1: n ?? '?', bagian2: h ?? '?', buatSepuluh: false };
		}
		return null;
	});
</script>

<div transition:slide class="rounded-2xl border-4 border-langit/60 bg-langit/10 p-3 sm:p-4">
	<p class="mb-2 flex items-center gap-2 text-lg font-extrabold text-tinta">
		<span aria-hidden="true">💡</span> Bantuan Visual dari Guru
	</p>

	{#if jenis === 'blok' && dataBlok}
		<div class="overflow-x-auto">
			<table class="mx-auto border-separate border-spacing-1 text-center">
				<thead>
					<tr>
						<th></th>
						<th class="rounded-lg bg-ratusan/20 px-2 text-sm">Ratusan</th>
						<th class="rounded-lg bg-puluhan/20 px-2 text-sm">Puluhan</th>
						<th class="rounded-lg bg-satuan/30 px-2 text-sm">Satuan</th>
					</tr>
				</thead>
				<tbody>
					{#each [dataBlok.a, dataBlok.b] as n, baris (baris)}
						{@const d = digitDariKanan(n)}
						<tr>
							<td class="pr-1 text-right text-xl font-extrabold">{baris === 1 ? (dataBlok.op === '+' ? '+' : '−') : ''} {n}</td>
							{#each [2, 1, 0] as kol (kol)}
								<td class="rounded-lg bg-white p-1 align-bottom">
									<div class="flex max-w-36 flex-wrap items-end justify-center gap-0.5">
										{#each Array(d[kol]) as _, j (j)}
											<BlokNilaiTempat jenis={kol === 2 ? 'ratusan' : kol === 1 ? 'puluhan' : 'satuan'} sel={kol === 0 ? 7 : 4} />
										{/each}
									</div>
									<span class="text-xs font-bold text-tinta/60">{d[kol]}</span>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<ol class="mt-2 list-inside list-decimal space-y-0.5 text-base font-semibold">
			{#each langkahTeks as t, i (i)}
				<li>{t}</li>
			{/each}
		</ol>
	{:else if jenis === 'garisBilangan' && dataGaris && soal.jenis === 'mental'}
		<GarisBilangan mulai={dataGaris.mulai} lompatan={dataGaris.lompatan} otomatis />
		<p class="mt-2 text-base font-semibold">
			{soal.strategi === 'bulatkan' ? 'Cara membulatkan:' : 'Cara memecah bilangan:'}
			<span class="font-bold text-ungu">{soal.langkah.slice(0, -1).join('  →  ')}</span>
		</p>
	{:else if jenis === 'ikatan' && dataIkatan}
		<DiagramIkatan keseluruhan={dataIkatan.keseluruhan} bagian1={dataIkatan.bagian1} bagian2={dataIkatan.bagian2} />
		<p class="mt-3 text-center text-base font-semibold">
			{#if dataIkatan.buatSepuluh && soal.jenis === 'ikatan'}
				Buat Sepuluh: {soal.bagian1} + {10 - soal.bagian1} = 10, sisa {soal.bagian2 - (10 - soal.bagian1)}. Jadi 10 + {soal.bagian2 -
					(10 - soal.bagian1)} = …
			{:else}
				Keseluruhan = bagian + bagian. Bagian = keseluruhan − bagian yang lain.
			{/if}
		</p>
	{:else if jenis === 'kelompok' && dataKelompok}
		<div class="flex flex-wrap justify-center gap-2">
			{#each Array(Math.min(dataKelompok.kelompok, 12)) as _, g (g)}
				<div class="flex max-w-40 flex-wrap justify-center gap-0.5 rounded-full border-2 border-kayu bg-white px-3 py-2">
					{#each Array(Math.min(dataKelompok.isi, 12)) as _, j (j)}
						<IkonBenda benda={dataKelompok.benda} ukuran={18} />
					{/each}
				</div>
			{/each}
		</div>
		<p class="mt-2 text-center text-base font-semibold">
			{dataKelompok.kelompok} kelompok, setiap kelompok berisi {dataKelompok.isi}. Hitung lompat {dataKelompok.isi}-an:
			{Array.from({ length: Math.min(dataKelompok.kelompok, 12) }, (_, i) => (i + 1) * dataKelompok.isi).join(', ')}
		</p>
	{:else if jenis === 'fakta' && soal.jenis === 'fakta'}
		<div class="mx-auto inline-grid gap-1 rounded-xl bg-white p-2" style:grid-template-columns={`auto repeat(${soal.kolom}, minmax(0, 1fr))`}>
			{#each Array(soal.baris) as _, r (r)}
				<span class="self-center pr-2 text-sm font-bold text-tinta/60">baris {r + 1}</span>
				{#each Array(soal.kolom) as _, c (c)}
					<IkonBenda benda={soal.benda} ukuran={28} />
				{/each}
			{/each}
		</div>
		<p class="mt-2 text-base font-semibold">
			{soal.baris} baris × {soal.kolom} = {soal.baris * soal.kolom}. Jika dibagi per baris: {soal.baris * soal.kolom} ÷ {soal.baris} = {soal.kolom}.
			Coba tukar urutannya!
		</p>
	{:else if jenis === 'model' && soal.jenis === 'model'}
		<ModelBatangStatis spec={soal.model} />
		<p class="mt-3 text-base font-semibold">
			{#if soal.operasi === '+'}
				Tanda tanya ada di keseluruhan → gabungkan bagian-bagiannya (penjumlahan).
			{:else if soal.operasi === '-'}
				Yang dicari adalah bagian/selisih → keseluruhan dikurangi bagian yang diketahui (pengurangan).
			{:else if soal.operasi === '×'}
				Ada beberapa batang yang sama panjang → gunakan perkalian.
			{:else}
				Keseluruhan dibagi menjadi bagian yang sama panjang → gunakan pembagian.
			{/if}
		</p>
	{:else}
		<p class="text-base">{soal.petunjuk ?? 'Baca soalnya pelan-pelan dan coba lagi, ya!'}</p>
	{/if}
</div>
