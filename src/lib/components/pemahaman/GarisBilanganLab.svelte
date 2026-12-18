<script lang="ts">
	// Garis Bilangan melompat maju/mundur & strategi Hitung Cepat Mental (Unit 10)
	import GarisBilangan from '#lib/components/common/GarisBilangan.svelte';
	import Pemandu from '#lib/components/common/Pemandu.svelte';
	import { acak, pilihAcak } from '#lib/utils/matematika';

	interface SoalGaris {
		judul: string;
		mulai: number;
		lompatan: number[];
		penjelasan: string[];
		kategori: string;
	}

	function ulang(n: number, nilai: number): number[] {
		return Array.from({ length: n }, () => nilai);
	}

	const DAFTAR: SoalGaris[] = [
		{ judul: '7 + 4', mulai: 7, lompatan: ulang(4, 1), penjelasan: ['Hitung maju 1-1: 8, 9, 10, 11', '7 + 4 = 11'], kategori: 'Hitung maju' },
		{ judul: '16 − 3', mulai: 16, lompatan: ulang(3, -1), penjelasan: ['Hitung mundur 1-1: 15, 14, 13', '16 − 3 = 13'], kategori: 'Hitung mundur' },
		{ judul: '69 + 7', mulai: 69, lompatan: [10, -3], penjelasan: ['Bulatkan 7 menjadi 10', '69 + 10 = 79', '79 − 3 = 76'], kategori: 'Bulatkan' },
		{ judul: '95 − 9', mulai: 95, lompatan: [-10, 1], penjelasan: ['Bulatkan 9 menjadi 10', '95 − 10 = 85', '85 + 1 = 86'], kategori: 'Bulatkan' },
		{ judul: '158 + 30', mulai: 158, lompatan: ulang(3, 10), penjelasan: ['158 = 108 + 50', '50 + 30 = 80', '108 + 80 = 188'], kategori: 'Lompat puluhan' },
		{ judul: '438 − 60', mulai: 438, lompatan: [-100, 40], penjelasan: ['Bulatkan 60 menjadi 100', '438 − 100 = 338', '338 + 40 = 378'], kategori: 'Bulatkan' },
		{ judul: '247 − 40', mulai: 247, lompatan: ulang(4, -10), penjelasan: ['247 = 207 + 40', '40 − 40 = 0', '207 + 0 = 207'], kategori: 'Lompat puluhan' },
		{ judul: '592 + 400', mulai: 592, lompatan: ulang(4, 100), penjelasan: ['592 = 500 + 92', '500 + 400 = 900', '900 + 92 = 992'], kategori: 'Lompat ratusan' },
		{ judul: '689 − 300', mulai: 689, lompatan: ulang(3, -100), penjelasan: ['689 = 600 + 89', '600 − 300 = 300', '300 + 89 = 389'], kategori: 'Lompat ratusan' }
	];

	let soal = $state.raw<SoalGaris>(DAFTAR[2]);

	function soalAcak() {
		const jenis = pilihAcak(['bulatkanTambah', 'bulatkanKurang', 'puluhan'] as const);
		if (jenis === 'bulatkanTambah') {
			const a = acak(21, 89);
			const b = pilihAcak([8, 9, 18, 19, 28, 29]);
			const bulat = Math.ceil(b / 10) * 10;
			soal = {
				judul: `${a} + ${b}`,
				mulai: a,
				lompatan: [bulat, -(bulat - b)],
				penjelasan: [`Bulatkan ${b} menjadi ${bulat}`, `${a} + ${bulat} = ${a + bulat}`, `${a + bulat} − ${bulat - b} = ${a + b}`],
				kategori: 'Bulatkan'
			};
		} else if (jenis === 'bulatkanKurang') {
			const a = acak(40, 99);
			const b = pilihAcak([8, 9, 19, 29]);
			const bulat = Math.ceil(b / 10) * 10;
			soal = {
				judul: `${a} − ${b}`,
				mulai: a,
				lompatan: [-bulat, bulat - b],
				penjelasan: [`Bulatkan ${b} menjadi ${bulat}`, `${a} − ${bulat} = ${a - bulat}`, `${a - bulat} + ${bulat - b} = ${a - b}`],
				kategori: 'Bulatkan'
			};
		} else {
			const a = acak(101, 860);
			const n = acak(2, 5);
			soal = {
				judul: `${a} + ${n * 10}`,
				mulai: a,
				lompatan: ulang(n, 10),
				penjelasan: [`Lompat 10-an sebanyak ${n} kali`, `${a} + ${n * 10} = ${a + n * 10}`],
				kategori: 'Lompat puluhan'
			};
		}
	}
</script>

<div class="space-y-4">
	<div class="kartu p-4">
		<Pemandu
			nama="Bu Sari"
			pesan="Pilih soal, lalu tekan Lompat! Lihat kodok melompat di garis bilangan. Bilangan yang dekat dengan 10, 100 bisa DIBULATKAN dulu supaya hitungannya cepat."
			warna="#ef476f"
			kecil
		/>
	</div>
	<div class="flex flex-wrap gap-2">
		{#each DAFTAR as s (s.judul)}
			<button
				type="button"
				class={['rounded-xl border-2 px-3 py-1 font-bold', soal.judul === s.judul ? 'border-ungu bg-ungu text-white' : 'border-tinta/10 bg-white hover:bg-kertas']}
				onclick={() => (soal = s)}
			>
				{s.judul}
			</button>
		{/each}
		<button type="button" class="tombol-biru !py-1" onclick={soalAcak}>🎲 Soal Acak</button>
	</div>
	<div class="grid gap-4 lg:grid-cols-[1fr_260px]">
		<div class="kartu p-3">
			<GarisBilangan mulai={soal.mulai} lompatan={soal.lompatan} judul={`${soal.judul}  (${soal.kategori})`} />
		</div>
		<div class="kartu kertas-buku p-4 pl-12">
			<p class="text-lg font-extrabold">Langkah Hitung Cepat</p>
			<ol class="mt-2 list-inside list-decimal space-y-1 text-lg leading-8">
				{#each soal.penjelasan as p (p)}
					<li>{p}</li>
				{/each}
			</ol>
		</div>
	</div>
</div>
